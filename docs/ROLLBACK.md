# Rollback

Last version before 2.0: `9999ed548860f201d6e6eb4d0bb2c074b8cb523d`.

## The app

```
git checkout main
git revert -m 1 <merge commit>
git push
```

Phones pick up the old version on their next visit. `tests/offline.py` checks this, from 47 to 48 and back.

## A student's entries

Version 2 keeps an untouched copy of version 1 data as `greenjay.v1.bak`. Version 1 can read version 2 entries, so nothing is lost. To restore the copy exactly, run `GJ.rollback()` in the console **before** going back. Entries added after the upgrade are not in that copy.

## The database

Run `supabase/migrations/002_rollback.sql`. Version 1 rows stay. Version 2 columns and research tables are removed, so export them first.
