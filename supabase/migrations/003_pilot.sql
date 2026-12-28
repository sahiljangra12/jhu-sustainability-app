-- Green Jays waste pilot tables. Additive, safe to run again, undone by 003_rollback.sql. Run after 002.
-- Not connected to the live site. Turning it on needs an approved study, a named data owner and real accounts.
-- Every rule below is enforced here, by the database. Hiding a button in the app is not access control.
begin;
create schema if not exists pilot; revoke all on schema pilot from public, anon; grant usage on schema pilot to authenticated;

-- who may do what in the pilot. Separate from public.org_members so campus dashboards and research stay apart
create table if not exists pilot.members (user_id uuid primary key, role text not null check (role in ('admin','supervisor','assistant','auditor','facilities','sustainability','reader')), added_at timestamptz not null default now(), revoked_at timestamptz);
create or replace function pilot.role() returns text language sql stable security definer set search_path = pilot, pg_temp as $$ select role from members where user_id = auth.uid() and revoked_at is null $$;
create or replace function pilot.is(variadic r text[]) returns boolean language sql stable security definer set search_path = pilot, pg_temp as $$ select coalesce(pilot.role() = any(r), false) $$;
revoke all on function pilot.role(), pilot.is(text[]) from public, anon; grant execute on function pilot.role(), pilot.is(text[]) to authenticated;

create table if not exists pilot.studies (id uuid primary key default gen_random_uuid(), title text not null check (char_length(title) between 3 and 200), status text not null default 'planning' check (status in ('planning','approved','closed')), irb_ref text not null default '', pi text not null default '', min_group int not null default 10 check (min_group >= 10), base_weeks int not null default 4 check (base_weeks > 0), message_weeks int not null default 6 check (message_weeks > 0), follow_weeks int not null default 2 check (follow_weeks >= 0), check (status = 'planning' or (char_length(irb_ref) > 3 and char_length(pi) > 2)));
create table if not exists pilot.stations (study uuid not null references pilot.studies, id text not null check (id ~ '^[A-Z0-9][A-Z0-9-]{1,23}$'), campus text not null, building text not null, floor text not null default '', place text not null, streams text[] not null check (cardinality(streams) > 0 and streams <@ array['mixed','paper','cont','compost','trash']), status text not null default 'Proposed' check (status in ('Proposed','Pending verification','Verified','Active','Temporarily unavailable','Retired')), verified_on date, verified_by text, lat numeric check (lat between 38 and 40), lon numeric check (lon between -78 and -76), geo_ok boolean not null default false, primary key (study, id), check (status not in ('Verified','Active') or (verified_on is not null and char_length(verified_by) > 1)));
-- the random draw can be added to, never changed
create table if not exists pilot.draws (id bigint generated always as identity primary key, study uuid not null references pilot.studies, seed bigint not null check (seed > 0), groups jsonb not null check (jsonb_typeof(groups) = 'object'), reason text not null default '', by uuid not null default auth.uid(), at timestamptz not null default now());
create table if not exists pilot.audits (id bigint generated always as identity primary key, study uuid not null, station text not null, week int not null check (week between 1 and 60), stream text not null, kind text not null default 'main' check (kind in ('main','repeat')), auditors uuid[] not null default '{}', gross_kg numeric check (gross_kg >= 0 and gross_kg < 1000), tare_kg numeric check (tare_kg >= 0), parts jsonb not null default '{}', scale_ok boolean not null default false, missing text check (missing in ('access','moved','staff','unsafe','empty','scale','closed','other')), status text not null default 'checked' check (status in ('checked','approved','rejected')), replaces bigint references pilot.audits, replaced boolean not null default false, by uuid not null default auth.uid(), approved_by uuid, at timestamptz not null default now(), foreign key (study, station) references pilot.stations,
  check ((missing is null) = (gross_kg is not null and tare_kg is not null)), check (missing is not null or (gross_kg >= tare_kg and gross_kg - tare_kg <= 60 and scale_ok and cardinality(auditors) = 2 and auditors[1] <> auditors[2])));
create unique index if not exists one_main_audit on pilot.audits (study, station, week, stream, kind) where not replaced and status <> 'rejected';
create table if not exists pilot.messages (id bigint generated always as identity primary key, study uuid not null, station text not null, week int not null check (week between 1 and 60), version int not null default 1, body text not null check (char_length(body) between 5 and 280), rule_version text not null, status text not null default 'review' check (status in ('review','approved','rejected','delivered')), channel text, delivered_at timestamptz, by uuid not null default auth.uid(), decided_by uuid, foreign key (study, station) references pilot.stations);
create table if not exists pilot.consents (study uuid not null references pilot.studies, code uuid not null, version text not null, adult boolean not null check (adult), given_at timestamptz not null default now(), withdrawn_at timestamptz, primary key (study, code));
create table if not exists pilot.answers (study uuid not null, code uuid not null, form text not null check (form in ('A','B')), item text not null, answer text not null, at date not null default current_date, primary key (study, code, form, item), foreign key (study, code) references pilot.consents on delete cascade);
create table if not exists pilot.issues (id bigint generated always as identity primary key, study uuid not null, station text not null, type text not null check (type in ('Maintenance','Stop-work','Incident','Access problem')), note text not null check (char_length(note) between 3 and 300), open boolean not null default true, by uuid not null default auth.uid(), at timestamptz not null default now(), foreign key (study, station) references pilot.stations);
create table if not exists pilot.history (id bigint generated always as identity primary key, at timestamptz not null default now(), who uuid, tbl text not null, op text not null, old jsonb, new jsonb);

