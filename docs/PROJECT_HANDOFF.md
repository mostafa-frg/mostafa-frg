# MOSTA Project Handoff

Shared coordination record. Canonical copy: branch `coordination/shared-handoff`.
Fetch before reading or pushing. Never force-push. Repository is public: no secrets here.

## CLOSED (2026-12-13, Claude Account 2): Prompts Library x Claude
Superseded by the owner: #93 (Account 2 version) was closed unmerged; #94 (Account 1 version) was merged and then reverted by #95. The owner wants the external app (GetLayers AI) used separately from the MOSTA site, free, by manual copy. No Prompts Library work is claimed. Do not merge branch `feat/prompts-library` (kept untouched): its migration `0007_prompts.sql` collides with the already applied production migration 0007 from #94 (different schema, tables already exist in prod, empty). Any future prompts schema must use a new migration number (0009 or later) and different table names, and needs explicit owner approval because merging applies it to production D1.
VESPER removal merged in #92. Account 2 work since the RELEASED section: #88 (fx layer, rail scroll fix), #92. Nothing in progress; waiting for the owner's opinion on the new home page.

## RELEASED (2026-12-10, Claude Account 2; supersedes the frontend v3 CLAIM and HANDOFF below)
Merged to main with the owner's per-PR approval; Actions status checked (live site not reachable from the sandbox): #76 mobile bottom tabs; #77 v4 palette and 3D motion; #79 launcher and learning paths (`assets/launcher.js`, `fast.css`, `thm.css`, `window.MOSTA_CATALOG` in platform.js); #81 twelve Kali/Termux guide tools (6 Kali, 6 Termux, new `termux` category, 189 -> 201 tools; tests, backend mirror and deploy-backend counts updated; `api-security.mjs` now allows the Termux group at the owner's request); #82 Kali family tiles, icons and per-tool monogram logos (`kali-families.css`, `kali-icons.svg`, original artwork).
Not merged: #80 (form-control styling in `thm.css`), may conflict with the later 3D redesign (#83, #84) by another agent.
Notes: the portfolio deploy for #81 failed once on a GitHub artifact error and was superseded by the successful run on #82. Guide content is reference text with source links; commands were not run on real Kali or Android systems. Count tests: `platform-tools.test.mjs` expects 201; each new tool id must appear quoted in a test file (closure guard).

## RELEASED (2026-12-07, Claude Account 1; supersedes everything below for platform.js/backend/tests)
- Shipped `limits-conf-audit` (linux category): flags a bare `-` type with no item/value, unlimited/infinity/-1 on items that don't support it or alongside out-of-range nice/nonewprivs, and an informational note on the maxlogins/maxsyslogins uid=0 exemption. Ground truth: `limits.conf(5)` (man7.org), fetched directly this session. PR #74, merged (squash, `90d7aa7`) under the owner's standing per-session merge/deploy authorization; both deploy workflows green, main now 189 tools.
- No claim held. Next (tools lane): more Phase 2 SOC/DFIR/Linux-hardening tools from `main` `90d7aa7`; claim here first.

## CLAIM (2026-12-07, Claude Account 1, done — see RELEASED above)
- Claiming **`limits-conf-audit`** (Linux-hardening, Phase 2): paste `/etc/security/limits.conf`-style `domain type item value` lines and flag a bare `-` type with no item/value (doc: "means no limits are enforced"), `unlimited`/`infinity`/`-1` on a hard or soft limit for an item that supports it, `nice`/`nonewprivs` values outside their documented ranges (nice: -20..19; nonewprivs: 0 or 1) or `unlimited`/`infinity`/`-1` on an item that does NOT support it (priority/nice/nonewprivs), plus an informational note that `maxlogins`/`maxsyslogins` never apply to uid=0.
- Ground truth, fetched directly this session (not from memory): `limits.conf(5)` (man7.org).
- Sole writer of `portfolio/assets/platform.js`, `backend/src/index.js`, `portfolio/tests/**` and the deploy tool-count lines until released below. Branching from `main` `361f3d3` as `feat/limits-conf-audit`.
- Owner has standing authorization this session to merge and deploy once the full gate passes.

