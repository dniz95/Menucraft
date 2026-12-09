# Plan: agent setup

## Goal

Make later cloud-agent work on this repo easier to review. Docs and config only. No app behavior change. Merge after PR #1 (`cursor/supabase-auth-e6c7`).

## What this pull request does

1. `AGENTS.md` is mandatory rules only. Each rule is one behavior. Supabase setup and adding a migration moved to `.cursor/skills/`.
2. Task brief: `docs/agent-task-template.md`. Plan convention: copy `docs/plans/TEMPLATE.md` to `docs/plans/<short-name>.md`.
3. Pull request checklist: `.github/pull_request_template.md`.
4. Parallel-work rules live in `AGENTS.md`: no shared files, shared contract first, one agent for one or two files, one task per conversation.
5. Bug fixes: `.cursor/skills/fix-bug/SKILL.md` (reproduce, hypotheses, logging, regression test).
6. Cloud install: `scripts/cloud-agent-install.sh` and `.cursor/environment.json`.
7. This plan, including the proposals below.
8. Dated notes in `DECISIONS.md`.

## Parts

| Part | What it does | Files it owns | Check |
| --- | --- | --- | --- |
| Rules and skills | Short rules, how-tos moved out | `AGENTS.md`, `.cursor/rules/agents.mdc`, `.cursor/skills/` | Each rule names one behavior |
| Templates | Task brief, plan, PR checklist | `docs/agent-task-template.md`, `docs/plans/`, `.github/pull_request_template.md` | Headings match the list above |
| Cloud install | Install dependencies the same way every boot | `scripts/cloud-agent-install.sh`, `.cursor/environment.json` | Run the script twice, then lint, test, and build |

## Order

Rules, then templates, then the install script, then this plan and `DECISIONS.md`. No app files.

## Checks

`npm test`, `npm run lint`, and `npm run build`. No screenshot: nothing on screen changes.

## Proposed, not in this pull request

### Security review on each pull request, comment-only

Cursor Security Review (changelog, 23 Sep 2026) reads a pull request and posts one comment with exploitable issues. The changelog does not say it blocks the merge. Style and quality stay with Bugbot, which is a different product. Enable Security Review from the dashboard automations tab. It is Teams and Enterprise only, and it skips drafts. Cost: the team usage pool. Cursor has not published a per-review price. The launch trial was about 10 days, so treat those credits as gone. Not free.

Bugbot's published average is about $1.00–$1.50 a review. Do not turn Bugbot on as the security check.

### Vulnerability scan before Stripe goes live

Do this before Stripe, not now.

- Free on this public repo: GitHub Dependabot alerts, plus `npm audit`.
- Security Review, once enabled, also flags dependency changes that add known vulnerabilities. That is per pull request, not a calendar scan, and it is not free (see above).
- Cursor Automations can run on a schedule (`cursor.com/help/ai-features/cloud-agents`). A scheduled agent that runs `npm audit` uses normal Cloud Agent usage. Not free.
- A separate Cursor product named as a scheduled vulnerability scanner, with a published price, was not confirmed in this run.

### Hooks that block committed secrets and run npm audit

Not implemented. Confirmed from Cursor's cloud-agent help: Cloud Agents run command hooks in `.cursor/hooks.json`. Supported events include `beforeShellExecution` and `afterFileEdit`. Prompt-based hooks do not run in cloud agents. `~/.cursor/hooks.json` is not loaded there. The hook file itself is free. `npm audit` is free. GitHub secret scanning on this public repo is free. A hook that refuses a shell command is the confirmed shape. A hook that wraps `git commit` on its own, apart from the shell, was not confirmed. Enterprise team hooks are a separate switch and are not required for a file in the repo.

### Model guidance

- Use a stronger model to write the plan. Use a cheaper model to implement a task that already names the files.
- Do not set effort above high.
- Do not use fast mode unless the task is urgent.
- Name the file and the error in the prompt.
- Check current evals before picking a model. Rankings change.

### Connectors

- GitHub is connected now.
- Turn on Supabase or Stripe only when a step needs that service.
- Start read-only. Writing, creating a project, or charging a card waits for Dennis. That is the same rule as accounts, keys, and spend.
