# Changelog

All notable changes to this repository are documented here. Release automation may also generate GitHub release notes from merged pull requests and commits; this file is the curated, human-readable summary.

## [Unreleased]

- Added oldest-first pull request age and stale-review indicators to the maintainer dashboard.

- Added a CI-validated integration privacy review gate covering data minimization, trust boundaries, provider approvals, failure cases, verification evidence, and rollback.

- Added a security and recovery operations guide covering dependency triage, secret handling, integration privacy, and restore exercises.
- Improved integration hub keyboard access, accessible status announcements, and remote probe URL validation.
- Added a live repository status terminal and expanded feature navigation.
- Added a server-side OpenBSP webhook reliability kit with raw-body signature verification, timestamp/replay checks, durable idempotency adapter contract, bounded retry delivery, sanitized logs, and synthetic tests.
- Hardened browser-side Integration Hub probes against private IP literals, local hostnames, unsafe paths, redirects, browser credentials and unbounded timeouts; documented DNS-rebinding limits.
- Added synthetic Integration Hub contract fixtures for unauthorized, forbidden, rate-limited, upstream-error and gateway-timeout responses; verify no body leakage or automatic retry.

## Release process

1. Add concise user-visible changes under `[Unreleased]` as they are merged.
2. Group entries under optional `Added`, `Changed`, `Fixed`, `Security`, or `Removed` subheadings.
3. Before tagging a release, move the relevant entries into a dated version heading and create a fresh `[Unreleased]` section.
4. Verify the release tag points to the intended commit and inspect generated GitHub release notes before publication.

Do not include secrets, private user data, internal incident details, or unverified deployment claims in release notes.
