# OpenBSP integration examples

These examples use synthetic IDs only and are server-side references. They do not connect real social accounts or enable production message routing.

## JavaScript client

The openbsp-client.mjs wrapper enforces required apikey/api-key headers, HTTPS for remote URLs, same-origin REST/Edge Function paths, bounded message reads and explicit message insertion. API key headers are normalized against case-variant overrides and redirects are rejected. Error responses are sanitized; raw provider bodies are never copied into exceptions.

Example:

```js
import { createOpenBspClient } from "./openbsp-client.mjs";
const client = createOpenBspClient({
  baseUrl: process.env.OPENBSP_URL,
  publishableKey: process.env.OPENBSP_PUBLISHABLE_KEY,
  apiKey: process.env.OPENBSP_API_KEY
});
const { data } = await client.listMessages({
  organizationId: process.env.OPENBSP_ORGANIZATION_ID,
  limit: 25
});
console.log("Messages returned:", data.length);
```

Run tests with `node --test integrations/examples/openbsp-client.test.mjs`.

## Webhook verification, deduplication and delivery

- `deno-webhook.ts` verifies the raw request body using the pinned Standard Webhooks package. Set `OPENBSP_WEBHOOK_SIGNING_SECRET` as a runtime secret. It is a verification-only sample; it does not route inbound/outbound messages.
- `webhook-guard.mjs` provides a dependency-free Standard Webhooks verifier for Node 22+/Deno-compatible Web Crypto runtimes, bounded retry delivery, and a durable-store idempotency contract.
- `claimWebhookEvent` deliberately requires an injected atomic `insertIfAbsent` implementation backed by a database unique constraint or equivalent durable primitive. An in-memory Map is not a production deduplication store.
- `deliverWithRetry` retries network failures, timeouts, HTTP 408/425/429 and 5xx responses with bounded exponential backoff. Permanent 4xx responses are not retried. Use a stable delivery ID and receiver-side idempotency key for outbound retries.

Run the full webhook suite with:

```bash
node --test integrations/examples/webhook-guard.test.mjs
```

The tests use synthetic secrets, payloads and in-memory fake stores only. They do not contact providers.

## Required production controls

- Use a dedicated OpenBSP organization and API key per deployment boundary.
- Store credentials in a secret manager; never in Git, browser JavaScript, issue comments, or logs.
- Verify signatures against the exact raw body and reject stale/invalid deliveries.
- Deduplicate deliveries by webhook event ID using an atomic, durable store before side effects.
- Use one responder per conversation and explicit message ownership.
- Apply account scopes and tenant authorization on the server, not in the UI.
- Test with synthetic contacts before connecting real social accounts.

See the main integration guide at ../OPENBSP-API.md and upstream README at https://github.com/matiasbattocchia/open-bsp-api/blob/main/README.md.

## Scope note

This is a small server-side reference client and webhook reliability kit, not a replacement for the full OpenBSP API or its MCP server. Confirm request and response fields against the pinned upstream schema before adding other operations.
