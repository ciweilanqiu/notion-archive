# Ruang Archive Portal

Live: https://xyznemui.github.io/notion-archive/

The portal is a static, client-side index for the public archive. It is intentionally dependency-free: no API, database, login, analytics service, remote JavaScript, or remote stylesheet is required.

## Features

- Search curated documents by title, summary, and indexed keywords.
- Filter the archive by RUA, DEWAWIBU, Cloudflare, Workspace, Media, and Guides.
- Save and remove local bookmarks.
- Export saved bookmarks as a JSON file.
- Switch between dark and light themes.
- Use the command palette with Ctrl/⌘ + K.
- Press / to focus search and Esc to close the command palette.
- Responsive layout and reduced-motion support.

## Browser storage

Bookmarks and theme preferences are stored in localStorage on the current browser/device. They are not synchronized to Notion or another device. Clearing browser site data removes these preferences. The JSON export can be used as a manual backup.

## Search coverage

The portal currently indexes a curated set of important project and technical guides. It does not crawl every Markdown file or search raw Notion exports. Open the repository folders or use GitHub search for content outside the curated index.

## Validation and publishing

Run:

\`\`\`bash
node site/validate.mjs
node showcase/validate.mjs
\`\`\`

The GitHub Actions workflow runs both validators before assembling and publishing the GitHub Pages site. The portal is assembled from \`site/index.html\`; the UI Lab is published separately at \`/showcase/\`.

## Privacy and limitations

The repository is public. Do not add secrets, customer data, private Notion pages, access tokens, or personal records. The portal is a read-only navigation layer; bookmark actions only affect the local browser and do not edit repository content.
