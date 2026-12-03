# Direct R2 release and restoration

## Release decision and preserved packages

The owner approved Neon DEVTEST Phase 7.1 for this release. The release candidate targets `18f2c58263c96b9263365313e41067a46069105d`. The rollback restores the previous live gameplay revision, `9ec2bcc555c8197d9cda091bcf54a48e857aed8c`, with direct R2 artwork delivery. The former 2.36 GB Pages artifact is retired as a redeployment input.

| Package | Compressed bytes | SHA-256 |
| --- | ---: | --- |
| `direct-r2-phase71-release.zip` | 56,698,398 | `7749255b622c1338870889daae6dfd5fea8054690b3cd25941738c3b9882fc6a` |
| `direct-r2-phase7-rollback.tar.gz` | 56,466,566 | `2a0565c3d1f1003511224059a42697364f0b0150cf2de56ff8737c905ad383cb` |

The release archive is the exact ZIP from the [successful staging run](https://github.com/youngblood963/last-lantern-workshop/actions/runs/47191094207). The rollback unpacks to 833 files totaling **78,376,028 bytes**. The two published site trees differ only in 11 Neon DEVTEST files and removal of the Phase 7.1 completion report. Eight restored files match the original Git blobs, and the three other files carry the reviewed direct R2 or cache-key adjustments. The Route 127 runtime and Worker files, asset manifest, custom domain file, and other site files match the release package byte-for-byte.

The deterministic [rollback builder](../../tools/artwork-hosting/build_direct_r2_rollback.py) accepts the verified release ZIP, a source directory containing the eleven baseline paths listed in the script, and the GitHub recursive tree JSON for `9ec2bcc`. It checks source blob hashes and rejects a shell or package outside its expected inputs. An independent rebuild produced the same archive bytes.

## What was verified

Desktop Chromium and iPhone 13 emulation served the two unpacked site trees in sequence on one local origin and inside one browser context per viewport. The drill switched from the release to rollback and back. A Day 7 Neon save with money, completed cleaning, installed bedding, and a Phase 7.1 toolkit survived both swaps byte-for-byte. The Phase 7 restoration menu, cleaned artwork, campfire and furnishing overlays rendered. Route 127 DEVTEST and PLAYTEST opened the Old House and map, and the studio retained its Neon navigation. Both profiles reported zero missing images, page errors and backend calls. All non-read network requests and all API requests had an explicit block in the drill.

This verifies serving the exact rollback content, including direct R2 reads and same-origin local saves. The production Pages publishing action and hosted signed-in smoke remain part of the separately approved cutover. No deployment was initiated.

## Owner-controlled publishing and restoration

1. Retrieve the selected archive and compare its SHA-256 against the table above. Extract into a fresh directory. For the release, extract the ZIP's `artifact.tar` first, then unpack that tar. For rollback, unpack the tar.gz directly. Check that `index.html`, `CNAME`, `artwork-hosting.js` and the three game entry directories sit at the publishing root.
2. Use an owner-approved GitHub Pages Actions publishing workflow with the selected unpacked directory as its input. Upload the directory as the Pages artifact, then pass that artifact to the Pages deploy job in the `github-pages` environment. The existing staging workflow creates an artifact only. At cutover, the Pages source and deploy job must be configured for the artifact-based publish on the existing site rather than rebuilding the full repository. Confirm the configured custom domain before publishing. [GitHub Pages publishing source and workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. After the owner authorizes release, publish the Phase 7.1 package, confirm the expected entry bundle and R2 requests at the existing origin, and run the [controlled smoke test](FINAL_RELEASE_VERIFICATION.md#controlled-post-deployment-smoke). Use only owner-designated accounts for any hosted authenticated checks. Skip transactions when test identities are unavailable.
4. If a stop criterion trips, pause test writes and publish the pinned Phase 7 rollback package through the same Pages action path. Confirm Neon requests `app.js?v=15-r2-rollback-1` and that the old save opens in the same browser without clearing its storage. Recheck the studio homepage, Route 127 modes, R2 assets, Worker health and the unauthorized-session gate. Record the deployment and verify any owner-designated existing save is still readable.
5. Keep the same domain, existing Worker bindings and datastore, and immutable R2 objects throughout release and restore. Keep the production redirect rule disabled. The rollback procedure restores website files only. Escalate any service or player-data discrepancy separately.

**Recommendation:** Ready for owner approval of the artifact-based production release. The under-limit Phase 7 rollback is preserved and has passed the same-origin restore drill. [Existing baseline failures](BASELINE_TEST_FAILURES.md)
