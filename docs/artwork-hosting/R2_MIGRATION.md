# Cloudflare R2 artwork migration

## December 3 migration status

The public R2 custom domain served the Actions smoke PNG over HTTPS. The response matched the uploaded bytes and repeat reads reached the Cloudflare cache. The runtime upload and independent public verification covered 1,400 original files (2,159,280,080 bytes). Additional Actions uploads verified 144 public shared and showcase files (136,868,062 bytes) and 14 referenced legacy Route 127 images (41,029,469 bytes). The bucket received 1,558 source artwork files (2,337,177,611 bytes). The remaining 70 tracked images are documentation, master artwork and an archived build image. The early runtime CI receipt counted 1,386 successes because it still saw cached 404 responses for 14 uploads. All 14 later passed the independent canonical-URL check. A subsequent read-only Actions run verified the complete 1,400-object manifest.

Local staging of the runtime manifest produced roughly 223.4 MB unpacked and 200.0 MB compressed. Browser checks started both Route 127 environments and Neon on desktop and mobile, with representative art delivered from R2. The Route 127 local save round trips passed in both environments. The broad Route 127 encounter suite reported the same 13 failures on both the original baseline and migration branch across the Sunken Chapel, Scrap Duel and Graveside Gambler. The studio homepage and other public entry URLs still serve the previous release.

Before production deployment, finish the remaining Route 127 dynamic reference review covering scripted encounter layers, portraits and minigames, then verify representative existing saves and artwork against the release candidate. The production branch still uses legacy Pages publishing. The staging workflow creates a test artifact and has no deploy job.

## GitHub Actions upload and candidate workflows

Run **Upload verified artwork** with a tracked CSV in this directory. Start from the inventory tool output and include only artwork approved for public delivery. The workflow reads the repository's R2 credentials from Actions secrets, checks the original bytes against the manifest, uploads to content-addressed keys, and downloads each public HTTPS URL to verify content type, immutable caching and SHA-256. The receipt artifact lists successful checks even when the job reports failures. Rerun the same manifest to retry; each key is derived from the original checksum. Choose the verify mode for read-only checks of existing objects.

The initial manifest covers the runtime asset folders for Route 127 DEVTEST, Route 127 PLAYTEST and Neon in the Snow DEVTEST. Original files stay in Git. Files outside those three runtime folders, including private playtest material and archival sources, are outside that first manifest.

After reviewing the runtime dependencies, put one approved omission per line in a tracked text file in this directory. Run **Stage verified artwork Pages candidate** with that file and the successful upload run ID. Leave the omission list blank to stage every path in the receipt for testing. It independently rechecks the artwork, resolves eligible references in the staged files and reports the staged size. This workflow provides a candidate artifact for QA.

## Original audit baseline

The Pages deployment of Phase 7.1 at `b587e4c` built successfully. Both publish attempts timed out while syncing the full 2,356,903,235-byte artifact. The existing site continues to serve the previous release. The migration preparation branch changes documentation and tooling. It has no live deployment trigger.

Cloudflare Dashboard redirected to its sign-in form. This environment lacks an authenticated Cloudflare session, R2 account and bucket settings, and scoped object credentials. Cloudflare's public DNS reported `cleo.ns.cloudflare.com` and `pat.ns.cloudflare.com` for the studio domain. Public A, AAAA and CNAME queries returned NXDOMAIN for `assets.lastlanternworkshop.com`. Account alignment, bucket availability and any unpublished DNS configuration require authenticated inspection.

## Storage audit

Audit baseline is the tracked tree at Phase 7.1 commit `b587e4c`. Values below are decimal MB, rounded. The Pages artifact figure is the actual Actions upload figure. The tracked working-tree figure is uncompressed, so the two figures measure different things.

| Area | Tracked MB | Image MB |
|---|---:|---:|
| Route 127 DEVTEST | 1,379.03 | 1,357.24 |
| Route 127 PLAYTEST | 269.46 | 265.05 |
| Route 127 shared, showcase and private playtest | 93.76 | 91.83 |
| Neon in the Snow DEVTEST | 577.99 | 577.77 |
| Neon in the Snow showcase | 0.01 | 0 |
| Studio website and shared root assets | 40.92 | 40.80 |
| Veiled Moon | 37.20 | 32.79 |
| Metalkeep | 0.02 | 0 |
| **Total** | **2,398.39** | **2,365.49** |

