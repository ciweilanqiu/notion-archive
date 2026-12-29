# Notion Archive

<p align="center">
  <a href="https://github.com/xyznemui/notion-archive/actions/workflows/pages.yml"><img src="https://github.com/xyznemui/notion-archive/actions/workflows/pages.yml/badge.svg" alt="GitHub Pages deployment"></a>
  <a href="https://github.com/xyznemui/notion-archive/actions"><img src="https://img.shields.io/github/actions/workflow/status/xyznemui/notion-archive/pages.yml?label=Pages%20build" alt="Pages build status"></a>
  <a href="https://github.com/xyznemui/notion-archive"><img src="https://img.shields.io/github/repo-size/xyznemui/notion-archive?label=repository%20size" alt="Repository size"></a>
  <a href="https://github.com/xyznemui/notion-archive/commits/main"><img src="https://img.shields.io/github/last-commit/xyznemui/notion-archive/main" alt="Last commit"></a>
</p>

<p align="center">
  <img src="assets/archive-cover.svg" alt="Notion Archive — Ruang" width="100%" />
</p>

<p align="center">
  <strong>Knowledge base · Project records · Cloudflare learning library · Interactive archive portal</strong><br />
  A structured public archive of selected Notion knowledge and technical documentation.
</p>

<p align="center">
  <a href="https://xyznemui.github.io/notion-archive/dashboard/">Ruang Command Center</a> ·
  <a href="docs/FEATURE-DIRECTORY.md">Feature Directory</a> ·
  <a href="https://xyznemui.github.io/notion-archive/">Open Archive Portal</a> ·
  <a href="https://xyznemui.github.io/notion-archive/workspace.html">Interactive Workspace</a> ·
  <a href="projects/README.md">Projects</a> ·
  <a href="cloudflare/README.md">Learn Cloudflare</a> ·
  <a href="media/README.md">Media Gallery</a> ·
  <a href="https://xyznemui.github.io/notion-archive/showcase/">UI Lab</a> ·
  <a href="showcase/interactive-hub/README.md">Interactive Hub</a> ·
  <a href="showcase/knowledge-lab/README.md">Knowledge Lab</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="LICENSE">License</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="memories/README.md">Memories</a> ·
  <a href="workspace/README.md">Workspace</a> ·
  <a href="archive/README.md">Source exports</a>
</p>

---

## Ruang Command Center

