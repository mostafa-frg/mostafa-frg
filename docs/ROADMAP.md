# MOSTA Roadmap and Development Log

Read this file first, in every session. It is the single plan until the goals below are finished.
Update the "Status" section at the end of every working session.
Never put secrets, tokens or passwords in this file or anywhere in the repository.

## Owner goals (Mostafa, Cairo; communicate in Arabic)
1. About **2,000 browser tools**, every one working and tested, across all workspaces, with the **most weight on cybersecurity and
   defensive/analysis "hacking" tooling** (Kali, Nmap, Wireshark, SOC/DFIR, Termux, OSINT, hardening audits).
2. The site must look organized, load fast, and the backend must be clean and safe.
3. Quality over count: an alias, a renamed copy or a placeholder does NOT count as a tool.

## Hard rules
- Do not change repository visibility; do not delete or overwrite existing repos/files without explicit approval.
- Do not touch Cloudflare settings, delete the Worker, disable builds or disconnect GitHub.
- Work on branches. Only the owner decides to merge to `main` or deploy. Say so before any push that triggers a deploy.
- No offensive tooling: no exploits, payloads, credential attacks, or tools that act against targets. Tools analyze text the user
  pastes, build commands the user runs on their own systems/with authorization, or explain/reference.
- Do not claim "unbreakable", "100% secure" or "complete". Label every claim Implemented / Deployed / Tested / Verified honestly.
- `ITER` (PBKDF2 iterations) must stay **100000**: Cloudflare Workers rejects higher values in production (local workerd does not
  enforce this, so local tests cannot catch it). Raising it breaks admin creation and login.
- Previews use a separate empty D1 database (`mosta-preview`). An admin created on production does not exist on a preview.

## One-writer rule (stops the "everything is mixed up" problem)
- Only ONE contributor edits `platform.js`, the backend catalog and the test counts at a time. Before starting, `git fetch` and read
  the newest commit message and `docs/ROADMAP.md` status. Record who is working at the top of Status.
- Never push a change to `platform.js` without running the full gate below. A previous push left `platform.js` with a syntax error
  and a blank tools page while the notes claimed CI had passed. Notes must be written AFTER the gate, from its real output.
- Prefer small commits and one integration branch. Do not create new long-lived branches that rewrite the same files.

## The gate (nothing is merged or counted unless all pass)
Run from the repo root:
1. `node --check portfolio/assets/platform.js` and `node --check backend/src/index.js`
2. `for t in portfolio/tests/*.test.mjs; do node --test $t; done` (all pass, includes the guard that every tool has a dedicated
   known-answer test and unique IDs; update the exact counts in `platform-tools.test.mjs` deliberately)
3. Backend suite: local `wrangler dev` with a throw-away D1 and test-only secrets, then `node backend/tests/api-security.mjs`
   (all pass; catalog count test matches the frontend count)
4. Frontend and backend IDs identical (no tool in one and missing from the other); CI floor in `deploy-backend.yml` matches the count
5. Headless-browser sweep: open every tool with its default input; no JS errors, no blank output, no horizontal overflow, desktop
   and 390px mobile. (`/api/tools` is stubbed because tools are login-gated on the current backend.)
6. Every new tool needs: known-answer test, an error-path test, no network unless labeled `external:true` and tested with mocked fetch.

## Phases
- **Phase 0 - Consolidate (done on `platform/clean-v3`).** main (107 tools, redesign merged 2026-11-21) + 46 verified tools = 150,
  gate green. Owner decides the merge. Termux tools are excluded because main's catalog/test forbid them; if wanted, change that rule
  deliberately in one commit (catalog test, terminal-tools test, homepage) rather than slipping them in.
  (Historical note: `main` now includes a separate Termux package catalogue, `portfolio/termux.html`.)
- **Phase 1 - Architecture for scale.** Split the single `platform.js` into per-workspace catalog files loaded on demand
  (a 2,000-tool single file would be several MB). Keep `tools.html?tool=ID` deep links, search across all workspaces (small index
  file with id/name/tags only), the backend catalog generated from the same source (script + parity test) so IDs cannot drift,
  CI checks updated to read the split files. Tests load the split files; guard test unchanged.
