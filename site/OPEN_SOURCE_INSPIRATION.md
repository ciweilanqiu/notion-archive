# Open-source inspiration and attribution

This archive keeps its own static-site code independent. OpenBSP API is now included as a pinned Git submodule (not copied or modified in place); the other projects below remain design and feature-pattern references only.

| Project | License metadata checked | Inspiration used | Reuse status |\n| [matiasbattocchia/open-bsp-api](https://github.com/matiasbattocchia/open-bsp-api) | Unlicense | WhatsApp/Instagram/TikTok business platform, MCP/agent integrations, multi-tenant API and media-processing capabilities. | Included unchanged as a pinned Git submodule at `integrations/open-bsp-api`; see [integration guide](../integrations/OPENBSP-API.md). |
| --- | --- | --- | --- |
| [docmd-io/docmd](https://github.com/docmd-io/docmd) | MIT | Documentation navigation, search-first discovery, generated knowledge formats, optional PWA/offline direction. | No source copied. |
| [pablocaviglia-uy/md-viewer](https://github.com/pablocaviglia-uy/md-viewer) | MIT | Browser-only Markdown reading, local-first handling, offline-friendly experience. | No source copied. |
| [massCodeIO/massCode](https://github.com/massCodeIO/massCode) | AGPL-3.0 | Broad workspace ideas such as command search and local notes. | No source copied or modified; AGPL code is not included. |
| [freeCodeCamp/devdocs](https://github.com/freeCodeCamp/devdocs) | Not used as a code source | Keyboard-first documentation discovery and offline reading patterns. | No source copied. |
| [mishishi/knowledge-garden](https://github.com/mishishi/knowledge-garden) | No license confirmed in the repository metadata checked for this review | Reading progress, highlights, and PWA knowledge-library ideas. | No source or assets copied; no redistribution. |

## Engineering decisions

- Keep the portal static and dependency-light. The search corpus is generated from Markdown at build time.
- Keep notes, bookmarks, reading history, custom imported Markdown, and task states in browser storage. They are not uploaded to GitHub, Notion, or a server.
- Keep secrets, customer data, private workspace pages, access tokens, and credentials out of this public repository.
- Do not copy code from projects whose license or reuse rights have not been verified. Feature concepts and user experience patterns are not copied implementation.
- The archive is a documentation and learning repository, not an application source repository for RUA, DEWAWIBU WEB, or unrelated projects.

## Search and documentation references

- https://github.com/docmd-io/docmd
- https://github.com/pablocaviglia-uy/md-viewer
- https://github.com/massCodeIO/massCode
- https://github.com/freeCodeCamp/devdocs
- https://github.com/mishishi/knowledge-garden

Review date: 2026-12-29.


## OpenBSP source pin

- Repository: https://github.com/matiasbattocchia/open-bsp-api
- Pinned commit: `984702820f0a8b5bde175c3c16ea672326f32b7c`
- Integration form: Git submodule, upstream source preserved unchanged.
- License: Unlicense; retain upstream attribution and license file.
- Review date: 2026-12-29.
