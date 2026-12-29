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

## Planned, not yet implemented

The following ideas are a roadmap. They must not be described as available until code, tests, and documentation are added.

85. True semantic/vector search.
86. Search filters by date and source type.
87. Search query operators and saved filter groups.
88. Search indexing in a Web Worker for very large corpora.
89. Search snippets with highlighted matching terms.
90. Import and export in CSV.
91. Import/export in JSONL.
92. ZIP archive export.
93. Per-document reading notes.
94. Highlight rendering in the article itself.
95. Annotation editing and deletion controls.
96. Markdown table rendering.
97. Task filters for open/completed work.
98. Task grouping by project.
99. Calendar view of reading history.
100. Weekly/monthly reading analytics.
101. Reading streak calculation with local calendar handling.
102. Adjustable reading width.
103. Document previous/next navigation.
104. Breadcrumb navigation.
105. Frontmatter property display.
106. Mermaid diagram rendering.
107. Syntax highlighting for code blocks.
108. Copy buttons for code blocks.
109. GitHub-style Markdown callouts.
110. Internal links resolved by full archive path.
111. Backlinks between documents.
112. Knowledge graph based on internal links.
113. Related-document recommendations.
114. Duplicate-document review interface.
115. Document freshness dashboard.
116. Content integrity report.
117. Broken internal-link report.
118. Accessible reading mode audit.
119. Keyboard shortcut help panel.
120. User-configurable accent color.
121. Language-complete English/Indonesian interface.
122. Font family and line-height controls.
123. Screen-reader reading-progress announcements.
124. Local encrypted notes vault.
125. Optional WebCrypto encryption for private notes.
126. IndexedDB storage for larger personal libraries.
127. Storage usage indicator and cleanup controls.
128. Backup version migration and validation.
129. Import ZIP containing Markdown and linked assets.
130. Local file-system open/save where browser support allows.
131. Drag-and-drop Markdown import.
132. Clipboard paste-to-reader.
133. Install prompt and PWA update notification.
134. Offline status details and cache size.
135. Selective offline pinning of documents.
136. Search export.
137. Search result pagination / virtual scrolling.
138. Multi-select bookmarks.
139. Bookmark folders and tags.
140. Custom local tags for documents.
141. User-created collections.
142. Custom local document metadata.
143. Per-category reading targets.
144. Print styles per document type.
145. Export one document as standalone HTML.
146. Export notes as PDF via browser print.
147. Copy selected text as a Markdown quote.
148. Document version comparison.
149. Release notes and changelog view.
150. Optional authenticated sync, only after a separate privacy and security design review.

## Release rule

A roadmap entry moves to “Available now” only after implementation, local validation, GitHub Actions validation, and a short usage note. Features that need a backend, OAuth, personal-data sync, or third-party credentials require a separate architecture and privacy review.
