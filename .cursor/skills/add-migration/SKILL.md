---
name: add-migration
description: Use when changing the database schema. Never edit an existing file in supabase/migrations; add a new migration instead.
---

# Add a migration

When to use: any change to tables, policies, or database functions.

1. Do not edit a file that is already in `supabase/migrations`. The first file, `20261208120000_restaurants_and_menus.sql`, stays as it is.
2. Add `supabase/migrations/YYYYMMDDHHMMSS_short_name.sql`. Use a UTC timestamp so the new name sorts after the files already there.
3. Write SQL that can run once on a database that already ran the older files. Do not drop a table the app still uses.
4. Do not run the file against a hosted Supabase project yourself. Ask Dennis to paste it in the Supabase SQL Editor, or to run `supabase db push` if the CLI is already linked. Creating the project is the supabase-setup skill, and it needs Dennis.
5. `lib/menu-record.test.ts` reads the first migration and checks Row Level Security. If the new SQL changes those guarantees, add a test that reads the new file. Do not weaken the old test by editing the old file.