- **Phase 2 - Cybersecurity depth, in batches of about 100 tools**, each batch fully gated before the next:
  parsers for Nmap/Masscan/Nikto/Gobuster outputs, Wireshark/tshark/Zeek/Suricata, Sysmon/Windows events, auth/web/firewall log
  analyzers, TLS/cert/header/CSP/CORS reviewers, hash/encoding/crypto utilities (known-answer vectors), IOC and YARA/Sigma helpers,
  ATT&CK/CWE/CVSS/CAPEC reference lookups with source data checked, cloud/IaC/container/Kubernetes audits, Linux/Windows hardening
  audits, Kali/Termux/OSINT command builders (text only), DFIR triage, forensics file-format identifiers.
- **Phase 3 - Other workspaces** (networking, Linux/Ubuntu/Bash, developer, cloud, database, Termux) to fill out the 2,000.
- **Phase 4 - Product polish.** Visual consistency across pages, accessibility, performance budget per page, admin console review,
  documented admin recovery runbook (`backend/README.md`), preview-environment banner.
- **Phase 5 - Release.** Owner-approved PR to `main`; deploy workflow resolves the production D1 database and applies migrations;
  smoke tests; record Deployed/Verified status from real output.

## Honest limits
- Browser tools cannot scan or capture packets themselves; they parse output the user pastes and build commands to run elsewhere.
- Network-dependent tools only work where the browser has internet and are labeled external.
- Reference data (ports, ATT&CK, CVSS, Termux packages) must be checked against a cited source and dated; do not write it from memory.
- "Zero errors" cannot be guaranteed; the guarantee is that no tool ships without passing known-answer tests and the gate.

