-- Green Jays · Supabase schema
-- Paste this whole file into Supabase → SQL Editor → Run, once.
-- Students are anonymous: each device makes a random ID. No names, emails or locations are stored.
-- The raw table is closed to the public; the app writes only through log_entry() and
-- reads only the aggregate views below.

create table if not exists public.entries (
  id          bigint generated always as identity primary key,
  device      uuid        not null,
  building    text        not null check (char_length(building) between 1 and 80),
  dept        text        not null default '' check (char_length(dept) <= 80),
  auto        boolean     not null default false,
  kind        text        not null check (kind in ('trip','meal','habit')),
  detail      text        not null check (char_length(detail) between 1 and 40),
  miles       numeric(6,2) not null default 0 check (miles >= 0 and miles <= 100),
  kg          numeric(6,3) not null default 0 check (kg >= 0 and kg <= 10),
  created_at  timestamptz not null default now()
);
create index if not exists entries_created_idx on public.entries (created_at);
create index if not exists entries_building_idx on public.entries (building);
-- Upgrading an earlier install: add the new columns if missing.
alter table public.entries add column if not exists dept text not null default '';
alter table public.entries add column if not exists auto boolean not null default false;
create index if not exists entries_dept_idx on public.entries (dept);

alter table public.entries enable row level security;
revoke all on public.entries from anon, authenticated;

-- Write path: validates, recomputes kg on the server, limits each device to 40 entries a day.
-- p_at lets the app back-date an automatic routine entry by up to 7 days (never into the future).
drop function if exists public.log_entry(uuid, text, text, text, numeric);
drop function if exists public.log_entry(uuid, text, text, text, numeric, text, boolean);
create or replace function public.log_entry(p_device uuid, p_building text, p_kind text, p_detail text, p_miles numeric default 0, p_dept text default '', p_auto boolean default false, p_at timestamptz default now())
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kg numeric := 0;
  v_id bigint;
  v_today int;
  v_meal numeric;
  v_at timestamptz := least(now(), greatest(coalesce(p_at, now()), now() - interval '7 days'));
begin
  select count(*) into v_today from entries where device = p_device and created_at > now() - interval '1 day';
  if v_today >= 40 then raise exception 'daily limit reached'; end if;

  if p_kind = 'trip' then
    if p_detail not in ('walk','bike','shuttle','transit','circ','carpool','car') then raise exception 'bad mode'; end if;
    if p_miles is null or p_miles <= 0 or p_miles > 100 then raise exception 'bad miles'; end if;
    v_kg := case p_detail when 'car' then 0 when 'carpool' then p_miles * 0.40 / 2 else p_miles * 0.40 end;
  elsif p_kind = 'meal' then
    -- kg CO2e per 100 g protein (Poore & Nemecek 2018 medians, via Our World in Data); 25 g protein per meal
    v_meal := case p_detail when 'beef' then 25 when 'lamb' then 20 when 'cheese' then 8.4 when 'pork' then 6.5
      when 'chicken' then 4.3 when 'eggs' then 3.8 when 'fish' then 3.5 when 'tofu' then 1.6 when 'nuts' then 0.8
      when 'beans' then 0.65 when 'peas' then 0.4 else null end;
    if v_meal is null then raise exception 'bad meal'; end if;
    v_kg := greatest(0, (25 - v_meal) / 4);
    p_miles := 0;
  elsif p_kind = 'habit' then
    if p_detail not in ('cup','compost','sort','ffa','lights','used','bag','event') then raise exception 'bad habit'; end if;
    p_miles := 0;
  else
    raise exception 'bad kind';
  end if;

  insert into entries (device, building, dept, auto, kind, detail, miles, kg, created_at)
  values (p_device, left(trim(p_building), 80), left(trim(coalesce(p_dept,'')), 80), coalesce(p_auto,false), p_kind, p_detail, round(p_miles, 2), round(v_kg, 3), v_at)
  returning id into v_id;
  return v_id;
end $$;

-- Lets a device remove one of its own entries (it must know both the entry id and its own device id).
create or replace function public.delete_entry(p_device uuid, p_id bigint)
returns void language sql security definer set search_path = public
as $$ delete from entries where id = p_id and device = p_device; $$;

revoke all on function public.log_entry(uuid, text, text, text, numeric, text, boolean, timestamptz) from public;
revoke all on function public.delete_entry(uuid, bigint) from public;
grant execute on function public.log_entry(uuid, text, text, text, numeric, text, boolean, timestamptz) to anon;
grant execute on function public.delete_entry(uuid, bigint) to anon;

