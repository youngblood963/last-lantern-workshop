# Monster Ability Animations & Visual Feedback — production draft

**Status:** Partial development branch; not approved for merge or public deployment until remaining artwork and verification are complete. No voice recordings were added and no ElevenLabs credits were used.

## Initial source catalogue (25 monsters)

This is a source-derived starting matrix, not an exhaustive rendered verification matrix. Chapter and target names below identify the successful paths located in the existing dispatch modules. Preserve all puzzle states, dialogue and sound cues. `Pending` means the treatment from the work order has not yet been produced or fully verified.

| Monster | Successful uses identified | Current/new presentation | Status |
|---|---|---|---|
| Mumbles | Tutorial study opening/key; Ch1 couch/battery; Ch2 cottage porch/shovel; Ch3 rooftop bucket/worm; Ch6 side entrance/doggie door | Existing retrieval/crawl; reused `mumbles-porch.gif` at castle entrance with scene-specific movement; ratchet cue unchanged | Castle draft; audit remaining placements |
| Living Doll | Ch1 couch/battery; Ch2 porch/shovel; Ch3 rooftop bucket/worm; Ch6 doggie door | Existing crawl; reused `doll-porch.gif` with scene-specific movement and existing crawl audio | Castle draft; rooftop pending |
| Monster Under the Bed | Ch1 backyard soil/key; Ch2 grave/casket; **Ch3 cathedral soil/worm**; Ch6 garden soil/bulb | Existing key GIF in Ch1; Ch2 wrongly aliases key GIF; Ch3 no dedicated effect; Ch6 dig-earth cue | Dedicated context-specific artwork pending, including additional Ch3 dig |
| Shadow Creature | Ch2 cottage door; Ch3 sacristy chest; Ch6 caretaker door | Keyhole mist, chest dialogue, castle shadow slide | Universal illustrated keyhole cutaway pending |
| Doppelgänger | Ch3 rooftop brother; Ch6 Den | Existing dialogue impersonation | Preserve; mechanics not modified |
| Werewolf | Ch2 meadow hedge; Ch5 rear overgrowth; Ch6 tower tapestry | Existing `razor-claws.gif`; castle reuses same GIF with intact tapestry held until animation finishes, cloth-tear cue | Castle draft; rendered verification pending |
| Skeleton | Ch4 bonnet; Ch5 cabinet glue; Ch6 floorboard garden key | Existing farm helping-hand sprite and dialogue; other retrievals state changes | Dedicated close-ups pending; retain original dialogue |
| Zombie | Ch3 Troll tooth; Ch5 factory front boards; Ch6 upper hallway floorboard | Existing tooth/board state feedback; floorboard state | Direct deterioration pending |
| Undertaker | Ch2 grave (plus original shovel memory); Ch3 sacristy chest; Ch5 puppet; Ch6 bedroom and boiler walls | Existing memory art/puppet memory sequence | Ripple in/out pending |
| Troll | Ch4 tower; Ch5 factory gate fence; Ch6 flower bulb and balcony crossing | Tower clip reveal; other completed art/item changes | Visible growth/restoration pending |
| Gargoyle | Ch3 rooftop and bridge ascent/aerial return; Ch5 Ferris wheel view; Ch6 sky/homecoming | Existing travel illustrations | Preserve; mechanics not modified |
| Siren | Ch4 woods woman; Ch5 woods Wendigo; Ch6 Den | Existing dialogue/trance; added subtle staggered purple notes targeted at scene character/Den door on successful singing only | Draft; rendered and audio-sync verification pending |
| Banshee | Ch4 Medusa cabinet; Ch5 cabinet; Ch6 boiler wall | Existing destruction art and cues | Target-specific shattering review pending |
| Spider | Ch4 tower; Ch5 fence; Ch6 bathroom door (spider diversion) and balcony crossing | Completed silk sprites; bathroom spiders; completed rooftop art | Strand formation pending; preserve bathroom diversion |
| Scarecrow | Ch4 nest mirror and tower view; Ch5 factory cog; Ch6 study mechanism | Existing farm and factory flight; study mechanism overlays | Study crow flight and idle head/beak cels pending |
| Medusa | Ch5 slime; Ch6 balcony crossing | Existing stone slime and stone crossing | Verify, no replacement required where adequate |
| Witch | Ch5 wooden cog and prop chain; Ch6 rusted key | Inventory replacement | Purple transformation pending |
| Living Machine | Ch6 study contraption (alternate Scarecrow activation); Ch5 gearbox recruitment benchmark | Existing castle overlay, gearbox benchmark | Full grayscale mechanism cutaway pending |
| Marionettist | Ch6 Den retirement | Dialogue | Illustrated control-cross animation pending, no puppet |
| Living Slime | Ch5 marionette bonding (two recipes); Ch6 deflated ball, balcony crossing | Inventory and crossing state changes | Surface/item repair animation pending |
| Wendigo | Ch6 bedroom hidden wall and boiler hidden storage wall | **New** transparent `six-bootprint.webp`, six sequential floor-relative prints per room; no climbing wall | Draft; actual artwork composition inspected, rendered verification pending |
| Ghost | Ch6 hidden storage wall | Existing transition | Preserve |
| Vampire | Ch6 bulb, rusted key, balcony crossing | Inventory and environment state changes | Distinct restoration effect pending |
| Hellhound | Ch6 bedroom door / shepherd relocation | Existing state/dialogue | Dog chase animation pending |
| Abomination | Ch6 tower bricked-up arch | Existing masonry sequence and sound | Preserve |

