# Security and Recovery Operations

This guide defines the repository-level minimum for dependency risk, secret exposure, integration privacy, and disaster recovery. It applies to the public archive and its documentation workflows. It does **not** certify the security of RUA, DEWAWIBU WEB, OpenBSP, Cloudflare accounts, Supabase projects, or any external provider.

## 1. Dependency vulnerability triage

Run the repository's manifest audit locally and through the Dependency Manifest Audit workflow:

```sh
node scripts/check-dependency-manifests.mjs
```

For each reported dependency advisory:

1. Record the package, affected range, advisory URL, severity, reachable usage, and lockfile.
2. Determine whether the dependency is direct, transitive, development-only, or vendored.
3. Prefer the smallest compatible patched version; review breaking changes and upstream release notes.
4. Update the lockfile with the package manager that owns it. Do not hand-edit integrity hashes.
5. Run the full CI suite and relevant feature tests.
6. If no safe patch exists, document the mitigation, owner, review date, and reason for accepting the risk.
7. Re-check the advisory after the next dependency update.

Do not suppress an advisory solely because a scanner labels a package development-only. Assess whether its scripts, build pipeline, or release artifact can affect users.

Severity is a triage input, not an automatic proof of exploitability. Prioritize known-exploited vulnerabilities, reachable critical/high issues, exposed build systems, and untrusted input paths. Keep the original advisory reference in the remediation record.

## 2. Secret scanning and push protection

The repository is public. Treat every committed credential as compromised, even if it is later deleted or placed in a later commit.

Never commit:
- API keys, OAuth client secrets, access/refresh tokens, session cookies, private keys, passwords, OTPs, or recovery codes.
- Production environment files, service-role keys, database URLs containing credentials, or signed webhook secrets.
- Customer messages, private exports, personal contact lists, or provider payloads containing personal data.

Before a public commit:

1. Inspect staged changes, including hidden files and generated artifacts.
2. Search for common credential patterns and high-entropy strings.
3. Confirm examples use clearly fake placeholders such as `REPLACE_WITH_SECRET`.
4. Confirm local environment files, key stores, dumps, and test fixtures are ignored.
5. Review the complete diff, not only the intended source file.

If a secret is exposed:
1. Revoke or rotate it at the issuing provider immediately.
2. Check access logs and downstream systems for misuse.
3. Remove the value from the current tree and prevent recurrence.
4. Coordinate history rewriting only when necessary; history rewriting does not replace rotation.
5. Record the incident without copying the secret into the report.

GitHub secret scanning and push protection are repository-owner settings and depend on plan, repository eligibility, and provider support. This guide does not claim those controls are enabled. Verify their status in repository Settings → Code security and analysis.

## 3. Integration privacy review

Complete this checklist before adding or materially changing an external integration.

- [ ] State the user-facing purpose and the minimum data required.
- [ ] Identify the data controller/processor roles and applicable provider terms.
- [ ] List every data field sent, received, stored, logged, and retained.
- [ ] Avoid message bodies, full contact identifiers, tokens, and payload dumps in routine logs.
- [ ] Keep credentials server-side; never place privileged secrets in browser bundles.
- [ ] Validate webhook signatures, OAuth state, redirect destinations, and callback origins.
- [ ] Define least-privilege scopes and document why each scope is needed.
- [ ] Define retention, deletion, export, revocation, and incident-response behavior.
- [ ] Explain third-party processing and remote requests in the UI or privacy documentation.
- [ ] Add synthetic tests for success, denial, timeout, malformed data, replay, and revocation.
- [ ] Verify the integration in a dedicated test environment before any production connection.
- [ ] Record provider approval/review status separately from technical connection status.

Do not infer permission to publish, message, or access analytics from a successful OAuth login. Provider approval and account eligibility are separate states.

## 4. Disaster recovery and restore exercise

The archive is reproducible from Git, but external integrations and account resources are not. Maintain separate recovery plans for each production system.

### Recovery preparation

- Keep the source repository and important operational documentation accessible to authorized maintainers.
- Store secrets only in the provider's secret manager; document secret names and rotation owners, never their values.
- Record resource inventory, data ownership, backup location, retention, and restore prerequisites in a private operational system.
- Keep RUA, DEWAWIBU WEB, and OpenBSP environments separate.
- Document rollback targets and the last known-good release for each deployed service.

### Restore exercise

Perform a non-production restore before relying on a backup:

1. Select a backup and record its timestamp, scope, and checksum when available.
2. Restore into an isolated project/account, not over production.
3. Verify schema/migrations, object counts, access policies, and application health.
4. Test authentication and least-privilege access with synthetic accounts.
5. Confirm webhook endpoints and external integrations remain disabled until explicitly reconfigured.
6. Record elapsed recovery time, data-loss window, failures, and corrective actions.
7. Remove temporary restored data using the environment's documented secure deletion process.

### Incident recovery

- Contain the affected service and revoke exposed credentials.
- Preserve relevant audit evidence without copying sensitive payloads into public issues.
- Restore from a verified backup or known-good deployment.
- Re-enable integrations incrementally after signature, authorization, and idempotency checks pass.
- Monitor errors and access logs; communicate only verified impact.
- Record a post-incident review with cause, impact, remediation, and prevention actions.

No recovery time objective (RTO), recovery point objective (RPO), backup cadence, or successful restore is asserted by this checklist. Those values must be set and tested by the owner of each actual production environment.

## 5. Review record template

Use this compact record in a private project log:

| Field | Record |
| --- | --- |
| System / integration | Name and environment |
| Review date | YYYY-MM-DD |
| Scope | Data, permissions, components |
| Findings | Advisory IDs or risk descriptions |
| Mitigation | Patch, control, or accepted risk |
| Verification | Commands, tests, and result links |
| Recovery | Backup/restore reference and result |
| Follow-up | Owner and review date |

## Related repository controls

- [Repository operating model](REPOSITORY-OPERATIONS.md)
- [Contributor guide](../CONTRIBUTING.md)
- [Dependency manifest audit workflow](../.github/workflows/dependency-audit.yml)
- [Dependency review workflow](../.github/workflows/dependency-review.yml)
- [Archive CI workflow](../.github/workflows/ci.yml)
