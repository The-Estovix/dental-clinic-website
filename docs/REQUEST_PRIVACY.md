# Website request privacy — owner/operator runbook

The /privacy notice describes the implemented website request flow and is linked
next to both forms. The clinic owner must review and approve the final notice and
consent wording before public launch. This is not a clinic-wide medical records
policy or a legal compliance determination.

New website submissions record the consent time and notice version
(`request-contact-v1`). Historical records may have a consent timestamp but no
version; do not invent a version for old requests. Change the version whenever
consent wording or its notice changes. Preserve the exact old wording in versioned
source control.

## Before enabling any deletion

- The clinic must approve/document the actual retention period, any legal or care
  obligations, exceptional holds, verification of identity, authorized operators,
  contact point for access/correction/deletion requests, and the policy for
  database backups, integrations and audit logs. Do not treat these example
  commands as an approved retention period.
- Scope: website appointment and enquiry records only, not clinical records.
  This migration does not schedule deletions or delete existing records.
- Apply and test the migration in a non-production environment first.
- Keep operator identity, approval and the dry-run result in the clinic's secure
  internal records. Never paste service-role credentials or patient details into
  tickets or publicly shared logs.

## Retention sweep

In the secured Supabase SQL editor (database owner), or via a protected service-role
RPC client, substitute the clinic-approved number of days for
`APPROVED_DAYS`. First run a preview:

```sql
select public.purge_closed_requests(APPROVED_DAYS, true);
```

The function returns counts only. It considers completed/cancelled appointments
and closed enquiries whose last update predates the cutoff. New, confirmed and
replied requests are never included. Confirm no candidate is subject to a hold
or an obligation; the code does not model hold flags. If holds exist, do not
execute the sweep until a safe process is agreed.

After verifying the preview and documenting approval, explicitly use
`false` to apply. Counts may change as staff update requests between preview
and execution.

```sql
select public.purge_closed_requests(APPROVED_DAYS, false);
```

## Individual deletion

Identify the correct request by its internal UUID and table only after verifying
the requester's identity and whether deletion is permitted. Preview using
`public.delete_website_request('appointments', 'REQUEST_UUID', true)` (or
`'enquiries'`). If the preview count is exactly one, confirm its identity in the
secured dashboard/DB, document approval, then use the same call with `false`.
An individual deletion can affect any status; this is why it is not a public
endpoint and why approval is required.

Inspect the private `public.request_deletion_runs` audit table. It records
operation, internal UUID where applicable, applied days, preview/apply flag,
timestamp and counts without submitted text or contact details. Only the
database owner/service role can read it; service role may append but not edit
or delete audit rows. Privileged DB owner actions are still outside this audit
path. An operator must separately record their identity and approval. Verify the
deleted item is absent. Live row deletion is not deletion from backups,
externally exported copies, third-party services or clinical records; handle
those independently according to the approved policy.

## Other security follow-up

- Request deduplication ignores exact same normalized payloads from the same
  keyed visitor within a five-minute UTC bucket. Bucket boundaries, changed
  payloads or changed IPs can still create a second record; duplicate attempts
  consume the regular submission limit. This is a retry safeguard, not a complete
  bot prevention system. The forwarded IP header must be overwritten by the
  trusted hosting proxy.
- The CSP restricts external script, frame and connection origins; it still
  allows inline scripts/styles for the current static Next.js rendering model.
  Review nonce/hash-based CSP as a separately tested architectural change.
- Hosted signup configuration, MFA/role design, production secrets, branch
  protection, deployed CSP compatibility and retention policy approval remain
  owner/hosting tasks; the code does not claim that those controls are enabled.
