# Cogs & Coin™ — Competitive Merchant Expansion

**Owner:** Syn / Last Lantern Workshop. **Development:** Vesper.  
**Revised scope:** three districts, six establishments, one connected but district-local business simulation. Protected DEVTEST only; no public launch or new paid service. Shop Three development is deferred until the first two districts and their competitive systems are validated.

## Vision and district identity

| District | Starting player progression shop | Initial rival |
|---|---|---|
| Working-class | The Rusty Cog | The Iron Exchange |
| Merchant class | The Gilded Gear | The Brass Emporium |
| Aristocratic | The Crown & Cog | The Imperial Cabinet |

The Crown & Cog is the selected design-direction name (owner proposed; no location unlocked or art commissioned by this revision). Wealthy collectors, aristocrats and prestigious inventors; exceptional antiques and mechanical masterpieces; premium furnishings; high-value sealed auctions; exclusive traveling merchants; higher expenses and higher potential margins. Establish final costs, catalog, roster, rarity weights and original artwork only after approval and validation of the other two districts. Do not enable the existing disabled third-shop placeholder as a shortcut.

Start at the Rusty Cog with £200, as today. Long-term, own and operate all six establishments; acquisition is earned through actual economic performance and negotiated purchase, not a predetermined event. Once all six are owned, mark the empire milestone, retain ordinary business and collection play, and offer continued sandbox play. No forced end or reset. An owned former rival remains a separate business record and competes for the same district demand; ownership can be aggregated separately from business market share. No cross-district penalty from a local rival defeat.

## Architecture and non-negotiable constraints

- Preserve the current save key and all existing UID identities, appraisals, inventory, Collector's Journal, restorations, clock, reputation, XP, auction history and active quote. Add versioned optional extensions with migration fixtures, including saves mid-bid, mid-negotiation, closing, relocation and restoration. Never silently reset invalid migration data. Current unsupported third shop stays disabled.
- Separate location/district ID, business ID and ownership. District owns the demand pool, preferences, market events, share history and auction calendar; business owns cash, unique inventory references, reputation, loyalty records, upgrades, leased/owned property, operating costs and ledger. Empire owns business IDs, worker assignments and a separate central cash ledger. Existing player location is a distinct active-business ID during migration; no cash or merchandise duplication.
- One atomic transaction path for all settlements. Purchase debits buyer and credits seller, transfers UID exactly once; expenses paid once per business day; owner transfers debit one balance and credit another; no free money from acquisitions, employment, rival simulation or reload. External NPC money, operating expense sink and auction consignor proceeds are tracked explicitly in the simulation. Record historical acquisition cost separately from perceived and actual appraised value.
- Appraisal reveals the specific UID only. Never use hidden authenticity/exact resale in pre-appraisal player-facing clues or quotes. Customer and rival valuations use imperfect, independent observations; preserve imitation/altered risks. Save quote, visit duration, merchant offer list, bid decisions and day-event rolls before rendering; reloading must not regenerate economic opportunities.
- Each completed transaction or refusal advances game time, never real time. Keep standard business hours 8 AM–5 PM; existing scheduled auctions occur before ordinary visits. No new backgrounds or paid assets without owner approval. Original Workshop overlays only where physically appropriate; functional menu improvements first if no suitable layer exists.
- Each phase gets its own regression tests, simulation results, pull request and protected DEVTEST gate. Full desktop/mobile checks, unchanged art, existing save migration, cash reconciliation, duplicate prevention, no unrelated code or website changes. Do not bypass a failed CI gate.

## Phase 1 — Economy and traffic

Existing deployed randomized 30/35/40/45 minute visits fill the 540-minute day exactly; no adjacent repeated customer; save the schedule and active quote; legacy day finishes unchanged. Target 14–15 average visits. Correct Gilded's buyer intent so an equivalent assortment earns at least the same odds as Rusty's six-slot display, bounded to established 2–6/9 buyer weights. Keep nominal merchandise prices, authenticity, renter costs of £15/£45, appraisal fees and improved Gilded demand windows; verify all valuation invariants.

