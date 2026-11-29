# MOSTA — AI Task Ledger & Handoff Log

This is the shared ownership ledger. Update it whenever a task is claimed, transferred, blocked, completed, merged, or verified. Do not rely on chat-only assignments.

## 1. Active task board

| Task ID | Work package | Owner | Status | Branch / PR | Allowed scope | Next action |
|---|---|---|---|---|---|---|
| MOSTA-20261129-01 | Interior 3D sculptures: source audit + visual/runtime QA | UNASSIGNED — coordinator to assign | READY | Create a fresh branch from latest main only if fixes are needed | `portfolio/assets/evolve.js`, `evolve.css`, `premium-scenes.js`, related tests; do not modify homepage scene | Compare engines, inspect geometry/type mapping/shaders/performance, then browser QA |
| MOSTA-20261129-02 | Admin Console PR #9 reconciliation and independent review | UNASSIGNED — reviewer required | BLOCKED ON RECONCILIATION | https://github.com/mostafa-frg/mostafa-frg/pull/9 | PR #9 branch and only files in its diff | Rebase/update from current main, inspect checks, independent review, Preview verification |
| MOSTA-20261129-03 | Reconcile latest deployment / Lab Checks runs | ChatGPT coordinator (initial assignment) | READY TO VERIFY | Runs 46278828560, 46278828511, 46278828517 | GitHub Actions evidence only | Re-fetch run and job status; record final results in AI_STATUS.md |

**No other task is currently claimed by this ledger.** This does not mean no external agent is working: check open branches and PRs before claiming.

| MOSTA-20261129-04 | Kali/Termux tool catalogue (verified against official sources) | Claude Code | READY FOR REVIEW | https://github.com/mostafa-frg/mostafa-frg/pull/31 (feat/catalogs-only) | `portfolio/kali.html`, `portfolio/termux.html`, `portfolio/terminal-tools.html`, `assets/catalog.js`, `assets/terminal-tools.css`, `tests/catalogs.test.mjs`; did not touch `premium-scenes.js`/`evolve.js`/`evolve.css` | Owner review + merge decision |

## 2. Agent roster and assignment defaults

- ChatGPT: coordination, task decomposition, integration, status reconciliation, acceptance criteria.
- Claude Code: implementation on explicitly assigned branch and paths.
- Grok: independent review, adversarial testing, regression/security analysis.
- Other assistants: only explicitly assigned bounded tasks.

The human owner can change these assignments. The roster does not imply that any agent has actually accepted or started a task.

## 3. Task claim template

Copy this block and complete it before editing:

```yaml
task_id: MOSTA-YYYYMMDD-NN
title:
agent:
role: implementation | review | verification | coordination
status: CLAIMED
claimed_at_utc:
base_main_sha:
branch:
pr:
allowed_paths:
forbidden_paths:
dependencies:
acceptance_criteria:
  - 
required_tests:
  - 
lease_expires_or_review_at_utc:
```

A task is not claimed until the ledger is committed to the shared repository or the coordinator explicitly records the claim in a PR/issue. If two agents claim the same scope, the first recorded active lease wins unless the coordinator transfers it.

## 4. Mandatory handoff template

```markdown
### Handoff — MOSTA-YYYYMMDD-NN

- From:
- To:
- Date/time UTC:
- Status: PARTIAL | BLOCKED | READY FOR REVIEW | MERGED—VERIFY PENDING | DONE
- Base main SHA:
- Branch:
- PR:
- Final commit SHA:
- Changed files:
- Work completed:
- Decisions made and rationale:
- Commands executed:
- Test results (exact counts and exit codes):
- CI run links and status for exact SHA:
- Runtime verification: NOT RUN | VERIFIED (environment + steps)
- Visual verification: NOT RUN | VERIFIED (device, viewport, evidence)
- Deployment verification: NOT RUN | VERIFIED (workflow + URL/version)
- Known defects / risks / unverified assumptions:
- Remaining file leases:
- Lease released/transferred to:
- Exact next action:
```

## 5. Status vocabulary

- `BACKLOG`: not started.
- `READY`: dependencies satisfied and available to claim.
- `CLAIMED`: owner and scope recorded; no implementation evidence yet.
- `IN PROGRESS`: implementation underway.
- `BLOCKED`: cannot safely proceed; blocker and needed decision recorded.
- `READY FOR REVIEW`: implementation and author tests complete; independent review pending.
- `CHANGES REQUESTED`: review found issues.
- `MERGED—VERIFY PENDING`: merged but post-merge/runtime/deployment verification remains.
- `DONE`: acceptance criteria and required evidence complete.

Do not use DONE for a merged PR with unverified runtime behavior.

## 6. Change log

### 2026-11-29 — Initial shared ledger
- Main SHA verified: `8fc75c8ffae2cd2b7bc0dcb1a6996123766e6bad`.
- PR #29 is merged; interior sculpture visual QA remains outstanding.
- PR #9 remains open and Draft; its recorded base is behind current main and Preview/runtime verification plus independent review remain outstanding.
- Last-known workflow runs are recorded in `AI_STATUS.md`; re-query before relying on them.


### 2026-11-29 — Claude Code handoff
- Opened PR #31 (`feat/catalogs-only`): 113 Termux packages + 60 Kali defensive/analysis tools, each checked against official sources (fixtures in `portfolio/tests/fixtures/`). Intentionally excludes offensive/exploitation metapackages and tools. All CI checks green at head SHA; not merged — owner decision pending.
- **Finding for MOSTA-20261129-01 (interior sculptures QA, still unclaimed):** reproduced a runtime JS error `"v is not iterable"` thrown by `assets/premium-scenes.js` on `kali.html`, `termux.html`, and `terminal-tools.html` on current `main` (confirmed via a clean worktree checkout, unrelated to PR #31). The catalogue content below the hero still renders and works; the scene itself may be failing to initialize on these pages. Not fixed — out of this PR's scope and not my assigned task. Evidence: Playwright console capture, reproducible by loading any of the three pages and checking the console.
- `mosta-scenes.test.mjs` subtests 3–4 ("each page maps to its own representative 3D object...", "3D primitives, pointer interaction and accessibility are implemented") fail on `main` as of this SHA — confirmed pre-existing, not introduced by PR #31.

## 7. Agent end-of-session checklist

Before ending a work session, each agent must:
1. Commit code/docs on its own branch; never leave important changes only in local uncommitted state.
2. Update task status, owner, branch, SHA, PR, tests, and blockers.
3. Record what was not tested.
4. Release or explicitly transfer file leases.
5. Name one exact next action and the next responsible agent.
6. Update `AI_STATUS.md` if the overall project state changed.