- **Byte-identical duplicates.** The 1,628 tracked image files contain 237 SHA-256 duplicate groups with 231.15 MB in additional copies. Preserve every existing environment path until reference and gameplay checks support any consolidation.
- **Format alternatives.** Fifty same-stem mixed-format groups occupy 164.54 MB combined. Comparing Neon’s exported mall and opening artwork with the tracked inventory found 48 PNG versions, totaling 139.01 MB, where the effective map uses a same-stem WebP and does not resolve to the PNG. These are review candidates. Other code or documentation may still refer to them. Duplicate and alternate-format categories can overlap.
- **Development material.** The staging filter identifies 375 documentation, test, archive and placeholder paths totaling 16.04 MB, including the tracked historical QA archive. They remain in source control. Route 127 master-art copies at the DEVTEST and PLAYTEST roots and additional backups need individual reference review before being excluded.
- **Other data.** About 32.91 MB of tracked material is outside the image extensions. Retain runtime audio, fonts, maps and configurations unless a specific dependency review supports moving them.
- **Dynamic dependencies.** Route 127 PLAYTEST loads artwork from the DEVTEST path for scenarios, wanderers, casino and arena scenes, so those DEVTEST names may be public gameplay dependencies. Retain exact path identity in the manifest and keep unpublished candidates and private-playtest assets outside the public bucket.

Recreate the path-level audit with `python3 tools/artwork-hosting/inventory.py --output /tmp/llw-inventory.csv`. The CSV contains each tracked path, environment, byte count, SHA-256 and supported image MIME type.

## Size measurements

| Measurement | Result |
|---|---:|
| Original Pages artifact | 2,356,903,235 bytes |
| Actual verified R2 uploads | 0 files, 0 bytes |
| Modeled Route 127 and Neon migration inventory | 1,481 objects, 2,281,134,033 bytes |
| Local dry-run staged files | 101,215,740 bytes |
| Local dry-run tar.gz | 79,371,202 bytes |
| Tracked-size reduction in model | 95.78% |
| Modeled headroom below 1 GB, based on uncompressed stage | 898,784,260 bytes |
| Updated production Pages artifact | Pending verified uploads and reference cutover |

The full-tree dry run modeled remote success with a test double. It checked staging mechanics and sizing. It did not test working CDN URLs or render the eventual slim site. Final figures must be measured from the verified upload receipts and the new Pages artifact.

## Cloudflare provisioning handoff

1. Nuts or the owner signs in to the Cloudflare account that owns the studio zone and verifies R2 is enabled. Review any billing activation or terms in Cloudflare before proceeding. If a paid plan or unexpected charge is required, obtain owner approval.
2. Create a Standard storage bucket for approved public game artwork. Connect `assets.lastlanternworkshop.com` as the R2 custom domain in the studio zone. Wait for the HTTPS domain to become active. Keep the default `r2.dev` endpoint disabled for production, and use a separate private bucket if unpublished artwork needs storage.
3. Provide bucket-scoped **Object Read & Write** S3 credentials in the authenticated execution environment or a restricted CI secret store. Supply the account ID and bucket separately as `LLW_R2_ACCOUNT_ID` and `LLW_R2_BUCKET`. Use the AWS CLI credential provider chain or a secure named profile. Keep account administration, DNS and broader object access outside the uploader credential. No credential values belong in the repo, chat, screenshots, or browser code.
4. Check cache policy on the custom domain for successful reads. The uploader sends the correct MIME type and `public, max-age=31536000, immutable` on each content-addressed object. Avoid caching missing objects during initial upload. If a game uses cross-origin fetch or a canvas, allow the studio origin for the required GET and HEAD methods and test the exact path. Normal image loads can use the published asset URL directly.

