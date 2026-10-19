create type public.app_role as enum ('super_admin','state_commander','desk_officer');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  state text,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id)
$$;
create or replace function public.can_access_state(_user_id uuid, _state text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id
    and (role in ('super_admin','desk_officer') or (role = 'state_commander' and state = _state)))
$$;

create policy "own roles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(),'super_admin'));

-- first ever signup becomes super admin (bootstrap)
create or replace function public.bootstrap_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'super_admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'super_admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_bootstrap after insert on auth.users
  for each row execute function public.bootstrap_first_admin();

-- PERSONNEL
create table public.personnel (
  id uuid primary key default gen_random_uuid(),
  service_number varchar(20) unique not null,
  full_name varchar(250) not null,
  rank varchar(100) not null,
  state_command varchar(100) not null,
  lga_unit varchar(100) not null,
  unit_wing varchar(50) not null default 'Tactical Field',
  status varchar(50) not null default 'ACTIVE',
  nin_number varchar(11) unique,
  nin_verified boolean not null default false,
  enlistment_date date not null,
  clearance_id varchar(30) not null default ('CLR-' || upper(substr(md5(random()::text),1,8))),
  emergency_contact text,
  guarantor text,
  avatar_url text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.personnel to authenticated;
grant all on public.personnel to service_role;
alter table public.personnel enable row level security;
create policy "staff read personnel" on public.personnel for select to authenticated using (public.can_access_state(auth.uid(), state_command));
create policy "staff write personnel" on public.personnel for insert to authenticated with check (public.can_access_state(auth.uid(), state_command) and not public.has_role(auth.uid(),'desk_officer') or public.has_role(auth.uid(),'super_admin'));
create policy "staff update personnel" on public.personnel for update to authenticated using (public.has_role(auth.uid(),'super_admin') or (public.has_role(auth.uid(),'state_commander') and public.can_access_state(auth.uid(), state_command)));
create policy "admin delete personnel" on public.personnel for delete to authenticated using (public.has_role(auth.uid(),'super_admin'));

-- APPLICATIONS
create table public.recruitment_applications (
  id uuid primary key default gen_random_uuid(),
  application_ref varchar(30) unique not null,
  full_name varchar(250) not null,
  email text not null,
  phone text not null,
  nin varchar(11) not null,
  date_of_birth date not null,
  gender text not null,
  height_m numeric(3,2) not null,
  category varchar(50) not null,
  state_of_origin varchar(100) not null,
  lga text not null,
  education text not null,
  olevel_credits int not null default 0,
  medical_notes text,
  guarantor_name text not null,
  guarantor_phone text not null,
  traditional_ruler text not null,
  documents jsonb not null default '[]'::jsonb,
  eligibility_score int not null default 0,
  guarantor_status varchar(50) not null default 'PENDING_VERIFICATION',
  vetting_status varchar(50) not null default 'UNDER_REVIEW',
  created_at timestamptz not null default now()
);
grant select, update on public.recruitment_applications to authenticated;
grant all on public.recruitment_applications to service_role;
alter table public.recruitment_applications enable row level security;
create policy "staff read apps" on public.recruitment_applications for select to authenticated using (public.can_access_state(auth.uid(), state_of_origin));
create policy "staff update apps" on public.recruitment_applications for update to authenticated using (public.can_access_state(auth.uid(), state_of_origin));

-- TIPS
create table public.intelligence_tips (
  id uuid primary key default gen_random_uuid(),
  tracking_code varchar(30) unique not null,
  category varchar(100) not null,
  threat_level varchar(20) not null default 'MEDIUM',
  state varchar(100) not null,
  lga text not null,
  landmark text,
  description text not null,
  attachments jsonb not null default '[]'::jsonb,
  status varchar(50) not null default 'NEW',
  field_report text,
  created_at timestamptz not null default now()
);
grant select, update on public.intelligence_tips to authenticated;
grant all on public.intelligence_tips to service_role;
alter table public.intelligence_tips enable row level security;
create policy "staff read tips" on public.intelligence_tips for select to authenticated using (public.can_access_state(auth.uid(), state));
create policy "staff update tips" on public.intelligence_tips for update to authenticated using (public.can_access_state(auth.uid(), state));

-- AUDIT
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_email text,
  action text not null,
  target text,
  created_at timestamptz not null default now()
);
grant select, insert on public.audit_log to authenticated;
grant all on public.audit_log to service_role;
alter table public.audit_log enable row level security;
create policy "staff insert audit" on public.audit_log for insert to authenticated with check (public.is_staff(auth.uid()) and actor_id = auth.uid());
create policy "admin read audit" on public.audit_log for select to authenticated using (public.has_role(auth.uid(),'super_admin'));