## Added section 11: Siren bubbles

Original `moonlit-dock.webp` examined. The rowboat begins around 63% of the artwork height; old ripple bounds `[72,54,18,13]` extended to 67%. The new `[65,50,18,12]` placement is in the unobstructed water above the boat, near the eventual Siren emergence. The `cathedralPlacement.water` array is shared by the existing animated bubble sprite and `dock-water` hotspot. Existing ripple artwork, opacity animation, secrecy, discovery logic and all three encounter opportunities remain unchanged. The new regression test checks shared bounds and existing recruitment/missed-arrival tests still pass.

## Verification of this draft

- 41/41 targeted chapter 3, 5, and 6 source tests pass, including the three new visual-routing tests.
- Full local source test attempt: 169 passed, 10 failed due to unavailable voice-archive/mask fixtures in the partial working checkout; the same 10 failures existed in the unchanged baseline (166 passed). Do not describe this as a clean full-suite run.
- Checked real scene art and composited coordinates for Moonlit Dock and both castle footprint trails. Existing porch and claw GIF frames examined. These are artwork previews, not manual gameplay or desktop/mobile browser verification.
- Browser launch blocked: installed Chromium wrapper lacks its executable. Desktop/mobile runtime playback and alignment still need verification.
- New footprint asset is a transparent 8.3 KiB WebP, stored in this draft repo branch (R2 upload not performed). No additional audio files; existing sound cues unchanged. No public deployment performed.
- Remaining artwork, animation integration, target-by-target verification, reduced-motion behavior, asset loading, browser tests and R2 transfer are release blockers. Keep the draft unmerged.

## Phase two — illustrated cutaways

- Dedicated animated WebP cutaways for cemetery, cathedral flowerbed and castle garden digging. Reuse only original non-key-bearing digging cels; display only the actual worm or bulb in corresponding scenes. Cemetery returns to the excavated grave. Chapter One retains its original key animation.
- Universal wooden keyhole close-up with shrinking darkening Shadow Creature, followed by existing metallic key-turn sound; route for cottage door, sacristy chest and caretaker door. All locks retain their original progression flags.
- Furry Friends: bespoke Hellhound and shepherd running poses composited in the actual upper hallway art and disappearing at the left bedroom opening. Item approaches retain their previous behavior; the player must manually shut the door afterwards.
- Clockwork: illustrated monochrome mechanism with opposing gear rotation, six seconds. The study switches to its already existing open-bookcase artwork after playback. Existing mechanism sound retained. Separate crow prelude and full shaft/chain motion still need refinement.
- The cutaways share the story-stage coordinate system, pause interactions until completion, honor reduced motion, and fall back to unchanged puzzle dialogue on load failure. Existing dialogue/voice assets were not modified.
- 35 targeted source tests pass, including new success-only routing for digging, shadow opening, and Hellhound relocation. Phase-one GitHub pull request checks had passed. Phase-two browser runs, full artwork hosting and remaining treatments are still pending.
- Helping Hand open and grasping cel artwork and puppet-free Marionettist illustration created but not yet integrated; character/target-specific close-ups and controllable cross/string movement remain necessary. Do not ship these incomplete treatments.

## Unified release candidate — implementation and pending rendered QA

The prior two phases above are retained as production history, not current release status. This candidate integrates both approved feature branches from the same public baseline. The original animation maps, existing dialogue and puzzle state transitions remain intact. Added:

- Context-specific Helping Hand sequences for bonnet, glue and castle floorboard key, using the approved Lottie/skeletal-arm cels and the actual target and item artwork. The original Skeleton dialogue is unchanged.
- Successful-only rooftop Shrink and Small Spaces, the puppet-free Marionettist cutaway, and the study crow flight prelude before the six-second mechanism.
- Progressive vines and connecting silk strands, direct deterioration/shattering/petrification/wood restoration, an illustrated slime sweep and a distinct non-purple rejuvenation effect.
- Inventory transformation of the actual old/new item artwork and name for both Transmutation recipes, Adhesion repairs, the two flower-bulb routes and rusted-key restoration.
- Consistent memory ripple transitions, localized crow head and beak cels, and the approved Siren water placement unchanged from phase one.
- Added thirteen checksum-listed ability artwork assets to the R2 delivery inventory. Existing sound effects are reused; no recordings or audio purchases.
- The presentation layer has no puzzle-state writes; successful transactions are committed and autosaved before decorative playback. Timed fallbacks and reduced-motion handling prevent new required actions. Input is guarded while playback is active.
- 30 outcome-routing/transaction regression checks plus 457 serialization checkpoints in the real mandatory-route engine trace. The existing test suite checks the prior game's other accepted treatments. Rendered desktop, mobile, reduced-motion, refresh, Siren placement and soundtrack verifications are release gates, not yet claimed as passed.

The 25-monster catalogue above identifies which treatment is used. Artistic verification of every successful route is not equivalent to a manual full adventure playthrough; additional manual QA remains in the planned playthrough audit.