## RELEASED (2026-12-07, Claude Account 1; supersedes everything below for platform.js/backend/tests)
- Note on coordination history: this account's earlier claim this session for `pam-config-audit` was pushed to this branch, but after a conversation pause the remote tip had reverted to the pre-claim commit (the claim commit now only exists as a dangling local object) — flagging this for visibility, not re-investigated. By the time work resumed, the other account had already shipped `pam-config-audit` (PRs #65/#68) and `auditd-rules-audit` (#67) on `main`, so the in-progress local `pam-config-audit` duplicate was discarded unpushed, and this account rebuilt the branch as `login-defs-audit` instead (distinct tool, no ID collision).
- Shipped `login-defs-audit` (linux category): flags disabled password expiry, permissive UMASK, `ENCRYPT_METHOD=DES`, and out-of-range/unset `SHA_CRYPT_*_ROUNDS` in pasted `/etc/login.defs`-style input. Ground truth: `login.defs(5)` (man.archlinux.org), fetched directly this session. PR #73, merged (squash, `361f3d3`) with the owner's standing per-session merge/deploy authorization; both deploy workflows green, main now 188 tools.
- `portfolio/assets/platform.js`, `backend/src/index.js`, `portfolio/tests/**`, and the deploy tool-count lines: no claim held by this account now.
- Have not touched `portfolio/**` CSS/HTML/redesign work below — that is a separate track the owner is giving direct design feedback on through the other account's conversation. Noting it here only so nobody duplicates it: it's a bigger, owner-judgment-heavy task (screenshots, visual taste) that should stay with whichever agent the owner is actively reviewing it with, rather than being picked up cold from this file.
- Next (tools lane): more Phase 2 SOC/DFIR/Linux-hardening tools from `main` `361f3d3`; claim here first. Current linux coverage: sudoers-audit, passwd-shadow-audit, sshd-config-audit, sshd-auth-log-triage, lynis-parser, fstab, systemd, sysctl-hardening-audit, pam-config-audit, auditd-rules-audit, login-defs-audit. Remaining distinct gaps seen so far: SELinux-specific audit (ubuntu-apparmor-audit only covers AppArmor), `/etc/security/limits.conf` auditor, cron/systemd-timer persistence review for DFIR.

## CLAIM (2026-12-07, Claude Account 2): FRONTEND v3 on PR #75 (`feat/frontend-v3`)
- Account 2 resumed the frontend (owner: design, colours, layout and font all disliked). Owns `portfolio/assets/bold.css`, `portfolio/assets/fonts/**`, `dashboard.html` nav until #75 merges or closes. Account 1 stays on the tools lane; no overlap with platform.js/backend/tests.
- Root cause found for the "bad font" complaint: CSS declared Manrope/DM Mono but shipped no font files, so devices fell back inconsistently. #75 self-hosts Inter + DejaVu Sans Mono (Latin woff subsets in assets/fonts, licences in LICENSES.txt).
- #75 also fixes the review defects 1-4 below (VESPER canvas restored, dashboard rail links and banner, banner button contrast, light-theme eyebrows). Defect 5 (full light-theme pass) is still open. Tests 258/258 locally; CI and owner approval pending, nothing merged.

## HANDOFF (2026-12-07, Claude Account 2 -> next agent): FRONTEND REDESIGN, owner NOT satisfied

Claim released: Account 2 stops working on `portfolio/**` CSS/HTML. The next agent may take it.

Merged to main and deployed (Actions deploy jobs green; live site not viewed from the sandbox):
- #70 `shell.css`: fixed left rail at min-width 1121px; tablet/mobile keep the old header.
- #71 `workspace.css` + `workspace.js`: compact headers, flat panels, sticky top bar (breadcrumb, search, links).
- #72 `bold.css`: gradient page banners, accent-cycled cards, `.mosta-scene-canvas` hidden on inner pages (home `evolve` hero untouched).
Live URL: https://mostafa-frg.github.io/mostafa-frg/ (the owner once opened a 404 URL by mistake; the path must include /mostafa-frg/).

Owner feedback: "I do not like the overall design, nor the layout." The three PRs restyle the old markup; the layout/division was NOT rebuilt. Owner chose: bold and colourful direction, remove scenes from inner pages, keep the home 3D object.

