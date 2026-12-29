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

## Planned, not yet implemented

The following ideas are a roadmap. They must not be described as available until code, tests, and documentation are added.

87. True semantic/vector search.
88. Search filters by date and source type.
89. Search query operators and saved filter groups.
90. Search indexing in a Web Worker for very large corpora.
91. Search snippets with highlighted matching terms.
92. Import and export in CSV.
93. Import/export in JSONL.
94. ZIP archive export.
95. Per-document reading notes.
96. Highlight rendering in the article itself.
97. Annotation editing and deletion controls.
98. Markdown table rendering.
99. Task filters for open/completed work.
100. Task grouping by project.
101. Calendar view of reading history.
102. Weekly/monthly reading analytics.
103. Reading streak calculation with local calendar handling.
104. Adjustable reading width.
105. Document previous/next navigation.
106. Breadcrumb navigation.
107. Frontmatter property display.
108. Mermaid diagram rendering.
109. Syntax highlighting for code blocks.
110. Copy buttons for code blocks.
111. GitHub-style Markdown callouts.
112. Internal links resolved by full archive path.
113. Backlinks between documents.
114. Knowledge graph based on internal links.
115. Related-document recommendations.
116. Duplicate-document review interface.
117. Document freshness dashboard.
118. Content integrity report.
119. Broken internal-link report.
120. Accessible reading mode audit.
121. Keyboard shortcut help panel.
122. User-configurable accent color.
123. Language-complete English/Indonesian interface.
124. Font family and line-height controls.
125. Screen-reader reading-progress announcements.
126. Local encrypted notes vault.
127. Optional WebCrypto encryption for private notes.
128. IndexedDB storage for larger personal libraries.
129. Storage usage indicator and cleanup controls.
130. Backup version migration and validation.
131. Import ZIP containing Markdown and linked assets.
132. Local file-system open/save where browser support allows.
133. Drag-and-drop Markdown import.
134. Clipboard paste-to-reader.
135. Install prompt and PWA update notification.
136. Offline status details and cache size.
137. Selective offline pinning of documents.
138. Search export.
139. Search result pagination / virtual scrolling.
140. Multi-select bookmarks.
141. Bookmark folders and tags.
142. Custom local tags for documents.
143. User-created collections.
144. Custom local document metadata.
145. Per-category reading targets.
146. Print styles per document type.
147. Export one document as standalone HTML.
148. Export notes as PDF via browser print.
149. Copy selected text as a Markdown quote.
150. Document version comparison.
151. Release notes and changelog view.
152. Optional authenticated sync, only after a separate privacy and security design review.

## Release rule

A roadmap entry moves to “Available now” only after implementation, local validation, GitHub Actions validation, and a short usage note. Features that need a backend, OAuth, personal-data sync, or third-party credentials require a separate architecture and privacy review.
