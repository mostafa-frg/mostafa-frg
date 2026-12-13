# MOSTA Prompts Library

Branch `feat/prompts-library`. Status: implemented and tested locally, **not merged, not deployed**. The migration `0007_prompts_library.sql` reaches production only when the owner approves a merge and deploy.

## What it is
A prompts library inside MOSTA (page `prompts.html`, route `/prompts`) with an API in the existing Worker and an MCP server at `/api/mcp` so Claude Code can read it.

## Architecture
- Front end: `portfolio/prompts.html`, `assets/prompts.css`, `assets/prompts.js`. Plain JS, no libraries, CSP-safe (no inline script/style). All prompt text is written with `textContent`. Search filters instantly in the browser over metadata plus a 600-character preview; full text is fetched on open or copy.
- Back end: `backend/src/prompts.js`, hooked into `backend/src/index.js` in three places. Reuses the existing sessions, `admin`/`user` roles, `sameOrigin()`, `audit()` and D1. No new dependency.
- Database: migration `0007_prompts_library.sql`.

## Database (0007)
`prompt_categories`, `prompts`, `prompt_versions`, `prompt_favorites`, `prompt_collections`, `prompt_collection_items`, `prompt_api_tokens` (SHA-256 hash only), `prompt_use_log` (one counted copy per client, prompt and hour), `prompt_rate`. Seeds only the 16 category names. **No prompts are inserted.** The starter pack (`assets/prompts-seed.json`, 16 prompts) is imported by the admin with a button, as drafts.

## Roles
- Visitor: read published public prompts, export, copy.
- User: favorites, collections, own prompts. Public submissions are `pending`; private ones stay `draft`. Users edit only their own unpublished prompts.
- Admin: publish, unpublish, feature, edit, delete, restore versions, categories, tokens, analytics, import. Checked on the server on every route; every admin action writes `audit_logs` (`prompt.*`).

## Claude integration: evaluation
| Option | Verdict |
|---|---|
| MCP server (remote HTTP) | **Chosen.** Official Claude Code supports remote HTTP servers with a bearer header. Gives search, full text and versions without copy-paste. |
| Claude Code Skill | Complements MCP only. A skill is a local instruction file; it cannot serve a changing library. Not shipped. |
| Import/export | Implemented (`mosta-prompts/v1` JSON), also the bridge to external services. |
| Direct Anthropic API | Not used: nothing in this feature needs a model call. |

Sources checked: Claude Code MCP docs (code.claude.com/docs/en/mcp).

## Connect Claude Code
1. Admin tab, "Claude access tokens", create a **read only** token and copy it (shown once).
2. `export MOSTA_MCP_TOKEN=mosta_pk_...`
3. `claude mcp add --transport http mosta-prompts https://<your-mosta-host>/api/mcp --header "Authorization: Bearer $MOSTA_MCP_TOKEN"`
   or `.mcp.json`:
```json
{"mcpServers":{"mosta-prompts":{"type":"http","url":"https://<your-mosta-host>/api/mcp","headers":{"Authorization":"Bearer ${MOSTA_MCP_TOKEN}"}}}}
```
4. In Claude Code run `/mcp`.

Tools: `search_prompts`, `get_prompt`, `list_categories`, `get_featured_prompts`, `get_prompt_versions` (read); `create_prompt` (saved as `pending`) and `update_prompt` (only MCP-created, unpublished prompts) need a write token.

## Security
Bearer tokens only on `/api/mcp` (cookies never accepted); POST only; Origin must be same-origin if present; 120 calls/min per token; tokens revocable; prompt text returned by `get_prompt` is wrapped as untrusted content with forged end markers neutralised; imports are drafts (private for users); body size limits; LIKE-escaped search; bound SQL parameters; no stack traces in errors. No new secrets: only the existing `IP_HASH_SECRET` and `ADMIN_BOOTSTRAP_TOKEN`.

## External "Prompts Library" service
Not identified: no URL, documentation or screenshot was provided. Nothing is claimed about its API. Only the import/export bridge exists. The admin screen has no "external integrations" manager because there is nothing real to manage. Send the service's URL or docs to continue.

## Tests
- `backend/tests/prompts-library.mjs`: 105 black-box checks (run after `test:security` on a fresh DB, as CI does).
- `portfolio/tests/prompts-library.test.mjs`: CSP, no innerHTML, nav links, seed validity, no secrets.
- Also verified once with the official `@modelcontextprotocol/sdk` client over Streamable HTTP, and in headless Chromium (desktop and 390 px): sign-in, starter import, publish, search, variable fill, copy, favorites, Claude page, no horizontal overflow.

## Not verified
Production behaviour; a real Claude Code CLI session (SDK client only); performance on a real phone; the CI run of this branch until it finishes.

## Claude Code Skill (optional)
`portfolio/claude/mosta-prompts/SKILL.md` tells Claude when and how to use the MCP tools. Copy the folder to `.claude/skills/` or `~/.claude/skills/`. It needs the MCP server above; it does not replace it. Skill text taken from PR #93 (other account), adapted to this implementation.

## Relation to PR #93
#93 was a parallel implementation of the same feature. By owner decision (2026-12-13) this implementation is the single one; #93 was closed without merging and its branch kept. Its SQL starter-prompt migration was not carried over, so no production rows are written by a migration; the admin imports `assets/prompts-seed.json` by hand.
