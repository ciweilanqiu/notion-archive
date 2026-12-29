# Integration Privacy Review Gate

Use this review for every new provider integration and every material change to an existing integration. Complete it before enabling a production connection. A completed checklist is evidence of review, not proof of legal compliance, provider approval, or production security.

## 1. Purpose and ownership

- [ ] Describe the user-facing purpose and the feature that depends on the provider.
- [ ] Name the internal service owner and operational contact.
- [ ] Identify the provider, its official documentation, applicable terms, and current license where source code or SDKs are used.
- [ ] Record the data-controller / processor assumptions and the jurisdictions that may apply.
- [ ] State whether the integration is a demo, read-only adapter, test connection, or production feature.

## 2. Data inventory and minimization

Create a field-level inventory before implementation.

| Data category | Sent to provider | Received | Stored | Logged | Retention / deletion |
| --- | --- | --- | --- | --- | --- |
| Account identifiers | | | | | |
| Contact identifiers | | | | | |
| Message or user content | | | | | |
| Media / attachments | | | | | |
| Authentication metadata | | | | | |
| Diagnostics / telemetry | | | | | |

- [ ] Collect only fields required for the stated feature.
- [ ] Exclude message bodies, media, contact details, and precise identifiers from routine logs unless essential and explicitly justified.
- [ ] Define purpose, retention period, deletion path, export behavior, and backup expiry for each stored category.
- [ ] Document any cross-border transfer, subprocessors, analytics, or onward sharing.
- [ ] Confirm test fixtures and screenshots contain synthetic or appropriately redacted data.

## 3. Trust boundaries and security

- [ ] Keep API keys, OAuth secrets, refresh tokens, signing keys, and service-role credentials in a server-side secret manager.
- [ ] Use least-privilege scopes and explain every requested permission.
- [ ] Validate webhook signatures against the exact raw request body; enforce timestamp tolerance and replay protection.
- [ ] Validate OAuth state, callback origin, redirect URI, and authorization-code exchange.
- [ ] Reject unsafe URL schemes, private network targets, untrusted redirects, malformed paths, and unexpected content types.
- [ ] Apply request size limits, timeouts, concurrency caps, rate limits, and bounded retries.
- [ ] Redact credentials and personal data from errors, traces, metrics, and support logs.
- [ ] Define tenant boundaries and test that one tenant cannot read or mutate another tenant's data.

## 4. Failure and abuse cases

- [ ] Test successful responses and schema validation.
- [ ] Test authorization denial, expired/revoked credentials, and insufficient scopes.
- [ ] Test rate limits, upstream 5xx, network timeout, and malformed responses.
- [ ] Test duplicate, delayed, replayed, and out-of-order webhook events.
- [ ] Test oversized payloads, unexpected MIME types, and malicious or malformed input.
- [ ] Verify retries are bounded and idempotent; never retry non-retryable authorization failures blindly.
- [ ] Confirm user-facing errors do not expose upstream response bodies, secrets, or internal topology.

## 5. Provider approval and user transparency

- [ ] Separate OAuth login success from provider app review, account eligibility, and feature permission.
- [ ] Record requested scopes, granted scopes, app-review status, and any publishing/messaging restrictions.
- [ ] Explain when data leaves the application and identify the provider in the relevant UI or privacy notice.
- [ ] Provide disconnect/revoke behavior and describe what happens to retained provider data.
- [ ] Do not label a feature connected, approved, or production-ready without an end-to-end verification record.

## 6. Verification evidence

Record the following in the PR description or linked private operational record:

| Evidence | Reference / result |
| --- | --- |
| Official API / SDK docs and version | |
| License and terms reviewed | |
| Data inventory | |
| Threat model / trust boundaries | |
| Synthetic test command and result | |
| Secret scan / dependency checks | |
| Provider review and granted scopes | |
| Test environment verification | |
| Production verification (if applicable) | |
| Reviewer and review date | |

- [ ] Tests run without real customer data or production credentials.
- [ ] The PR includes a reproducible verification command and results.
- [ ] Any unresolved risk has an owner, mitigation, and review date.
- [ ] Public documentation contains no secrets, personal data, or private operational identifiers.

## 7. Rollback and incident response

1. Disable the integration or revoke its provider authorization.
2. Stop queued jobs and prevent retries from reactivating the connection.
3. Rotate any credential suspected of exposure; deleting it from Git is not sufficient.
4. Preserve sanitized incident evidence without copying sensitive payloads.
5. Delete or quarantine data according to the retention and incident policy.
6. Restore the last known-good adapter version and verify unrelated providers remain unaffected.
7. Record impact, recovery time, data-loss window, and follow-up actions.

## 8. Decision

Choose exactly one outcome in the PR:

- **Approved for test:** synthetic or isolated test use only.
- **Approved for production:** all required evidence is present and production verification is recorded.
- **Blocked:** missing provider approval, privacy basis, security control, test evidence, or unresolved high-risk issue.

A source adapter, mock, example, or documentation page does not constitute a live provider connection. Do not provision paid services or reuse another project's database to bypass an environment prerequisite.
