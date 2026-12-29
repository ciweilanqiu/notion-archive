# Ruang Archive and OpenBSP roadmap

Updated: 2026-12-29

This roadmap records future work. Items below are proposals, not claims that features are already shipped. Each project phase must pass code review, privacy review where applicable, functional tests, accessibility checks and deployment validation before being marked complete.

## Phase A — Media Studio: reliable editing

1. Animated GIF loop override: decode source frames and timing, then export with an explicit repeat-forever flag.
2. Animated sticker export to GIF and WebP, with frame-count, frame-rate, dimension and file-size controls.
3. APNG, animated WebP and AVIF import with graceful browser fallback.
4. Video-to-GIF export with palette generation, dithering, frame sampling and size preview.
5. Video timeline with seek, trim handles, frame stepping and audio mute controls.
6. Sticker crop presets, aspect-ratio lock, rotation, flip and background removal.
7. Sticker text editor with font choices, outline, shadow, stroke, curved text and emoji layers.
8. Multiple sticker layers, undo/redo, layer ordering and project recovery.
9. Sticker packs with metadata, thumbnails, tags and batch export.
10. Export presets for chat apps, while validating current provider constraints rather than hard-coding stale limits.
11. Animated WebM and MP4 export with selectable bitrate, resolution, frame rate and audio track.
12. Batch conversion queue with cancellation, progress reporting and memory safeguards.
13. Media metadata inspector, file-size estimator and codec compatibility guide.
14. Drag-and-drop, clipboard paste and mobile gallery import.
15. Local project save/restore using IndexedDB, with explicit storage quota and delete controls.

## Phase B — Learning and creator tools

16. Tutorial playlists with curated sources, categories, duration and language labels.
17. Captions and transcript display from supplied VTT/SRT files.
18. Chapter markers, resume position and per-tutorial bookmarks.
19. Downloadable tutorial notes and step checklists.
20. Video recording walkthroughs for the Media Studio and game controls.
21. Screen-reader-friendly editing mode and keyboard shortcut reference.
22. Touch-first controls, gamepad input and responsive arcade layouts.
23. Additional games: puzzle, word game, quiz, platformer and cooperative challenges.
24. Optional browser-local score history and achievement badges.
25. Multiplayer and cross-device leaderboards only after authentication, abuse protection and privacy review.

## Phase C — OpenBSP platform operations

26. Dedicated OpenBSP deployment in an isolated Supabase project with verified migrations and RLS.
27. Read-only readiness diagnostics for Supabase URL, public key and organization API key.
28. Owner-controlled organization onboarding and least-privilege roles.
29. WhatsApp, Instagram and TikTok account connection checklists with provider review state.
30. Webhook signature verification, replay protection, idempotency and delivery observability.
31. Optional RUA ↔ OpenBSP bridge with a single-writer policy and explicit routing allow-list.
32. Message and campaign approval queue with opt-in, audit trail and opt-out enforcement.
33. Account health dashboard for token expiry, permissions, API limits and disconnected accounts.
34. Media library and upload pipeline with MIME sniffing, file-size limits and malware scanning.
35. Channel metrics dashboard with source timestamps and clear data freshness.
36. Agent permissions, tool allow-lists, human handoff and traceable action logs.
37. Backup, restore, tenant export and migration rehearsal for the separate Supabase deployment.

## Phase D — Archive platform

38. Semantic search with locally generated embeddings and explicit index rebuild.
39. Knowledge graph and backlinks for imported Markdown — **implemented** in Knowledge Lab; repository-wide semantic indexing and AI-generated related-document discovery remain future work.
40. Line-level text/Markdown comparison — **implemented** in Knowledge Lab; persistent document version history and visual revision timelines remain future work.
41. Broken-link and stale-document audit for imported files — **implemented** in Knowledge Lab; scheduled repository-wide crawling and automatic remediation remain future work.
42. Multi-language content workflow with review status and translation memory.
43. Offline media downloads with opt-in pinning and storage management.
44. Optional encrypted sync after threat modeling and security review.
45. Contributor guide, first-issue board and release notes generated from merged changes.

## Release gates

- Media: all file parsing must be type-checked by content, avoid memory exhaustion, and run locally unless a separate remote processing opt-in is provided.
- Video: export must detect supported codecs and fail gracefully; never claim that a file was exported until the recorder has stopped and a non-empty output exists.
- GIF: honoring the source animation is different from forcing an infinite loop; loop override requires a real decoder/encoder and test fixtures for finite, infinite and missing loop metadata.
- Games: test deterministic game logic, keyboard controls, touch controls, pause/resume, reduced-motion behavior and small-screen layouts.
- Tutorials: label external sources, do not embed a video automatically, and support captions and transcripts when available.
- OpenBSP: never share credentials with RUA or DEWAWIBU production; use a dedicated project, RLS review, minimum provider scopes, signed webhooks and synthetic data during tests.
- Social channels: publishing and analytics remain gated by provider permissions, account eligibility and app-review approval.
- Archive: do not publish private Notion pages, message contents, personal account identifiers or secrets.

## Knowledge Lab delivery — 29 Dec 2026

- Added Knowledge Graph Explorer for local Markdown and wiki links, including inbound and outbound relationship inspection.
- Added Document Diff Studio with a bounded longest-common-subsequence line diff.
- Added Staleness Radar for update-age bands, unresolved internal links, and orphan-document hints.
- These tools operate only on files explicitly imported into the current browser tab. There is no upload, backend index, account sync, or automatic retention.
- The three implementations cover the local-file portions of roadmap items 39–41; broader semantic search, persistent version history, and repository-wide crawling remain out of scope.

## Definition of done

A roadmap entry can move to “Available now” only after implementation, automated tests, manual browser/device checks, documentation, GitHub Actions success and an updated feature register. A third-party integration additionally needs a verified provider connection and a successful end-to-end test.
