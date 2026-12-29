# Ruang Knowledge Lab

Live page: https://xyznemui.github.io/notion-archive/showcase/knowledge-lab/

Knowledge Lab adds three local-first document tools:

1. **Knowledge Graph Explorer** resolves Markdown-relative links and wiki-style links, maps document relationships, and shows inbound backlinks and outbound references.
2. **Document Diff Studio** compares two pasted or imported text/Markdown versions with line-level additions, removals, and unchanged lines using a bounded longest-common-subsequence algorithm.
3. **Staleness Radar** classifies documents by update age, lists unresolved internal Markdown targets, and highlights documents without inbound references.

## Use

Open the page and import .md, .markdown, or .txt files. The same imported set powers the graph and radar. In Document Diff, choose two imported documents and load them into the editors, or paste text manually. Export the graph as JSON or the radar report as CSV.

Freshness uses frontmatter keys updated, modified, lastmod, date, or published, in that order. If none contains a valid date, the browser-provided file modification time is used. Age bands are fresh (0–30 days), aging (31–90 days), stale (over 90 days), or unknown.

## Privacy and limits

- Browser-only: files are read through the File API and are not uploaded, synced, or stored automatically.
- Contents stay in memory for the current page session. Clearing the workspace or closing the tab releases the imported content.
- Import limit: 100 text files, 1 MB per file, and 5 MB total per session.
- The graph resolves Markdown and wiki-style document links only. External URLs, images, and other assets are not indexed.
- Staleness is a review hint, not proof that a document is incorrect. Orphan status is a navigation hint, not a deletion recommendation.
- Diff uses a longest-common-subsequence matrix capped at 1,200,000 cells to prevent oversized memory allocations. Very large documents should be compared in smaller sections.
- No account, backend, analytics beacon, third-party library, or runtime API is required.

## Validation

Run node --check showcase/knowledge-lab/app.js, node --check showcase/knowledge-lab/engine.mjs, and node showcase/knowledge-lab/validate.mjs. The validator exercises link resolution, backlink counts, broken targets, age bands, orphan hints, diff operations, and the allocation guard.
