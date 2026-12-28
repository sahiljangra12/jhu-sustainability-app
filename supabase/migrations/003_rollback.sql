-- Removes the pilot tables only. It refuses if any audit, consent or answer exists: export and get approval first.
begin;
do $$ begin if to_regclass('pilot.audits') is not null then if exists (select 1 from pilot.audits) or exists (select 1 from pilot.consents) or exists (select 1 from pilot.answers) then raise exception 'pilot data exists. Export it first, then empty the tables on purpose'; end if; end if; end $$;
drop schema if exists pilot cascade;
commit;
