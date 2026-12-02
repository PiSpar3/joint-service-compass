-- 1. Add private duty check-in passcode separate from public clearance_id
ALTER TABLE public.personnel
  ADD COLUMN IF NOT EXISTS duty_passcode text NOT NULL
  DEFAULT ('PIN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)));

-- 2. Harden role helper functions so callers cannot probe other users' roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND (
        _user_id = auth.uid()
        OR auth.role() = 'service_role'
        OR (auth.role() IS NULL AND session_user = 'postgres')
      )
  )
$function$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        _user_id = auth.uid()
        OR auth.role() = 'service_role'
        OR (auth.role() IS NULL AND session_user = 'postgres')
      )
  )
$function$;

CREATE OR REPLACE FUNCTION public.can_access_state(_user_id uuid, _state text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        _user_id = auth.uid()
        OR auth.role() = 'service_role'
        OR (auth.role() IS NULL AND session_user = 'postgres')
      )
      AND (
        role IN ('super_admin', 'desk_officer')
        OR (role = 'state_commander' AND state = _state)
      )
  )
$function$;

-- 3. Switch staff location read RPCs to SECURITY INVOKER (RLS enforces scope)
CREATE OR REPLACE FUNCTION public.officer_live_locations()
 RETURNS TABLE(
   personnel_id uuid,
   service_number character varying,
   full_name character varying,
   rank character varying,
   state_command character varying,
   lga_unit character varying,
   unit_wing character varying,
   status character varying,
   last_lat double precision,
   last_lng double precision,
   last_source text,
   last_seen timestamp with time zone,
   last_accuracy double precision,
   duty_post_name text,
   duty_post_lat double precision,
   duty_post_lng double precision,
   duty_post_updated_at timestamp with time zone
 )
 LANGUAGE sql
 STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT p.id, p.service_number, p.full_name, p.rank, p.state_command, p.lga_unit, p.unit_wing, p.status,
         l.latitude, l.longitude, l.source, l.recorded_at, l.accuracy_m,
         p.duty_post_name, p.duty_post_lat, p.duty_post_lng, p.duty_post_updated_at
  FROM public.personnel p
  LEFT JOIN LATERAL (
    SELECT pl.latitude, pl.longitude, pl.source, pl.recorded_at, pl.accuracy_m
    FROM public.personnel_locations pl WHERE pl.personnel_id = p.id
    ORDER BY pl.recorded_at DESC LIMIT 1
  ) l ON true
  WHERE p.status <> 'DECEASED'
    AND public.can_access_state(auth.uid(), p.state_command::text)
$function$;

CREATE OR REPLACE FUNCTION public.officer_location_history(_personnel_id uuid, _hours integer DEFAULT 24)
 RETURNS TABLE(
   id uuid,
   source text,
   latitude double precision,
   longitude double precision,
   accuracy_m double precision,
   recorded_at timestamp with time zone
 )
 LANGUAGE sql
 STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT pl.id, pl.source, pl.latitude, pl.longitude, pl.accuracy_m, pl.recorded_at
  FROM public.personnel_locations pl
  JOIN public.personnel p ON p.id = pl.personnel_id
  WHERE pl.personnel_id = _personnel_id
    AND pl.recorded_at > now() - make_interval(hours => least(greatest(coalesce(_hours, 24), 1), 168))
    AND public.can_access_state(auth.uid(), p.state_command::text)
  ORDER BY pl.recorded_at ASC
$function$;