-- history of every change; nobody can edit it through the API
create or replace function pilot.keep() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$ begin insert into history (who, tbl, op, old, new) values (auth.uid(), tg_table_name, tg_op, case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end); return null; end $$;
create or replace function pilot.frozen() returns trigger language plpgsql set search_path = pg_temp as $$ begin raise exception 'this record cannot be changed'; end $$;
-- weights: every part is a known kind, not negative, and together not above the sample
create or replace function pilot.audit_rules() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$
declare k text; v jsonb; total numeric := 0; net numeric; st stations; study_state text;
begin
  select status into study_state from studies where id = new.study; if study_state is distinct from 'approved' then raise exception 'study is not approved'; end if;
  select * into st from stations where study = new.study and id = new.station; if st.status not in ('Verified','Active') then raise exception 'station is not verified'; end if; if not new.stream = any(st.streams) then raise exception 'station does not have this stream'; end if;
  if tg_op = 'UPDATE' then
    if (new.study, new.station, new.week, new.stream, new.kind, new.auditors, new.gross_kg, new.tare_kg, new.parts, new.scale_ok, new.missing, new."by", new.at, new.replaces) is distinct from (old.study, old.station, old.week, old.stream, old.kind, old.auditors, old.gross_kg, old.tare_kg, old.parts, old.scale_ok, old.missing, old."by", old.at, old.replaces) then raise exception 'weights cannot be edited. Record a correction'; end if;
    if new.status = 'approved' and old.status <> 'approved' then if auth.uid() is null or auth.uid() = new."by" or auth.uid() = any(new.auditors) then raise exception 'a different person must approve'; end if; new.approved_by := auth.uid(); end if;
  else new.status := 'checked'; new.approved_by := null; new.replaced := false; new.by := auth.uid(); end if;
  if new.missing is null then net := new.gross_kg - new.tare_kg; for k, v in select * from jsonb_each(new.parts) loop if k not in ('foodpaper','food','film','plastic36','glass','foam','wrapper','ewaste','other') then raise exception 'unknown category'; end if; if jsonb_typeof(v) <> 'number' or (v#>>'{}')::numeric < 0 then raise exception 'bad weight'; end if; total := total + (v#>>'{}')::numeric; end loop; if total > net + greatest(0.05, 0.02 * net) then raise exception 'parts weigh more than the sample'; end if; elsif new.parts <> '{}'::jsonb then raise exception 'a missing audit has no weights'; end if;
  return new;
end $$;
-- a message can only belong to a station drawn for messages, and only an approved one can be delivered
create or replace function pilot.message_rules() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$
begin
  if (select status from studies where id = new.study) is distinct from 'approved' then raise exception 'study is not approved'; end if;
  if coalesce((select groups->>new.station from draws where study = new.study order by id desc limit 1), '0') <> '1' then raise exception 'comparison stations never get a message'; end if;
  if tg_op = 'INSERT' then new.status := 'review'; new.by := auth.uid(); new.delivered_at := null; new.decided_by := null; else
    if new.station <> old.station or new.study <> old.study then raise exception 'station cannot change'; end if;
    if new.body <> old.body then if old.status = 'delivered' then raise exception 'a delivered message cannot change'; end if; new.version := old.version + 1; new.status := 'review'; end if;
    if new.status = 'approved' and old.status <> 'approved' then if auth.uid() = new."by" then raise exception 'a different person must approve'; end if; new.decided_by := auth.uid(); end if;
    if new.status = 'delivered' and old.status not in ('approved','delivered') then raise exception 'approve the message first'; end if; if new.status = 'delivered' and old.status = 'approved' then new.delivered_at := now(); end if; end if;
  return new;
end $$;
create or replace function pilot.answer_rules() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$ begin if (select status from studies where id = new.study) is distinct from 'approved' then raise exception 'study is not approved'; end if; if exists (select 1 from consents where study = new.study and code = new.code and withdrawn_at is not null) then raise exception 'consent withdrawn'; end if; return new; end $$;
create or replace function pilot.withdraw() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$ begin if new.withdrawn_at is not null and old.withdrawn_at is null then delete from answers where study = new.study and code = new.code; end if; return null; end $$;
create or replace function pilot.consent_rules() returns trigger language plpgsql security definer set search_path = pilot, pg_temp as $$ begin if (select status from studies where id = new.study) is distinct from 'approved' then raise exception 'study is not approved'; end if; return new; end $$;
do $$ declare t text; begin foreach t in array array['members','studies','stations','draws','audits','messages','issues'] loop execute format('drop trigger if exists keep on pilot.%I', t); execute format('create trigger keep after insert or update or delete on pilot.%I for each row execute function pilot.keep()', t); end loop; end $$;
drop trigger if exists rules on pilot.audits; create trigger rules before insert or update on pilot.audits for each row execute function pilot.audit_rules();
drop trigger if exists rules on pilot.messages; create trigger rules before insert or update on pilot.messages for each row execute function pilot.message_rules();
drop trigger if exists rules on pilot.answers; create trigger rules before insert or update on pilot.answers for each row execute function pilot.answer_rules();
drop trigger if exists rules on pilot.consents; create trigger rules before insert on pilot.consents for each row execute function pilot.consent_rules();
drop trigger if exists gone on pilot.consents; create trigger gone after update on pilot.consents for each row execute function pilot.withdraw();
drop trigger if exists frozen on pilot.draws; create trigger frozen before update or delete on pilot.draws for each row execute function pilot.frozen();
drop trigger if exists frozen on pilot.history; create trigger frozen before update or delete on pilot.history for each row execute function pilot.frozen();

-- questionnaire results leave only as group averages. A lone hidden group hides the next smallest too
create or replace function pilot.quiz_summary(p_study uuid) returns table (form text, people bigint, answers bigint) language plpgsql stable security definer set search_path = pilot, pg_temp as $$ begin if not pilot.is('admin','supervisor','assistant','sustainability','reader') then raise exception 'not allowed'; end if; return query with g as (select a.form f, count(distinct a.code) n, count(*) c from answers a where a.study = p_study group by a.form), k as (select min_group m from studies where id = p_study), h as (select g.*, count(*) filter (where n < m) over () hid, row_number() over (order by (n >= m) desc, n) rk, m from g, k) select f, n/5*5, c from h where n >= m and not (hid = 1 and rk = 1); end $$;
revoke all on function pilot.quiz_summary(uuid) from public, anon; grant execute on function pilot.quiz_summary(uuid) to authenticated;

-- access: closed to everyone, then opened role by role
do $$ declare t text; begin foreach t in array array['members','studies','stations','draws','audits','messages','consents','answers','issues','history'] loop execute format('alter table pilot.%I enable row level security', t); execute format('revoke all on pilot.%I from public, anon, authenticated', t); end loop; end $$;
grant select on pilot.members, pilot.studies, pilot.stations, pilot.draws, pilot.audits, pilot.messages, pilot.issues, pilot.history to authenticated;
grant insert, update on pilot.members, pilot.studies, pilot.stations, pilot.audits, pilot.messages, pilot.issues to authenticated; grant insert on pilot.draws to authenticated;
do $$ declare r record; begin for r in select * from (values
  ('members','read','select','user_id = auth.uid() or pilot.is(''admin'')'), ('members','add','insert','pilot.is(''admin'')'), ('members','edit','update','pilot.is(''admin'')'),
  ('studies','read','select','pilot.role() is not null'), ('studies','add','insert','pilot.is(''admin'')'), ('studies','edit','update','pilot.is(''admin'')'),
  ('stations','read','select','pilot.role() is not null'), ('stations','add','insert','pilot.is(''admin'',''supervisor'',''assistant'',''facilities'')'), ('stations','edit','update','pilot.is(''admin'',''supervisor'',''facilities'')'),
  ('draws','read','select','pilot.is(''admin'',''supervisor'',''sustainability'')'), ('draws','add','insert','pilot.is(''admin'',''supervisor'')'),
  ('audits','read','select','pilot.is(''admin'',''supervisor'',''assistant'',''facilities'',''reader'') or by = auth.uid()'), ('audits','add','insert','pilot.is(''admin'',''supervisor'',''assistant'',''auditor'')'), ('audits','edit','update','pilot.is(''admin'',''supervisor'',''facilities'')'),
  ('messages','read','select','pilot.is(''admin'',''supervisor'',''sustainability'')'), ('messages','add','insert','pilot.is(''admin'',''supervisor'',''sustainability'')'), ('messages','edit','update','pilot.is(''admin'',''supervisor'',''sustainability'')'),
  ('issues','read','select','pilot.role() is not null'), ('issues','add','insert','pilot.role() is not null and not pilot.is(''reader'')'), ('issues','edit','update','pilot.is(''admin'',''supervisor'',''facilities'')'),
  ('history','read','select','pilot.is(''admin'',''supervisor'')')) v(t, n, op, cond) loop
  execute format('drop policy if exists p_%s on pilot.%I', r.n, r.t); execute format('create policy p_%s on pilot.%I for %s to authenticated %s', r.n, r.t, r.op, case r.op when 'insert' then 'with check (' || r.cond || ')' when 'update' then 'using (' || r.cond || ') with check (' || r.cond || ')' else 'using (' || r.cond || ')' end); end loop; end $$;
commit;
