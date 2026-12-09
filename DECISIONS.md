# Decisions

Short log of choices that later work should keep, unless a new entry replaces them.

## 2026-12-08 — Supabase store and owner sign-in

- **Env-var switch, JSON fallback.** `getMenuRepository()` uses Supabase only when both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Otherwise the JSON file stays, so the demo runs before a Supabase project exists.
- **Membership table with Row Level Security.** `restaurant_members` links an owner to each restaurant, so one account can hold several restaurants. Policies let guests read the public menu and let an owner read and write only their own rows.
- **Anon key and the user session.** The app does not use the service role key. That key skips Row Level Security. The anon key plus the signed-in user's session keeps the policies in force. The service role name is listed in `.env.example` so it is not pasted into client code later.
- **Supabase Auth, password or magic link.** Email and password and an email sign-in link both sign the owner in. Guests still open a menu without an account.

## 2026-12-09 — Agent rules stay short and testable

- **`AGENTS.md` is rules only.** Each rule names one behavior and what to do instead. Longer how-tos live in `.cursor/skills/`. Supabase setup points at `docs/supabase-setup.md`. Adding a migration and fixing a bug each have their own skill.
- **Migrations are append-only.** Do not edit a file already in `supabase/migrations`. Add a new timestamped file.
- **Secrets stay out of git.** Real values go in Cursor cloud environment settings or in `.env.local`. `.env.example` stays placeholders.

## 2026-12-09 — How agents split work

- **No overlapping parallel edits.** Agents run side by side only on files or layers that do not overlap.
- **Shared contract first.** One agent lands a shared contract, such as the menu schema or `getMenuRepository()`, before other agents build on it.
- **Small changes stay together.** One or two files stay with one agent. One task per conversation.
- **Bugs start from a reproduction.** Then hypotheses, logging, and a regression test. The steps are in `.cursor/skills/fix-bug/SKILL.md`.

## 2026-12-09 — Reviews, plans, and the cloud install

- **Task briefs and plans.** A task starts from `docs/agent-task-template.md`. Work with more than one part gets a plan in `docs/plans/`, copied from `docs/plans/TEMPLATE.md`.
- **Pull request checklist.** `.github/pull_request_template.md` asks for a plan match, tests and linters, no clashing edits, a full diff review, small commits, and evidence.
- **Cloud install script.** `scripts/cloud-agent-install.sh` runs `npm ci`. `.cursor/environment.json` calls that script when it is present, and `npm ci` otherwise, so a build of `main` still installs before this file is merged. `start` is empty. Agents start the dev server themselves when they need it.
- **The live environment is still the dashboard copy.** On 2026-12-09 that copy had no install command and did not point at a file in the repo. If a cloud run differs from local, check the script and the environment's MCP settings before changing app code.
- **Later, not in this change.** A comment-only security review on each pull request, a vulnerability scan before Stripe, and hooks that block committed secrets and run `npm audit`. Costs and what was confirmed are in `docs/plans/agent-setup.md`.
- **Models and connectors.** A stronger model for planning, a cheaper one for a task that already names its files. No effort above high. No fast mode unless the task is urgent. Name files and errors in the prompt, and check current evals because rankings change. GitHub is the connector for now. Supabase or Stripe only when a step needs them, read-only first.
