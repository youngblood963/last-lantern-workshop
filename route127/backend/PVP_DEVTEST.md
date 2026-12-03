# Authoritative PvP DEVTEST prototype

The Worker exposes attack and history under `/route127/devtest/api/pvp/` only when the DEVTEST feature flag and a dedicated origin are configured. The public game host is excluded. Use a separate test Worker, isolated D1 database, and synthetic accounts. Apply migration `0006_pvp.sql` there only. Provision verified fixtures directly or use the controlled Phase 2 enrollment process below before enabling access. Ordinary cloud snapshots do not initialize or update those records.

The authenticated request includes a UUID, the opponent's game character ID, and optionally the original attack UUID for retaliation. The server calculates a simultaneous duel using verified HP, attack and defense. Ties favor the defender. This is a fixture ruleset pending integration with approved PvP combat and eligibility. The R15 expedition provides verified starter equipment but fixes level at one and provides no economy progression. The normal game stores stats, gear, wallets and law state in client-controlled snapshots.

The result records both sides, the winner, the transferred amount, the assault amount, and server time. The write checks the pair and reads the defeated player's current wallet. A trigger debits and credits in the same SQLite statement. The bank is excluded. Requests with the same actor and UUID return the existing outcome when the opponent and retaliation link match. The defender can retaliate once within 72 hours. The pair is blocked until 72 hours after the retaliation or the opportunity's expiration.

An initial attack records assault using the existing town-wanderer formula of 12 Bolts per victim level, with a minimum of 20. Retaliation records zero assault. The stored assessment survives snapshot uploads. The Phase 2 test path recognizes only operator-reviewed warrants backed by persistent assault assessments. The legacy pursuit, escalation, fines, expiration, and NPC bounty encounters still operate from local game state. Full player integration requires an authoritative bridge from the server fine and assessment records into those mechanics. Copying the assessment into client-owned flags would let older saves erase it or make a paid assessment reappear.

The DEVTEST bulletin board shows **Survivor Combat** on an isolated HTTPS origin when the signed-in cloud character is eligible. It lists eligible opponents, opens confirmation before submitting an attack, and displays paginated server combat records with retaliation and cooldown deadlines. Interrupted submissions reuse the request UUID. The public site and the default local board have no combat control.

## Initial integration audit

The permanent cloud character can be reused as-is. The missing part is provenance, not identity. Ordinary saves validate the format and ownership of a snapshot, then store its client-supplied level, XP, wallet, equipped items, and criminal record. An authenticated player can upload the newest valid revision with fabricated values. Version checks stop stale writes but cannot prove that a reward, equipment acquisition, bounty payment, or expiration actually happened. There is no earlier server event trail from which to reconstruct trustworthy historical earned amounts or gear.

The smallest shared-economy integration needs the following transitions on the server for characters participating in PvP:

- Reuse `r127_authority.wallet` as the character's existing spendable Bolt balance. Establish its opening amount from independently verified data. For characters without verifiable history, leave their existing local save intact and require a verified opening balance before PvP enrollment. Use transactional receipts for gameplay gains, losses, purchases, and protected bank transfers. The client can continue to render gameplay and keep local snapshots.
- Compute PvP level, HP, attack, and defense from verified progression and equipment ownership using the existing catalog and rules. Receipts must be validated against server-owned state and consumed once. A client-signed snapshot or a list of client-asserted rewards is insufficient.
- Treat authoritative PvP offenses as inputs to the existing crime and pursuit views. Pay and expire them through server transactions, then refresh the same view. Preserve local NPC offenses and daily contracts. A player hunter exemption needs a verified active warrant and an eligibility rule that rules out self-created or collusive warrants. Local flags or a nominal bounty cannot grant that exemption.

The deterministic fixture duel and operator-provisioned wallet remain for isolated testing. They do not replace the existing game combat or economy. This section records the stricter design originally considered. The owner subsequently approved the isolated trust mode below. Public PLAYTEST deployment remains prohibited without separate approval.

## Local verification

Run `node --test route127/backend/tests/pvp.test.mjs` from the repository root. The local browser harness can be enabled with `R127_DEVTEST_STAGE=1 R127_LOCAL_PVP=1`, local TLS credentials, and an explicit fresh `R127_LOCAL_DB`. It uses HTTPS port 8789. Sign in with synthetic cloud accounts and provision them in the isolated database to exercise the bulletin board. A Chromium run verified initial attack, an offline defender reading the event on a separate session, retaliation consumption, and exact final wallet balances.

## Phase 2 controlled baseline

On a dedicated DEVTEST instance, an operator may explicitly approve a synthetic
cloud character and **exact saved revision** via `R127_DEVTEST_PVP_BASELINES`
(a JSON map from game character ID to revision). `POST /api/pvp/enroll` within
the DEVTEST prefix accepts an empty JSON object. It checks the saved revision
and enrolls once, atomically, using the existing character and reserved
wallet/bank. Baselines use a small allowlist of unmodified authored gear,
derived combat stats, and a 10,000-Bolt cap per opening balance. These are
DEVTEST acceptance limits, not evidence of historical ownership or earnings.
Never auto-approve user-uploaded revisions.

