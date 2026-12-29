# Ruang Archive feature register

This register distinguishes shipped features from ideas that are not yet implemented. It is intentionally not a claim that every feature suggested by every GitHub project has been copied or built.

## Available now

### Discovery and navigation
1. Full-text search across the generated Markdown index.
2. Title-weighted relevance ranking.
3. Search across indexed descriptions and document content.
4. Category filters with live result counts.
5. Relevance sorting.
6. Alphabetical sorting.
7. Longest-document sorting.
8. Category sorting.
9. Grid layout.
10. Compact list layout.
11. Search-result document cards.
12. Command palette with Ctrl/⌘ + K.
13. Slash shortcut to focus search.
14. Saved searches in browser storage.
15. Quick links to repository areas.
16. Deep links to individual documents.
17. Recently opened documents.
18. Category knowledge map.

### Reading and documentation
19. Markdown document reader.
20. Heading outline / table of contents.
21. Heading anchor navigation.
22. Estimated reading time.
23. Word counts.
24. Reading progress percentage.
25. Reading progress indicator.
26. Font size adjustment.
27. Focus mode.
28. Fenced code block display.
29. Inline code display.
30. Heading levels one through four.
31. Ordered lists.
32. Unordered lists.
33. Block quotes.
34. Bold and italic inline formatting.
35. Print layout for browser PDF export.
36. Markdown download for a selected document.
37. Document source-path display.
38. Content SHA-256 metadata in the generated index.
39. Exact-content duplicate hash metadata in the generated index.
40. Browser text-to-speech when supported.

### Personal workspace
41. Local bookmarks and favorites.
42. Remove bookmarks.
43. Private local notes.
44. Delete a local note.
45. Text quote annotations.
46. Optional annotation comments.
47. Annotation list.
48. Notes and annotations Markdown export.
49. Backup personal workspace as JSON.
50. Restore a JSON backup.
51. Import a Markdown file into local workspace.
52. Limit imported Markdown files to 250 KB.
53. Recent-document history.
54. Clear recent-document history.
55. Extract checklist items from source Markdown.
56. Mark checklist items complete locally without editing source files.
57. Local reading progress per document.
58. Daily reading-goal setting.
59. Local reading-minute counter.

### Interface and accessibility
60. Dark theme.
61. Light theme.
62. Persistent theme preference.
63. Responsive desktop layout.
64. Responsive mobile layout.
65. Visible keyboard focus.
66. Accessible labels for key controls.
67. Accessible dialog semantics for reader and command palette.
68. Skip link to the archive explorer.
69. Reduced-motion preference support.
70. Online/offline network indicator.
71. No required login.
72. No required backend.
73. No third-party runtime JavaScript.
74. No remotely loaded font dependency.

### Build and delivery
75. Generated Markdown search index during CI.
76. Automated archive portal validation.
77. Automated workspace JavaScript syntax validation.
78. Automated existing UI Lab validation.
79. GitHub Pages static publishing.
80. PWA manifest.
81. Service-worker app-shell caching.
82. Offline cache of the generated search index.
83. Offline cache of Markdown documents after install/indexing.
84. Cache version cleanup on service-worker activation.

85. Markdown table rendering in the document reader.
86. Safe internal Markdown link resolution and protected external links.
87. Previous and next document navigation from the reader.
88. Copy a shareable deep link to the current document.
89. Copy fenced code snippets from the reader when clipboard access is available.

## Planned, not yet implemented

The following ideas are a roadmap. They must not be described as available until code, tests, and documentation are added.

