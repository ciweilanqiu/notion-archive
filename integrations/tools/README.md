# OpenBSP read-only diagnostics

This folder contains a small, optional readiness check for an independently deployed OpenBSP instance.

## Requirements

- Deno 2.x
- A dedicated OpenBSP/Supabase project
- An OpenBSP publishable key and an organization API key

## Configure and run

Export credentials in your terminal session or your deployment secret manager:

```bash
export OPENBSP_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
export OPENBSP_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY"
export OPENBSP_API_KEY="YOUR_ORGANIZATION_API_KEY"

deno run --allow-env --allow-net integrations/tools/openbsp-readiness.ts
```

The tool issues one read-only GET request to `/rest/v1/organizations?select=id&limit=1`. It never creates, updates or deletes rows. It reports only configuration state, HTTP status, elapsed time and a sanitized message. It does not print the project URL, organization names, IDs, response body or credentials.

## Test

```bash
deno test integrations/tools/tests/openbsp-readiness_test.ts
```

The test suite uses a mock fetcher and does not contact OpenBSP. No credentials are committed and no live health check is run as part of this change.

## Limits

A passing check proves only that the authenticated read-only REST endpoint responded. It does not prove that Meta or TikTok permissions, messaging, media upload, publishing, MCP, webhooks, or billing are configured.