Deposits and withdrawals use `/api/pvp/bank` with a UUID, direction, and
whole-Bolt amount. They serialize against the same wallet used by PvP and
preserve total funds. Banked funds are excluded from assault fines and rewards.
`/api/pvp/fine` settles outstanding server-recorded assault assessments with
an idempotent UUID and deducts payment from carried Bolts. Existing snapshots
cannot alter these server balances, receipts, or assessments.

An operator can attest that a test character occupies paid Solace or Seaport
lodging through `r127_pvp_lodging`. The attack write checks its expiry in the
same transaction. Client room flags do not grant protection. An unexpired
operator-reviewed warrant linked to an unpaid server assault of at least 100
Bolts can authorize a wanted-player attack, using the existing pursuit
threshold. Paying the underlying fine immediately ends that exemption.

### Remaining gameplay integration

The regular bank still computes its balance and interest on the client. It
does not call the DEVTEST financial endpoints. Local purchases and earnings
also do not update the server wallet. An enrolled player's reviewed level and
gear remain fixed. The prototype does not yet account for dynamic gear,
modifications, local interest, or spent and earned Bolts after enrollment.

Solace and Seaport have local room purchase paths (2,000 and 3,000 Bolts), with
no trusted runtime record for purchase, occupancy, or departure. The DEVTEST
attestation tests protection and expiry only. The existing NPC law system also
still reads local crime state. The server fine endpoint proves payment and
revocation of the warrant exemption, without wiring the actual sheriff,
escalation, or pursuit screens. Existing daily contract expiration remains a
different mechanic from outstanding assault fines.

For the next gameplay gate, route the existing bank, inns, and sheriff through
these commands for enrolled DEVTEST accounts. Reconcile a single
wallet/bank view from a revisioned settlement response and validate critical
gameplay credits before posting them to it. Derive equipment from a shared
catalog and server-approved acquisition/equip transitions. This keeps the
rest of the single-player simulation local. Those limitations applied to the initial Phase 2 prototype. Self-only manipulation of locally loaded quests or
stats cannot change the stored PvP profile. Incorrect operator approvals
can still create an unfair baseline that affects counterparties, so real
players and unreviewed saves are excluded.

## Gameplay adapter and public bounty feed

The DEVTEST-only gameplay adapter is behind `R127_DEVTEST_GAMEPLAY_BRIDGE=true`
on a dedicated origin. It uses the existing bank, inn, and sheriff commands
for the currently loaded enrolled character. The Worker charges the existing
Solace (2,000) and Seaport (3,000) room prices once and starts a 24-hour
DEVTEST protection window on a visit. It refuses protection for 72 hours after an ordinary PvP attack, even if the defender has
already retaliated. A replay cannot charge again or
extend the original window. Ownership flags in client saves are insufficient.
Verified offense balances are included in the existing local pursuit threshold
and displayed wanted status. Pursuit escalation of server offenses and the
ordinary NPC crime lifecycle are still local integration gaps.

The adapter refuses to overwrite local wallet changes after a balance has
been projected. It also refuses settlement on that device until the local
changes have an authoritative reconciliation path. The original prototype required the bridge to remain disabled for normal play. The owner-approved reconciliation below replaces this condition. Purchases and rewards still lack the server
receipts needed to reconcile their changes, and the reviewed equipment profile
does not follow character progression or modifications.

The DEVTEST bulletin board includes a read-only Public Bounty Feed for
signed-in survivors. Notices derive from durable PvP assault and payment
records. Replays do not add notices. Each row displays the survivor's public
name, offense or payment, amount, and current server wanted status. The feed
does not publish locations, balances, victims, or private account identity.
Ordinary theft and NPC offense, escalation, and expiration paths still mutate
local save data. Those records require validated server event emission before
they can safely enter a shared feed.

## Settlement presence and lethal outcomes

The same settlement registry now drives presence and the opponent list.
Solace, Factory and Seaport keep their saved-location predicates. Abandoned
Motel uses its existing entry node and lobby stage, with no pending travel or
combat, and is available only on the isolated DEVTEST PvP origin. These
snapshots are suitable for discovery. They are not authoritative proof of
settlement access for a financial transaction.

The current asynchronous duel produces a winner and loser without a verified
death or rescue. A loss does not submit a murder offense. The existing NPC
murder value is `max(50, victim level × 30)`. Lethal PvP needs a server
outcome that records death, replaces assault with one murder assessment,
and commits the corresponding rescue losses once. The client can then use
the existing fallen/rescue presentation. Calling the local death handler
from a retryable combat receipt would recalculate and replay Bolt loss and
could also discard unsynced gameplay. Authorized retaliation, self-defense,
and reviewed bounty hunts remain exempt from unlawful offense reporting.

## Owner-approved ordinary gameplay trust model

