# Existing Route 127 baseline test failures

These failures reproduced on the original baseline and the Direct R2 candidate during the matched runs reported in the candidate review. They are tracked separately from migration acceptance.

| Suite | Existing failure |
|---|---|
| `encounter-interactions.cjs` | The 209-encounter sweep reported the same 13 failures in both builds, including Sunken Chapel, Scrap Duel and Graveside Gambler cases. The normalized result was identical apart from workspace paths. |
| `backpack-item-art.cjs` | The fixture expected an equipment catalog entry that was undefined and tried to read its `type`. Both builds failed at the same lookup. The candidate browser smoke separately rendered a real Rusted Pipe inventory portrait. |
| `cloud_storage_quota.cjs` | Both builds threw while the fixture tried to read `player` from an undefined value at line 77. This is distinct from the passing Worker authentication and save-suite results. |

[Direct R2 candidate review](DIRECT_R2_CANDIDATE.md)

## Deployment scope rollout

The first candidate for PR #429 ran the unchanged Route 127 `fresh_save_prompt.cjs` fixture and failed its expected title-screen text assertion (GitHub Actions run 50232002028). No Route 127 runtime files changed in the candidate. The fixture remains tracked for dedicated investigation; the routine Route 127 gate instead uses the public turn/save isolation check and the gameplay/rendering, vendor regressions. This is not a claim that the legacy fixture has been repaired.

The next candidate (run 50232445108) also found two failures in the unchanged historical WO26 road-network suite: canonical graph JSON/JavaScript projection and a former highway-name assertion. The current gameplay, public turn/save isolation, and WO67 vendor suites all passed. Both historical fixtures remain available in the manual Route 127 legacy diagnostics workflow; their failures have not been suppressed in that workflow or claimed fixed.