create table public.verification_logs (
  id uuid primary key default gen_random_uuid(),
  service_number text not null,
  found boolean not null,
  created_at timestamptz not null default now()
);
grant select on public.verification_logs to authenticated;
grant all on public.verification_logs to service_role;
alter table public.verification_logs enable row level security;
create policy "staff read vlogs" on public.verification_logs for select to authenticated using (public.is_staff(auth.uid()));

-- PUBLIC RPCs
create or replace function public.verify_personnel(_service_number text)
returns table (service_number text, full_name text, rank text, state_command text, lga_unit text, status text, enlistment_date date, clearance_id text)
language plpgsql security definer set search_path = public as $$
declare n text := upper(trim(_service_number));
begin
  if length(n) < 4 or length(n) > 20 then return; end if;
  insert into public.verification_logs(service_number, found)
    values (n, exists(select 1 from public.personnel p where p.service_number = n));
  return query select p.service_number::text, p.full_name::text, p.rank::text, p.state_command::text, p.lga_unit::text, p.status::text, p.enlistment_date, p.clearance_id::text
    from public.personnel p where p.service_number = n;
end $$;
grant execute on function public.verify_personnel(text) to anon, authenticated;

create or replace function public.submit_tip(_category text, _state text, _lga text, _landmark text, _description text, _attachments jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare code text := 'TIP-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,4)) || '-' || upper(substr(md5(random()::text),1,6));
  lvl text := case when _category in ('Infiltration/Insurgency','Kidnapping Risk','Illegal Arms Trade') then 'CRITICAL'
                   when _category in ('Sabotage','Civil Unrest') then 'ELEVATED' else 'LOW' end;
begin
  if length(coalesce(_description,'')) < 20 or length(_description) > 5000 then raise exception 'Invalid details'; end if;
  if length(coalesce(_state,'')) = 0 or length(coalesce(_lga,'')) = 0 or length(coalesce(_category,'')) = 0 then raise exception 'Missing fields'; end if;
  insert into public.intelligence_tips(tracking_code, category, threat_level, state, lga, landmark, description, attachments)
    values (code, left(_category,100), lvl, left(_state,100), left(_lga,100), left(_landmark,300), _description, coalesce(_attachments,'[]'::jsonb));
  return code;
end $$;
grant execute on function public.submit_tip(text,text,text,text,text,jsonb) to anon, authenticated;

create or replace function public.tip_status(_code text)
returns table (tracking_code text, status text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select t.tracking_code::text, t.status::text, t.created_at from public.intelligence_tips t where t.tracking_code = upper(trim(_code))
$$;
grant execute on function public.tip_status(text) to anon, authenticated;

create or replace function public.submit_application(_data jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare ref text := 'CJTS-APP-2026-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,6));
  age int; score int := 0; cat text := _data->>'category'; h numeric := (_data->>'height_m')::numeric; g text := _data->>'gender';
begin
  if cat not in ('GENERAL_ENLISTMENT','DSSC') then raise exception 'Invalid category'; end if;
  if (_data->>'nin') !~ '^[0-9]{11}$' then raise exception 'Invalid NIN'; end if;
  age := date_part('year', age((_data->>'date_of_birth')::date));
  if age between 18 and (case when cat='DSSC' then 30 else 28 end) then score := score + 25; end if;
  if (g='Male' and h >= 1.68) or (g='Female' and h >= 1.62) then score := score + 25; end if;
  if coalesce((_data->>'olevel_credits')::int,0) >= 5 then score := score + 25; end if;
  if length(coalesce(_data->>'traditional_ruler','')) > 2 then score := score + 25; end if;
  insert into public.recruitment_applications(application_ref, full_name, email, phone, nin, date_of_birth, gender, height_m, category, state_of_origin, lga, education, olevel_credits, medical_notes, guarantor_name, guarantor_phone, traditional_ruler, documents, eligibility_score)
  values (ref, left(_data->>'full_name',250), left(_data->>'email',255), left(_data->>'phone',20), _data->>'nin', (_data->>'date_of_birth')::date, g, h, cat,
    left(_data->>'state_of_origin',100), left(_data->>'lga',100), left(_data->>'education',100), coalesce((_data->>'olevel_credits')::int,0), left(_data->>'medical_notes',2000),
    left(_data->>'guarantor_name',250), left(_data->>'guarantor_phone',20), left(_data->>'traditional_ruler',250), coalesce(_data->'documents','[]'::jsonb), score);
  return ref;
end $$;
grant execute on function public.submit_application(jsonb) to anon, authenticated;

create or replace function public.application_status(_ref text, _nin text)
returns table (application_ref text, full_name text, category text, vetting_status text, guarantor_status text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select a.application_ref::text, a.full_name::text, a.category::text, a.vetting_status::text, a.guarantor_status::text, a.created_at
  from public.recruitment_applications a where a.application_ref = upper(trim(_ref)) and a.nin = trim(_nin)
$$;
grant execute on function public.application_status(text,text) to anon, authenticated;

-- SEED
insert into public.personnel (service_number, full_name, rank, state_command, lga_unit, unit_wing, status, nin_number, nin_verified, enlistment_date, clearance_id, emergency_contact, guarantor) values
('CJTS-2026-8942','Ibrahim Musa Galadima','Superintendent','Borno','Maiduguri','Tactical Field','ACTIVE','12345678901',true,'2019-03-14','CLR-7F2A91C4','Aisha Galadima · 0803 000 1122','Alh. Bukar Kyari'),
('CJTS-2026-1150','Chioma Okafor','Field Officer I','Lagos','Ikeja','Intelligence','ACTIVE','23456789012',true,'2021-07-02','CLR-3B88D10E','Emeka Okafor · 0805 111 2233','Chief Obi Nnaji'),
('CJTS-2026-0417','Yakubu Danjuma','Commandant','FCT HQ','AMAC','Provost','ACTIVE','34567890123',true,'2014-01-20','CLR-A1C0FF22','Hauwa Danjuma · 0809 222 3344','HRH Emir of Abaji'),
('CJTS-2026-3321','Abdullahi Sani','Field Officer II','Kaduna','Zaria','Logistics','SUSPENDED','45678901234',true,'2022-11-11','CLR-99E0B7A3','Fatima Sani · 0802 333 4455','Mallam Sani Idris'),
('CJTS-2026-7788','Grace Adebayo','Deputy Superintendent','Lagos','Surulere','Intelligence','ACTIVE','56789012345',false,'2018-05-09','CLR-12D4E5F6','Tunde Adebayo · 0806 444 5566','Oba Adeyemi'),
('CJTS-2026-2049','Musa Bukar','Field Officer I','Borno','Konduga','Tactical Field','DISCHARGED','67890123456',true,'2016-09-30','CLR-5C6D7E8F','Zara Bukar · 0807 555 6677','Lawan Konduga');

insert into public.intelligence_tips (tracking_code, category, threat_level, state, lga, landmark, description, status) values
('TIP-8A2C-41F0D2','Kidnapping Risk','CRITICAL','Kaduna','Birnin Gwari','Old motor park','Suspicious group of armed men seen camping near the forest edge at night for three consecutive days.','NEW'),
('TIP-B71E-9C33A0','Vandalism','LOW','Lagos','Ikorodu','Pipeline corridor B','Persons seen tampering with pipeline right-of-way markers at dawn.','DISPATCHED'),
('TIP-C0FF-12AB77','Illegal Arms Trade','CRITICAL','Borno','Bama','Weekly market','Unusual sale of concealed items in sacks; buyers arriving on motorcycles from outside the community.','NEW'),
('TIP-D3A9-55E104','Civil Unrest','ELEVATED','FCT HQ','Bwari','Junction roundabout','Flyers circulating calling for a violent protest this weekend.','RESOLVED');

insert into public.recruitment_applications (application_ref, full_name, email, phone, nin, date_of_birth, gender, height_m, category, state_of_origin, lga, education, olevel_credits, guarantor_name, guarantor_phone, traditional_ruler, eligibility_score) values
('CJTS-APP-2026-A1B2C3','Usman Bello','usman.bello@example.com','08030000001','11122233344','2002-04-10','Male',1.75,'GENERAL_ENLISTMENT','Kano','Nassarawa','SSCE',6,'Alh. Bello Usman','08030000002','Emir of Kano',100),
('CJTS-APP-2026-D4E5F6','Dr. Amaka Nwosu','amaka.nwosu@example.com','08030000003','22233344455','1997-08-22','Female',1.65,'DSSC','Enugu','Nsukka','MBBS',8,'Prof. Nwosu','08030000004','Igwe of Nsukka',100),
('CJTS-APP-2026-G7H8I9','Samuel Okon','samuel.okon@example.com','08030000005','33344455566','1994-02-01','Male',1.66,'GENERAL_ENLISTMENT','Lagos','Epe','SSCE',4,'Mr. Okon','08030000006','',25);
