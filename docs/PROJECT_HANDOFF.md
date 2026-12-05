# MOSTA Project Handoff

Shared coordination record. Canonical copy: branch `coordination/shared-handoff`.
Fetch before reading or pushing. Never force-push. Repository is public: no secrets here.

## Project identity and repository
MOSTA, https://github.com/mostafa-frg/mostafa-frg

## Last verified main branch commit
`7b37ea94bbe4221f01dad435130f06af2665a933` (#58), checked 2026-12-05.

## Active development branch
No code feature branch is active for the next task. `docs/roadmap-status-20261205` (commit `3dd06b7`) is **local only, not pushed**.

## Current project phase
`docs/ROADMAP.md`: Phase 2 (cybersecurity tool depth), batch 4.

## Last completed task
Documentation fixes (roadmap status, `portfolio/README.md`), committed locally as `3dd06b7`. Not pushed, merged or deployed.

## Current task and implementation status
`robots-txt-audit`: planned, **not started**. Waiting for owner approval (see blockers).

## Exact files modified or created
- `3dd06b7` (local): `docs/ROADMAP.md`, `portfolio/README.md`. Patch `mosta-docs-20261205.patch` was sent to the owner in chat. Another account cannot access the local commit; ask the owner for the patch and use `git am`. Do not assume `main` contains these edits.
- This branch: `docs/PROJECT_HANDOFF.md`.

## Tests executed and actual results (on `7b37ea9`, 2026-12-05)
- `node --test portfolio/tests/*.test.mjs`: # tests 195 # pass 195 # fail 0 
- `cd desktop && python3 -m unittest discover -s tests`: Ran 35 tests in 0.053s  OK 
- `node --check portfolio/assets/platform.js backend/src/index.js` (run per file): passed

## Tests not executed and why
- Backend API security suite: Wrangler not installed; package installs disabled in that session.
- Python lab tests, headless-browser sweep: not run.
- GitHub Actions results and live site: not verified.

## Known bugs and unresolved issues
- On `main`, `portfolio/README.md` has a literal `\n` and an outdated "50 packages" claim (fixed only in `3dd06b7`).
- On `main`, the `docs/ROADMAP.md` status is dated 2026-11-25.
- `sshd-config-audit` exists with tests; not verified against a real `sshd`.

## Verified counts (on `main`)
181 unique browser tool IDs; 113 Termux packages; 60 Kali packages; 66 rows in `desktop/CLI-CATALOG.md`.

## Pending tasks, by priority
1. Owner decision on pushing `3dd06b7`.
2. `robots-txt-audit` (ground truth: https://rfc-editor.org/rfc/rfc9309).
3. `password-policy-audit` (read NIST SP 800-63B-4 at the source first).
4. More Phase 2 tools, then Phases 3-5 per roadmap.

## Next exact action
Ask the owner to approve changing only the tool counts 181 to 182 in `.github/workflows/deploy-backend.yml`. Once approved: feature branch from latest `main`; add the tool to `portfolio/assets/platform.js` (pasted text only, no network), its catalog entry in `backend/src/index.js`, known-answer and error-path tests in `portfolio/tests/`, update test counts; run the roadmap gate.

## Risks, blockers and constraints
- Blocker: the post-deploy check expects exactly 181 public catalog tools.
- Merging changes under `portfolio/**` or `backend/**` to `main` can deploy. No merge, deploy or Cloudflare changes without explicit owner authorization.
- Pushing this coordination branch is authorized by the owner's handoff protocol; that does not cover other branches.
- Keep PBKDF2 `ITER` at 100000. Preserve design and deployment configuration.
- One writer at a time for `platform.js`, the backend catalog and test counts.
- Commit #54 removed earlier coordination docs from `main`; keep this file on the coordination branch unless the owner says otherwise.

## Other agent activity
At this update: remote `main` unchanged at `7b37ea9`; no earlier `coordination/shared-handoff` branch and no new work from another account observed.

## Last update (UTC)
2026-12-05T14:16:36Z

## Agent identifier
Claude (account number not yet confirmed by the owner: 1 or 2).
