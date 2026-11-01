-- Officer live tracking: GPS pings history + duty posts on personnel
CREATE TABLE public.personnel_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  personnel_id uuid NOT NULL REFERENCES public.personnel(id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'gps_checkin' CHECK (source IN ('gps_checkin','admin_manual')),
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  accuracy_m double precision,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_personnel_locations_officer ON public.personnel_locations (personnel_id, recorded_at DESC);

GRANT SELECT ON public.personnel_locations TO authenticated;
GRANT ALL ON public.personnel_locations TO service_role;
ALTER TABLE public.personnel_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff read officer locations" ON public.personnel_locations
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.personnel p
  WHERE p.id = personnel_locations.personnel_id
    AND public.can_access_state(auth.uid(), p.state_command::text)
));

-- Duty post fallback columns (admin-set)
ALTER TABLE public.personnel
  ADD COLUMN duty_post_name text,
  ADD COLUMN duty_post_lat double precision,
  ADD COLUMN duty_post_lng double precision,
  ADD COLUMN duty_post_updated_at timestamptz;

-- Officer phone check-in: verified by service number + clearance ID (no login required)
CREATE OR REPLACE FUNCTION public.report_officer_location(
  _service_number text, _clearance_id text,
  _lat double precision, _lng double precision, _accuracy_m double precision DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_officer public.personnel;
  v_last timestamptz;
BEGIN
  IF _lat IS NULL OR _lng IS NULL OR _lat < -90 OR _lat > 90 OR _lng < -180 OR _lng > 180 THEN
    RAISE EXCEPTION 'Invalid coordinates';
  END IF;
  SELECT * INTO v_officer FROM public.personnel
    WHERE upper(service_number) = upper(trim(_service_number))
      AND upper(clearance_id) = upper(trim(_clearance_id))
    LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Officer identity not recognised. Check the service number and clearance ID.';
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
$$;
GRANT EXECUTE ON FUNCTION public.report_officer_location(text, text, double precision, double precision, double precision) TO anon, authenticated;

-- Admin sets an officer's duty post (fallback location when no GPS check-in)
CREATE OR REPLACE FUNCTION public.set_officer_duty_post(
  _personnel_id uuid, _name text, _lat double precision, _lng double precision
)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_officer public.personnel;
BEGIN
  IF NOT (
    public.has_role(auth.uid(), 'super_admin')
    OR (public.has_role(auth.uid(), 'state_commander') AND EXISTS (
      SELECT 1 FROM public.personnel p WHERE p.id = _personnel_id AND public.can_access_state(auth.uid(), p.state_command::text)
    ))
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  IF _lat IS NULL OR _lng IS NULL OR _lat < -90 OR _lat > 90 OR _lng < -180 OR _lng > 180 THEN
    RAISE EXCEPTION 'Invalid coordinates';
  END IF;
  SELECT * INTO v_officer FROM public.personnel WHERE id = _personnel_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Officer not found'; END IF;
  UPDATE public.personnel
    SET duty_post_name = trim(_name), duty_post_lat = _lat, duty_post_lng = _lng, duty_post_updated_at = now()
    WHERE id = _personnel_id;
  INSERT INTO public.personnel_locations (personnel_id, source, latitude, longitude)
    VALUES (_personnel_id, 'admin_manual', _lat, _lng);
  INSERT INTO public.audit_log (actor_id, actor_email, action, target)
    VALUES (auth.uid(), (SELECT email FROM auth.users WHERE id = auth.uid()), 'DUTY_POST_SET', v_officer.service_number);
END;
$$;
GRANT EXECUTE ON FUNCTION public.set_officer_duty_post(uuid, text, double precision, double precision) TO authenticated;

-- Live roster: latest known position per officer in the caller's scope
CREATE OR REPLACE FUNCTION public.officer_live_locations()
RETURNS TABLE(
  personnel_id uuid, service_number varchar, full_name varchar, rank varchar,
  state_command varchar, lga_unit varchar, unit_wing varchar, status varchar,
  last_lat double precision, last_lng double precision, last_source text, last_seen timestamptz, last_accuracy double precision,
  duty_post_name text, duty_post_lat double precision, duty_post_lng double precision, duty_post_updated_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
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
$$;
GRANT EXECUTE ON FUNCTION public.officer_live_locations() TO authenticated;

-- Movement trail for one officer (last N hours) within the caller's scope
CREATE OR REPLACE FUNCTION public.officer_location_history(_personnel_id uuid, _hours int DEFAULT 24)
RETURNS TABLE(
  id uuid, source text, latitude double precision, longitude double precision,
  accuracy_m double precision, recorded_at timestamptz
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT pl.id, pl.source, pl.latitude, pl.longitude, pl.accuracy_m, pl.recorded_at
  FROM public.personnel_locations pl
  JOIN public.personnel p ON p.id = pl.personnel_id
  WHERE pl.personnel_id = _personnel_id
    AND pl.recorded_at > now() - make_interval(hours => greatest(_hours, 1))
    AND public.can_access_state(auth.uid(), p.state_command::text)
  ORDER BY pl.recorded_at ASC
$$;
GRANT EXECUTE ON FUNCTION public.officer_location_history(uuid, int) TO authenticated;