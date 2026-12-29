# Ruang Knowledge Lab

Public interface: https://xyznemui.github.io/notion-archive/showcase/knowledge-lab/

API: https://knowledge-lab-api.nurxyz06.workers.dev

Knowledge Lab is now a **server-backed shared workspace**. The three tools operate on documents persisted in a dedicated Cloudflare D1 database:

1. **Knowledge Graph Explorer** — the API resolves Markdown-relative links and wiki links, maps inbound backlinks and outbound references, and reports unresolved internal targets.
2. **Document Diff Studio** — the API compares two saved documents with a bounded longest-common-subsequence line diff.
3. **Staleness Radar** — the API classifies document freshness, unresolved links, and orphan references.
4. **Revision history** — each content change creates a server-side revision. Up to 20 revisions per document are retained and can be restored as a new revision.

## Connect and use

1. Open the public page.
2. Enter the workspace access key supplied by the project owner. The key is not written to browser storage or URL parameters; it remains in page memory until disconnect or reload.
3. Import .md, .markdown, or .txt files. The browser reads selected files briefly and sends their text to the authenticated API.
4. Compare two saved documents, inspect the graph and freshness radar, or open a document's revision history.
5. Use the same access key on another device to access the same shared workspace.

## Backend and deployment

- Cloudflare Worker source: cloudflare/knowledge-lab-api/worker.js.
- Dedicated D1 database: knowledge-lab-data, primary region APAC.
- D1 schema migration: cloudflare/knowledge-lab-api/migrations/0001_initial.sql.
- Worker binding configuration: cloudflare/knowledge-lab-api/wrangler.toml.
- The Worker secret WORKSPACE_KEY is configured in Cloudflare only. Never put it in the repository, Pages bundle, or Notion.
- Frontend origin is allow-listed to https://xyznemui.github.io.
- /health is public and reveals only service health; every /v1/ route requires the bearer workspace key.

## Privacy, security, and limits

- Documents and revision history are stored remotely in Cloudflare D1. They are no longer browser-only or session-only.
- This initial release uses one shared owner access key. Anyone who has the key can access the entire workspace; do not share it publicly. Per-user accounts, roles, and audit identity require a later identity-provider integration.
- The access key is held in page memory only and must be entered again after reload or on another device.
- Import limit: 100 documents, 1 MiB per file, 5 MiB total per import.
- Only Markdown and plain text documents are accepted. Paths are normalized and traversal paths are rejected.
- The API uses prepared D1 statements, strict CORS, bounded imports, and no public anonymous data routes.
- The API retains the 20 latest revisions for each document. A restore operation does not erase the current version; it creates a new revision.
- Diff allocation is capped at 1,200,000 matrix cells.
- Graph and radar results are calculated from the saved cloud documents. They are not generated from a local-only copy.
- Back up the D1 database before schema changes or destructive maintenance.

## API routes

- GET /health — public health check.
- GET /v1/session — validate the workspace key.
- GET /v1/documents and GET /v1/documents/content — list saved documents and retrieve content.
- POST /v1/documents/import — create/update documents and revisions.
- GET /v1/graph, GET /v1/radar, POST /v1/diff — server-side analysis.
- GET /v1/documents/:id/revisions, POST /v1/documents/:id/restore — persistent history.
- GET /v1/events, GET /v1/stats — workspace activity and summary.

## Validation

Run node --check cloudflare/knowledge-lab-api/worker.js, node --check showcase/knowledge-lab/app.js, and node showcase/knowledge-lab/validate.mjs.

The validator checks path traversal rejection, link graph and backlink resolution, broken links, freshness bands, orphan hints, bounded diff behavior, API health/auth behavior, and that the client does not persist documents or tokens in browser storage.
