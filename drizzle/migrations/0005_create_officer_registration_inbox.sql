CREATE TABLE public.officer_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_ref text NOT NULL UNIQUE DEFAULT ('CJTS-OFR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  service_number varchar(24) NOT NULL,
  full_name varchar(200) NOT NULL,
  rank varchar(100) NOT NULL,
  state_command varchar(100) NOT NULL,
  lga_unit varchar(120) NOT NULL,
  unit_wing varchar(100) NOT NULL,
  email varchar(254) NOT NULL,
  phone varchar(20) NOT NULL,
  enlistment_date date NOT NULL,
  nin_number varchar(11),
  emergency_contact varchar(200),
  guarantor varchar(200),
  status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'REVIEWED', 'APPROVED', 'REJECTED')),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.officer_registrations TO authenticated;
GRANT ALL ON public.officer_registrations TO service_role;

ALTER TABLE public.officer_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff read scoped officer registrations"
ON public.officer_registrations
FOR SELECT
TO authenticated
USING (public.can_access_state(auth.uid(), state_command));

CREATE OR REPLACE FUNCTION public.submit_officer_registration(
  _service_number text,
  _full_name text,
  _rank text,
  _state_command text,
  _lga_unit text,
  _unit_wing text,
  _email text,
  _phone text,
  _enlistment_date date,
  _nin_number text DEFAULT NULL,
  _emergency_contact text DEFAULT NULL,
  _guarantor text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _registration_ref text;
  _clean_nin text := NULLIF(btrim(_nin_number), '');
BEGIN
  IF _full_name IS NULL OR length(btrim(_full_name)) < 3 OR length(btrim(_full_name)) > 200 THEN
    RAISE EXCEPTION 'Enter a name between 3 and 200 characters.';
  END IF;
  IF _service_number IS NULL OR btrim(_service_number) !~ '^[A-Za-z0-9][A-Za-z0-9-]{2,23}$' THEN
    RAISE EXCEPTION 'Enter a valid service number.';
  END IF;
  IF _rank IS NULL OR btrim(_rank) <> ALL (ARRAY['Commander General', 'Commandant', 'Deputy Commandant', 'Superintendent', 'Deputy Superintendent', 'Field Officer I', 'Field Officer II', 'Recruit']::text[]) THEN
    RAISE EXCEPTION 'Select a valid rank.';
  END IF;
  IF _state_command IS NULL OR btrim(_state_command) <> ALL (ARRAY['FCT HQ', 'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']::text[]) THEN
    RAISE EXCEPTION 'Select a valid state command.';
  END IF;
  IF _lga_unit IS NULL OR length(btrim(_lga_unit)) < 2 OR length(btrim(_lga_unit)) > 120 THEN
    RAISE EXCEPTION 'Enter an LGA or unit between 2 and 120 characters.';
  END IF;
  IF _unit_wing IS NULL OR btrim(_unit_wing) <> ALL (ARRAY['Intelligence', 'Tactical Field', 'Logistics', 'Provost']::text[]) THEN
    RAISE EXCEPTION 'Select a valid unit wing.';
  END IF;
  IF _email IS NULL OR length(btrim(_email)) > 254 OR btrim(_email) !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}$' THEN
    RAISE EXCEPTION 'Enter a valid email address.';
  END IF;
  IF _phone IS NULL OR btrim(_phone) !~ '^[0-9+() -]{7,20}$' THEN
    RAISE EXCEPTION 'Enter a valid phone number.';
  END IF;
  IF _enlistment_date IS NULL OR _enlistment_date > current_date THEN
    RAISE EXCEPTION 'Enter a valid enlistment date.';
  END IF;
  IF _clean_nin IS NOT NULL AND _clean_nin !~ '^[0-9]{11}$' THEN
    RAISE EXCEPTION 'NIN must contain exactly 11 digits.';
  END IF;
  IF length(coalesce(btrim(_emergency_contact), '')) > 200 OR length(coalesce(btrim(_guarantor), '')) > 200 THEN
    RAISE EXCEPTION 'Emergency contact and guarantor details must be 200 characters or fewer.';
  END IF;

  INSERT INTO public.officer_registrations (
    service_number, full_name, rank, state_command, lga_unit, unit_wing,
    email, phone, enlistment_date, nin_number, emergency_contact, guarantor
  ) VALUES (
    upper(btrim(_service_number)), btrim(_full_name), btrim(_rank), btrim(_state_command),
    btrim(_lga_unit), btrim(_unit_wing), lower(btrim(_email)), btrim(_phone),
    _enlistment_date, _clean_nin, NULLIF(btrim(_emergency_contact), ''), NULLIF(btrim(_guarantor), '')
  ) RETURNING registration_ref INTO _registration_ref;

  RETURN _registration_ref;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_officer_registration(text, text, text, text, text, text, text, text, date, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_officer_registration(text, text, text, text, text, text, text, text, date, text, text, text) TO anon, authenticated, service_role;