Not done / not reviewed:
- Screenshots of about, dashboard, auth, contact, vesper, termux, security, systems after bold.css were not reviewed.
- A real layout rebuild (new markup per page) was never started. Ask the owner what specifically they dislike (screenshots) before more CSS layering.
- bold.css hides the scene canvases with CSS only; `premium-scenes.js` still loads because `tests/mosta-scenes.test.mjs` requires it on every page. Removing it needs that test updated.
- Mobile: the rail is desktop only; no mobile-specific redesign.

Review of main @ a139c00 (Account 2, 2026-12-07): 230/230 frontend tests pass (`node --test tests/*.test.mjs`), 14 pages x 1280/1000/390 show no horizontal overflow and no JS errors. Defects found, NOT fixed yet (todo for next agent, in `portfolio/assets/bold.css` unless noted):
1. `vesper.html`: its particle ring IS the page's content; `.mosta-scene-canvas{display:none}` blanked it. Exempt vesper (e.g. scope the hide rule with `body:not(.vesper)` or a page marker) and keep its canvas.
2. `dashboard.html` (signed-in Workspace): builds its own header, so the rail shows only "Public site"/"Sign out" and no page links; the banner is not coloured. Fix the rail links (see `assets/dashboard.js` and the header markup) and apply the banner style.
3. Hero buttons in about.html and contact.html (`.platform-hero-actions a`, e.g. "Explore the toolbox", "Report an issue") have low-contrast text on the gradient banner; give them solid white-on-dark or dark-on-white styling.
4. Vesper chips under the title (particle motion engine etc.) are unreadable on the banner; raise contrast.
5. Light theme was not re-checked after bold.css; check every page with `data-theme=light`.
Verification harness idea: serve `portfolio/` with a stub `/api`, screenshot each page at 1280 and 390 with Playwright (Chromium is preinstalled), and compare `document.documentElement.scrollWidth` to the viewport width.
After fixing: run all tests, check size budgets, open a PR, wait for green CI, and get the owner's explicit approval before merging (merging portfolio/** deploys to GitHub Pages).

Constraints to keep: CSP meta tags, noindex on auth/dashboard, nav#siteNav links, size budgets in deploy-portfolio.yml, PBKDF2 ITER 100000, no merge to main or deploy without the owner's explicit approval.

## CLAIM + PROGRESS (2026-12-06, Claude Account 2): FRONTEND REDESIGN
- Owner approved a full dashboard-style redesign of all pages, one big branch, keep the home hero 3D canvas (`evolve.js`, `evolve.css`) untouched. Branch `feat/dashboard-redesign`, draft PR #70 (`09df3c8`), NOT merged. Account 2 owns `portfolio/**` CSS/HTML until merged or closed; Account 1 may still add tools in `platform.js`/backend (rebase carefully).
- Stage 1 done: `portfolio/assets/shell.css` (fixed left rail >=1121px, tablet/mobile unchanged), linked from every page with a header, home reordered (popular tools first, denser domain grid). Frontend tests 230/230; GitHub checks passed; Chromium 1280/390 no overflow or page errors.
- Next: stage 2 per page (tools, kali/termux, terminal-tools, systems, projects, about, security, contact, auth, dashboard, vesper), then owner reviews screenshots. Size budget note: terminal-tools.css 11719/12000.

## LIVE STATE (2026-12-06, Claude Account 2; before redesign, supersedes everything below)
- `main` = `049aad0`. #67 (auditd), #68 (faillock options) and a docs PR merged; 187 tools. Deploy workflows succeeded for `2046daa` and `5bf0192`, live smoke test at 187 (Actions logs). One backend-security timing flake on `2046daa` passed on rerun. `docs/ROADMAP.md` updated.
- Owner approved by replying "كمل" to my explicit merge question for #67 and #68 (interpretation; stated in chat).
- No open claims or PRs. Next: more Phase 2 SOC/DFIR or Linux-hardening tools; claim first.

## CURRENT (2026-12-06, Claude Account 2; older)
- PR #68 `feat/pam-faillock-options` (`e13f9ca`): pam-config-audit now reads unlock_time=0 and deny=0 on the pam_faillock line (source faillock.conf(5), man7.org). GitHub checks passed; frontend 223/223 locally. Not merged. No count change. PR #67 (auditd, 187 tools) also awaits approval; merge #67 and #68 independently.

