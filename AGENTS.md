# MenuForge agent rules

MenuForge (this repo is Menucraft) is a real-time menu for independent restaurants. Product context and the roadmap are in `README.md`. Step-by-step how-tos are skills in `.cursor/skills/`.

Each rule is one behavior. Do the thing it names.

## Rules

1. **Menu data goes through one function.** Read and write menu data only by calling `getMenuRepository()` in `lib/repository.ts`. Do not add another path that reads or writes Supabase or the JSON file.

2. **Migrations are append-only.** Never edit an existing file in `supabase/migrations`. Add a new migration file instead. Follow `.cursor/skills/add-migration/SKILL.md`.

3. **Pull requests only.** Open a pull request for every change. Never push to `main`.

4. **No secrets in the repo.** Never commit a password, token, or real key. Put secrets in Cursor cloud environment settings, or in `.env.local` (gitignored). Leave `.env.example` as empty placeholders.

5. **No accounts, keys, or spend without Dennis.** Do not create an account, use a real key, or spend money unless Dennis has approved that exact step in this conversation.

6. **Parallel agents do not share files.** Run agents in parallel only when each one owns files or layers the others do not touch. If two tasks would edit the same file, finish one, then start the other.

7. **One agent writes the shared contract first.** When later work shares a contract, such as the menu schema or the `getMenuRepository()` interface, one agent lands that contract before any other agent builds on it.

8. **A one- or two-file change stays with one agent.** Do not split it across agents.

9. **One task per conversation.** Finish the current task, or hand it off, before starting a different task in the same conversation.

10. **Reproduce a bug before you patch it.** Follow `.cursor/skills/fix-bug/SKILL.md`: reproduction, then hypotheses, then logging, then a regression test.

11. **Start from the task brief.** Copy `docs/agent-task-template.md` at the start of a task. Fill in what changes, where it is, what to copy, and what is out of scope.

12. **Write a plan when there is more than one part.** Add `docs/plans/<short-name>.md` from `docs/plans/TEMPLATE.md` before editing. List the goal, the parts, the files each part owns, the order, and the checks.

13. **If cloud and local disagree, check setup first.** Compare `scripts/cloud-agent-install.sh` and `.cursor/environment.json` with the cloud environment's install command and its MCP settings before changing app code.

14. **Show evidence on the pull request.** Fill in `.github/pull_request_template.md`. Include test, lint, and build output. Attach a screenshot or video when the change is visible.
