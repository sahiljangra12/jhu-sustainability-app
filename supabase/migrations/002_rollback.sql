-- Undo 002_green_jays_2.sql. Version 1 rows and views are exactly as before.
-- Entries written by version 2 are removed, because version 1 cannot represent them. Export them first:
--   copy (select * from public.entries where method <> '1') to stdout csv header;
begin;
drop view if exists public.safe_building_totals, public.safe_dept_totals, public.safe_campus_totals, public.safe_quarterly_actions, public.safe_quarterly_campus, public.safe_quarterly_groups;
drop function if exists public.gj_group_totals(text), public.log_entry_v2(uuid,uuid,text,text,text,text,numeric,int,text,boolean,timestamptz), public.delete_device(uuid), public.purge_old_entries(), public.gj_trip_kg(text,numeric,int), public.gj_meal_kg(text);
drop schema if exists research cascade; drop table if exists public.building_meters; drop policy if exists p_read on public.org_members; drop function if exists public.has_role(text); drop table if exists public.org_members;
delete from public.entries where method <> '1'; drop index if exists public.entries_client_idx, public.entries_device_inserted_idx;
alter table public.entries drop column if exists baseline, drop column if exists people, drop column if exists actual_kg, drop column if exists baseline_kg, drop column if exists saved_kg, drop column if exists method, drop column if exists client_id, drop column if exists inserted_at;
drop table if exists public.app_settings;
grant select on public.dept_totals, public.quarterly_depts, public.building_daily, public.building_totals, public.campus_totals, public.quarterly_breakdown, public.quarterly_buildings, public.quarterly_campus, public.daily_totals to anon;
commit;
