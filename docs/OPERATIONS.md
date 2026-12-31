# Operations and release controls

## Branches and repository owner checklist

- Default branch: `develop`; all feature and dependency PRs target it.
- Production: `main`; no automated merging into production. Release only after
  staging acceptance and owner sign-off.
- Use merge commits (not squash or rebase merges). In repository settings,
  enable merge commits and disable squash and rebase merging.
- Repository administrator: enable branch rulesets explicitly targeting both
  `main` and `develop` (not merely the default branch), require pull requests
  and successful `lint-typecheck-build` and `e2e` checks, disallow force pushes
  and branch deletion, and require appropriate reviews. Verify exemptions
  and merge bot access before enforcing the rules. These settings must be
  verified in GitHub; committed workflow files do not enable rulesets.
- Enable secret scanning, push protection and CodeQL analysis where supported.
  Never add real patient data or credentials to test fixtures.

## Staging and release

1. Configure separate Vercel environments and Supabase projects for previews,
   staging and production. Never point staging at production patient data.
2. Apply migrations in staging and run both required CI jobs. Check public
   booking, inbox permissions, media upload and accessibility with test data.
3. Use the release readiness checklist and environment preflight script,
   verify the migration plan and database backup, and obtain owner approval.
4. Create a regular merge-commit PR from develop to main. Record the approved
   commit, migration versions, deployment and a release tag.
5. Verify the live site and logs after deployment, without sending patient data
   to third-party monitoring. Roll back the application to the previous
   deploy if necessary; reverse a migration only via a reviewed recovery plan.

## Backups, restoration and alerts

- Confirm Supabase backup and recovery capabilities for the actual plan.
  Database backups alone do not back up storage object contents.
- Before schema changes, verify a recent database backup and protected
  storage backup. Restrict access and encrypt retained backup copies.
- Rehearse restoration to a separate project and validate schema, permissions,
  record counts and storage access. Document recovery time and recovery point
  objectives with the clinic owner. Do not restore over production as a test.
- Configure uptime, failed booking, upload and server error alerts with the
  owner. Exclude personal and medical information from logs and alert payloads.
- Review scheduled dependency audit failures and GitHub security alerts.
  Confirm audit scheduling in GitHub on the default branch.

These operational steps require actual hosting and repository access; a passing
repository CI run does not establish that backup, monitoring, rulesets or
production deployment have been configured.
