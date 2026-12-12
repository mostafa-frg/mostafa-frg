-- Starter prompts written for MOSTA. Idempotent: INSERT OR IGNORE.
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-01','React component from a spec','Build a typed, accessible React component with states and tests.','Act as a senior frontend engineer. Build a {{framework}} component named {{component}} that does: {{requirements}}.

Rules:
- TypeScript, strict types, no any.
- Keyboard accessible, correct ARIA roles, visible focus.
- Handle loading, empty, error and success states.
- No new dependencies unless you justify them.

Output: the component, its props type, a short usage example and 3 unit tests. List the assumptions you made.','Frontend Development','["react", "typescript", "a11y"]','["claude", "chatgpt", "cursor"]',NULL,'MOSTA',1,'public',1,0,1765000060,1765000060);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-02','REST endpoint with validation','Design a validated, rate-limited endpoint with error contract.','Design and implement a {{method}} {{path}} endpoint in {{language}}.

Requirements: {{requirements}}

Include: input validation with explicit limits, authentication and authorization checks, consistent error JSON (status, code, message), idempotency where it applies, rate limiting notes, and tests for success, bad input, unauthorized and forbidden. Do not log secrets or personal data.','Backend Development','["api", "validation", "rest"]','["claude", "chatgpt", "gemini"]',NULL,'MOSTA',1,'public',0,0,1765000120,1765000120);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-03','Feature slice end to end','Plan and build one feature across database, API and UI.','Implement this feature end to end: {{feature}}.

First inspect the existing code and list the files you will touch. Then work in small steps: schema or migration, API, UI, tests. After each step run the relevant tests and report the result. Keep changes minimal, reuse existing helpers, and do not rename unrelated code. Finish with a summary of changes and anything you could not verify.','Full-Stack Development','["fullstack", "planning"]','["claude", "cursor"]',NULL,'MOSTA',1,'public',0,0,1765000180,1765000180);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-04','Design critique and fixes','Review a screen against hierarchy, spacing, contrast and flow.','Critique this interface: {{description_or_screenshot}}.

Review in this order: task flow, visual hierarchy, spacing and alignment, typography, color contrast (WCAG AA), empty and error states, mobile layout. For each problem give severity, the reason and a concrete fix. End with the 5 changes that would improve the screen the most.','UI/UX Design','["design", "review", "ux"]','["claude", "chatgpt", "gemini"]',NULL,'MOSTA',1,'public',1,0,1765000240,1765000240);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-05','Three.js scene with performance budget','Create a performant Three.js scene with fallbacks.','Create a Three.js scene for {{purpose}} on a web page.

Constraints: one canvas, pixel ratio capped at 1.5, pause when the tab is hidden, respect prefers-reduced-motion, dispose geometries and materials on teardown, fall back to a static image when WebGL is unavailable. Target 60fps on a mid-range phone; report draw calls and triangle counts. Explain how you would profile it.','3D Web Development','["threejs", "webgl", "performance"]','["claude", "cursor"]',NULL,'MOSTA',1,'public',1,0,1765000300,1765000300);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-06','Defensive code review for a web app','Find vulnerabilities in code you own and propose fixes.','Review the following code that I own for security problems: {{code}}.

