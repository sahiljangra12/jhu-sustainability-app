-- Green Jays 2.0 database upgrade. Additive and safe to run again. Undo with 002_rollback.sql.
-- Run after schema.sql. Nothing in version 1 is dropped: old rows, log_entry() and column names all stay.
begin;

create table if not exists public.app_settings (id boolean primary key default true check (id), min_cohort int not null default 10 check (min_cohort >= 5), retention_months int not null default 25 check (retention_months between 1 and 120));
insert into public.app_settings default values on conflict do nothing;
alter table public.app_settings enable row level security; revoke all on public.app_settings from anon, authenticated;

alter table public.entries add column if not exists baseline text not null default '';
alter table public.entries add column if not exists people int not null default 2;
alter table public.entries add column if not exists actual_kg numeric(9,4);
alter table public.entries add column if not exists baseline_kg numeric(9,4);
alter table public.entries add column if not exists saved_kg numeric(9,4);
alter table public.entries add column if not exists method text not null default '1';
alter table public.entries add column if not exists client_id uuid;
alter table public.entries add column if not exists inserted_at timestamptz not null default now();
create unique index if not exists entries_client_idx on public.entries (device, client_id) where client_id is not null;
create index if not exists entries_device_inserted_idx on public.entries (device, inserted_at);

-- One copy of the factors on the server. tests/db.mjs checks them against lab/factors.js.
create or replace function public.gj_trip_kg(p_mode text, p_miles numeric, p_people int) returns numeric language sql immutable set search_path = pg_catalog as $$
  select p_miles * case p_mode when 'walk' then 0 when 'bike' then 0
    when 'car' then 0.297 + 0.0059*28/1000 + 0.0053*265/1000 when 'suv' then 0.394 + 0.0109*28/1000 + 0.0088*265/1000
    when 'carpool' then (0.297 + 0.0059*28/1000 + 0.0053*265/1000) / p_people
    when 'shuttle' then 0.066 + 0.0046*28/1000 + 0.0019*265/1000 when 'transit' then 0.066 + 0.0046*28/1000 + 0.0019*265/1000 when 'circ' then 0.066 + 0.0046*28/1000 + 0.0019*265/1000
    when 'rail' then 0.093 + 0.0075*28/1000 + 0.0010*265/1000 end $$;
create or replace function public.gj_meal_kg(p_food text) returns numeric language sql immutable set search_path = pg_catalog as $$
  select 0.25 * case p_food when 'beef' then 25 when 'lamb' then 20 when 'cheese' then 8.4 when 'pork' then 6.5 when 'chicken' then 4.3 when 'eggs' then 3.8 when 'fish' then 3.5 when 'tofu' then 1.6 when 'nuts' then 0.8 when 'beans' then 0.65 when 'peas' then 0.4 end $$;

-- Write path 2. Same entry sent twice returns the same id. The limit counts when rows arrive, so back-dating cannot dodge it.
create or replace function public.log_entry_v2(p_device uuid, p_client uuid, p_building text, p_kind text, p_detail text, p_baseline text default '', p_miles numeric default 0, p_people int default 2, p_dept text default '', p_auto boolean default false, p_at timestamptz default now())
returns bigint language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id bigint; v_a numeric; v_b numeric; v_at timestamptz := least(now(), greatest(coalesce(p_at, now()), now() - interval '7 days'));
begin
  if p_device is null or p_client is null then raise exception 'bad id'; end if;
  if p_building is null or char_length(trim(p_building)) not between 1 and 80 then raise exception 'bad building'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_device::text, 0));
  select id into v_id from entries where device = p_device and client_id = p_client; if found then return v_id; end if;
  if (select count(*) from entries where device = p_device and inserted_at > now() - interval '1 day') >= 40 then raise exception 'daily limit reached'; end if;
  p_baseline := coalesce(p_baseline, '');
  if p_kind = 'trip' then
    if p_miles is null or p_miles = 'NaN'::numeric or p_miles <= 0 or p_miles > 100 then raise exception 'bad miles'; end if;
    if p_people is null or p_people not between 2 and 8 then raise exception 'bad people'; end if;
    v_a := gj_trip_kg(p_detail, p_miles, p_people); if v_a is null then raise exception 'bad mode'; end if;
    if p_baseline = 'same' then v_b := v_a; elsif p_baseline <> '' then v_b := gj_trip_kg(p_baseline, p_miles, 2); if v_b is null then raise exception 'bad baseline'; end if; end if;
  elsif p_kind = 'meal' then p_miles := 0;
    v_a := gj_meal_kg(p_detail); if v_a is null then raise exception 'bad meal'; end if;
    if p_baseline = 'same' then v_b := v_a; elsif p_baseline <> '' then v_b := gj_meal_kg(p_baseline); if v_b is null then raise exception 'bad baseline'; end if; end if;
  elsif p_kind = 'habit' then p_miles := 0; p_baseline := '';
    if p_detail is null or p_detail not in ('cup','compost','sort','ffa','lights','used','bag','event') then raise exception 'bad habit'; end if;
  else raise exception 'bad kind'; end if;
  insert into entries (device, client_id, building, dept, auto, kind, detail, miles, kg, created_at, baseline, people, actual_kg, baseline_kg, saved_kg, method)
  values (p_device, p_client, trim(p_building), left(trim(coalesce(p_dept,'')), 80), coalesce(p_auto,false), p_kind, p_detail, round(p_miles,2), 0, v_at, p_baseline, coalesce(p_people,2), v_a, v_b, v_b - v_a, '2.0.0') returning id into v_id;
  return v_id;