-- Read path: aggregates only. Device IDs never leave the database.
create or replace view public.building_totals as
select building,
  count(*) filter (where created_at > now() - interval '7 days')                    as actions_7d,
  coalesce(sum(kg) filter (where created_at > now() - interval '7 days'), 0)::numeric(10,2) as kg_7d,
  count(distinct device) filter (where created_at > now() - interval '7 days')      as people_7d,
  count(*) filter (where created_at >= date_trunc('quarter', now()))                as actions_q,
  coalesce(sum(kg) filter (where created_at >= date_trunc('quarter', now())), 0)::numeric(10,2) as kg_q,
  count(distinct device) filter (where created_at >= date_trunc('quarter', now()))  as people_q,
  count(*)                                                                         as actions_all,
  coalesce(sum(kg), 0)::numeric(10,2)                                              as kg_all
from entries group by building;

create or replace view public.campus_totals as
select
  count(*) filter (where created_at > now() - interval '7 days')                    as actions_7d,
  coalesce(sum(kg) filter (where created_at > now() - interval '7 days'), 0)::numeric(10,2) as kg_7d,
  count(distinct device) filter (where created_at > now() - interval '7 days')      as people_7d,
  count(*) filter (where created_at >= date_trunc('quarter', now()))                as actions_q,
  coalesce(sum(kg) filter (where created_at >= date_trunc('quarter', now())), 0)::numeric(10,2) as kg_q,
  count(distinct device) filter (where created_at >= date_trunc('quarter', now()))  as people_q,
  count(distinct building)                                                          as buildings
from entries;

-- One row per quarter × building × kind × detail, used for the published quarterly dataset.
create or replace view public.quarterly_breakdown as
select to_char(date_trunc('quarter', created_at), 'YYYY') || '-Q' || extract(quarter from created_at)::int as quarter,
  building, kind, detail,
  count(*)                      as actions,
  sum(miles)::numeric(12,2)     as miles,
  sum(kg)::numeric(12,2)        as kg_avoided,
  count(distinct device)        as participants
from entries group by 1,2,3,4;

-- Daily totals for charts (last 120 days).
create or replace view public.daily_totals as
select (created_at at time zone 'America/New_York')::date as day, count(*) as actions, sum(kg)::numeric(10,2) as kg
from entries where created_at > now() - interval '120 days' group by 1 order by 1;


-- Building-level and campus-level totals per quarter (distinct participants are counted correctly here).
create or replace view public.quarterly_buildings as
select to_char(date_trunc('quarter', created_at), 'YYYY') || '-Q' || extract(quarter from created_at)::int as quarter,
  building, count(*) as actions, sum(kg)::numeric(12,2) as kg_avoided, sum(miles)::numeric(12,2) as miles,
  count(distinct device) as participants
from entries group by 1,2;

create or replace view public.quarterly_campus as
select to_char(date_trunc('quarter', created_at), 'YYYY') || '-Q' || extract(quarter from created_at)::int as quarter,
  count(*) as actions, sum(kg)::numeric(12,2) as kg_avoided, sum(miles)::numeric(12,2) as miles,
  count(distinct device) as participants, count(distinct building) as buildings,
  count(*) filter (where kind='trip') as trips, count(*) filter (where kind='meal') as meals, count(*) filter (where kind='habit') as habits
from entries group by 1;

-- Department / school totals (same shape as building_totals).
create or replace view public.dept_totals as
select dept,
  count(*) filter (where created_at > now() - interval '7 days')                    as actions_7d,
  coalesce(sum(kg) filter (where created_at > now() - interval '7 days'), 0)::numeric(10,2) as kg_7d,
  count(distinct device) filter (where created_at > now() - interval '7 days')      as people_7d,
  count(*) filter (where created_at >= date_trunc('quarter', now()))                as actions_q,
  coalesce(sum(kg) filter (where created_at >= date_trunc('quarter', now())), 0)::numeric(10,2) as kg_q,
  count(distinct device) filter (where created_at >= date_trunc('quarter', now()))  as people_q,
  count(*)                                                                         as actions_all,
  coalesce(sum(kg), 0)::numeric(10,2)                                              as kg_all
from entries where dept <> '' group by dept;

create or replace view public.quarterly_depts as
select to_char(date_trunc('quarter', created_at), 'YYYY') || '-Q' || extract(quarter from created_at)::int as quarter,
  dept, count(*) as actions, sum(kg)::numeric(12,2) as kg_avoided, sum(miles)::numeric(12,2) as miles,
  count(distinct device) as participants
from entries where dept <> '' group by 1,2;

-- Daily totals per building, for widget sparklines (last 30 days).
create or replace view public.building_daily as
select building, (created_at at time zone 'America/New_York')::date as day, count(*) as actions, sum(kg)::numeric(10,2) as kg
from entries where created_at > now() - interval '30 days' group by 1,2;

grant select on public.dept_totals, public.quarterly_depts, public.building_daily to anon;
grant select on public.building_totals, public.campus_totals, public.quarterly_breakdown, public.quarterly_buildings, public.quarterly_campus, public.daily_totals to anon;

-- Small-group privacy: the app hides any building with fewer than 3 participants in a period.
