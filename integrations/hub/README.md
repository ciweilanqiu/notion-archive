# Notion Archive Integration Hub

The hub provides a safe local directory for the 15 projects in the open-source catalog.

## Open

Open the [Integration Hub page](index.html) from this directory. After the next successful GitHub Pages publish, it will be available under `/integrations/hub/` on the archive site.

## What is implemented

- A typed-by-contract service registry for all 15 upstream projects.
- URL normalization that rejects embedded credentials, query strings, fragments, non-HTTPS remote origins, and non-HTTP(S) schemes.
- Unauthenticated, same-origin GET probes for services with a documented health/version endpoint.
- A browser UI with upstream/documentation links, local URL preferences, and connection feedback.
- Unit tests for URL validation and probe behavior.

## What is deliberately not implemented

- No API key, password, cookie, OAuth token, service-role key, or deploy token is accepted by the browser.
- No automatic provisioning, deployment, database mutation, account creation, or write API is performed.
- A failed browser probe may be caused by CORS or network restrictions; it is not proof that a service is down.
- A successful health probe does not prove authentication, authorization, tenant isolation, or production readiness.
- Services without a generic health endpoint (Hoppscotch, Excalidraw, AppFlowy, Mermaid, Playwright, Uptime Kuma) use documented link/package/export workflows rather than invented endpoints.

## Add a production adapter safely

1. Create a server-side adapter with an explicit allow-list of methods and paths.
2. Validate the upstream TLS origin and reject redirects to untrusted hosts.
3. Keep credentials in a secret manager; never return them to the browser.
4. Enforce per-user authorization, tenant isolation, request limits, and audit events.
5. Add mock-based tests for unauthorized access, origin confusion, redirect handling, timeouts, and upstream errors.
6. Deploy only to an isolated non-production environment first; require a separate production security review.

See [the integration map](../../projects/opensource/INTEGRATION-MAP.md) and [the upstream catalog](../../projects/opensource/README.md).
