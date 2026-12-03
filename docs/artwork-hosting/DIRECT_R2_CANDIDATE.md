# Direct R2 artwork candidate

## Scope and status

This is an isolated Pages candidate. The production source remains `main` at `b587e4c`, and the existing site is the live fallback. The candidate uses the Cloudflare HTTPS asset hostname directly. It has no Cloudflare mutation or Pages deployment step. The staged Bulk Redirect rule and lists remain available independently.

## Coverage

| Source inventory | Direct paths |
|---|---:|
| Route 127 DEVTEST runtime, exact pinned handoff | 802 |
| Route 127 PLAYTEST runtime, exact pinned handoff | 265 |
| Neon in the Snow DEVTEST | 333 |
| Route 127 legacy public inventory | 14 |
| Shared studio, Route 127 regional, scene variants and showcase | 96 |
| **Total** | **1,510** |

The 1,067 exact Route 127 runtime paths equal the checksum-pinned handoff mapping, which includes the 272 previously identified dynamic paths. All 1,510 URLs were rechecked against the tracked byte sizes, SHA-256 and content types. The CDN checker fetched the public objects, verified SHA-256, MIME and immutable cache metadata. URL resolution matches every manifest row with a legacy query or a fragment. Original art bytes remain tracked.

The staging compiler applies the same resolver to HTML and CSS references and to the old JavaScript artwork sinks. It compiles render expressions in the staged copies, leaves gameplay definitions in the repository, and uses exact path membership and the original document or module base to preserve DEVTEST/PLAYTEST distinctions. Both render and preload resolve the same immutable URL. Optimized Route 127 scene variants still win, with the mapped original as fallback. Neon indexes its existing image cache by the final URL. The versioned browser registry loads as metadata. It does not request the artwork library at startup.

The candidate retains 53 image files locally. Veiled Moon retains all 48 images and its exact shell URLs for the offline service worker. Its desktop and mobile offline reload and card-draw entry passed. The two Route 127 approved maps, two approved artwork masters and the archived Factory PLAYTEST transmission remain local. Unlisted paths retain their source behavior. The original files for all migrated URLs remain recoverable from Git.

## Artifact

| Measurement | Bytes |
|---|---:|
| Unpacked staging directory, 836 files | 78,379,987 |
| Local Pages-format tar.gz | 56,622,730 |
| Existing failed full-site artifact | 2,356,903,235 |

Local archive SHA-256 is `da1d852597a6ffbd88a07d66e95362ddbe8d02fb3c023ccdccc06db37b58fbcd`. The archived bytes include this candidate's code and retained assets. The artifact uses about 5.7% of the 1 GB Pages limit.

## Browser performance

These are median / p90 milliseconds through decode, six paired samples per viewport across the Chemical Burner PNG, Old House PNG and map spider GIF. A fresh query creates a browser-cache miss. Immediate repeat loads measure browser-cache reuse. Edge cache status was not controlled in this small acceptance run. Original outliers above 7 seconds affect p90. Mobile used iPhone emulation. Nuts' larger matched-edge sample remains the stronger cold-edge comparison.

| Browser profile | Existing host, cold browser | Direct R2, cold browser | Existing host, repeat | Direct R2, repeat |
|---|---:|---:|---:|---:|
| Desktop | 411 / 7,924 | 505 / 708 | 0 / 1 | 0 / 1 |
| Mobile emulation | 474 / 8,297 | 630 / 756 | 0 / 1 | 0 / 1 |

Staging used normal cross-origin image loads without a redirect. A representative published campfire response returned HTTP 200 and an immutable WebP content type without an Access-Control-Allow-Origin header. In the reviewed runtime, artwork feeds image elements, CSS and canvas drawing, with no canvas pixel readback. A future readback or scripted cross-origin fetch should be validated with an explicit R2 CORS policy.

## Regression checks

- Desktop and mobile Chromium checked both Route 127 entry points, the Old House optimized backdrop and cover fit, map, inventory and combat interactions, and the rendered Slots artwork and Rusted Pipe inventory portrait. Both profiles loaded staged images directly with no image 404s in the final Route 127 gameplay smoke.
- Desktop and mobile Chromium decoded the Route 127 encounter PNG, shared PLAYTEST Old House PNG and animated GIF. Neon opened from R2, reloaded a restored Food Court fixture and rendered its transparent campfire and furnishing sprites.
- Route 127 DEVTEST and PLAYTEST save round trips and artwork queue behavior passed. Settlement fit and encounter containment passed. All 29 Neon tests passed, including purchase, restoration, persistence and furnishings.
- The broad 209-encounter suite produced the same 13 failures on the baseline and candidate. The backpack-art and cloud-storage quota fixtures also fail in the same places on both. These are existing issues.
- No authenticated save, banking, multiplayer, or Worker write was exercised against production. Complete authenticated verification with an approved test account before cutover. Physical-device verification remains open.

## Reproduction and future artwork

1. Generate and review artwork. Retain the original bytes in Git and record the path, SHA-256 and MIME with `inventory.py`.
2. Add the approved paths to the applicable verified-artwork CSV. Run **Upload verified artwork**. Its scoped R2 credential uploads the immutable, content-addressed object and produces an independent verification receipt.
3. Register the exact object in `docs/artwork-hosting/direct-artwork-extensions.csv`, using the same columns as the initial inventory. The extension adds new paths and replaces a prior revision of a path while retaining the checksum-pinned handoff. The centralized resolver accepts exact manifest entries across projects.
4. Install the build dependency with `npm ci --prefix tools/artwork-hosting --ignore-scripts`. Run `python3 -B tools/artwork-hosting/direct_candidate.py /tmp/llw-pages-candidate --jobs 16` for the combined handoff and artwork extensions. The branch workflow builds the isolated Pages artifact and performs verification without publishing. For later additions, run the receipt-backed workflow with the reviewed omissions. Verify the actual stage before requesting approval.
5. Test the affected gameplay location on desktop and mobile and verify the object MIME, checksum, cache policy, and preload or CSS request URL. Approve publishing separately.

## Rollback and readiness

Recommend owner review of the isolated candidate. Keep the existing production release and the tested redirect fallback until a production approval and an authenticated smoke test. Preserve the staged tarball and immutable R2 objects. If a future cutover fails, restore the last known-good Pages release or a previously tested compatibility artifact. Confirm both public entry points and legacy artwork routes. The original bundle exceeded 1 GB, so a legacy full-site rebuild is not the rollback procedure. Any production redirect activation is a separate owner decision.
