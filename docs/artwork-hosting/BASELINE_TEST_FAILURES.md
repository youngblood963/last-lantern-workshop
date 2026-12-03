# Existing Route 127 baseline test failures

These failures reproduced on the original baseline and the Direct R2 candidate during the matched runs reported in the candidate review. They are tracked separately from migration acceptance.

| Suite | Existing failure |
|---|---|
| `encounter-interactions.cjs` | The 209-encounter sweep reported the same 13 failures in both builds, including Sunken Chapel, Scrap Duel and Graveside Gambler cases. The normalized result was identical apart from workspace paths. |
| `backpack-item-art.cjs` | The fixture expected an equipment catalog entry that was undefined and tried to read its `type`. Both builds failed at the same lookup. The candidate browser smoke separately rendered a real Rusted Pipe inventory portrait. |
| `cloud_storage_quota.cjs` | Both builds threw while the fixture tried to read `player` from an undefined value at line 77. This is distinct from the passing Worker authentication and save-suite results. |

[Direct R2 candidate review](DIRECT_R2_CANDIDATE.md)