Calibrate casual daily realized operating profit toward £45–£60 Rusty and £90–£130 Gilded, not guaranteed returns. Separate realized profit from cash and stock at cost. No forced reductions merely to make a simulated mean fit: document deviations, test actual play and price functional improvements before any broad changes. Run 300 campaigns/policy/shop/variant, 30 days, and auction scenarios; report losses, failures, visitor mix, inventory flow and reserves.

## Phase 2 — Functional upgrades

All purchases must confer a real, bounded benefit; cosmetics are a chosen visual representation, not a paid item without gameplay effect. Provisional prices are research starting points, not approved balance constants. Keep existing immutable scene art and physical shelf geometry. Implement versioned upgrade catalog/levels and save-stable atomically debited purchases; use original overlays if possible. An upgrade must not reroll an active quote. Cap overlapping bonuses across furniture and advertising.

| Upgrade | Provisional cost | Benefit concept |
|---|---:|---|
| Counter lantern | £25 | Extra uncertain observable inspection clue; no hidden appraisal leak |
| Upgraded counter | £60 | Modest capped buyer opening factor, never beyond independent ceiling |
| Velvet display cloth | £35 | Increased collector matching, not automatic sale |
| Ornate wall clock | £90 | Modest shift toward shorter allowed visit slots next day, same business hours |
| Brass shop sign | £95 | Exposure via district customer-choice weights |
| Appraiser's loupe | £65 | £2 reduced paid appraisal cost, floor £5 |
| Storage chest I / II | £85 / £150 | +4, then +6 backroom slots, not physically new shelf slots |
| Display cabinet | £225 | +1 protected favorite slot, exempt from sale and liquidation |
| Merchant's desk | £140 | Unlock one special-order slot with meaningful item requirements and deadline |
| Decorative automaton | £180 | Special-interest customer matching; never guaranteed profit |
| Luxury furnishings | £240 | Small capped negotiation flexibility; no universal ceiling multiplier |
| Advertising | £35 per bounded campaign | Genuine expense; exposure limited to next few in-game days, no instant cash |

Merchant's desk, sign, advertising, automaton and cloth effects must be functional when sold: do not expose a button for a feature whose dependent system is unimplemented. Build and test the small early functional catalog first, then enable market-dependent upgrades with Phase 4. Portable storage/tools may move; fixed premises upgrades stay with their shop. Ownership and level caps enforce no stacking exploit; at a later stage retain previous shops and upgrades rather than erase them on relocation.

## Phase 3 — Traveling merchants

Approx. 5% per business day, not 5% per visit. Persist the roll, merchant identity, specialty and list of 3–5 independent UID items with distinct locked seller assessments. Individually negotiate or decline, purchase within available funds and capacity, no free-time infinite lookups or regeneration. Merchant consumes one appropriate visit and takes all unsold items away. Premium weights for rare/epic/legendary and higher asks reflect opportunity, but counterfeit and altered items remain possible. Ordinary customer still offers one item. Evaluate wholesale replenishment only after real traffic data indicates a shortage.

## Phase 4 — Rival businesses / shared district market

Introduce Iron Exchange and Brass Emporium separately in their districts. Imperial Cabinet is defined but dormant until aristocratic district activation. Persistent cash, stock, rent/expenses, reputation, loyalty, improvements and trade/auction ledger. Use genuine background purchase and resale events; all transactions have counterparties and available stock/money constraints. Rival behavior is based on perceived price, specialty, stock, budget and customer preferences, not omniscient hidden values. On declining share, consider bounded advertising, stock, fairer offers, premiums or auction strategy if affordable.

Use a finite district-specific pool of visit opportunities with customer preferences and loyalty. Allocate each opportunity to one establishment (including unowned rivals, later employee-managed locations) using bounded choice weights based on observed offer competitiveness, assortment, relationships, reputation, upgrades and ads; keep player daily workload manageable, with no micromanagement requirement. Track actual routed arrivals/visits, completed trades, purchasing and selling results separately. Define headline local market share as share of routed district opportunities for a defined day (not arbitrary score/percent). Count both player and rival opportunities and use largest-remainder rounding so displayed shares total 100%. Handle zero opportunities as unavailable, not 100%. Defeating one district rival never changes another district's funds, share or reputation.

Rivals pay real expenses; insufficient funds triggers reasonable stock liquidation and suspension or insolvency only when real funds and assets cannot sustain operations. No scripted day or forced closure. Rival AI may recover; player choices influence competition without punishing casual players by design. Mark owned/acquired status independently from solvency.

