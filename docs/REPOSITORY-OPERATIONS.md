# Repository operating model

## Agent profiles

The repository includes twelve reusable custom agent profiles in `.github/agents/`. They are on-disk role definitions for compatible GitHub Copilot and IDE agent clients. They are not independent cloud workers and do not create human accounts or GitHub contributions.

## Automation

| Workflow | Trigger | Purpose |
| --- | --- | --- |
| Pages | main changes / manual | Validate, assemble and publish GitHub Pages |
| UI Lab checks | existing workflow events | Check the interactive UI Lab |
| Archive CI | pull request / main push / manual | Run static validators, syntax checks and media tests when present |
| CodeQL | pull request / main push / manual | Static security analysis |
| Dependency Review | pull request | Flag introduced dependency vulnerabilities |
| Issue Triage | issue opened / edited / reopened | Apply an existing label based on issue topic |
| Markdown Link Check | Markdown pull request / manual | Check repository links |
| OpenBSP Sync | manual only | Prepare a PR for a newer upstream submodule revision |
| GitHub Release | version tag push | Generate release notes and publish a release |

If Dependency Graph is disabled or its status is not visible to the workflow token, the hosted Dependency Review job records a notice and skips. The local manifest audit remains available without that GitHub feature.\n\nAll workflows use narrow permissions and explicit triggers. No scheduled workflow or auto-merge routine is created. Upstream OpenBSP updates require a human review of code, migrations, scopes and release notes.

## Maintenance rules

- Use branches and pull requests for reviewable changes; keep `main` as the stable publishing branch.
- Keep the static archive independent of OpenBSP runtime services.
- Never commit API keys, access tokens, private exports, customer messages or media supplied for private use.
- Add tests for behavior and update the shipped-feature register only after the implementation is real.
- Prefer small PRs with a clear purpose, test evidence and rollback note.


GitHub's Dependency Review action requires the repository Dependency Graph feature to be enabled. This repository's current setting does not expose that feature to the workflow, so the local manifest audit is used instead. Enable Dependency Graph in repository security settings before reintroducing the hosted Dependency Review action.