90. True semantic/vector search.
91. Search filters by date and source type.
92. Search query operators and saved filter groups.
93. Search indexing in a Web Worker for very large corpora.
94. Search snippets with highlighted matching terms.
95. Import and export in CSV.
96. Import/export in JSONL.
97. ZIP archive export.
98. Per-document reading notes.
99. Highlight rendering in the article itself.
100. Annotation editing and deletion controls.
101. Markdown table rendering.
102. Task filters for open/completed work.
103. Task grouping by project.
104. Calendar view of reading history.
105. Weekly/monthly reading analytics.
106. Reading streak calculation with local calendar handling.
107. Adjustable reading width.
108. Document previous/next navigation.
109. Breadcrumb navigation.
110. Frontmatter property display.
111. Mermaid diagram rendering.
112. Syntax highlighting for code blocks.
113. Copy buttons for code blocks.
114. GitHub-style Markdown callouts.
115. Internal links resolved by full archive path.
116. Backlinks between documents.
117. Knowledge graph based on internal links.
118. Related-document recommendations.
119. Duplicate-document review interface.
120. Document freshness dashboard.
121. Content integrity report.
122. Broken internal-link report.
123. Accessible reading mode audit.
124. Keyboard shortcut help panel.
125. User-configurable accent color.
126. Language-complete English/Indonesian interface.
127. Font family and line-height controls.
128. Screen-reader reading-progress announcements.
129. Local encrypted notes vault.
130. Optional WebCrypto encryption for private notes.
131. IndexedDB storage for larger personal libraries.
132. Storage usage indicator and cleanup controls.
133. Backup version migration and validation.
134. Import ZIP containing Markdown and linked assets.
135. Local file-system open/save where browser support allows.
136. Drag-and-drop Markdown import.
137. Clipboard paste-to-reader.
138. Install prompt and PWA update notification.
139. Offline status details and cache size.
140. Selective offline pinning of documents.
141. Search export.
142. Search result pagination / virtual scrolling.
143. Multi-select bookmarks.
144. Bookmark folders and tags.
145. Custom local tags for documents.
146. User-created collections.
147. Custom local document metadata.
148. Per-category reading targets.
149. Print styles per document type.
150. Export one document as standalone HTML.
151. Export notes as PDF via browser print.
152. Copy selected text as a Markdown quote.
153. Document version comparison.
154. Release notes and changelog view.
155. Optional authenticated sync, only after a separate privacy and security design review.

## Release rule

A roadmap entry moves to “Available now” only after implementation, local validation, GitHub Actions validation, and a short usage note. Features that need a backend, OAuth, personal-data sync, or third-party credentials require a separate architecture and privacy review.


## Added on 2026-12-29

156. OpenBSP API upstream source pinned as a Git submodule.
157. Integration guide covering channels, API, MCP, CLI, agent and media capabilities.
158. Dedicated deployment boundary and credential-isolation guidance for OpenBSP.
159. Documented manual upstream synchronization and review process.


## Media, games and tutorials added on 2026-12-29

160. Local GIF and video preview with continuous looping.
161. Download the original image, animated GIF or video without re-encoding.
162. Transparent 512 × 512 PNG sticker maker with optional caption.
163. Video-segment capture to WebM using browser MediaRecorder.
164. Snake mini-game with keyboard controls and collision logic.
165. Memory Match with randomized pairs and score tracking.
166. Reaction-time test with early-click detection.
167. On-demand tutorial player for direct video URLs and YouTube.
168. Written walkthroughs for media editing and arcade controls.
169. Automated media-studio validation and game-engine tests.


## Roadmap extension

Future media, games, tutorials, OpenBSP operations and archive enhancements are documented in [ROADMAP.md](../ROADMAP.md). These are planned capabilities, not shipped features.


## GIF export added on 2026-12-29

170. Export a local video segment as an animated GIF with Netscape repeat=0 infinite-loop metadata.
171. GIF export guardrails: maximum 5 seconds, 320 × 320 pixels, 10 fps and 50 frames.
172. Browser-side GIF89a encoder with a fixed 3-3-2 palette, binary transparency and bounded literal-only LZW output.
173. Automated GIF stream tests for frame descriptors, loop metadata, transparency and unsafe input limits.
