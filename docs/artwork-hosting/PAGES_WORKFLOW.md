# Direct R2 website publishing

GitHub Pages serves the website and game code at `lastlanternworkshop.com`. Cloudflare R2 serves immutable artwork from `assets.lastlanternworkshop.com`. The publishing workflow packages the selected Git revision and leaves the original artwork in Git.

## Code-only changes

1. Open a pull request into `main`. The **Build Direct R2 Pages from source** check builds the proposed merge and uploads a reviewable Pages artifact.
2. Review the build and merge the approved changes. Once the owner enables `LLW_AUTO_PAGES`, the push to `main` builds and deploys that revision automatically. Code-only changes require no artwork upload or Cloudflare credentials.
3. Review the deployment and confirm the site title, game entry points, and updated feature. A failed build leaves the prior Pages deployment serving. A queued build whose revision is superseded cannot publish.

The workflow checks source artwork against the inventory, verifies the exact direct URL, response length, content type and immutable policy via HEAD, and validates the generated resolver, required local files, entry-point dependencies, and the 900,000,000-byte site budget. Use the artwork verification workflow or the builder's `--verify-bytes` option when full downloaded hashes are needed. The site is built under the runner's temporary directory. The artifact is never used as the source for another regular build.

The same-origin Route 127 stencil mask and font remain in the Pages artifact. Veiled Moon's offline precache and card artwork also stay local. Deployments keep the existing Pages custom domain, Worker routes, and backend stores.

## New artwork and revisions

1. Add the original artwork at its logical repository path and prepare reviewed inventory rows with `python3 tools/artwork-hosting/release.py plan`. Use the workflow's existing credentials and reviewed manifest input to upload and verify the bytes through **Upload verified artwork**.
2. Add the verified rows to `docs/artwork-hosting/direct-artwork-extensions.csv`, using the same header as `migration-artwork.csv`. Use one row per path. The immutable URL contains the SHA-256 of the artwork, so an artwork revision gets a new object key. Keep the original inventory and prior R2 object available to older releases.
3. Reference the artwork by its logical path in the game or website source. The compiler and shared resolver translate registered paths and retain approved local exceptions. Publish the artwork and its manifest entry before merging a code change that references it.
4. Verify the Pages candidate in the affected desktop and mobile views, then merge the approved pull request. Consult [R2 Migration](R2_MIGRATION.md) for uploader inputs and verification details.

## Activation, manual publish, and rollback

The repository variable `LLW_AUTO_PAGES` defaults to disabled when unset. Review the build-only branch run and the pull request before approval. When authorized, merge the permanent workflow, then set the variable to `true` in GitHub Actions repository variables. Changing the variable alone does not start a deployment. To publish the current approved `main` revision without waiting for another merge, run **Build Direct R2 Pages from source** on `main` and select its **publish** input.

For incident recovery, turn off the automatic variable before a subsequent merge can replace the restored site. **Publish pinned Direct R2 release** retains the previous known-good static release and its approved Route 127 hotfixes while that GitHub artifact is available. The separately preserved under-limit rollback archive, hashes, and same-domain restoration steps are in [Direct R2 restore](DIRECT_R2_RESTORE.md). A reviewed revert and manual publish can restore any known-good source revision on top of `main` without rewriting history. Verify both Route 127 modes and Neon after any rollback.

## Prior verification records

[Candidate review](DIRECT_R2_CANDIDATE.md) · [Final cutover verification](FINAL_RELEASE_VERIFICATION.md) · [Known baseline test failures](BASELINE_TEST_FAILURES.md)
