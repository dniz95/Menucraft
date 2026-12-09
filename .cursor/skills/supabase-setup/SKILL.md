---
name: supabase-setup
description: Use when connecting Supabase, owner sign-in, or the switch between Supabase and the JSON file. Do not create the project or commit keys.
---

# Connect Supabase

When to use: Dennis asks to connect Supabase, or you need to know which store is active.

The human checklist is `docs/supabase-setup.md`. Follow it. Do not copy those steps into a pull request.

- `getMenuRepository()` is the only switch. It uses Supabase when both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Otherwise the JSON file stays and the dashboard stays open.
- Do not create the Supabase project. Do not paste real keys into git. `.env.local` is gitignored. `.env.example` stays blank.
- The app uses the anon key and the signed-in owner. Do not put the service role key in a `NEXT_PUBLIC_` variable. This app does not read that key.
- Schema changes go through `.cursor/skills/add-migration/SKILL.md`.
