# AI status

Update this file at the end of every task. Newest entry first. Record only what was checked; say plainly what was not.

## 2026-12-12, Claude account B (session claude.ai/code/session_01MqbypPfqLiKS9L4HosUHNd)

**State of `main`:** `53593ff1` (blueprint home, #89). Deploy platform, Deploy portfolio and Lab Checks all succeeded on that commit. 201 tools. Frontend suite 265 passed.

**Completed this period (all merged on the owner's explicit approval, squash):**
- #82 Kali tool families; #81 Kali and Termux guides (earlier).
- #83 palette and `mosta-3d.js` canvas engine; #84 full-page 2D background; #85 handoff notes in `docs/ROADMAP.md`.
- #86 hero grid leftover fix (`mosta-3d.css`).
- #87 ops room: Three.js background `assets/ops-3d.js` (source `tools/ops-3d/`), design layer `assets/ops.css`, `assets/ops-ui.js`, Space Grotesk and JetBrains Mono fonts, calmer inner pages.
- #89 blueprint home: `assets/home-bp.css` loaded after `ops.css` on `index.html` only.
- The other account's #88 (merged earlier): `assets/mosta-fx.js` and `mosta-fx.css` on every page, left rail scroll fix in `interior-motion.css`, form-control styles (supersedes #80).

**Open PRs and branches:**
- #90 `feat/v7-iso` (draft): `portfolio/v7.html`, `assets/v7.css`, `assets/v7.js`. Light isometric CSS 3D preview, about 85 KB, not linked from the site. Frontend suite 267 passed there. Owner rejected it.
- #80 `feat/thm-polish`: superseded by #88; owner to decide whether to close it.
- This handoff, branch `docs/dual-account-handoff`.
- Do not delete any branch without the owner's approval. Many old design branches exist.

**Tests performed:** frontend suite `node --test portfolio/tests/*.test.mjs` (265 on main). CI on each PR: backend-security, security-tests, validate, python all green before every merge. Visual checks were Playwright screenshots at 1440 and 390, no horizontal overflow, no JS errors. A Chromium with software GL measured about 22 fps for the WebGL background and about 60 fps for the v7 CSS preview.

**Not verified:** the live site (the sandbox cannot reach github.io or workers.dev); frame rate and battery on a real phone or GPU; the backend suite locally (CI only); the tools page content (no API locally).

**Frontend situation:** the owner has rejected every redesign direction so far (palette, ops room, blueprint, light isometric) and says the current site is too heavy. `main` currently stacks three background systems: WebGL (`ops-3d.js`, 496 KB), the other account's `mosta-fx.js` overlay, and `mosta-3d.js` as the 2D fallback. Full-page weight is high. The owner was asked for a reference site or screenshot, or a description of what is disliked; no answer yet.

**Blockers and decisions needing the owner:**
1. Design direction: a reference site/screenshot, or a precise description. Do not build a fifth direction before this.
2. This handoff reverses #54 (merged 2026-12-03, which deleted these same four files to keep AI coordination docs out of the public repo). Owner to confirm they should live on `main`, or stay only on the branch `coordination/shared-handoff`.
3. Prompts Library: no endpoint, config or file exists in the repo. Owner to provide the location and access method, and say which MCP server (if any) both accounts should use.
4. Offensive Kali families stay hidden because a repo test forbids offensive tools; owner's call.
5. #80: close or keep.

**Next recommended task:** none until blocker 1 is answered. If the owner asks only to lighten the site, the exact next task is to measure per-page weight and propose removing `ops-3d.js` from the pages that do not need it, as a PR, without deleting the other account's `mosta-fx` files.

## Prompts Library (2026-12-13, branch `feat/prompts-library`, draft PR, not merged)
Built by account A: page `prompts.html`, API in the Worker, MCP server at `/api/mcp`, migration 0007. Details: `docs/PROMPTS_LIBRARY.md`. Local results: backend security 120/120, prompts 105/105, front end 272/272. The migration touches production only after the owner approves a merge and deploy. Starter prompts are imported by the admin button, never automatically. The external "Prompts Library" provider is unidentified; only import/export exists. This branch contains the same four handoff files as #91; if #91 merges first, expect a trivial conflict in these files.
