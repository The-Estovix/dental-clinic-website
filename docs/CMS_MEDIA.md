# CMS media uploads and content safety

Deploy the migration `20261231001000_cms_staging_and_media_safety.sql` before the application update, then test with a real authenticated CMS admin on the development deployment.

- Files go from the editor's browser to the private `cms-staging` bucket under their authenticated user ID. The CMS action receives only small staging references and ordinary metadata, not multipart media bytes. The server checks the admin, staging path, size and actual media signature and copies to the public image/video bucket. Staged uploads aren't published directly.
- Images retain a 5 MiB limit; videos retain a 50 MiB limit. Gallery bulk upload allows at most 20 items; hero and branch limits remain unchanged. Uploading is sequential, so slow connections and large batches still take time; resumable uploads are not implemented.
- The editor must wait for “Ready to save” before submitting. Failed partial batches are discarded when possible; confirmed saves remove their private staging sources. A failed save leaves staged sources available for retry. Clearing a selection attempts to remove its stages.
- Staging objects from abandoned browser sessions or failed network cleanup may remain private. Periodically review storage usage and remove abandoned objects via the Supabase Storage API/dashboard after ensuring no active editor needs them (e.g. a maintenance window and objects older than 24 hours). Never delete Storage rows directly with SQL.
- Replacing/removing public media no longer destroys the old asset. Other CMS pages, drafts, or cached URLs may still use it. Only newly created files from a confirmed failed save are automatically rolled back; Storage RLS also blocks ordinary deletion of currently referenced public URLs. Public objects are immutable. Long-term orphan cleanup requires deliberate usage review, a maintenance window, and a backup. Some URL aliases may not match the RLS reference guard; the app itself never attempts to delete previously saved public files.
- Seeded/unconfirmed contact details no longer create public contact actions. Confirm the website settings and save verified branch details. Empty social links and navigation to empty homepage sections are omitted.
- The previously fixed clinic feature/reason claims now come from **Website content** in the CMS. They start empty; add only verified claims.

Development deployment acceptance: save a 6–50 MiB video, a 5 MiB image, and a multi-file gallery batch; reject forged or oversized staging references; verify existing shared URLs remain accessible after editing/deleting a referencing row. Repeat with a non-admin account to verify staging is denied. Check public pages before and after confirming contact details.

The local unit tests cover staged verification and retained references; the database policies have pgTAP tests. A hosted upload and the local Supabase stack must be checked separately.
