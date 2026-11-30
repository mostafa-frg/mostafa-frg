# MOSTA — Multi-Agent Engineering Protocol

**Protocol version:** 1.0  
**Applies to:** ChatGPT, Claude Code, Grok, other AI assistants, and human contributors.  
**Repository:** https://github.com/mostafa-frg/mostafa-frg  
**Default branch:** `main`

## 1. Authority and shared memory

The Git repository is the shared source of truth. No assistant's chat history, local notes, or unsupported recollection overrides the checked-in state.

Read these files before doing work, in this order:

1. `docs/AI_WORKFLOW.md` — rules, roles, safety gates, handoff format.
2. `docs/AI_STATUS.md` — current verified project state and active work.
3. `docs/AI_TASKS.md` — ownership, queue, dependencies, next actions.
4. `docs/ROADMAP.md` and the relevant subsystem documentation.
5. Current `main`, open PRs, CI runs, and relevant code/tests.

If these disagree, prefer the newest verified GitHub state (commit, PR, workflow run, deployment) and update the docs through a PR. Never silently resolve a material contradiction.

## 2. Agent roles

Roles are defaults, not claims about which agent is currently online. The human project owner can reassign them.

| Agent | Default responsibility | Must not do |
|---|---|---|
| **ChatGPT — coordinator / integrator** | Maintain the cross-project picture; break work into bounded tasks; inspect repository and CI; define acceptance criteria; coordinate handoffs; review integration; maintain status and task records. | Claim visual/runtime verification without performing it; overwrite another agent's active scope; treat its own review as independent approval. |
| **Claude Code — implementation engineer** | Implement assigned code changes in a dedicated branch; inspect surrounding architecture; add/update tests and docs; run local checks; submit PR with exact evidence. | Push directly to `main`; broaden scope without recording it; change protected production resources or secrets. |
| **Grok — independent reviewer / adversarial tester** | Review diffs independently; search for regressions, security issues, edge cases, missing tests, performance/accessibility problems; reproduce defects; report severity and evidence. May implement a separately assigned fix on its own branch. | Approve based only on another agent's summary; edit the same active files concurrently without coordination; merge its own unreviewed changes. |
| **Other AI agents** | Take one explicitly assigned, bounded work package; declare files, branch, tests, and handoff. | Assume ownership, change shared scope, or deploy without explicit authorization. |
| **Human owner** | Final product direction, priority, risk acceptance, credentials, production approvals, and decisions that affect user-facing behavior or data. | — |

One agent may perform multiple roles only when explicitly assigned. A review is not independent if the reviewer authored the change.

## 3. Mandatory start-of-session procedure

Before editing anything, every agent must:

1. Read this protocol, `AI_STATUS.md`, and `AI_TASKS.md`.
2. Fetch latest `origin/main`; record its exact commit SHA.
3. List open PRs and identify overlapping files, dependencies, and stale branches.
4. Check whether another agent has an active lease for the intended files.
5. State the intended task, exact files/directories, branch name, and acceptance criteria in the task ledger.
6. If the task is already done, blocked, or owned by another agent, do not duplicate it. Report the conflict and propose the next unowned task.

No code edits before these checks. A short chat statement is not a substitute for updating the shared ledger when work begins.

## 4. Task ownership and file leases

- Every non-trivial task gets a unique ID: `MOSTA-YYYYMMDD-NN`.
- Every task has exactly one **implementing owner** at a time.
- A task record names: owner, status, branch, base SHA, allowed paths, forbidden paths, dependencies, acceptance criteria, tests, and handoff target.
- File leases are exclusive for overlapping paths. An agent must not edit leased paths unless the current owner explicitly releases or transfers the lease.
- Different agents may work in parallel only when file scopes do not overlap and shared interfaces are agreed first.
- A lease is released only after a handoff is recorded, or explicitly transferred with a timestamp and recipient.
- If unexpected overlap is discovered, stop editing the overlapping files, preserve local work, notify the coordinator, and agree on a merge plan. Never force-push over another agent's work.

## 5. Branch, commit, and pull-request rules

- Never commit directly to `main`.
- Create a descriptive branch from the latest verified `main`, e.g. `feat/<task-id>-short-description`, `fix/<task-id>-short-description`, or `docs/<task-id>-short-description`.
- Keep each PR focused on one coherent task. Do not mix unrelated redesign, refactor, dependency, and security changes.
- Use small, descriptive commits. Do not rewrite shared branch history after another agent has based work on it.
- Before opening a PR, fetch latest `main`, rebase/merge it safely, resolve conflicts consciously, and rerun affected tests.
- PR description must include task ID, purpose, scope, files changed, design decisions, risks, tests with exact commands/results, screenshots or runtime evidence when relevant, known limitations, and rollback notes for risky changes.
- A PR is not complete because it was opened, approved, or CI passed. Completion requires merge (when authorized), post-merge CI, and deployment/runtime verification where applicable.