The isolated bridge now reconciles a signed-in character's reported carried
Bolt change in the same revisioned commit as its cloud save. A client carries
a separate accounting anchor so a projected PvP, bank, or room transaction
does not become ordinary income on the next save. Only the delta is applied
to the current Worker balance. Stale revisions and repeated save receipts
cannot replay it. Protected bank amounts, room protection, verified assault
assessments, and PvP receipts cannot be overwritten by an ordinary snapshot.

The Worker accepts bounded level, effective equipment attack and defense,
maximum HP, and local wanted balance from the authenticated save. The client
reports values through the existing equipment functions, including ordinary
modifiers. Ordinary crime reports carry only offense labels and amounts on
the public feed and are labeled survivor reports. Legitimate progression,
ownership, income, and local criminal claims cannot be proved from these
saves. A modified client can create believable reports or inflate progression
and carried funds within limits, which can affect another enrolled tester.
Keep this trust mode on isolated accounts only. It is not suitable for a
public rollout.

The bridge treats decisive Worker duels as lethal in the enrolled testing
cohort. A lethal unlawful attacker victory records one murder charge at
30 Bolts per victim level with a 50-Bolt floor. Retaliation, self-defense
victory, and reviewed bounty-hunting exemption add no murder charge. The SQL
transaction records the rescue and deducts its rounded-up 10% carried-Bolt
loss once, after the duel transfer, leaving bank balances alone. The in-game
receipt applies fallen state, half-health restoration, and two recovery turns
for the isolated settlement flow. It does not model every route-dependent
rescue or accessory exception. The feed distinguishes verified offenses from
ordinary survivor reports.

## Hosted isolation

The hosted smoke uses a dedicated HTTP-authenticated Worker and its own D1
database. The wrapper carries the changed client assets and loads other
static files from a pinned Git revision without forwarding credentials. The
shared DEVTEST/PLAYTEST API Worker, routes, and databases are outside that
deployment. Migrations 0001–0009 are applied only to the isolated database.

## Phase 3 promotion gate

Normal DEVTEST remains browser-local. It does not load the isolated cloud
adapter. Production preflight was read-only. The shared PLAYTEST Worker
still serves the Workshop Feedback deployment, and its D1 database has the
legacy accounts, characters, snapshots and feedback tables without PvP
tables. The migration regression checks representative legacy rows before
and after applying 0006–0009 and verifies there is no automatic enrollment.

Do not treat the isolated deploy as a production build. The Worker still
rejects PvP on the public host and the public PLAYTEST entry point has no
PvP settlement adapter. Promotion needs explicit rollout wiring and legacy
account onboarding verified against the public client's actual cloud-save
flow, a restorable public data backup before any migration, and a proven
server-side off switch. The isolated off switch disables both endpoints and
ordinary-save settlement writes. Unrelated unreleased assets, including
Abandoned Motel, do not belong in the public package.

## Experience settlement

Migration 0010 derives a total XP value from each enrolled character's existing
level and in-level cloud XP. The Worker uses the same level boundaries, HP
milestones, and level-50 limit as the game. The two PvP reward percentages
share one configuration table. An encounter records one XP transfer, debits
and credits it in the same trigger as Bolts, and records both levels before
and after the transaction. The ordinary XP change from a revisioned cloud
save is applied as a bounded delta, so it does not replace settled XP.

Clients project the result into the existing level and XP fields, preserving
level-up thresholds without replaying ordinary level-up rewards. Equipment
that fails its authored requirement after a loss returns to the pack or
existing overflow storage with its item identity and modification state.
Until the next equipment report, the Worker uses fallback combat stats for
a profile whose previously reported equipment is above its current level.
Equipment, ordinary XP earnings and the client's item requirements remain
within the existing isolated client-trust model. The public bounty board
omits XP and personal combat history. The character's Options menu opens
private combat records.

Migration 0010 is for the isolated testing database until public promotion
and compatibility checks are complete.

## Public PLAYTEST wiring and rollout guard

PLAYTEST now ships the settlement adapter through its existing cloud client.
The Worker requires an exact PLAYTEST Referer and separate
`R127_PLAYTEST_PVP_LEDGER` and `R127_PLAYTEST_PVP` switches, both unset by
default. After activation, turn off the combat switch to stop new encounters
and enrollments while preserving access to committed history and balances.
Turning off the ledger for enrolled characters would require a separate
balance and XP reconciliation.

Enrollment opens the ledger against an exact revision of the existing
cloud character. It imports carried and banked balances and prior room
ownership without updating the account, character, or cloud-save rows.
Regular DEVTEST continues to run its browser-local save path. Public
PLAYTEST exposes Solace, Factory, and Seaport and uses no Abandoned Motel
presence or game assets from this change.

An isolated browser run intercepted the production origin and exercised
the actual PLAYTEST files and public API routing with a private SQLite
fixture. It verified login, enrollment, survivor inspection, a duel,
XP/level gain, and offline rescue and level loss. No real player traffic
was used.

Before a live rollout, carry forward the existing bank interest-period
state and verify accrual for the Worker-managed bank. The current bridge
moves and protects the existing bank balance but bypasses the legacy
client's interest calculation for enrolled characters. The switch remains
off in production until this preservation requirement is satisfied and
the public backup and migration procedure is run.
