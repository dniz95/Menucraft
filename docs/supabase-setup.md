# Connect MenuForge to Supabase

This is optional. If you skip it, the app keeps the menu in a JSON file on the computer running it, and the owner dashboard stays open with no sign-in. Nothing else breaks.

When you finish these steps, menus live in Supabase (a hosted Postgres database), an owner signs in with email, and one owner can have more than one restaurant. A guest can still open a menu without an account.

Do not create the project on someone else's behalf, and do not paste real keys into git. `.env.local` is gitignored. `.env.example` stays empty.

## What the database does

There are four tables:

- `restaurants` — the name, hours, and the public web address of each place
- `menu_categories` and `menu_items` — the menu
- `restaurant_members` — the link that says "this person owns this restaurant"

Row Level Security (RLS) is a Postgres feature that checks every read and write. The rules in the migration are:

- Anyone, signed in or not, can read the guest menu: the restaurant profile, categories that are not hidden, and dishes that are not hidden.
- Hidden categories and hidden dishes are visible only to an owner of that restaurant.
- The membership table is visible only to the person in that row. You cannot see who else owns a restaurant.
- Writes go through two database functions, `create_restaurant` and `save_menu`. Both refuse the change unless the signed-in user is an owner of that restaurant.

The app talks to Supabase with the anon key (a public key) and the owner's sign-in cookie. It does not use the service role key. The service role skips Row Level Security, so it must stay on the server and out of the browser.

## 1. Create a free project

1. Go to [supabase.com](https://supabase.com) and create an account.
2. Create a new project. The free tier is enough. Pick a database password and save it somewhere safe; the app does not need that password.
3. Wait until the project finishes provisioning.

## 2. Run the migration

The SQL file is `supabase/migrations/20261208120000_restaurants_and_menus.sql`.

Beginner path, in the Supabase website:

1. Open your project.
2. Open **SQL Editor**.
3. Click **New query**.
4. Paste the whole migration file.
5. Click **Run**. You should see success, not an error.

You only need to run it once. Running it again will say the tables already exist.

If you already use the Supabase CLI and have linked this project, `supabase db push` runs the same file. The SQL Editor is enough if you do not want the CLI.

## 3. Allow the sign-in redirect

1. In the Supabase project, open **Authentication** → **URL configuration**.
2. Set **Site URL** to `http://localhost:3000` while you are developing.
3. Add this **Redirect URL**: `http://localhost:3000/auth/callback`
4. Open **Authentication** → **Providers** and make sure **Email** is enabled.

Sign-up can require a confirmation email. That is the default. If you want a password sign-up to log you in immediately, turn off **Confirm email** under **Authentication** → **Providers** → **Email**. Magic links still need a mailbox you can open. Check spam if the message is slow, and look at **Authentication** → **Logs** if nothing arrives.

## 4. Copy the keys

1. Open **Project Settings** → **API** (or **API Keys**).
2. Copy the **Project URL**.
3. Copy the **anon** public key. It may also be labeled **publishable**.
4. Leave the **service_role** key on that page. You can copy it into `.env.local` if you want it recorded for later, but this version of the app does not read it. Never put it in a `NEXT_PUBLIC_` variable, and never commit it.

## 5. Put the keys in `.env.local`

From the repository root:

```bash
cp .env.example .env.local
```

Fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

`SUPABASE_SERVICE_ROLE_KEY` can stay blank.

Restart the dev server after saving the file. Next.js only reads env vars at startup.

```bash
npm run dev
```

## 6. Try it

1. Open [http://localhost:3000/login](http://localhost:3000/login).
2. Create an account with your email, or use **Email me a link**.
3. After you are signed in, create a restaurant. It starts with the sample dishes so the editor is not empty. The dishes get new ids, so a second restaurant does not collide with the first.
4. Edit a price. Open the guest menu from the dashboard. The guest page is `/menu/your-slug` and does not require sign-in.
5. Add a second restaurant from the dashboard and use the **Restaurant** menu to switch. Each one has its own dishes. Saving in one does not change the other.

The landing page shows the restaurant that was updated most recently. `/menu` does the same. A specific place is always `/menu/` plus its slug.

## 7. Turn it back off

Clear `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then restart the server. The app returns to the JSON file and the open dashboard. Data you saved in Supabase stays in Supabase. The two stores are not synced.

Both values must be set. If only one is set, the app stays on the JSON file.

## If something fails

| What you see | What to check |
| --- | --- |
| The dashboard is still open, with no sign-in | The URL or the anon key is blank, or the dev server was not restarted |
| "the menu tables are not there yet" | The migration has not been run, or it stopped halfway. Run the SQL file again only if the first run failed before creating tables |
| Sign-in email never arrives | Spam, Authentication logs, and the redirect URL `http://localhost:3000/auth/callback` |
| The link in the email opens an error | The redirect URL is missing from the allow list, or the link was already used |
| "Sign in to edit this restaurant" while you are signed in | The session cookie expired. Sign in again |
| A save says the menu changed | Two edits overlapped. Reload the dashboard and save once |

Deleting the auth user in the Supabase dashboard also deletes the restaurants that user created. Inviting staff, changing a public slug, and Supabase Realtime (replacing the current live-update bus) are not part of this step.
