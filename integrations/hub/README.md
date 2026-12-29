# Notion Archive Integration Hub

The hub provides a safe local directory for the 15 projects in the open-source catalog.

## Open

Open the [Integration Hub page](index.html) from this directory. After the next successful GitHub Pages publish, it will be available under `/integrations/hub/` on the archive site.

## What is implemented

- A typed-by-contract service registry for all 15 upstream projects.
- URL normalization that rejects embedded credentials, query strings, fragments, non-HTTPS remote origins, non-HTTP(S) schemes, remote IP literals, and private/local hostname suffixes.
- Unauthenticated, same-origin GET probes with bounded timeouts, no browser credentials, no referrer, CORS mode, no-store cache policy, and redirects rejected.
- Probe path validation that rejects malformed encoding and dot-segment traversal.
- Synthetic adapter contract fixtures for HTTP 401/403, 429, 500 and 504 outcomes, plus timeout, redirect, origin and DNS trust-boundary cases.
- A browser UI with upstream/documentation links, local URL preferences, and connection feedback.

## Adapter contract behavior

The probe reports only the HTTP status and a generic message. It does not read or return upstream response bodies, retry authorization failures, or retry rate limits. A 401/403 means the health endpoint did not permit an unauthenticated check; 429 means the caller should respect the service's rate policy; 5xx indicates an upstream failure. The hub does not infer that a service is down from a CORS or network error.

Run the tests with:

```bash
node --test integrations/hub/client.test.mjs
```

The fixtures use synthetic status codes and response bodies. They do not make network requests and contain no credentials.

## DNS rebinding and trust boundary

The browser Fetch API does not expose DNS answers and does not let this client pin a hostname to a validated IP address. Consequently, this browser-only probe cannot guarantee protection against a public hostname that changes its DNS answer to a private address (DNS rebinding). The client rejects IP literals and common private/local hostname suffixes, disables redirects and browser credentials, and only performs unauthenticated GET requests. These controls reduce exposure but are not an SSRF security boundary.

Do not use this browser probe for untrusted hostnames or services reachable only on private networks. A future server-side probe must resolve all A/AAAA records, reject loopback/private/link-local/reserved/multicast addresses, pin the validated destination through connection establishment, revalidate every redirect and DNS refresh, and enforce an explicit host allow-list. A plain DNS lookup followed by a normal fetch is insufficient because it remains vulnerable to rebinding between lookup and connection.

## What is deliberately not implemented

- No API key, password, cookie, OAuth token, service-role key, or deploy token is accepted by the browser.
- No automatic provisioning, deployment, database mutation, account creation, or write API is performed.
- A successful health probe does not prove authentication, authorization, tenant isolation, or production readiness.
- Services without a generic health endpoint use documented link/package/export workflows rather than invented endpoints.

## Add a production adapter safely

1. Create a server-side adapter with an explicit allow-list of methods and paths.
2. Resolve and pin public destination addresses at connection time; reject private/reserved IPs and redirects.
3. Keep credentials in a secret manager; never return them to the browser.
4. Enforce per-user authorization, tenant isolation, request limits, and audit events.
5. Add mock-based tests for unauthorized access, origin confusion, redirect handling, timeouts, DNS rebinding and upstream errors.
6. Deploy only to an isolated non-production environment first; require a separate production security review.

See [the integration map](../../projects/opensource/INTEGRATION-MAP.md) and [the upstream catalog](../../projects/opensource/README.md).
