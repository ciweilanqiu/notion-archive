# Integration plan

The 15 projects are grouped as upstream source modules, not launched as one monolithic runtime.

| Layer | Upstream modules | Intended connection points |
| --- | --- | --- |
| AI | Ollama, Dify | Local/model API adapters and workflow examples; no model credentials in Git |
| Backend | Supabase, Appwrite, FastAPI | Auth/data/API patterns; use isolated projects and separate credentials |
| Media | Immich | Media-library integration examples only; not a replacement for the browser-local Media Studio |
| UX and knowledge | Excalidraw, AppFlowy, Mermaid | Embed or export formats only after a dedicated compatibility review |
| QA and API | Playwright, Hoppscotch | Browser tests and API collections for archive examples |
| Operations | Uptime Kuma, Grafana, Coolify | Optional self-hosted monitoring and deployment recipes |
| Developer platform | Gitea | Optional Git service reference; GitHub remains this repository's source of truth |

## Phased adoption

1. **Catalog and provenance (this PR):** add submodules, exact commit pins, metadata, licenses, and offline validation.
2. **Adapters:** add minimal examples only where a stable API, official SDK, and clear user value exist.
3. **Runtime deployments:** provision isolated infrastructure, secrets, backups, access controls, and monitoring separately.
4. **Production activation:** require security review, data-protection review, integration tests, rollback plan, and explicit environment configuration.

No external account is connected and no production service is deployed by this catalog change.