## 6. Testing and evidence standard

Use these labels precisely:

- **NOT RUN** — no test executed.
- **STATIC CHECKED** — source inspection or static validation only.
- **UNIT TESTED** — named unit tests passed.
- **INTEGRATION TESTED** — named integrated components passed.
- **RUNTIME VERIFIED** — feature executed in the target runtime/environment.
- **VISUALLY VERIFIED** — inspected in a real browser/device at stated viewport(s); include evidence.
- **DEPLOY VERIFIED** — deployment workflow and deployed URL/version checked.

Rules:

- Always give exact commands, test counts, exit codes, workflow run URLs/IDs, and commit SHA where available.
- Never turn a static check into a runtime claim.
- Never claim mobile responsiveness from CSS inspection alone.
- Never claim a deployment succeeded from a build job alone.
- A green CI run proves only the tests that actually ran.
- For UI changes, include real desktop and mobile screenshots or explicitly state that visual verification is pending.
- For security changes, include threat model, authorization boundary, negative tests, and regression tests.
- For a failing or flaky test, report it; do not hide, skip, weaken, or delete it merely to get green CI.

## 7. Review and merge gates

A PR may be merged only when all applicable gates are satisfied:

1. Scope matches the task record.
2. No unresolved high/critical review findings.
3. Required CI checks pass on the exact PR head SHA.
4. Relevant tests cover changed behavior and negative cases.
5. Independent review is completed for security-sensitive, authentication, authorization, data, deployment, and major UI architecture changes.
6. No secret, token, private key, personal data, or real customer data is introduced.
7. Human approval is obtained for production data changes, D1 migrations, secret changes, billing, DNS, domain, account permissions, or other irreversible/high-impact operations.
8. Merge strategy and rollback plan are documented.

If any gate is missing, keep the PR open (Draft if appropriate) and state the blocker. Do not bypass required checks or force a merge.

## 8. Protected boundaries

Unless the human owner explicitly authorizes a specific operation:

- Do not modify Production databases, production secrets, account-level settings, DNS, billing, or access permissions.
- Do not run destructive migrations or delete user data.
- Do not deploy an unreviewed branch to Production.
- Do not expose secrets in source, logs, issues, PRs, screenshots, or this coordination ledger.
- Use Preview/test resources for verification; clearly distinguish Preview from Production.
- Preserve the Admin-versus-ordinary-user access boundary. Public registration remains disabled unless the owner explicitly changes that decision.
- Security testing is limited to systems and resources the project owner owns or has authorized.

## 9. MOSTA-specific invariants

- Preserve the current MOSTA identity, logo, navy/cyan/blue visual language, and established navigation unless the owner explicitly requests a change.
- **Do not modify the homepage EVOLVE scene** during interior-page work. It is a protected reference implementation.
- Interior pages should have distinct, high-quality 3D compositions; do not pass off superficial color changes or CSS overlays as genuine 3D work.
- Keep public tools usable without exposing backend implementation details or privileged admin operations.
- Keep administrator functionality separate from ordinary-user permissions.
- Do not invent tool capabilities, supported platforms, certifications, runtime guarantees, or completed tests.
- Do not introduce third-party dependencies without documenting necessity, version, license, security impact, and installation behavior.

## 10. Handoff contract

Every agent must leave a handoff that another agent can act on without reading the previous chat. Use the template in `docs/AI_TASKS.md` and include:

- Task ID and status.
- What changed and why.
- Exact branch, PR, commit SHA, and base SHA.
- Exact paths changed.
- Commands run and results.
- CI workflow run URLs/IDs and exact-head status.
- Runtime / visual / deployment status, each explicitly labeled.
- Known defects, unverified assumptions, and remaining risks.
- Files currently leased and whether the lease is released.
- Exact next action and the next responsible agent.

If work is incomplete, write the smallest reproducible next step. Never leave “continue from here” without concrete instructions.

## 11. Conflict resolution

Priority order:

1. Human owner instruction.
2. Protected boundaries and security requirements.
3. Latest verified `main` and merged code.
4. Active task lease and accepted interface contract.
5. Approved PR decisions.
6. Roadmap and status notes.
7. Agent suggestions and chat history.

When two agents disagree, each must provide evidence (code location, test, runtime result, or source). Coordinator documents the decision and rationale. Security uncertainty defaults to the safer behavior until resolved.

## 12. Definition of done

A task is DONE only when its acceptance criteria are met, evidence is recorded, docs/status are updated, PR is merged if merge is part of scope, post-merge checks pass, and required runtime/deployment verification is complete. Otherwise use PARTIAL, BLOCKED, or MERGED—VERIFY PENDING.

---
**Quick rule:** Read → Claim → Branch → Implement → Test → Review → PR → Merge gates → Verify → Handoff → Update shared status.