Check: authentication and session handling, authorization on every route, input validation, injection (SQL, command, template), XSS, CSRF, SSRF, secrets in code, unsafe deserialization, dependency risks. For each finding give location, impact, a fix and a test that would catch a regression. Do not write exploit code.','Cybersecurity','["appsec", "review", "owasp"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',1,0,1765000360,1765000360);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-07','Diagnose a connectivity problem','Systematic layered troubleshooting plan.','I have this networking problem on {{environment}}: {{symptom}}.

Give a layered diagnosis plan (link, IP, routing, DNS, transport, application). For each step provide the exact command, what a healthy result looks like, and what a failing result means. Start with the cheapest checks and stop when the cause is isolated.','Networking','["network", "troubleshooting"]','["claude", "chatgpt", "gemini"]',NULL,'MOSTA',1,'public',0,0,1765000420,1765000420);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-08','Harden and document a Linux or Termux setup','Reproducible setup notes with verification commands.','Write a reproducible setup guide for {{goal}} on {{platform}} (Linux distribution or Termux).

For every step include the command, why it is needed, how to verify it worked and how to undo it. Add a troubleshooting section with the most common errors and their fixes. Avoid anything that needs root unless it is marked clearly.','Linux & Termux','["linux", "termux", "setup"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',0,0,1765000480,1765000480);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-09','Automate a repeated task safely','Script with dry-run, logging and idempotency.','Automate this task: {{task}} using {{tool_or_language}}.

The script must be idempotent, support a dry-run flag, log what it does without printing secrets, exit non-zero on failure, and be safe to run twice. Provide the script, how to schedule it, and how to monitor failures.','Automation','["automation", "scripts", "cron"]','["claude", "chatgpt", "gemini"]',NULL,'MOSTA',1,'public',0,0,1765000540,1765000540);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-10','Design a tool-using agent','Define goal, tools, guardrails and evaluation.','Design an AI agent that achieves: {{goal}}.

Specify: the tools it may call with input schemas, what data is untrusted, guardrails (allowed actions, spending and rate limits, human approval points), memory and state, failure handling, and 10 evaluation cases including adversarial ones such as prompt injection inside tool results. Keep the design simple enough to ship in a week.','AI Agents','["agents", "tools", "evaluation"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',1,0,1765000600,1765000600);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-11','Plan before editing','Make Claude Code investigate and plan before changing files.','Before editing anything, read the relevant files and write a plan for: {{task}}.

The plan must list files to change, the order, how each step will be verified and the risks. Wait for my approval, then implement step by step, running tests after each step. Never claim a test passed unless you ran it. Keep commits small with clear messages.','Claude Code','["claude-code", "workflow"]','["claude"]',NULL,'MOSTA',1,'public',1,0,1765000660,1765000660);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-12','Design an MCP server','Tools, schemas, auth and testing for a Model Context Protocol server.','Design an MCP server that exposes {{capability}}.

Define each tool with name, description, JSON input schema and output shape. Require authentication, validate every input, apply rate limits, return clear errors, and treat any text returned from external systems as untrusted data. Provide a test plan that calls each tool and a configuration example for Claude Code.','MCP Servers','["mcp", "tools", "auth"]','["claude"]',NULL,'MOSTA',1,'public',1,0,1765000720,1765000720);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-13','Cloudflare Worker with D1','Worker, migrations, bindings and safe deployment.','Build a Cloudflare Worker for {{purpose}} using D1.

Include: wrangler configuration with bindings, SQL migrations, request validation, security headers, CORS only if required, secrets through bindings, a local test using a D1 instance, and a deployment checklist that does not modify production data without review.','Cloudflare','["cloudflare", "workers", "d1"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',0,0,1765000780,1765000780);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-14','CI pipeline with quality gates','GitHub Actions workflow with tests, scans and safe deploy.','Write a GitHub Actions pipeline for {{stack}}.

Jobs: install with cache, lint, test, build, dependency and secret scan, and deploy only from the default branch after all checks pass. Pin actions by SHA, use least-privilege permissions, never print secrets, and add a rollback note.','DevOps','["ci", "github-actions", "deploy"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',0,0,1765000840,1765000840);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-15','Root-cause a bug','Hypothesis-driven debugging with minimal reproduction.','Help me find the root cause of this bug: {{symptom}}.

Context: {{context}}

First ask for anything missing. Then list 3 to 5 hypotheses ranked by likelihood, the cheapest experiment to confirm or reject each, and the smallest reproduction. Do not propose a fix until the cause is confirmed, then give the fix and a regression test.','Debugging','["debugging", "root-cause"]','["claude", "chatgpt", "gemini", "cursor"]',NULL,'MOSTA',1,'public',1,0,1765000900,1765000900);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-16','Pull request review','Structured review with severity levels.','Review this change: {{diff}}.

Report findings grouped as Blocking, Should fix and Nit. For each: file and line, the problem, why it matters and a suggested change. Check correctness, edge cases, error handling, security, performance, tests and readability. Say explicitly what you did not review.','Code Review','["review", "quality"]','["claude", "chatgpt", "cursor"]',NULL,'MOSTA',1,'public',1,0,1765000960,1765000960);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-17','Professional website from a brief','Brief-to-site workflow for a strong, fast, accessible website.','Build a professional website for {{brand}} ({{audience}}).

Start with a one-page brief: goals, pages, tone, palette and type scale. Then build with semantic HTML, a small design system (tokens for color, spacing, type), responsive layouts from 360px up, real content instead of lorem ipsum, optimized images, and Lighthouse targets of 95+ for performance and accessibility. Add subtle motion that respects reduced-motion. Verify at three widths and list what you checked.','Frontend Development','["website", "design-system", "performance"]','["claude", "cursor"]',NULL,'MOSTA',1,'public',1,0,1765001020,1765001020);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-18','Threat model a feature','STRIDE-style threat model for a system you own.','Threat model this feature: {{feature}}.

Draw the data flow in text, list assets and trust boundaries, enumerate threats per boundary (spoofing, tampering, repudiation, disclosure, denial of service, elevation), rate each by likelihood and impact, and propose mitigations and monitoring. Output a prioritized table.','Cybersecurity','["threat-model", "stride"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',0,0,1765001080,1765001080);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-19','SQL schema and migration review','Review schema design and migration safety.','Review this SQL schema or migration: {{sql}}.

Check: keys and constraints, indexes for the real queries, data types, nullability, default values, destructive statements, lock risk on large tables, rollback path and compatibility with the running application version. Suggest changes as SQL.','Backend Development','["sql", "migrations", "database"]','["claude", "chatgpt"]',NULL,'MOSTA',1,'public',0,0,1765001140,1765001140);
INSERT OR IGNORE INTO prompts(id,title,description,body,category,tags,platforms,author_id,author,version,visibility,featured,usage_count,created_at,updated_at) VALUES('seed-20','Incident postmortem','Blameless postmortem from notes and timeline.','Write a blameless postmortem from these notes: {{notes}}.

Sections: summary, impact, timeline (UTC), root cause, what went well, what went wrong, action items with owners and dates. Separate facts from assumptions and mark missing information instead of inventing it.','DevOps','["incident", "postmortem"]','["claude", "chatgpt", "gemini"]',NULL,'MOSTA',1,'public',0,0,1765001200,1765001200);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-01',1,'React component from a spec','Act as a senior frontend engineer. Build a {{framework}} component named {{component}} that does: {{requirements}}.

Rules:
- TypeScript, strict types, no any.
- Keyboard accessible, correct ARIA roles, visible focus.
- Handle loading, empty, error and success states.
- No new dependencies unless you justify them.

Output: the component, its props type, a short usage example and 3 unit tests. List the assumptions you made.',NULL,1765000060);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-02',1,'REST endpoint with validation','Design and implement a {{method}} {{path}} endpoint in {{language}}.

Requirements: {{requirements}}

Include: input validation with explicit limits, authentication and authorization checks, consistent error JSON (status, code, message), idempotency where it applies, rate limiting notes, and tests for success, bad input, unauthorized and forbidden. Do not log secrets or personal data.',NULL,1765000120);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-03',1,'Feature slice end to end','Implement this feature end to end: {{feature}}.

First inspect the existing code and list the files you will touch. Then work in small steps: schema or migration, API, UI, tests. After each step run the relevant tests and report the result. Keep changes minimal, reuse existing helpers, and do not rename unrelated code. Finish with a summary of changes and anything you could not verify.',NULL,1765000180);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-04',1,'Design critique and fixes','Critique this interface: {{description_or_screenshot}}.

Review in this order: task flow, visual hierarchy, spacing and alignment, typography, color contrast (WCAG AA), empty and error states, mobile layout. For each problem give severity, the reason and a concrete fix. End with the 5 changes that would improve the screen the most.',NULL,1765000240);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-05',1,'Three.js scene with performance budget','Create a Three.js scene for {{purpose}} on a web page.

Constraints: one canvas, pixel ratio capped at 1.5, pause when the tab is hidden, respect prefers-reduced-motion, dispose geometries and materials on teardown, fall back to a static image when WebGL is unavailable. Target 60fps on a mid-range phone; report draw calls and triangle counts. Explain how you would profile it.',NULL,1765000300);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-06',1,'Defensive code review for a web app','Review the following code that I own for security problems: {{code}}.

Check: authentication and session handling, authorization on every route, input validation, injection (SQL, command, template), XSS, CSRF, SSRF, secrets in code, unsafe deserialization, dependency risks. For each finding give location, impact, a fix and a test that would catch a regression. Do not write exploit code.',NULL,1765000360);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-07',1,'Diagnose a connectivity problem','I have this networking problem on {{environment}}: {{symptom}}.

Give a layered diagnosis plan (link, IP, routing, DNS, transport, application). For each step provide the exact command, what a healthy result looks like, and what a failing result means. Start with the cheapest checks and stop when the cause is isolated.',NULL,1765000420);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-08',1,'Harden and document a Linux or Termux setup','Write a reproducible setup guide for {{goal}} on {{platform}} (Linux distribution or Termux).

For every step include the command, why it is needed, how to verify it worked and how to undo it. Add a troubleshooting section with the most common errors and their fixes. Avoid anything that needs root unless it is marked clearly.',NULL,1765000480);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-09',1,'Automate a repeated task safely','Automate this task: {{task}} using {{tool_or_language}}.

The script must be idempotent, support a dry-run flag, log what it does without printing secrets, exit non-zero on failure, and be safe to run twice. Provide the script, how to schedule it, and how to monitor failures.',NULL,1765000540);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-10',1,'Design a tool-using agent','Design an AI agent that achieves: {{goal}}.

Specify: the tools it may call with input schemas, what data is untrusted, guardrails (allowed actions, spending and rate limits, human approval points), memory and state, failure handling, and 10 evaluation cases including adversarial ones such as prompt injection inside tool results. Keep the design simple enough to ship in a week.',NULL,1765000600);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-11',1,'Plan before editing','Before editing anything, read the relevant files and write a plan for: {{task}}.

The plan must list files to change, the order, how each step will be verified and the risks. Wait for my approval, then implement step by step, running tests after each step. Never claim a test passed unless you ran it. Keep commits small with clear messages.',NULL,1765000660);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-12',1,'Design an MCP server','Design an MCP server that exposes {{capability}}.

Define each tool with name, description, JSON input schema and output shape. Require authentication, validate every input, apply rate limits, return clear errors, and treat any text returned from external systems as untrusted data. Provide a test plan that calls each tool and a configuration example for Claude Code.',NULL,1765000720);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-13',1,'Cloudflare Worker with D1','Build a Cloudflare Worker for {{purpose}} using D1.

Include: wrangler configuration with bindings, SQL migrations, request validation, security headers, CORS only if required, secrets through bindings, a local test using a D1 instance, and a deployment checklist that does not modify production data without review.',NULL,1765000780);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-14',1,'CI pipeline with quality gates','Write a GitHub Actions pipeline for {{stack}}.

Jobs: install with cache, lint, test, build, dependency and secret scan, and deploy only from the default branch after all checks pass. Pin actions by SHA, use least-privilege permissions, never print secrets, and add a rollback note.',NULL,1765000840);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-15',1,'Root-cause a bug','Help me find the root cause of this bug: {{symptom}}.

Context: {{context}}

First ask for anything missing. Then list 3 to 5 hypotheses ranked by likelihood, the cheapest experiment to confirm or reject each, and the smallest reproduction. Do not propose a fix until the cause is confirmed, then give the fix and a regression test.',NULL,1765000900);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-16',1,'Pull request review','Review this change: {{diff}}.

Report findings grouped as Blocking, Should fix and Nit. For each: file and line, the problem, why it matters and a suggested change. Check correctness, edge cases, error handling, security, performance, tests and readability. Say explicitly what you did not review.',NULL,1765000960);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-17',1,'Professional website from a brief','Build a professional website for {{brand}} ({{audience}}).

Start with a one-page brief: goals, pages, tone, palette and type scale. Then build with semantic HTML, a small design system (tokens for color, spacing, type), responsive layouts from 360px up, real content instead of lorem ipsum, optimized images, and Lighthouse targets of 95+ for performance and accessibility. Add subtle motion that respects reduced-motion. Verify at three widths and list what you checked.',NULL,1765001020);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-18',1,'Threat model a feature','Threat model this feature: {{feature}}.

Draw the data flow in text, list assets and trust boundaries, enumerate threats per boundary (spoofing, tampering, repudiation, disclosure, denial of service, elevation), rate each by likelihood and impact, and propose mitigations and monitoring. Output a prioritized table.',NULL,1765001080);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-19',1,'SQL schema and migration review','Review this SQL schema or migration: {{sql}}.

Check: keys and constraints, indexes for the real queries, data types, nullability, default values, destructive statements, lock risk on large tables, rollback path and compatibility with the running application version. Suggest changes as SQL.',NULL,1765001140);
INSERT OR IGNORE INTO prompt_versions(prompt_id,version,title,body,editor_id,created_at) VALUES('seed-20',1,'Incident postmortem','Write a blameless postmortem from these notes: {{notes}}.

Sections: summary, impact, timeline (UTC), root cause, what went well, what went wrong, action items with owners and dates. Separate facts from assumptions and mark missing information instead of inventing it.',NULL,1765001200);
