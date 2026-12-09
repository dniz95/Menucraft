# Decisions

Short log of choices that later work should keep, unless a new entry replaces them.

## 2026-12-08 — Supabase store and owner sign-in

- **Env-var switch, JSON fallback.** `getMenuRepository()` uses Supabase only when both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Otherwise the JSON file stays, so the demo runs before a Supabase project exists.
- **Membership table with Row Level Security.** `restaurant_members` links an owner to each restaurant, so one account can hold several restaurants. Policies let guests read the public menu and let an owner read and write only their own rows.
- **Anon key and the user session.** The app does not use the service role key. That key skips Row Level Security. The anon key plus the signed-in user's session keeps the policies in force. The service role name is listed in `.env.example` so it is not pasted into client code later.
- **Supabase Auth, password or magic link.** Email and password and an email sign-in link both sign the owner in. Guests still open a menu without an account.
