# OpenBSP integration examples

These examples use synthetic IDs only.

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

## Signed webhook (Deno)

`deno-webhook.ts` verifies the raw request body using Standard Webhooks. Set `OPENBSP_WEBHOOK_SIGNING_SECRET` as a runtime secret. The sample verifies the event envelope only; it does not determine message direction or route replies. Before any side effect, inspect the pinned upstream event schema, durably deduplicate by event ID and enforce single-writer routing.

## Required production controls

- Use a dedicated OpenBSP organization and API key per deployment boundary.
- Store credentials in a secret manager; never in Git, browser JavaScript, issue comments, or logs.
- Verify webhook signatures against the raw body and reject stale/invalid deliveries.
- Deduplicate deliveries by webhook event ID before side effects.
- Use one responder per conversation and explicit message ownership.
- Apply account scopes and tenant authorization on the server, not in the UI.
- Test with synthetic contacts before connecting real social accounts.

See the main integration guide at ../OPENBSP-API.md and upstream README at https://github.com/matiasbattocchia/open-bsp-api/blob/main/README.md.

## Scope note

This is a small server-side reference client for message reads and writes, not a replacement for the full OpenBSP API or its MCP server. Confirm request and response fields against the pinned upstream schema before adding other operations.

## Repository validation

The Markdown link workflow checks the maintained integration entry points. Preserved raw Notion exports remain historical snapshots and are not rewritten merely to silence external link checks.