-- 4. Validate duty_post name length & auth in set_officer_duty_post
CREATE OR REPLACE FUNCTION public.set_officer_duty_post(_personnel_id uuid, _name text, _lat double precision, _lng double precision)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_officer public.personnel;
  v_name text := trim(coalesce(_name, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF NOT (
    public.has_role(auth.uid(), 'super_admin')
    OR (public.has_role(auth.uid(), 'state_commander') AND EXISTS (
      SELECT 1 FROM public.personnel p WHERE p.id = _personnel_id AND public.can_access_state(auth.uid(), p.state_command::text)
    ))
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF length(v_name) = 0 OR length(v_name) > 200 THEN
    RAISE EXCEPTION 'Invalid duty post name';
  END IF;
  IF _lat IS NULL OR _lng IS NULL OR _lat < -90 OR _lat > 90 OR _lng < -180 OR _lng > 180 THEN
    RAISE EXCEPTION 'Invalid coordinates';
  END IF;
  SELECT * INTO v_officer FROM public.personnel WHERE id = _personnel_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Officer not found'; END IF;
  UPDATE public.personnel
    SET duty_post_name = v_name, duty_post_lat = _lat, duty_post_lng = _lng, duty_post_updated_at = now()
    WHERE id = _personnel_id;
  INSERT INTO public.personnel_locations (personnel_id, source, latitude, longitude)
    VALUES (_personnel_id, 'admin_manual', _lat, _lng);
  INSERT INTO public.audit_log (actor_id, actor_email, action, target)
    VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()), 'DUTY_POST_SET', v_officer.service_number);
END;
$function$;

-- 5. Server-side officer check-in verification using private duty_passcode (never clearance_id)
CREATE OR REPLACE FUNCTION public.verify_officer_checkin(_service_number text, _passcode text)
 RETURNS TABLE(
   service_number text,
   full_name text,
   rank text,
   state_command text,
   lga_unit text,
   status text
 )
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_officer public.personnel;
BEGIN
  IF length(trim(coalesce(_service_number, ''))) < 4 OR length(trim(coalesce(_passcode, ''))) < 4 THEN
    RAISE EXCEPTION 'Officer identity not recognised. Check your service number and duty check-in code.';
  END IF;
  SELECT * INTO v_officer FROM public.personnel
    WHERE upper(public.personnel.service_number) = upper(trim(_service_number))
      AND upper(public.personnel.duty_passcode) = upper(trim(_passcode))
    LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Officer identity not recognised. Check your service number and duty check-in code.';
  END IF;
  IF v_officer.status IN ('DISCHARGED', 'DECEASED') THEN
    RAISE EXCEPTION 'This service record is closed; duty check-in is disabled.';
  END IF;
  RETURN QUERY
    SELECT v_officer.service_number::text,
           v_officer.full_name::text,
           v_officer.rank::text,
           v_officer.state_command::text,
           v_officer.lga_unit::text,
           v_officer.status::text;
END;
$function$;

-- 6. Update report_officer_location to authenticate against private duty_passcode (NOT public clearance_id)
CREATE OR REPLACE FUNCTION public.report_officer_location(_service_number text, _clearance_id text, _lat double precision, _lng double precision, _accuracy_m double precision DEFAULT NULL::double precision)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_officer public.personnel;
  v_last timestamptz;
BEGIN
  IF _lat IS NULL OR _lng IS NULL OR _lat < -90 OR _lat > 90 OR _lng < -180 OR _lng > 180 THEN
    RAISE EXCEPTION 'Invalid coordinates';
  END IF;
  SELECT * INTO v_officer FROM public.personnel
    WHERE upper(service_number) = upper(trim(_service_number))
      AND upper(duty_passcode) = upper(trim(_clearance_id))
    LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Officer identity not recognised. Check your service number and duty check-in code.';
  END IF;
  IF v_officer.status IN ('DISCHARGED','DECEASED') THEN
    RAISE EXCEPTION 'This service record is closed; duty check-in is disabled.';
  END IF;
  SELECT max(recorded_at) INTO v_last FROM public.personnel_locations WHERE personnel_id = v_officer.id;
  IF v_last IS NOT NULL AND v_last > now() - interval '30 seconds' THEN
    RETURN 'DUPLICATE';
  END IF;
  INSERT INTO public.personnel_locations (personnel_id, source, latitude, longitude, accuracy_m)
    VALUES (v_officer.id, 'gps_checkin', _lat, _lng, _accuracy_m);
  RETURN 'OK';
END;
$function$;

-- 7. Staff-only RPC to rotate an officer's private duty check-in code
CREATE OR REPLACE FUNCTION public.rotate_officer_duty_passcode(_personnel_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_officer public.personnel;
  v_new_code text := 'PIN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF NOT (
    public.has_role(auth.uid(), 'super_admin')
    OR (public.has_role(auth.uid(), 'state_commander') AND EXISTS (
      SELECT 1 FROM public.personnel p WHERE p.id = _personnel_id AND public.can_access_state(auth.uid(), p.state_command::text)
    ))
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  SELECT * INTO v_officer FROM public.personnel WHERE id = _personnel_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Officer not found';
  END IF;
  UPDATE public.personnel SET duty_passcode = v_new_code WHERE id = _personnel_id;
  INSERT INTO public.audit_log (actor_id, actor_email, action, target)
    VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()), 'DUTY_PASSCODE_ROTATED', v_officer.service_number);
  RETURN v_new_code;
END;
$function$;

-- 8. Restrict EXECUTE grants across all public functions
-- Trigger function: never callable via PostgREST RPC
REVOKE ALL ON FUNCTION public.bootstrap_first_admin() FROM PUBLIC, anon, authenticated;

-- Staff/admin functions & RLS helpers: never callable by anon or PUBLIC
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.can_access_state(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_state(uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.officer_live_locations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.officer_live_locations() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.officer_location_history(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.officer_location_history(uuid, integer) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.set_officer_duty_post(uuid, text, double precision, double precision) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_officer_duty_post(uuid, text, double precision, double precision) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.rotate_officer_duty_passcode(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rotate_officer_duty_passcode(uuid) TO authenticated, service_role;

-- Public-facing portal RPCs: explicit grants instead of PUBLIC default
REVOKE ALL ON FUNCTION public.verify_personnel(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_personnel(text) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.verify_officer_checkin(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_officer_checkin(text, text) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.report_officer_location(text, text, double precision, double precision, double precision) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.report_officer_location(text, text, double precision, double precision, double precision) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.submit_tip(text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_tip(text, text, text, text, text, jsonb) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.tip_status(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tip_status(text) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.submit_application(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_application(jsonb) TO anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.application_status(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.application_status(text, text) TO anon, authenticated, service_role;