end $$;

-- Leave: one device erases everything it ever shared.
create or replace function public.delete_device(p_device uuid) returns int language plpgsql security definer set search_path = public, pg_temp as $$ declare n int; begin delete from entries where device = p_device; get diagnostics n = row_count; return n; end $$;
-- Retention: run monthly with the service role or pg_cron.
create or replace function public.purge_old_entries() returns int language plpgsql security definer set search_path = public, pg_temp as $$ declare n int; begin delete from entries where created_at < now() - make_interval(months => (select retention_months from app_settings)); get diagnostics n = row_count; return n; end $$;
revoke all on function public.log_entry_v2(uuid,uuid,text,text,text,text,numeric,int,text,boolean,timestamptz), public.delete_device(uuid), public.purge_old_entries() from public, anon, authenticated;
grant execute on function public.log_entry_v2(uuid,uuid,text,text,text,text,numeric,int,text,boolean,timestamptz), public.delete_device(uuid) to anon;

-- Totals. A group shows only when enough different devices contributed. Counts of people are rounded down to 5.
-- If exactly one group would be hidden, the smallest visible one is hidden too, so it cannot be found by subtraction.
-- Version 1 rows stay in the table but claim no saving here, because version 1 assumed every trip replaced a car.
create or replace function public.gj_group_totals(p_by text) returns table (name text, actions_7d bigint, kg_7d numeric, people_7d bigint, actions_q bigint, kg_q numeric, people_q bigint, actions_all bigint, kg_all numeric)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare k int := (select min_cohort from app_settings);
begin
  if p_by not in ('building','dept') then raise exception 'bad group'; end if;
  return query with e as (select case p_by when 'building' then x.building else x.dept end g, x.device, coalesce(x.saved_kg,0) s, x.created_at c from entries x),
  t as (select g, count(distinct device) n, count(distinct device) filter (where c >= date_trunc('week', now()) - interval '7 days' and c < date_trunc('week', now())) nw, count(distinct device) filter (where c >= date_trunc('quarter', now())) nq,
     count(*) filter (where c >= date_trunc('week', now()) - interval '7 days' and c < date_trunc('week', now())) aw, sum(s) filter (where c >= date_trunc('week', now()) - interval '7 days' and c < date_trunc('week', now())) sw, count(*) filter (where c >= date_trunc('quarter', now())) aq, sum(s) filter (where c >= date_trunc('quarter', now())) sq, count(*) aa, sum(s) sa from e where g <> '' group by g),
  r as (select t.*, count(*) filter (where n < k) over () hid, row_number() over (order by (n >= k) desc, n, g) rk from t),
  w as (select r.*, count(*) filter (where nw < k and nw > 0) over () hw, count(*) filter (where nq < k and nq > 0) over () hq, row_number() over (order by (nw >= k) desc, nw, g) rw, row_number() over (order by (nq >= k) desc, nq, g) rq from r)
  select g, case when nw >= k and not (hw = 1 and rw = 1) then aw end, case when nw >= k and not (hw = 1 and rw = 1) then round(sw,1) end, case when nw >= k and not (hw = 1 and rw = 1) then nw/5*5 end,
         case when nq >= k and not (hq = 1 and rq = 1) then aq end, case when nq >= k and not (hq = 1 and rq = 1) then round(sq,1) end, case when nq >= k and not (hq = 1 and rq = 1) then nq/5*5 end, aa, round(sa,1)
  from w where n >= k and not (hid = 1 and rk = 1);
