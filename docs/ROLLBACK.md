# Rollback

## Version 3.0

Last version before it: `173641f20eaeb0c72939b244e766b7158f7404e7`.

```
git checkout main
git revert -m 1 <merge commit of the version 3 pull request>
git push
```

Before pushing, check that `CNAME` is unchanged. Student data is not touched by version 3: it adds one browser database, `greenjays-pilot`, and one key, `gj.learn`. Older versions ignore both. The database migration 003 was never run on a live project. If it is ever run, `003_rollback.sql` removes it and refuses while audits, consents or answers exist.

## Version 2.0

Last version before 2.0: `9999ed548860f201d6e6eb4d0bb2c074b8cb523d`.

## The app

```
git checkout main
git revert -m 1 d82348c
git push
```

Phones pick up the old version on their next visit. `tests/offline.py` checks this, from 47 to 48 and back.

## A student's entries

Version 2 keeps an untouched copy of version 1 data as `greenjay.v1.bak`. Version 1 can read version 2 entries, so nothing is lost. To restore the copy exactly, run `GJ.rollback()` in the console **before** going back. Entries added after the upgrade are not in that copy.

## The database

Run `supabase/migrations/002_rollback.sql`. Version 1 rows stay. Version 2 columns and research tables are removed, so export them first.
