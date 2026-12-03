# Neon in the Snow DEVTEST cloud saves

Neon uses the same Cloudflare Workers and D1 products as Route 127. Its Worker, D1 binding, rate-limit namespaces, and API prefix are independent. The Worker accepts only the exact DEVTEST save path on the studio origin. GitHub Pages serves the client and the existing Direct R2 release continues to handle artwork.

## Deployment and rollback

1. Use the existing studio Cloudflare account. The operator needs Workers Scripts Edit, D1 Edit, and Workers Routes Edit on the studio zone. Confirm the two example rate-limit namespace IDs are unused in the account. Configure a separate Neon DEVTEST D1 database and copy `wrangler.example.jsonc` to a local configuration file with its actual database ID.
2. Apply the checked-in D1 migration to the Neon DEVTEST database only. Deploy the Neon Worker using that local configuration. The Worker uses no Route 127 bindings. Keep Worker request logging, preview URLs, and workers.dev disabled. The public route covers only the game's DEVTEST API prefix.
3. Confirm the Worker is live under the exact same-origin API path using a disposable synthetic mall. Exercise create, restore, revision conflict, and resumed synchronization. Confirm that the credential never appears in the request URL or logs.
4. Merge the verified frontend through the existing Direct R2 Pages workflow. Verify that the live DEVTEST page loads the new assets and restores the synthetic mall on a second browser before sharing the feature.
5. If release verification fails, restore the previous Pages artifact while retaining the Neon database. Roll back the Neon Worker independently if necessary. The browser-local save key and state format are shared with the previous Neon release.

## Save behavior

The browser still writes the complete save to its existing local key. Cloud binding metadata is separate. A dedicated backup of the prior local save is retained on a confirmed restore. Restoration and conflict resolution display both versions before any replacement. A newer server revision rejects stale updates atomically. Explicitly choosing the local version uses the displayed cloud revision as the next write condition. A further remote write reopens the conflict rather than overwriting that revision.

The credential is generated from 32 random bytes. It travels in a URL fragment for recovery and in the Authorization header for the dedicated API. The UI clears the fragment when it opens. The Worker stores only a namespace-scoped SHA-256 digest of the credential. QR images are generated in the browser with the vendored MIT-licensed qrcode-generator library. Recovery links grant direct save access, so players must keep them private. A lost link cannot be recovered from the Worker. There is currently no per-player revocation or hosted version history.

One row stores the current state, bounded to 256 KiB of JSON plus row/index overhead. For example, 1,000 malls averaging 50 KiB would use about 49 MiB of payload storage. With 100 active devices averaging 30 distinct saves per day, expect about 3,000 write requests plus recovery lookups and retries. Each successful save normally updates one row. The client coalesces changes over 1.8 seconds, skips identical snapshots, and backs off after a failed request. Provider quotas apply to the studio account and should be checked before rollout.
