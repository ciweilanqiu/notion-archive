# Ruang Archive — Portal and Workspace

Public portal: https://xyznemui.github.io/notion-archive/  
Interactive workspace: https://xyznemui.github.io/notion-archive/workspace.html  
UI Lab: https://xyznemui.github.io/notion-archive/showcase/  
Feature directory: https://xyznemui.github.io/notion-archive/docs/FEATURE-DIRECTORY.md

## Navigation and organization

Use the [Feature Directory](FEATURE-DIRECTORY.md) as the canonical map. The public experience is separated into a read-only Command Center, an archive search portal, a browser-local reading workspace, creative tools, project documentation, and integrations. This separation keeps the purpose and data boundary of each area clear.

## Portal

The home page is the public front door for the selected Notion archive. It provides archive navigation, curated search cards, category filters, local bookmarks, a dark/light theme, and a command palette.

## Interactive workspace

The workspace is a static browser app. It reads the generated \`data/documents.json\` index and provides:

- Full-text search over the Markdown documents included in the index, ranked with title matches boosted.
- Category filters, sorting, grid/list views, and a keyboard command palette (Ctrl/⌘ + K).
- Markdown reading with a heading outline, reading progress, estimated reading time, font-size controls, focus mode, and browser text-to-speech where supported.
- Local bookmarks, recent documents, saved searches, personal notes, quote annotations, checklist state, and a reading goal.
- Local Markdown import, JSON backup/restore, Markdown export, print/PDF, and document deep links.
- PWA manifest and a service worker that caches the workspace shell, generated index, and indexed Markdown documents for offline access after installation/cache population.

The reader currently implements a safe subset of Markdown. It is not a full GitHub-flavored Markdown renderer: complex tables, Mermaid, advanced callouts, and full syntax highlighting are not provided yet. The feature register separates shipped functionality from planned ideas: [FEATURES.md](FEATURES.md).

## Browser storage and privacy

Bookmarks, notes, annotations, task completion, reading history, custom imported Markdown, and preferences are stored in the current browser's localStorage. They do not sync to another browser or device. They are not sent to a server or written to the public repository. Clearing browser site data removes them; use **Backup JSON** to keep a copy.

Do not import confidential documents into a shared/public device. Imported documents and private notes remain local to that browser profile unless a user explicitly exports them.

## Build and publish

The GitHub Actions workflow:

1. Validates the portal's inline JavaScript and required controls.
2. Validates the workspace's inline JavaScript and feature markers.
3. Checks the Markdown index builder's syntax.
4. Validates the existing 24-interaction UI Lab.
5. Generates a searchable JSON index from selected Markdown directories.
6. Publishes the portal, workspace, index, selected documentation folders, UI Lab, and PWA files to GitHub Pages.

Local checks:

\`\`\`bash
node site/validate.mjs
node site/validate-workspace.mjs
node --check site/build-index.mjs
node showcase/validate.mjs
node site/build-index.mjs /tmp/ruang-documents.json
\`\`\`

## Source and licensing

The implementation in this repository is independently authored. See [Open-source inspiration and attribution](OPEN_SOURCE_INSPIRATION.md) for projects reviewed, license metadata checked, and the distinction between inspiration and copied source. No source files from those projects are vendored here.

## Limitations

- This is a static snapshot of selected Notion material, not a live Notion sync.
- Search covers the Markdown folders included by the build-index script; raw export folders are excluded.
- Search is local browser text search, not semantic or vector retrieval.
- Bookmarks and private workspace data are device/browser-local; there is no account sync.
- Offline reading requires an initial visit/install and successful cache population. A browser may evict cached data.
- Browser text-to-speech, install prompts, and clipboard access depend on browser support and permissions.
- The repository is public. Never add secrets, credentials, private Notion pages, customer data, or sensitive personal information.