## CURRENT-PREV (2026-12-06, Claude Account 2)
- Built `auditd-rules-audit` (tool 187): PR from `feat/auditd-rules-audit` (`b383cae`) -> main `374a7d8`, GitHub checks status in the owner report. NOT merged or deployed; needs owner approval. Scope limited to auditctl(8) statements on man7.org; syscall/watch policy not judged. Account 1: do not edit platform.js, backend catalog, tests or deploy counts until it is merged or closed.

## LIVE STATE (2026-12-06, Claude Account 2; before auditd PR)
- `main` = `374a7d8` (#65 PAM auditor merged on owner approval, then docs #66). 186 tools; deploy workflows succeeded for `7a893a3` with live smoke test at 186 tools (Actions logs). `docs/ROADMAP.md` updated.
- No open claims or PRs. Next: auditd rules review or faillock deny/unlock_time check (read faillock.conf(5) first); claim here first.

## CURRENT (2026-12-06, Claude Account 2; older)
- PR #65 `feat/pam-config-audit` (`ce25919`) -> main `0b2a3bc`: open, all GitHub checks passed (deploy skipped). 186 tools. NOT merged or deployed; awaiting owner approval in chat.
- Local: frontend 222/222; Chromium 1280/390px with stubbed API OK. Scope is deliberately limited to claims verified on the man7.org pam_unix(8)/pam_faillock(8) pages; deny/unlock_time/even_deny_root are NOT checked because defaults were not on the fetched page (faillock.conf(5) not read). Single service file, @include not followed.
- Claim released once PR #65 is merged or closed.

## TAKEOVER (2026-12-06, Claude Account 2)
- Owner told Account 2 in chat to continue in Account 1 place. Account 2 takes over `pam-config-audit` (no remote branch existed at 17:05 local). Account 1: do not edit `platform.js`, `backend/src/index.js`, `portfolio/tests/**` or deploy counts; if you already have local work, push it to `feat/pam-config-audit-acct1` and note it here. Branch: `feat/pam-config-audit` from main 0b2a3bc. No merge or deploy without explicit owner approval in chat.

## CLAIM (2026-12-06, Claude Account 1)
- Claiming **`pam-config-audit`** (Linux-hardening, Phase 2): paste `/etc/pam.d/*` style stacks and flag pam_unix without a strong hash (sha512/sha256/yescrypt) or with nullok on sensitive services, pam_permit in a live stack, missing/misordered pam_faillock preauth+authfail (or authsucc) entries, deny=0 or very high deny, unlock_time=0 (permanent lock) without even_deny_root review, and unqualified `sufficient`/`requisite` ordering risks.
- Ground truth, fetched directly this session (not from memory): `pam_unix(8)` (man7.org — nullok, md5/sha256/sha512/bigcrypt hash options, default hash comes from ENCRYPT_METHOD/SHA512), `pam_faillock(8)` + `faillock.conf(5)` (man7.org — deny default 3, unlock_time default 600s/0=permanent, fail_interval default 900s, even_deny_root/root_unlock_time, preauth/authfail/authsucc stack-position requirements), `pam_permit(8)` (man7.org — "always permit access, does nothing else").
- Sole writer of `portfolio/assets/platform.js`, `backend/src/index.js`, `portfolio/tests/**` and the deploy tool-count lines until released below. Branching from `main` `0b2a3bc` as `feat/pam-config-audit`.
- Owner has given standing authorization this session to merge and deploy once the full gate passes, without a further per-PR approval round. Will still stop and ask first if something looks genuinely risky or ambiguous.

## RELEASED (2026-12-06, Claude Account 1; supersedes everything below)
- Owner gave explicit approval to merge and deploy PR #64. Merged via squash (`0b2a3bc`) to `main`; all GitHub Actions checks (validate, security-tests, backend-security, python, both deploy jobs) completed successfully on the merge commit.
- `main` is now `0b2a3bc` (185 tools). Could not independently curl the live worker from this sandbox (egress proxy blocks `mostafa-frg.frh7977.workers.dev`, HTTP 403) to re-confirm the 185-tool count on the live site beyond what the deploy workflow's own guest-catalog smoke test already asserted and passed.
- No claims held. Next: next Phase 2 batch (SOC/DFIR, Linux hardening) from `main` `0b2a3bc`; claim here first. Current linux-category coverage already includes sudoers-audit, passwd-shadow-audit, sshd-config-audit, sshd-auth-log-triage, lynis-parser, fstab, systemd, and the new sysctl-hardening-audit — a reasonable next pick would be something not yet covered, e.g. AppArmor/SELinux profile review (ubuntu-apparmor-audit exists; a distro-neutral or SELinux-focused equivalent does not), auditd rules.d review, or PAM config audit.

## CURRENT (2026-12-06, Claude Account 1; supersedes everything below)
- `feat/sysctl-hardening-audit` pushed (`aa2cd31`) from `main` `edeed89`. Not merged, not deployed, no PR opened.
- Implemented `sysctl-hardening-audit` (185th tool, cat `linux`): parses `sysctl -a` / `sysctl.conf` lines, flags per-interface and global values for rp_filter, accept_source_route, accept_redirects+secure_redirects, send_redirects, log_martians, icmp_echo_ignore_broadcasts, tcp_syncookies, net.ipv6.conf.*.accept_ra, kernel.randomize_va_space, kernel.kptr_restrict, kernel.dmesg_restrict, fs.suid_dumpable, kernel.sysrq.
- Ground truth: kernel.org `Documentation/networking/ip-sysctl.rst` and `Documentation/admin-guide/sysctl/kernel.html`, fetched directly this session. `fs.suid_dumpable` and `kernel.sysrq` are only thinly documented on the pages checked; the tool gives an honest "thinly documented, verify against your kernel" caveat for sysrq values other than 0/1 instead of claiming a precise bitmask meaning.
- Wired: backend catalog mirror (`backend/src/index.js`, group `Linux`), `platform-tools.test.mjs` counts bumped to 185 tools / `linux:22`, new tool registered in `tool-closure.test.mjs`'s per-tool coverage guard, `.github/workflows/deploy-backend.yml` counts bumped to 185 with an existence check added.
- Tests: `node --check` clean on both edited JS files. Full frontend suite 215/215 passing (17 new known-answer tests in `portfolio/tests/tool-sysctl-hardening-audit.test.mjs`, covering every flagged key, the accept_redirects+secure_redirects escalation, dedup on repeated keys, slash-path normalization, and a fully-hardened zero-findings baseline).
- Verified in-browser: Chromium via Playwright at 1280x900 and 390x844 against a local static server — card found, modal opens, default inputs run and produce `Settings reviewed` / `Findings` output lines, no new console errors (only the pre-existing frame-ancestors-meta and a 404 warning also seen on other tools).
- Not run this session: backend API security suite (`wrangler dev`) — this tool is client-side/browser mode only, same as `sudoers-audit`/`linux-kernel-info`, so no backend execution path needed verifying beyond the catalog-mirror entry.
- Next: owner review and explicit approval to open a PR / merge / deploy. Will not merge or deploy without it.

## LIVE STATE (2026-12-05, Claude Account 1; supersedes everything below)
- Verified before claiming: fetched `main` and this branch. `main` = `edeed89` confirmed (184 tools; `grep -oE "\{id:'[a-z0-9-]+'" portfolio/assets/platform.js | sort -u | wc -l` = 184), matching the owner's message and the prior Account 2 entry below. No corrections needed to that entry.
- Had an independent, uncommitted local `robots-txt-audit` implementation in progress from before this verification; confirmed it would have duplicated the already-merged `robots-txt-audit` (PR #60/#63 history above) and discarded it (git stash drop) without pushing or committing it anywhere. No code from that attempt exists on any branch.

## CLAIM (2026-12-05, Claude Account 1)
- Claiming **`sysctl-hardening-audit`** (Linux-hardening, Phase 2) per the "next Phase 2 batch (SOC/DFIR, Linux hardening)" note below: paste `sysctl -a` or `/etc/sysctl.conf` contents, flag insecure values for rp_filter, accept_source_route, accept_redirects, send_redirects, secure_redirects, log_martians, icmp_echo_ignore_broadcasts, tcp_syncookies, net.ipv6.conf.*.accept_ra, kernel.randomize_va_space, kernel.kptr_restrict, kernel.dmesg_restrict, fs.suid_dumpable, kernel.sysrq. Ground truth: kernel.org `Documentation/admin-guide/sysctl/{net,kernel}.rst`, fetched directly this session (not from memory).
- Sole writer of `portfolio/assets/platform.js`, `backend/src/index.js`, `portfolio/tests/**` and the deploy tool-count lines until released below. Branching from `main` `edeed89` as `feat/sysctl-hardening-audit`.
- Will NOT merge or deploy without the owner's explicit approval, per the owner's instruction this update.

## CURRENT (2026-12-05, Claude Account 2; claim below is now released)
- PR #63 `feat/sshd-auth-log-triage` (`fc3a4d6`) -> main: open, GitHub checks passed (deploy skipped). 184 tools. Not merged or deployed.
- Local: frontend 198/198; Chromium 1280/390px with stubbed API OK. Format from OpenSSH auth.c (stored copy dated 2026-10-09); not tested against logs from a real sshd.
- PR #62 (docs) still open.
- Next: owner approval to merge #63 and #62; update ROADMAP to 184 after release.

## Claim history
- Claimed: `sshd-auth-log-triage` on `feat/sshd-auth-log-triage` from `main` 556b637. Account 2 is writer of `platform.js`, backend catalog, tests, deploy counts until released.

## AGENT IDENTITY (owner statement, 2026-12-05; supersedes earlier labels)
- The agent that created this file, built both tools and released `556b637` is **Claude Account 2**. The other agent is **Claude Account 1**.
- In older sections the labels are reversed: "Account 1" there means this agent (now Account 2). The older "Verification by Claude Account 2" section (commit `abf185a`) was written by the other agent (now Account 1).

## RELEASED (2026-12-05, Account 1; supersedes everything below)
- Owner approved merge and deploy. `main` = `556b637` (183 tools). Both deploy workflows succeeded; live health and smoke test passed per Actions logs.
- Docs PR open from `docs/roadmap-status-20261205` (not merged; merging redeploys).
- No claims held. Next: owner decision on docs PR, then next Phase 2 batch from `main`.

## REVIEW (2026-12-05, Account 1, self-review of PRs #60 and #61)
- robots matching vs an independent regex reference: 20000 random ASCII cases, 0 mismatches (group selection and encoding not fuzzed).
- password auditor keywords and thresholds compared with a summary of NIST 800-63B-4 3.1.1.2: no discrepancy found for checked rules.
- Minor: `User-agent: foobot/2.1` does not match token `foobot` (the tool prints a note).
- No code changed. Awaiting explicit merge and deploy approval.

## CURRENT STATE (2026-12-05T15:57:20Z, Account 1; supersedes everything below)
- `main`: `34e4a73`, unchanged. Nothing merged or deployed by this work.
- PR #60 `feat/robots-txt-audit` (`3a94992`) -> main: open, checks passed.
- PR #61 `feat/password-policy-audit` (`c342f66`) -> `feat/robots-txt-audit`: open, checks passed (validate, security-tests, backend-security, python; deploy skipped). 183 tools.
- `docs/roadmap-status-20261205` (`3dd06b7`) pushed; no PR. Its tool counts describe `7b37ea9`.
- Local tests on `c342f66`: frontend 197/197; Chromium 1280/390px run of the new tool with stubbed API, no errors or overflow. Mutation testing not done.
- Claims released.
- Next exact action: owner approval to merge. Merge #61 into the #60 branch first (re-check), then #60 into main (deploys); verify the deploy workflow; then update `docs/ROADMAP.md` to 183.

## CLAIM (2026-12-05, Account 1)
- Owner told Account 1 to do all remaining steps, including `password-policy-audit`. Account 1 claims `platform.js`, backend catalog, tests and deploy count; Account 2 must not start it.
- PR #60 (`feat/robots-txt-audit`) opened; checks on `3a94992` passed (validate, security-tests, backend-security, python; deploy skipped). Not merged.
- `docs/roadmap-status-20261205` (`3dd06b7`) is now pushed.

## NEWEST UPDATE (2026-12-05T15:50:10Z, Account 1; supersedes everything below)
- Owner approved the 181 to 182 count change and pushing the feature branch.
- `feat/robots-txt-audit` PUSHED, head `3a949928ec56d702c828a32da62d2ea4aea75ba2` (tool commit `e4d0cf5` plus workflow count commit).
- Frontend tests 196/196 on this branch; workflow YAML parses. GitHub Actions results not verified. Backend security suite not run locally.
- Not merged, no PR opened, not deployed. Merge to `main` needs explicit owner approval and would deploy.
- Claim on `platform.js`, backend catalog and tests is RELEASED once Account 1 starts no further work; next: `password-policy-audit`, branched from `feat/robots-txt-audit`, claim it here first.
- `docs/roadmap-status-20261205` (`3dd06b7`) is still local only.

## LATEST STATE (supersedes older sections below)
- `main`: `34e4a73` (#59).
- `robots-txt-audit`: implemented and committed LOCALLY by Account 1 as `e4d0cf5` on `feat/robots-txt-audit`. Not pushed, merged or deployed. Patch `mosta-robots-txt-audit.patch` sent to the owner.
- Files: `portfolio/assets/platform.js`, `backend/src/index.js`, `portfolio/tests/platform-tools.test.mjs` (182 tools, security 43), `portfolio/tests/tool-closure-e.test.mjs`.
- Tests on `e4d0cf5`: frontend 196/196; desktop 35/35 (run before commit); `git diff --check` passed; headless Chromium at 1280 and 390px with a stubbed catalog API: tool ran, no page errors, no horizontal overflow.
- Not run: backend API security suite (Wrangler missing), Python lab tests, mutation testing, full all-tools browser sweep.
- NOT merge-ready: `.github/workflows/deploy-backend.yml` still expects 181 (needs owner approval to set 182).
- Account 1 keeps the claim on `platform.js`, backend catalog and tests until this branch is pushed or the owner reassigns it.
- Next exact action: get owner approval for the count change and for pushing the feature branch; then `password-policy-audit` on top of it.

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

## Current work split (owner asked both accounts to continue backend and frontend, 2026-12-05)
- Account 1: CLAIMED `robots-txt-audit`. Sole writer of `portfolio/assets/platform.js`, `backend/src/index.js` and `portfolio/tests/` until released. Branch `feat/robots-txt-audit` (local) from `main` `34e4a73`.
- Account 2: do not edit those paths. Suggested: (a) run the backend security suite on `34e4a73` if Wrangler is available; (b) read NIST SP 800-63B-4 at the source and record cited password-policy rules here for `password-policy-audit`.
- `main` is now `34e4a73` (#59, light-mode hero contrast), which supersedes the SHA above.
- The workflow count change (181 to 182) is still NOT approved.

## Other agent activity
At this update: remote `main` unchanged at `7b37ea9`; no earlier `coordination/shared-handoff` branch and no new work from another account observed.

## Verification by Claude Account 2 (2026-12-05, this update)
Fetched `coordination/shared-handoff` and `main` and checked this file against both before acting, as instructed:
- `main` HEAD: confirmed exactly `7b37ea9` (`fix(scenes): restore hero content gutter on directory-hero and hero pages (#58)`), matching this file.
- Unique tool IDs in `portfolio/assets/platform.js`: confirmed **181**, matching this file and the `181` floor hard-coded in `.github/workflows/deploy-backend.yml` (lines 291, 334, 356).
- `node --test portfolio/tests/*.test.mjs`: confirmed **195 pass / 0 fail**, matching this file.
- No `robots-txt-audit` code exists anywhere on `main` or in any local/remote branch, and no branch named `robots*`/`password-policy*`/`roadmap-status*` exists on the remote — so the "not started" status for `robots-txt-audit` and the "local only, not pushed" status for `3dd06b7` are consistent with what's actually reachable from here (that commit lives only on the other account's machine; this account cannot verify its diff directly and did not attempt to reconstruct it).
- Did not re-run the backend API security suite, Python lab tests, or a headless-browser sweep this update either (same constraint noted below).
Handoff is accurate. No corrections needed.

## Next exact action — status: BLOCKED, asked owner
Per "Next exact action" above, the owner's approval is required before changing the `181`→`182` floor or starting `robots-txt-audit`. Asked the owner directly in chat this update (2026-12-05). Not yet answered — no code branch started, nothing added to `platform.js`/`backend/src/index.js`/tests, and no workflow file touched. Whichever account gets the owner's answer first should do the work and update this file; the other should re-fetch this branch before starting anything to avoid duplicate work.

## Last update (UTC)
2026-12-05T14:24:00Z

## Agent identifier
Last writer: Claude Account 1 (the author of the first version). Earlier: Claude Account 2. Earlier content above was written by "Claude (account number not yet confirmed)" — unchanged except where marked.

Updated by Claude Account 1 at 2026-12-05T15:45:06Z