end $$;
revoke all on function public.gj_group_totals(text) from public, anon, authenticated;

-- "Week" is the last full Monday-to-Sunday week, so two visits an hour apart cannot reveal one person's new entry.
create or replace view public.safe_building_totals as select name as building, actions_7d, kg_7d, people_7d, actions_q, kg_q, people_q, actions_all, kg_all from public.gj_group_totals('building');
create or replace view public.safe_dept_totals as select name as dept, actions_7d, kg_7d, people_7d, actions_q, kg_q, people_q, actions_all, kg_all from public.gj_group_totals('dept');
create or replace view public.safe_campus_totals as
with k as (select min_cohort k from public.app_settings), w as (select count(*) a, sum(coalesce(saved_kg,0)) s, count(distinct device) n from public.entries where created_at >= date_trunc('week', now()) - interval '7 days' and created_at < date_trunc('week', now())), q as (select count(*) a, sum(coalesce(saved_kg,0)) s, count(distinct device) n from public.entries where created_at >= date_trunc('quarter', now()))
select case when w.n >= k then w.a end actions_7d, case when w.n >= k then round(w.s,1) end kg_7d, case when w.n >= k then w.n/5*5 end people_7d, case when q.n >= k then q.a end actions_q, case when q.n >= k then round(q.s,1) end kg_q, case when q.n >= k then q.n/5*5 end people_q from k, w, q;
create or replace view public.safe_quarterly_actions as
select quarter, kind, detail, actions, round(kg,1) as saved_kg, n/5*5 as participants from (select to_char(created_at,'YYYY"-Q"Q') quarter, kind, detail, count(*) actions, sum(coalesce(saved_kg,0)) kg, count(distinct device) n from public.entries where created_at < date_trunc('quarter', now()) group by 1,2,3) t where n >= (select min_cohort from public.app_settings);
create or replace view public.safe_quarterly_campus as select quarter, a as actions, round(s,1) as saved_kg, round(m,1) as miles, n/5*5 as participants, b as buildings, trips, meals, habits from (select to_char(created_at,'YYYY"-Q"Q') quarter, count(*) a, sum(coalesce(saved_kg,0)) s, sum(miles) m, count(distinct device) n, count(distinct building) b, count(*) filter (where kind='trip') trips, count(*) filter (where kind='meal') meals, count(*) filter (where kind='habit') habits from public.entries where created_at < date_trunc('quarter', now()) group by 1) t where n >= (select min_cohort from public.app_settings);
create or replace view public.safe_quarterly_groups as
with k as (select min_cohort k from public.app_settings), g as (select to_char(created_at,'YYYY"-Q"Q') quarter, x.by, x.name, count(*) a, sum(coalesce(saved_kg,0)) s, sum(miles) m, count(distinct device) n from public.entries e cross join lateral (values ('building', e.building), ('dept', e.dept)) x(by, name) where x.name <> '' and created_at < date_trunc('quarter', now()) group by 1,2,3), r as (select g.*, k.k, count(*) filter (where n < k.k) over (partition by quarter, by) hid, row_number() over (partition by quarter, by order by (n >= k.k) desc, n, name) rk from g, k)
select quarter, by, name, a as actions, round(s,1) as saved_kg, round(m,1) as miles, n/5*5 as participants from r where n >= k and not (hid = 1 and rk = 1);
-- anon loses the raw version 1 views (they had no server-side threshold) and gets the safe ones
revoke all on public.building_totals, public.dept_totals, public.campus_totals, public.quarterly_breakdown, public.quarterly_buildings, public.quarterly_campus, public.quarterly_depts, public.daily_totals, public.building_daily from anon, authenticated;
grant select on public.safe_building_totals, public.safe_dept_totals, public.safe_campus_totals, public.safe_quarterly_actions, public.safe_quarterly_campus, public.safe_quarterly_groups to anon, authenticated;
grant execute on function public.gj_group_totals(text) to anon, authenticated;

