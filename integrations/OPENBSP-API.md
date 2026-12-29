# OpenBSP API integration

**Upstream:** [matiasbattocchia/open-bsp-api](https://github.com/matiasbattocchia/open-bsp-api)  
**Pinned upstream commit:** `984702820f0a8b5bde175c3c16ea672326f32b7c` (2026-12-29)  
**License:** [Unlicense](https://unlicense.org/) — confirmed from upstream repository metadata and license file.  
**Status:** source integrated as a Git submodule; no production instance or social account is connected by this repository change.

## What is included

The submodule preserves the upstream implementation instead of copying hundreds of files into this archive. It includes the upstream API, database schema and migrations, Supabase Edge Functions, management and dispatch functions, the MCP server, the CLI, plugin/agent tools, examples, OpenAPI specification, tests, and upstream workflows.

The upstream feature set documented at the pinned revision includes:

- **WhatsApp Business:** inbound/outbound messaging, templates, media, embedded signup/coexistence, webhooks, inbox, conversations, contact and account management.
- **Instagram:** business messaging, publishing, comments, insights/metrics, webhooks, inbox and supported account flows.
- **TikTok:** messaging, publishing, comments, webhooks and metrics subject to account and API permissions.
- **Other channels and extensions:** Slack, Telegram, generic webhook/dispatcher patterns, and external integrations documented upstream.
- **AI and automation:** MCP over Streamable HTTP, organization-aware inbox/reply/query/change tools, external agent protocols, SQL/HTTP/calculator tools, webhook delivery, and CLI/plugin workflows.
- **Media and documents:** audio, image, video, PDF and text-document preprocessing.
- **Platform services:** multi-tenant organizations, Supabase/Postgres storage, row-level security, API keys, webhooks, billing/quota support, and scheduled publishing.

The exact capabilities and current limitations are defined by upstream source and its README. In particular, hosted posting/metrics or channel operations may require separate app review and account eligibility.

## Initialize locally

```bash
git clone https://github.com/xyznemui/notion-archive.git
cd notion-archive
git submodule update --init --recursive
```

Open `integrations/open-bsp-api/README.md` and follow its upstream self-host deployment guide. The upstream project requires a Deno runtime and a dedicated Supabase/Postgres project; use its `supabase/config.toml`, migrations, `supabase/functions/.env.example`, and local-development instructions.

## Production setup sequence

1. Create a dedicated Supabase project for OpenBSP. Do not reuse the RUA or DEWAWIBU production database.
2. Review the upstream migrations, RLS policies, Edge Functions, OAuth and API-key model before applying migrations.
3. Configure the Supabase URL, publishable/anonymous key, service-role secret and provider credentials in the target platform's secret store. Never commit secrets or a populated `.env`.
4. Deploy the upstream Edge Functions and database schema using the upstream documented procedure.
5. Configure the relevant Meta app, WhatsApp Business Account, Instagram professional account, and TikTok developer/business app. Grant only scopes that have been approved.
6. Complete Meta/TikTok verification and app review where required. A successful deploy does not grant publishing or messaging permissions by itself.
7. Create an organization and an owner API key in OpenBSP. Start with read-only access and synthetic test data.
8. Configure webhooks with signature verification, delivery idempotency, retry handling and least-privilege scopes.
9. Test inbound events, outbound messages, templates, media, account disconnection, rate limits and access isolation before production use.

## Runnable integration examples

See [integrations/examples](examples/README.md) for a dependency-light JavaScript client, automated tests, and a Deno Standard Webhooks verification handler. These examples are server-side only and use synthetic IDs. The webhook sample verifies signatures only and does not route inbound/outbound messages. They do not provision Supabase or connect social accounts.

## Safe integration with RUA

Treat OpenBSP as an independent channel platform, not as a drop-in replacement for the existing `rua-wa-webhook` Cloudflare Worker. Do not point the production WhatsApp callback at a new service, share RUA secrets, or send duplicate replies unless a separately reviewed migration plan explicitly covers cutover, webhook ownership, idempotency and rollback.

A future RUA bridge should be opt-in and use a dedicated API key, allow-listed organization/account identifiers, signed webhooks, explicit message ownership, and a single-writer policy. It must never silently create a second responder for the same WhatsApp conversation.

## Updates

Update the pinned submodule only after reviewing upstream changes:

```bash
git submodule update --remote --merge integrations/open-bsp-api
git diff --submodule
```

The repository's manual **Sync OpenBSP upstream** workflow can prepare a pull request for a new upstream revision. Review migrations, permission changes, credential handling and release notes before merging.

## Sources

- [Upstream README](https://github.com/matiasbattocchia/open-bsp-api/blob/main/README.md)
- [Upstream integration guide](https://github.com/matiasbattocchia/open-bsp-api/blob/main/INTEGRATING.md)
- [Upstream authentication model](https://github.com/matiasbattocchia/open-bsp-api/blob/main/AUTH.md)
- [Upstream license](https://github.com/matiasbattocchia/open-bsp-api/blob/main/LICENSE)
