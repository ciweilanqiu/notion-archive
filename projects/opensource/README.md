# Open-source ecosystem — 15 pinned projects

This directory catalogs 15 highly starred upstream projects connected to this repository as Git submodules. Star counts and repository metadata were read from GitHub on **2026-12-29** and are a point-in-time snapshot.

## What “included” means

Each project is represented by a Git submodule entry at `upstream/oss/<repository-name>`, pinned to an exact upstream commit. The source remains maintained by its original owner. The archive does not copy source files into its own implementation, change upstream licenses, or claim that these applications are deployed or already wired into the archive portal.

To fetch the source after cloning:

```sh
git clone --filter=blob:none https://github.com/xyznemui/notion-archive.git
cd notion-archive
git submodule update --init --depth 1 -- upstream/oss
```

To fetch every linked upstream source:

```sh
git submodule update --init --depth 1 --recursive
```

Large projects can require substantial disk space and download time. Initialize only the submodules you need.

## Catalog

| Project | Stars on 2026-12-29 | License | Category | Pinned source |
| --- | ---: | --- | --- | --- |
| [Ollama](https://github.com/ollama/ollama) | 191,818 | MIT | Local AI runtime | [7da54c38045d](https://github.com/ollama/ollama/commit/7da54c38045dcf2113f5f97f639d78d302b15311) |
| [Dify](https://github.com/langgenius/dify) | 163,933 | Apache-2.0 | AI app and workflow platform | [a9dee93bfe75](https://github.com/langgenius/dify/commit/a9dee93bfe75cda43205be7cc2b74ad832000fed) |
| [Immich](https://github.com/immich-app/immich) | 124,714 | AGPL-3.0 | Photo and video management | [9fb8ce76f51f](https://github.com/immich-app/immich/commit/9fb8ce76f51f86d7d84e876dc7628e8fc3f00278) |
| [Supabase](https://github.com/supabase/supabase) | 116,593 | Apache-2.0 | Backend platform | [a9f6f2968a86](https://github.com/supabase/supabase/commit/a9f6f2968a86b667c01867dda50a5613eb97e22c) |
| [Excalidraw](https://github.com/excalidraw/excalidraw) | 138,296 | MIT | Whiteboard and diagrams | [65d0ecd9010e](https://github.com/excalidraw/excalidraw/commit/65d0ecd9010eb5aaba3e504ca7c5bf851e36489e) |
| [FastAPI](https://github.com/fastapi/fastapi) | 105,894 | MIT | API framework | [86ea601667aa](https://github.com/fastapi/fastapi/commit/86ea601667aad411a5a55214bcd709d0b93fa099) |
| [Playwright](https://github.com/microsoft/playwright) | 103,803 | Apache-2.0 | Browser automation and testing | [602ecb864aa7](https://github.com/microsoft/playwright/commit/602ecb864aa7e1c362406cc23ed9820346c556d1) |
| [Hoppscotch](https://github.com/Hoppscotch/hoppscotch) | 81,250 | MIT | API development | [f690151d3f26](https://github.com/Hoppscotch/hoppscotch/commit/f690151d3f262c97305f87ddf141c6c39699b21e) |
| [AppFlowy](https://github.com/AppFlowy-IO/AppFlowy) | 81,058 | AGPL-3.0 | Workspace and knowledge management | [8fcee27d9bd9](https://github.com/AppFlowy-IO/AppFlowy/commit/8fcee27d9bd93aad4ee0191d5d8d915d6a9a4e93) |
| [Mermaid](https://github.com/mermaid-js/mermaid) | 91,686 | MIT | Text-to-diagram | [881615236832](https://github.com/mermaid-js/mermaid/commit/8816152368322bfe6c617ceeafe4269b9c83e7ee) |
| [Uptime Kuma](https://github.com/louislam/uptime-kuma) | 96,062 | MIT | Monitoring | [45eaf9d33836](https://github.com/louislam/uptime-kuma/commit/45eaf9d33836029ea6376b68468a2e744824db23) |
| [Grafana](https://github.com/grafana/grafana) | 78,641 | AGPL-3.0 | Observability and dashboards | [8339214946e3](https://github.com/grafana/grafana/commit/8339214946e3dc8340fe33c6c9b239fbd9562647) |
| [Coolify](https://github.com/coollabsio/coolify) | 68,822 | Apache-2.0 | Self-hosted deployment platform | [93b31072a023](https://github.com/coollabsio/coolify/commit/93b31072a023f48bc26a1fc873e4be7d19028672) |
| [Appwrite](https://github.com/appwrite/appwrite) | 59,557 | BSD-3-Clause | Backend platform | [e5ae2af9483a](https://github.com/appwrite/appwrite/commit/e5ae2af9483ab338849a6604a8b43d573fd56e2c) |
| [Gitea](https://github.com/go-gitea/gitea) | 59,910 | MIT | Git hosting and collaboration | [b05668f1bd15](https://github.com/go-gitea/gitea/commit/b05668f1bd15d15c0705fddf70e966ac19902ae7) |

## Selection and license notes

- Selection favored active, widely used repositories with a clearly reported SPDX license and a useful capability category.
- AGPL projects (Immich, AppFlowy, Grafana) have network-copyleft obligations when modified versions are made available over a network; review the exact license before embedding or offering hosted modifications.
- Apache-2.0, MIT, and BSD-3-Clause projects have their own notice, attribution, patent, and redistribution conditions. Preserve upstream notices when distributing source or binaries.
- A pinned submodule is a source reference, not a license grant for the surrounding archive.
- Projects whose GitHub API metadata reported `NOASSERTION` or a custom “Other” license were excluded from this first batch rather than mislabeled as permissively open source.

## Capability map

- **AI and model runtime:** Ollama, Dify.
- **Backend and API development:** Supabase, Appwrite, FastAPI, Hoppscotch.
- **Media and collaboration:** Immich, Excalidraw, AppFlowy.
- **Testing and diagrams:** Playwright, Mermaid.
- **Operations and hosting:** Uptime Kuma, Grafana, Coolify.
- **Developer collaboration:** Gitea.

## Operational boundaries

These sources are not dependencies of the static GitHub Pages site. They are not deployed by this repository's Pages workflow. Do not place production credentials in this repository. Before running any upstream service, review its own security guide, supported runtime, license, container images, database requirements, network exposure, and update policy.

The pinned revisions are reproducible references. Updates should be deliberate PRs that refresh both the Git submodule pointer and `manifest.json`, followed by the catalog validator and the applicable upstream test suite.