## Phase 5 — The Clockwork Gazette

Day One closing; immutable daily record with generated conditional headline/feedback templates derived from actual completed day events. Show at closing and provide browsable archive. Articles quote only observed customer experience or verified economic state: fair/declined offers, selection, successful purchases, completed restoration, real auction results, profit/expense milestones, changes in local demand, upgrades, business acquisitions/closures. Never fabricate activity or force a headline when no event occurred. Share previous and current day from actual district counters; display unknown on Day One for previous day. Separate district sections; empire view aggregates only when clearly labeled. Freeze daily edition once, no reroll.

## Phase 6 — Auction overhaul

Maintain existing sealed-lot schedule, reserve, contents and risk. Named bidders (including active district rivals), independent perceived value, specialty preferences, real max spend and available storage. Player chooses minimum raise, custom whole-pound bid, maximum auto bid or withdrawal; simulate bounded competing bids automatically until resolution or fresh player decision. Save bidders, ceilings, funds/reserved bid, lot, contents, rounds and winner. No player money charged until win settles; rival winner cash debited and exact UIDs enter their inventory; consignor is explicit external account. No invented bidder budget or free rival goods. No revealing sealed contents through bid limits. Contextual dialogue from actual bidder action.

## Phase 7 — Employees and multi-shop management

Once relocating, retain previously owned shops rather than closing/discarding them. Hire apprentice, experienced or master; transparent wage, actual skill from completed transactions and capped operating capital allocated from empire ledger. Simulate each unattended business once per in-game day, with observed valuations and stock rules. Employee competence generally yields positive long-term return, occasional losses, never outperforms a skilled personal manager by design. Real wages/rent from business funds and incoming trade proceeds. Employees cannot borrow, buy above allocated capital, sell protected collectibles, duplicate stock or transfer funds twice. Suspend if unable to pay, owner can recapitalize, dismiss, change allocation or transfer realized profits. No background real-time accrual. Compare employee risk and return across long-run scenario tests.

## Phase 8 — Acquisitions and empire milestone

Distressed or closed competitor becomes an opportunity only after true financial state qualifies. Offer separately valued premises, remaining inventory at explicit agreed price, and eligible staff contracts; payment debits buyer and credits seller/creditors under one atomic settlement. Distinguish buying business assets from buying property. Ownership reduces lease expense but still incurs genuine upkeep; no risk-free passive revenue, immediate price-reset resale exploit or magical inventory. Preserve district-specific shop identity and customer loyalty appropriately; earned ownership does not erase rival stock or history.

The long-term empire encompasses all six named businesses. Unlock and validate Crown & Cog only after the first two district competitions and acquisition/employee lifecycle are working. Finish with an earned "city's most successful antiques merchant" milestone when all six are genuinely acquired and operating or deliberately owner-managed (exact completion criterion to be agreed before launch). Sandbox continuation retains all locations, archives, assets, employees, collections, and independent districts. No forced bankruptcy or scripted victory.

## Acceptance and rollout

- Phase 1: exact clock and save behavior, equal displayed-stock odds, current valuation correction retained, calibrated profitability report (provisional goals, not promises).
- Phase 2: every available upgrade has observable functional effect, bounded totals, UI preview/price/remaining funds, old saves and full-capacity validation.
- Phase 3: seeded daily chance/contents, independent item negotiation, capacity, exit and reload invariants.
- Phase 4–5: reconcile daily customer routing and market shares, all rival accounting, immutable article evidence and archive, independence across districts, actual business failure/recovery.
- Phase 6: bidder budgets, exact bid settlement, auto-bid ceiling and no duplicate inventory or charges.
- Phase 7–8: employee funds/expenses, trade receipts and suspensions, acquisitions and ownership transfers, total empire cash/inventory conservation, safe migration and sandbox.
- Validate casual/cautious/careless simulations with loss risk, sustainability, upgrade affordability and no unattended money farming. Test human engagement with Syn in DEVTEST; simulation does not establish fun. Protect existing art and saves; no public launch or additional subscription.

**Philosophy:** Earn money to build a better business. Build a better business to attract more customers. Attract more customers to outperform your rivals. Expand into a merchant empire.
