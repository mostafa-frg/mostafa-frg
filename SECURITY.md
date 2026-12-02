# Security Policy

## Scope

MOSTA contains several distinct components:

- A public static portfolio and browser-based engineering tools.
- A Cloudflare Worker API backed by Cloudflare D1 for the authenticated workspace.
- Local desktop utilities and controlled cybersecurity labs in this repository.

Public browser tools do not require an account. Tools designed for local processing run in the browser; tools that call external providers disclose the relevant provider and request data in the site's Security & Privacy page.

The workspace uses server-side authentication and authorization. The API enforces administrator and user roles, account status, per-user tool grants, session validation, and administrative audit events. The GitHub Pages mirror is static; authenticated workspace requests are redirected to the production Worker origin.

Do not treat client-side UI visibility, search-engine exclusion, or static-page metadata as an authorization boundary. Access control must be enforced by the Worker API.

## Safe use

- Run labs and security tests only on systems you own or are explicitly authorized to assess.
- Review each lab's README and limitations before execution.
- Never commit credentials, API keys, tokens, passwords, private logs, private keys, or real customer data.
- Treat sample logs, configurations, addresses, and tokens as test data.
- Do not submit sensitive inputs to external lookup providers.

## Reporting a concern

Please do not publish credentials, private information, or an unpatched exploit in a public issue. If GitHub private vulnerability reporting is enabled for this repository, use the repository's Security reporting flow. Otherwise, contact the maintainer through the professional contact links on the portfolio and share only the minimum details needed to reproduce the concern safely.

## Hosting and security boundaries

The production workspace is served by a Cloudflare Worker with a D1 database. The public portfolio is also published as a static GitHub Pages mirror; its workspace links redirect to the Worker so authentication cookies and API requests remain on the correct origin.

The Worker applies server-delivered security response headers to API responses, redirects, and static assets. The GitHub Pages mirror also uses a browser-side Content Security Policy meta policy, but a meta policy cannot replace response headers such as HSTS, X-Frame-Options, or CSP frame-ancestors.

The workspace is not a substitute for a dedicated identity provider or enterprise security control plane. Reported protections are implemented controls, not a guarantee that every deployment or configuration is vulnerability-free.

For implementation and deployment details, see [backend/README.md](backend/README.md) and [portfolio/security.html](portfolio/security.html).