## Status (update every session)
### Release (2026-12-06, 187 tools, latest)
- `main` at `5bf0192` (#68): 187 browser tools; added `auditd-rules-audit` (#67); `pam-config-audit` now checks faillock `unlock_time=0` and `deny=0` (#68). Frontend tests 230/230 on the #68 branch.
- Deployed: both deploy workflows succeeded for `2046daa` and `5bf0192`; live smoke test passed with 187 tools (Actions logs). No D1 migrations.
- Known flake: `backend-security` failed once on `2046daa` at "unknown-user timing within 35%" (119 passed, 1 failed) and passed on rerun; the timing test is sensitive to runner speed.
- Next: more Phase 2 SOC/DFIR and Linux-hardening tools.

### Release (2026-12-06, 186 tools)
- `main` at `7a893a3` (#65): 186 browser tools; added `sysctl-hardening-audit` (#64) and `pam-config-audit` (#65). Frontend tests 222/222 on the #65 branch.
- Deployed: both deploy workflows succeeded for `7a893a3`; live smoke test passed with 186 tools (Actions logs). No D1 migrations.
- Next: more Phase 2 Linux-hardening/SOC tools (e.g. auditd rules review); `pam-config-audit` does not yet check faillock `deny`/`unlock_time` (needs faillock.conf(5) read first).

### Previous release (2026-12-05, 184 tools)
- `main` at `cd4faa0` (#63): 184 browser tools; added `sshd-auth-log-triage`. Frontend tests 198/198 on the feature branch.
- Deployed: both deploy workflows succeeded for `cd4faa0`, including the live health check and smoke test (Actions logs).

### Earlier release (2026-12-05)
- `main` at `556b637` (#60, includes #61): 183 browser tools; added `robots-txt-audit` and `password-policy-audit`.
- Deployed and verified from the GitHub Actions logs for `556b637`: both deploy workflows succeeded; the live health check and
  smoke test passed with 183 public catalog tools; no D1 migrations to apply.
- Next action: choose the next Phase 2 batch (SOC/DFIR and Linux-hardening tools).

### Current state (2026-12-05)
- Base: `main` at `7b37ea9` (fix(scenes): restore hero content gutter, #58).
- Tools: 181 unique tool IDs in `portfolio/assets/platform.js`.
- Static catalogues: 113 Termux packages (`portfolio/termux.html`: 106 main, 6 root, 1 x11); 60 Kali packages
  (`portfolio/kali.html`); 66 upstream project rows in `desktop/CLI-CATALOG.md`. These are separate from the 181 browser tools
  and are not added to that count.
- Tests run on `7b37ea9`: 195/195 frontend, 35/35 desktop; `node --check` passed for `platform.js` and `backend/src/index.js`.
- Not run in this update: backend API security suite, Python lab tests, headless-browser sweep.
- Deployment: **not verified**. Neither GitHub Actions results nor the live site were checked.

### Merged work on `main` (from commit subjects, `31e490e` to `7b37ea9`; older history not reviewed here)
- 11-30: interior scene point budgets and mobile canvas overlap (#47); dead pre-EVOLVE homepage assets removed (#48).
- 12-01: animated depth trails and scene lighting (#46); searchable Termux and Kali catalogues (#49).
- 12-02: shadowed CSS declarations removed (#50); site favicon and security policy alignment (`42d40d2`).
- 12-03: scene palette and tube geometry fixes (#53); internal coordination docs removed (#54).
- 12-04: shield/signal/dashboard scenes rebuilt; 404 and vesper scenes added (#55).
- 12-05: catalogue section headers (#56); backend transport/CSP headers and weak-password blocklist (#57); hero gutter (#58).

### Earlier history (as recorded at the time; superseded by the current state above)
- Last updated: 2026-11-25. Working branch: `platform/clean-v3` (181 tools; 129 frontend tests, 103 backend checks green locally; not deployed). Batch 5: ipv6-classifier, ptr-name (verified vs Python ipaddress, 424 addresses; the test caught a real prefix-parsing bug, fixed). Also fixed: nav overlap, stray text in the home grid, '1 tools' grammar, uneven card rows. Not visually checked: dark mode and logged-in/admin screens.
  browser run of every new tool clean).
- Batch 1 (10): x509-inspector, ssh-fingerprint, nmap-grepable-parser, suricata-eve-summary, zeek-conn-summary, sudoers-audit,
  passwd-shadow-audit, checksum-calc, luhn-check, yara-rule-lint.
- Batch 2 (9): sysmon-event-summary, windows-logon-summary, powershell-encoded-decoder, ioc-defang, ip-in-cidr-list,
  forensic-timestamps, file-signature-id, layered-decoder, auditd-execve-summary. Ground truth: Python (base64, datetime, ipaddress),
  the `file` command on real generated files, documented Sysmon/Security/auditd schemas; mutation-checked (5 deliberate bugs, all caught).
- Batch 3 (6): cipher-suite-classifier (checked against all 158 suites of `openssl ciphers -stdname -v`, by OpenSSL and IANA name),
  jwt-security-audit (tokens built independently in Python), hsts-check (RFC 6797 grammar, hstspreload.org rules), security-txt-check
  (RFC 9116 rules read from the RFC; dates cross-checked with Python datetime), cors-config-audit, http-smuggling-lint (RFC 9112 framing;
  body lengths vs Python). Mutation-checked; surviving mutants were closed with extra boundary tests or shown equivalent.
  Batch 4 (4 so far): dns-zone-audit (all 26 records of three zone files match dnspython), cidr-aggregate (310 cases incl. 300 seeded
  random ones equal Python ipaddress collapse/address_exclude, RFC 5952 output), authorized-keys-audit (real keys from Python cryptography,
  hand-built blobs of exact odd bit lengths), secret-leak-scanner (token formats from Python-generated samples plus near-miss negatives;
  real PEM private keys from cryptography incl. encrypted PKCS8/traditional/OpenSSH; output is masked). All mutation-checked.
  Not done: sshd-config-audit (sshd not available here to produce ground truth), robots-txt-audit (needs the RFC 9309
  longest-match examples), password-policy-audit (needs the NIST SP 800-63B-4 values read from the source).
- Review 2026-11-22: (a) `tool-robustness.test.mjs` now runs every tool (current and future) against hostile inputs; it found one real bug
  (non-finite numbers produced "NaN"), fixed generically in `withValidatedInputs`. (b) Header fit: the centred nav row overflowed into the
  brand/buttons at every desktop width and ran off-screen between 851 and 1180px; fixed in `portal.css` (checked 390-1920px on index, tools, about).
  (c) Other open branches: `feat/mosta-1000-cyber-terminal-tools` is still broken (syntax error in platform.js line 239, ITER=600000 which
  Cloudflare rejects, 66 commits behind main): do not merge. `feat/mosta-admin-console-audit-pagination` is healthy (62 frontend tests,
  106 backend checks, based on current main). Test data that looks like a real secret must be generated at run time: GitHub push protection
  blocks committed token-shaped strings and private keys.
- Test standard going forward: derive expected values from an independent source, then mutate the tool to prove the test fails.
- Decision: the catalog stays in one `platform.js` until about 400 tools; the split (Phase 1) is deferred because CI, tests and the
  deploy smoke check all read that file.
- `main` last seen at 0b90b7c. Older `feat/*` and `fix/terminal-tools-*` branches are superseded; do not merge them.

## Review pass 1 (2026-11-25, branch platform/review-1)
Older tools re-verified against independent references (Python hashlib/hmac/zlib/base64/ipaddress/colorsys/stat/datetime, CVSS 3.1 spec, RFC 4226/6238 maths): hash-text, multi-hash, crc32, base32, text-hex, base-convert, inet-checksum, hmac, url, subnet, wildcard, ipv4, range-cidr, subnet-split, ipv6, ipv6-subnet, cidr-overlap, route-summary, eui64, mac-format, chmod, umask, color, timestamp, filesize, tcp-throughput, bdp, entropy, cvss, json, csv-json, jwt, otp. Command builders were checked for shell injection (0 hits) and, where a real binary exists locally (journalctl, find, df), for valid syntax.
Fixed: IPv6 /0 rejected; CSV dropped blank-valued rows; CVSS accepted duplicate metrics; unsigned JWT reported as signature present; ufw-builder emitted invalid `ufw allow port N proto P`; kali-journalctl-builder emitted `-p all`; kali-tcpdump-filter emitted primitives without `and` and allowed ports on icmp/arp.
Not yet independently verified: cron, html, diff, case, http-status, ports, signals, uuid, and the audit/analyzer/reference tools (sshd/nginx-style config audits, log triage, nmap/tcpdump parsers, kali/ubuntu/bash helpers). nmap, tcpdump, tshark and ufw are not installed in the sandbox, so their command syntax is checked against documentation only. Network tools (dns, public-ip, mac, latency, speed, crt) need a real internet-connected browser.


## AI assistant (2026-11-27, branch feat/ai-assistant)
Workers AI binding `AI` (model @cf/meta/llama-3.1-8b-instruct), endpoints GET /api/ai/status and POST /api/ai/chat for signed-in users only, same-origin enforced, 30 requests/day per user (90 for admin; AI_DAILY_LIMIT var can change it), no prompts or answers stored, only an audit entry with the message count. Migration 0006_ai_usage. Panel on dashboard.html.
Tested: backend suite 120/120 (17 AI checks: auth, CSRF, validation, clean 503/502 without consuming quota); quota SQL verified in SQLite (limit holds, refund works); UI checked in a browser with stubbed API (answers rendered as text, no HTML injection). NOT tested: a real Workers AI call. `wrangler dev --local` does not support the AI binding, so the first real answer can only be seen after deploy. Quality of answers and free-tier limits are unverified.

## 3D redesign handoff (2026-12-10, PR #83 and #84, both merged into main)
Owner request: a premium, animated 3D cybersecurity and engineering look across the site, without breaking what already works.
- **Inspected:** repo layout, `portfolio/assets/*.css` layer order (the last-loaded theme layer `thm.css` wins), the old home hero (`evolve.js`, a point-cloud head) and the older WebGL scenes (`premium-scenes.js`), the frontend test suite (24 files), open PRs and branches. Note: `docs/AI_START_HERE.md`, `AI_WORKFLOW.md`, `AI_STATUS.md` and `AI_TASKS.md` do not exist; this file is the only handoff document.
- **Implemented:**
  - Palette tokens moved from navy and green to midnight, electric blue, cyan and subtle violet (`thm.css`, `kali-families.css`).
  - `portfolio/assets/mosta-3d.js` (about 20 KB, no libraries, no network): projected 3D on a 2D canvas, seven scenes (`sphere`, `shield`, `topology`, `gears`, `pipeline`, `terminal`, `field`). Glow sprites, depth fog, orbit rings, drifting dust, scroll and pointer parallax.
  - Two uses: a section canvas `<canvas data-scene3d="shield">`, and one fixed full-page background `#mosta-bg` injected on every page that loads the file (scene picked by page name in the `PAGE` map). Add a new page to that map or it gets the open `field` scene. A page can opt out with `data-no-bg3d` on `<body>`.
  - `mosta-3d.css`: fixed canvas at `z-index:-1`, transparent hero bands, glass cards, old scan line and hero grid removed. Selectors use `html:root:root` because older layers use `!important` and load later.
  - Performance: starts when visible, pauses when hidden, one still frame under `prefers-reduced-motion`, fewer points and no floor grid on small, touch or 4-core-or-less devices.
- **Files:** `assets/mosta-3d.js`, `assets/mosta-3d.css` (new); `assets/thm.css`, `assets/kali-families.css`; `index.html` (hero script swap) and the other 13 pages (script and stylesheet tags); tests `evolve-hero`, `interior-motion`, `mosta-scenes`, `premium-scenes-identity` now pin `mosta-3d.js`. `evolve.js` stays in the repo, no longer loaded on the home page. `premium-scenes.js` is still loaded on section pages and skips heroes marked `data-scene-ready="mosta3d"`.
- **Dependencies:** none added or removed.
- **Tested:** frontend suite 260 passed locally; CI (backend-security, security-tests, validate, python) green on both PRs; deploy workflows green after merge. Script sweep of 13 pages at 1440 and 390: no horizontal overflow, no JS errors. Screenshots looked at by eye: index, security, kali, about (and a few earlier ones); the rest by script only.
- **Not verified:** frame rate and battery on a real phone; the floor grid (the sandbox counts as low-power and skips it); the live site after deploy (the sandbox cannot reach github.io); 768px was never viewed.
- **Known limits:** the `pipeline` scene is built but only used on `projects`; there are no Engineering or Automation pages, and none were added because the brief forbids empty sections. The `lab.html` page does not load the engine. Offensive Kali families (Exploitation, Password Attacks, Wireless Attacks, Social Engineering) are still not shown because a repo test blocks offensive tools; changing that is the owner's call.
- **Remaining:** eyes-on pass of every page on a real phone; tune scene size and brightness to taste; decide on Engineering and Automation pages with real content; official Kali and tool logos if the owner supplies the files.
- **Commits (squashed into main):** #82 `9b465de4`, #83 `bb2b8256`, #84 `971be9ab`.

## Ops room redesign (2026-12-10, branch feat/ops-room-redesign)
Owner asked for a radical change: an automation and cybersecurity "ops room", dazzling and moving, technically ready. Direction chosen by the owner: live automation operations room, real WebGL with Three.js, whole site at once.
- **WebGL background:** `portfolio/assets/ops-3d.js` is a bundle (Three.js 0.170, tree-shaken, 485 KB, about 127 KB gzipped). Source: `tools/ops-3d/ops-3d.src.js`. Rebuild: `cd tools/ops-3d && npm install && npm run build` (esbuild writes the bundle into `portfolio/assets`). It draws a staged automation pipeline (gates, nodes, curved links, packets with trails, floor grid, dust); the camera flies through it on scroll and leans with the pointer; per-page presets in `PRESETS`/`PAGE`.
- **Fallbacks:** no WebGL or a lost context dispatches `mosta:bg-fallback`; `mosta-3d.js` then injects the lighter canvas background. `prefers-reduced-motion` gives one still frame redrawn on scroll. Hidden tab stops the loop. Small, touch or 4-core devices get fewer points and a lower pixel ratio.
- **Design system:** `portfolio/assets/ops.css` is the last stylesheet on every page and outranks the older layers with `html:root:root` (and `:root:root:root` for a few stubborn rules). It restyles the shell (floating glass rail and command bar), page headers, cards, controls, footer and motion. `ops-ui.js` adds pointer light on cards.
- **Home:** new hero with a console (`.ops-console`). Its four sample runs use values checked against Python (62 usable hosts for 192.168.10.0/26, broadcast 192.168.10.63; sha256 of "mosta" starts c08f9376b2c87463; chmod 750 is rwxr-x---; base64 of MOSTA is TU9TVEE=) and are labelled SAMPLE. Inline `style=` attributes are blocked by the CSP: use classes.
- **Tested:** frontend suite 265 passed (new `ops-room.test.mjs`: bundle has no network or eval, fallback contract, ops.css last on every page, no inline style or script, sample values). 13 pages at 390 and 768 and the home and section pages at 1440 in headless Chromium with software WebGL: no horizontal overflow, no JS errors, about 22 fps with no GPU. `auth.html` redirects to the platform origin, so it was not rendered locally.
- **Not verified:** frame rate on a real phone or GPU, the live site, backend suite (CI only). Tool library content could not load locally (no API), so the tools page was seen empty.

## Handoff from account A (2026-12-13): read this before continuing
Standing rules from the owner: never work on main; never merge or deploy without an explicit "ادمج #NN وانشر" (a plain "كمل" is not approval); no secrets in the public repo; do not claim untested things work; do not delete other branches or work; check `git status`, branches and open PRs first; owner prefers Arabic replies, short.

What happened today (all squash-merged to main):
- #86, #87 (ops room: WebGL pipeline background), #89 (blueprint home) earlier.
- #94 Prompts Library + MCP, then **reverted by #95 at the owner's request**. It was built on a misunderstanding: the owner wanted the external app (shown in a reel from textura.eu) connected to Claude itself, not a library inside MOSTA. #93 (other account's version of the same feature) was closed unmerged; branch `feat/prompts-library` still exists, untouched. D1 tables from migration 0007 remain in production, empty and unused.
- #96 **home page**: glowing 3D node globe hero (`#homeScene`), glass cards, scroll reveal. Files: `portfolio/assets/home-x.css`, `home-x.js`, scene source `tools/ops-3d/home-x.src.js` (imported by `ops-3d.src.js`; on the home page the full-page `#ops-bg` is skipped so only one WebGL context runs). Rebuild: `cd tools/ops-3d && npm run build`, commit the generated `portfolio/assets/ops-3d.js`. `home-bp.css` was deleted. Other pages still use the ops-room background.
- Follow-up PR `feat/home-mobile-lite`: phones get a still globe (no animation loop), fewer nodes, no backdrop blur, and the sample console and stats are hidden to reduce clutter and lag. Owner has not yet seen the home on a PC.

Open items: owner's design opinion on the new home (he rejected four earlier directions); extending the style to other pages only if he likes it; PR #91 (handoff docs, conflicts with his earlier #54 which removed them); #90 (v7 preview, draft); #80 (superseded). Vesper page was removed by the owner in #92.

External "Prompts Library" = GetLayers AI (getlayers.ai). Its MCP is only on the Full Stack plan (paid) and, per its own page, generates images/video/3D rather than serving prompt text. Its terms forbid automated bulk copying of prompts, so do not scrape it. The owner wants everything free: use the free layers by manual copy. An original free prompt pack was delivered in chat ("MOSTA 3D website prompts.md").

Not verified by account A: the live site (sandbox cannot reach workers.dev), real-phone performance.