A proposed 2.28 GB library is within the Standard allowance of 10 GB-month. Standard includes 1 million Class A operations and 10 million Class B operations monthly. Egress is free. Cloudflare lists excess usage at $0.015 per GB-month, $4.50 per million Class A operations and $0.36 per million Class B operations. Expected incremental storage and initial upload charges are $0 while aggregate account usage remains within the included amounts. Actual account-wide usage and any subscription activation are unverified.

- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare R2 S3 credentials](https://developers.cloudflare.com/r2/get-started/s3/)
- [Cloudflare public buckets and custom domains](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- [Cloudflare R2 CORS](https://developers.cloudflare.com/r2/buckets/cors/)
- [GitHub Pages size and timeout limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Migration, repeat uploads and deployment

1. Review an explicit subset of the inventory CSV for public release. Select a DEVTEST sample with a background, an encounter, a transparent sprite, a restoration variant and an animation. Keep the original checkout and file hashes.
2. Use the staged tools to plan, upload and verify. The tool copies bytes without recompression and verifies the resulting public object's SHA-256, MIME and cache policy. The digest in each object key permits immutable caching and keeps the established filename. Verify new variants and add them to the read manifest before any code uses them.

   ```sh
   python3 tools/artwork-hosting/release.py plan reviewed-artwork.csv
   python3 tools/artwork-hosting/release.py upload reviewed-artwork.csv verified-receipt.csv
   python3 tools/artwork-hosting/release.py verify reviewed-artwork.csv reverified-receipt.csv
   python3 tools/artwork-hosting/release.py map verified-receipt.csv reviewed-runtime-paths.txt
   ```

3. Integrate a game-specific map with existing asset resolution. The draft resolver handles exact known paths and preserves SVG fragments. For Neon, inventory the mall and opening data, direct HTML preloads, CSS furnishing artwork, map assets and restoration variants. Keep the current loading and neighbor preload behavior. For Route 127, start with both `graphics.js` implementations, which compute their current origin from the script URL. Then audit independent `new URL` calls, runtime model art strings, CSS, encounter fallbacks, hidden DEVTEST paths used by PLAYTEST, relative assets and prefetch call sites. Remap artwork after normal URL resolution so other resources on the site retain their current semantics. Static HTML, CSS and social preview references need separate verified replacements. Avoid changing gameplay, save keys, Worker endpoints or draw-sizing rules.
4. Run desktop and mobile browser QA on a candidate using the same release code. Test welcome and navigation, encounter contain and location cover, animation, transparency, restoration artwork and furnishing overlay placement. Check browser request errors, compare representative cold and warm loads, and exercise existing saves on the original origin before cutover. Confirm the existing Workers still use their original endpoints. Validate both DEVTEST builds before switching public Route 127 artwork references. Keep unpublished gameplay changes outside the public Route 127 release.
5. Record reviewed artwork omissions only after browser QA proves that affected paths have functioning replacements. Produce the candidate with `python3 tools/artwork-hosting/release.py stage verified-receipt.csv reviewed-omissions.txt /tmp/pages-candidate`. It re-fetches every excluded artwork object, enforces a 900 MB budget, and copies to a new directory, retaining the originals in Git. The accompanying manual workflow template prepares a Pages-format artifact. Enable a managed Pages deploy job and switch the live publishing source only after that workflow and the staged site are verified.
6. Verify the live entry URLs and document actual artifact size, object count, migration percentages, performance and release SHA. Retain the previous verified slim artifact and its mapping for future rollbacks, plus all old immutable R2 objects still named by a served release. Before the first cutover, the currently hosted site is the fallback. Retain the tracked originals independently of the publishing workflow.

## Verification and outstanding work

Local checks covered content-addressed URL handling, shared PLAYTEST path resolution, SVG fragments, original-path fallback, invalid manifests, checksum failures, and staging refusal when the remote check fails. The audit ran against the real repository and the local size projection ran on the tracked file set.

Live R2 provisioning, uploads, runtime reference switch, desktop/mobile CDN comparisons, gameplay and Worker verification, the final Pages workflow and the future-upload demonstration are pending authenticated setup and the staged cutover. No image regeneration or destructive cleanup is part of this branch.
