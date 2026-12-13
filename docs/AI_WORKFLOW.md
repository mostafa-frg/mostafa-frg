# AI workflow

Rules for both Claude Code accounts. The repository is public: never write secrets, tokens, cookies or private URLs here or anywhere in it.

## 1. Before starting (every session)
1. `git fetch origin` and read `git log origin/main -5`.
2. List open PRs: `gh api "repos/mostafa-frg/mostafa-frg/pulls?state=open" --jq '.[]|"#\(.number) \(.head.ref) \(.title)"'`.
3. List branches and look for ones the other account created recently. Never assume both accounts are on the same branch. Never overwrite or rebase the other account's unfinished work.
4. Read `AI_STATUS.md` and `AI_TASKS.md`. Check that nobody has claimed the task you are about to take.
5. Independent tasks go on separate feature branches off `main`. Conflicting changes are coordinated through GitHub (comments on the PR), not by overwriting.

## 2. While working
- Never work on `main`. One branch per task, named `feat/...`, `fix/...` or `docs/...`.
- Commit in logical groups. Commits end with the attribution lines the harness provides.
- Do not weaken security: keep the CSP (`script-src 'self'`, no inline script or style), PBKDF2 ITER 100000, noindex on auth and dashboard, nav and size budgets in `deploy-portfolio.yml`.
- Respect `prefers-reduced-motion`. No fake tools, dead buttons or placeholder sections.
- Tests: `node --test portfolio/tests/*.test.mjs` for the front end; the backend suite runs in CI (`backend-security`, `security-tests`, `validate`, `python`).
- Say what was tested automatically and what was only checked by eye. Do not claim something works if it was not tested.
- Shallow-clone caveat: `git rev-parse origin/<branch>` can be stale. Confirm a push with `git ls-remote origin refs/heads/<branch>`.

## 3. Merging and deploying
- Never merge or deploy without the owner's explicit approval for that PR, in the form "ادمج #NN وانشر". A vague "كمل" is not approval.
- Merging `portfolio/**` to `main` deploys to GitHub Pages. After any merge, poll Deploy platform, Deploy portfolio and Lab Checks until they finish, and report the result.
- Merge method: squash. A squash makes older branches conflict; rebuild them on the new `main` instead of resolving by hand.

## 4. Automatic handoff (end of every task)
Update all four files in `docs/`:
- `AI_STATUS.md`: what was completed, files modified, current branch and commit, tests performed with results, what is unverified, blockers and decisions needing approval.
- `AI_TASKS.md`: task table, with the exact next recommended task.
- `AI_WORKFLOW.md`: only if the rules changed.
- `AI_START_HERE.md`: only if the entry points changed.
Commit them on the task's own branch. The other account must be able to continue from these files alone.

## 5. Two accounts, independent and secure
- Each account authenticates on its own. Never share session cookies, passwords, API keys or private tokens between accounts, and never put them in this repository.
- Claude account settings and local Claude Code configuration do not sync automatically. Both accounts use the same GitHub repository and these four files as the source of truth.
- Shared MCP endpoint and Prompts Library: not configured yet (see blockers in `AI_STATUS.md`). When the owner provides them, record the location and the access method here, without credentials, and use the same prompt versions in both accounts. Search before creating a prompt so no duplicates are made.
- An older copy of coordination notes lives on the branch `coordination/shared-handoff` (`docs/PROJECT_HANDOFF.md`). Keep it for history; these files are the current record.

## 6. Prompts Library (shared)
Both accounts use the same library through the MCP server (`docs/PROMPTS_LIBRARY.md`). Each account creates its own token in the admin screen and keeps it in an environment variable. Never share or commit tokens. Write tokens only propose prompts; an admin publishes them.