The [Ruang Command Center](https://xyznemui.github.io/notion-archive/dashboard/) is a colorful live dashboard for repository health, GitHub Actions runs, deployment activity, issues, pull requests, and the 15-project upstream catalog. It reads public GitHub data directly, refreshes every five minutes, and stores no GitHub token.

## Ruang Archive Portal

The [live archive portal](https://xyznemui.github.io/notion-archive/) is the front door to this repository. It provides a responsive knowledge dashboard with instant document search, category filters, local bookmarks, JSON bookmark export, dark/light themes, and a keyboard command palette. It runs entirely in the browser without an account, backend, analytics beacon, or third-party runtime dependency. The [interactive workspace](https://xyznemui.github.io/notion-archive/workspace.html) adds generated full-text Markdown search, a document reader, a heading outline, reading progress, local notes, quote annotations, saved searches, checklists, Markdown import, JSON backup/restore, a reading goal, and a PWA/offline cache. Personal workspace data stays in the current browser and is not synced to the repository.

Keyboard shortcuts: **Ctrl/⌘ + K** opens the command palette; **/** focuses archive search; **Esc** closes overlays. See [the feature register](site/FEATURES.md) for shipped capabilities and clearly separated roadmap items, and [open-source inspiration and attribution](site/OPEN_SOURCE_INSPIRATION.md) for the projects reviewed.

## At a glance

| Property | Value |
| --- | --- |
| Workspace | **Ruang ‽ɴɪ̸͢ʀᴇ** |
| Repository | `xyznemui/notion-archive` |
| Visibility | **Public** |
| Default branch | `main` |
| Snapshot date | **25 December 2026** |
| Main topics | RUA, Cloudflare, DEWAWIBU WEB, agent context, tutorials |

This repository is a public documentation snapshot of selected Notion knowledge. It includes curated project guides, preserved source exports, tutorials, practical exercises, architecture decisions, incident procedures, and a source-attributed media gallery.

## Choose your path

| If you want to… | Start here |
| --- | --- |
| Find all features and their current status | [Feature Directory](docs/FEATURE-DIRECTORY.md) |
| Browse, search, and bookmark the archive | [Ruang Archive Portal](https://xyznemui.github.io/notion-archive/) |
| Configure and inspect open-source service endpoints | [Integration Hub](integrations/hub/README.md) |
| Learn Cloudflare from beginner to maintainer | [Cloudflare Learning Hub](cloudflare/README.md) |
| Understand Workers and Wrangler | [Workers fundamentals](cloudflare/workers-fundamentals.md) |
| Learn Queues, retries, and idempotency | [Queues and event-driven design](cloudflare/queues-and-events.md) |
| Learn D1, KV, Durable Objects, and R2 | [Storage and recovery guides](cloudflare/README.md) |
| Understand API design and webhook validation | [API design](cloudflare/api-design.md) · [Webhook engineering](cloudflare/webhook-engineering.md) |
| Understand security and trust boundaries | [Security model](cloudflare/security-model.md) |
| Troubleshoot incidents | [Incident runbooks](cloudflare/incident-runbooks.md) |
| Practice with safe exercises | [Hands-on labs](cloudflare/learning-labs.md) |
| Understand project decisions | [RUA architecture decisions](cloudflare/architecture-decisions.md) |
| Explore DEWAWIBU account, payments, and architecture | [DEWAWIBU project guides](projects/README.md) |
| View ten animations from the X post | [ARTIFICIAL MESSIAH WAR gallery](media/README.md) |
| Try 24 interactive UI features | [Ruang UI Lab](showcase/README.md) |
| Shared cloud workspace: map Markdown knowledge, compare revisions, restore history, and audit stale links | [Ruang Knowledge Lab](showcase/knowledge-lab/README.md) |
| Contribute a source-backed improvement | [Contributing guide](CONTRIBUTING.md) |
| Find original Notion source records | [Source manifest](SOURCES.md) |

## Project portfolio

<table>
  <tr>
    <td width="50%">
      <h3>RUA · WhatsApp Operations</h3>
      <p>Meta WhatsApp webhook, Cloudflare Workers, privacy-minimized event queues, support operations, and guarded integration jobs.</p>
      <p><a href="projects/rua-whatsapp-cloud-api-cloudflare-worker.md"><strong>Open project →</strong></a></p>
    </td>
    <td width="50%">
      <h3>DEWAWIBU WEB · Digital Universe</h3>
      <p>A public digital-tools portal with a feature catalogue, member accounts, membership tiers, provider directory, and Owner operations.</p>
      <p><a href="projects/dewawibu-web-universal-digital-universe.md"><strong>Open project →</strong></a></p>
    </td>
  </tr>
</table>

## RUA Cloudflare platform

```mermaid
flowchart TD
    META[Meta WhatsApp Cloud API] --> MAIN[rua-wa-webhook]
    MAIN --> Q1[[rua-support-events]]
    Q1 --> SUPPORT[rua-support-worker]
    SUPPORT --> D1[(rua-support-data · D1)]
    SUPPORT --> Q2[[rua-integration-jobs]]
    Q2 --> INTEGRATIONS[rua-integrations-worker]
    INTEGRATIONS --> D1
    AGENT[Meta Business Agent] --> CUSTOMER[WhatsApp customer]
```

The [Cloudflare architecture guide](cloudflare/rua-platform.md) explains the components. The [learning path](cloudflare/learning-path.md) teaches the concepts in sequence.

## Media gallery

The [ARTIFICIAL MESSIAH WAR gallery](media/README.md) lists all ten animated media attachments from the referenced X post, with public preview images, direct playback links, and creator attribution. The animations remain hosted by X; this repository does not claim ownership or redistribute the original files.

The [Ruang UI Lab](https://xyznemui.github.io/notion-archive/showcase/) contains 24 working browser-based interface interactions. Read the [showcase guide](showcase/README.md) or open the [archive portal](https://xyznemui.github.io/notion-archive/).

## Archive map

```text
notion-archive/
├── .github/workflows/       # Validation and GitHub Pages publishing
├── archive/raw/             # Long-form Notion exports
├── assets/                  # Visual assets
├── cloudflare/              # Tutorials, architecture, and operations
├── docs/                    # Archive guide and maintenance
├── documents/               # Operating guides
├── media/                   # Source-attributed external animation gallery
├── memories/                # Saved preferences and decisions
├── profile/                 # Workspace About page
├── projects/                # Curated project overviews and guides
├── showcase/                # 24 interactive UI demos
├── site/                    # Archive portal and automated validation
└── workspace/               # Other workspace pages and database notes
```

## Public repository and privacy

This repository is **public**. Anyone can read and copy its contents. Do not commit access tokens, API keys, passwords, OTPs, private keys, cookies, customer message bodies, phone numbers, or private workspace material.

Runtime credentials belong in Cloudflare secret stores, not GitHub. If sensitive material is found in current files or commit history, remove it and rotate the affected credential; deleting a current file alone does not erase historical commits.

## Accuracy and freshness

This is a **point-in-time export**, not a live Notion-to-GitHub sync. RUA infrastructure notes are based on a 25 December 2026 snapshot; DEWAWIBU WEB notes are based on a 23 December 2026 snapshot. They do not guarantee the current state of Cloudflare or Meta. Check live configuration before making operational changes.

Educational examples are intended for learning. Use synthetic data and isolated resources; never point practice exercises at production.

---

<p align="center">
  <sub>Public documentation and learning archive · Snapshot: 2026-12-25</sub>
</p>


## OpenBSP API integration

The full [OpenBSP API source](integrations/open-bsp-api) is pinned as a Git submodule, with an [integration and deployment guide](integrations/OPENBSP-API.md). It adds an independently deployable WhatsApp, Instagram, TikTok, agent/MCP and media-processing platform without merging its database or credentials into RUA, DEWAWIBU WEB, or the static archive.


## Media Studio and Game Arcade

Open the [Ruang Media Studio & Arcade](https://xyznemui.github.io/notion-archive/showcase/media-studio/) for a local GIF/video loop player, sticker maker, looped WebM export, three mini-games (Snake now supports touch controls and pause/resume), and an on-demand tutorial player. Files stay in the browser and are not uploaded. Read [the technical guide](showcase/media-studio/README.md).


## Roadmap

See [ROADMAP.md](ROADMAP.md) for the planned media editor, animation exports, tutorial library, arcade expansion, OpenBSP operations and future archive capabilities.

## Open-source ecosystem

The archive now tracks [15 highly starred open-source projects](projects/opensource/README.md) as commit-pinned Git submodules, with a [machine-readable manifest](projects/opensource/manifest.json), license notes, and an [integration map](projects/opensource/INTEGRATION-MAP.md). Use the new [Integration Hub](integrations/hub/) for safe local URL configuration and unauthenticated health probes where supported. Upstream sources are maintained by their original owners; these references do not imply that every service is deployed or connected to the archive runtime.


## Ruang Interactive Hub

Open the [Interactive Hub guide](showcase/interactive-hub/README.md) for **62+ browser-based interactions**: an attributed anime GIF gallery, productivity timers, developer utilities, color and design tools, local creator tools, unit conversions, and mini-games. The gallery uses GIPHY's hosted embeds with creator/source links; this repository does not redistribute the GIF files. Tools process user input locally in the browser; local notes and favorites stay in that browser.
