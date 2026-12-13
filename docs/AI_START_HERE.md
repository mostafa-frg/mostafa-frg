# AI start here

Read this first, then `AI_STATUS.md`, `AI_TASKS.md` and `AI_WORKFLOW.md` (in that order). Together they let either of the owner's two Claude Code accounts continue MOSTA without asking the owner to re-explain anything.

- Project: MOSTA, a browser toolbox (201 tools) with a static front end in `portfolio/` (GitHub Pages) and a Cloudflare Worker + D1 backend in `backend/`.
- Owner: Mos (Cairo). Replies to the owner are in Arabic; commands and technical terms stay in English.
- Live site: https://mostafa-frg.github.io/mostafa-frg/ (the path must include `/mostafa-frg/`).
- Hard rules: never merge or deploy without the owner's explicit approval for that PR ("ادمج #NN وانشر"); never push to `main`; never delete branches or the other account's work; no secrets anywhere in the repo (it is public); do not claim something works unless it was tested.
- The repository is public. Nothing in these four files may contain tokens, cookies, passwords or private URLs.
- Before touching anything, run the checklist in `AI_WORKFLOW.md` section 1.

## Prompts Library
Page `prompts.html`, MCP endpoint `/api/mcp`, docs in `docs/PROMPTS_LIBRARY.md`. Run `npm run test:prompts` in `backend/` after `test:security` on a fresh local DB.
