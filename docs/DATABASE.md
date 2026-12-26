# Database

The app works fully without a database. A free Supabase project adds totals across devices.

## Files

| File | Use |
|---|---|
| `supabase/schema.sql` | Version 1 |
| `supabase/migrations/002_green_jays_2.sql` | Version 2. Only adds. Safe to run twice |
| `supabase/migrations/002_rollback.sql` | Removes version 2 and keeps version 1 rows |

## What version 2 adds

- Comparison, actual, baseline and method fields on entries. The server works out every number again.
- `log_entry_v2()`: the same entry sent twice is stored once. 40 a day per device, counted by arrival time.
- `safe_*` views: a group shows only with 10 or more people, and one group cannot be worked out by subtraction.
- `delete_device()` and `purge_old_entries()` (25 months).
- Roles (viewer, analyst, admin), building meters, and a separate `research` area where nothing can be stored unless the study is marked approved.

## Who can read what

Visitors with the public key can call the write functions and read the `safe_*` views. They cannot read any table. Roles are checked with row-level security. Never put a service-role key in this repository or in the app.

## Before running it on a real project

1. Take a backup.
2. Run it on a copy first. `node tests/db.mjs` does this on a temporary local database.
3. A person with owner rights runs it. The app never does.

It has **not** been run on a real Supabase project.