-- Institutional side: closed to the public, opened only to people listed in org_members, checked by the database itself.
create table if not exists public.org_members (user_id uuid primary key, role text not null check (role in ('viewer','analyst','admin')), added_at timestamptz not null default now());
create table if not exists public.building_meters (id bigint generated always as identity primary key, building text not null, month date not null check (extract(day from month) = 1), kwh numeric check (kwh >= 0), therms numeric check (therms >= 0), gallons numeric check (gallons >= 0), sqft numeric check (sqft > 0), source text not null, added_by uuid not null default auth.uid(), added_at timestamptz not null default now(), unique (building, month));
-- Research side: its own schema. Consent and observations use a study code, never the app's device code.
create schema if not exists research;
create table if not exists research.studies (id uuid primary key default gen_random_uuid(), title text not null, irb_ref text not null default '', status text not null default 'planning' check (status in ('planning','approved','closed')), created_by uuid not null default auth.uid(), check (status = 'planning' or char_length(irb_ref) > 3));
create table if not exists research.consents (study uuid not null references research.studies on delete cascade, code uuid not null, version text not null, given_at timestamptz not null default now(), withdrawn_at timestamptz, primary key (study, code));
create table if not exists research.observations (id bigint generated always as identity primary key, study uuid not null, code uuid not null, measure text not null, value numeric, unit text not null, at date not null, foreign key (study, code) references research.consents on delete cascade);
create or replace function public.has_role(p_min text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$ select exists (select 1 from org_members where user_id = auth.uid() and array_position(array['viewer','analyst','admin'], role) >= array_position(array['viewer','analyst','admin'], p_min)) $$;
revoke all on function public.has_role(text) from public, anon; grant execute on function public.has_role(text) to authenticated;
-- no observation can be stored for a study that is not approved or a person who has withdrawn; withdrawing erases their observations
create or replace function research.guard() returns trigger language plpgsql set search_path = research, pg_temp as $$ begin if (select status from studies where id = new.study) is distinct from 'approved' then raise exception 'study is not approved'; end if; if exists (select 1 from consents where study = new.study and code = new.code and withdrawn_at is not null) then raise exception 'consent withdrawn'; end if; return new; end $$;
create or replace function research.on_withdraw() returns trigger language plpgsql security definer set search_path = research, pg_temp as $$ begin if new.withdrawn_at is not null and old.withdrawn_at is null then delete from observations where study = new.study and code = new.code; end if; return new; end $$;
drop trigger if exists guard on research.observations; create trigger guard before insert or update on research.observations for each row execute function research.guard();
drop trigger if exists guard on research.consents; drop trigger if exists withdraw on research.consents; create trigger withdraw after update on research.consents for each row execute function research.on_withdraw();
do $$ declare t text; begin
  foreach t in array array['public.org_members','public.building_meters','research.studies','research.consents','research.observations'] loop execute format('alter table %s enable row level security', t); execute format('revoke all on %s from public, anon, authenticated', t); end loop; end $$;
grant usage on schema research to authenticated; revoke all on schema research from anon, public;
grant select on public.org_members to authenticated; grant select, insert, update on public.building_meters to authenticated; grant select, insert, update on research.studies, research.consents, research.observations to authenticated;
drop policy if exists p_read on public.org_members; create policy p_read on public.org_members for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));
drop policy if exists p_read on public.building_meters; create policy p_read on public.building_meters for select to authenticated using (public.has_role('viewer'));
drop policy if exists p_add on public.building_meters; create policy p_add on public.building_meters for insert to authenticated with check (public.has_role('analyst') and added_by = auth.uid());
drop policy if exists p_edit on public.building_meters; create policy p_edit on public.building_meters for update to authenticated using (public.has_role('analyst')) with check (public.has_role('analyst'));
do $$ declare t text; begin foreach t in array array['studies','consents','observations'] loop execute format('drop policy if exists p_read on research.%I', t); execute format('create policy p_read on research.%I for select to authenticated using (public.has_role(''analyst''))', t); execute format('drop policy if exists p_add on research.%I', t); execute format('create policy p_add on research.%I for insert to authenticated with check (public.has_role(''analyst''))', t); execute format('drop policy if exists p_edit on research.%I', t); execute format('create policy p_edit on research.%I for update to authenticated using (public.has_role(%L)) with check (public.has_role(%L))', t, case t when 'studies' then 'admin' else 'analyst' end, case t when 'studies' then 'admin' else 'analyst' end); end loop; end $$;
commit;
