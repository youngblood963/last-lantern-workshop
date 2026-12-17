# MBN — Artistic Playthrough Batch One development report
**Owner amendment:** public release through existing main deployment workflow authorized; no ElevenLabs generation.  
**Starting revision:** ad7d311ef74ec0336bf467c73f0d456b375bc27a (Spectral Navigation and layered sofa already integrated).  
**Target:** main (owner directed no separate public development branch).

## Correction register
“Implemented” below means source and/or artwork changed; it is not a claim of rendered approval. The local Chromium executable was absent and Playwright's download was denied by the network. The existing main deployment workflow now includes the affected-environment verification before publishing.

| # | Status | Result / limitation |
|---:|---|---|
| 01 | Implemented | Fresh tutorial and replay start timer invokes existing conversation; restored slots do not trigger the timer. Clicking Lottie early remains possible. |
| 02 | Implemented | Illustrated chest interior, independent collectables, Return, reopen after reload and existing combination logic. |
| 03 | Implemented, visual review pending | Uses original foreground opening layer with a revised approach/entry/return motion; no ability or reward change. |
| 04 | Implemented | Street-to-yard native and visual arrow geometry moved closer to visible doorway. |
| 05 | Implemented | Northward direction, existing audited effective bounds retained. |
| 06 | Implemented | Street arrow moved down; Living Room untouched. |
| 07 | Implemented | Westward basement arrow, same bounds. |
| 08 | Implemented, unit verified | Exact text-only unrecruited bed warning; recruited behavior unchanged. |
| 09 | Implemented | No completion popup. Explicit Leave for the Cemetery and street arrow trigger existing save-safe campaign handoff; exploration remains available until departure. Replay completion remains separate. |
| 10 | Implemented | Squeaky toy and audited hit region moved together in front of right graves. |
| 11 | Implemented | Ash Cemetery closed/open/interior illustrations and player-visible name; identifiers unchanged. No spoken Ravenwood entries found. |
| 12 | Implemented, visual review pending | Existing crow art/animation added to all three revised scenes, flipped for natural orientation, distinct load phases where possible; static under reduced motion. |
| 13 | Implemented | Meadow, Cottage; audited the other 61 existing room names plus tutorial, no additional monster identities present in room names. Discovered-character biographies may retain descriptions. |
| 14 | Implemented, recording deferred | Exact sympathy line appended to reveal dialogue. |
| 15 | Implemented | Weathered existing toolbox prop; separate generated empty interior; original crowbar pickup and puzzle uses preserved. |
| 16 | Implemented, visual review pending | Static crow removed from cottage artwork; reusable decorative crow added back on stump. |
| 17 | Implemented, unit verified | Locked cottage hint prioritizes door; shovel guidance gated on encounter/memory. Specific key discovery guidance still available after flashlight use/key acquisition. |
| 18 | Implemented, recording deferred | First human Talk interaction adds exact intro then existing coffee-cup line; direct pre-found shovel use still works without forcing an extra conversation. |
| 19 | Partial | Exact premature Burrow line after meeting, without shovel; generic response retained as text feedback. Existing generic audio is not newly connected; its audible mismatch needs review. |
| 20 | Implemented | Expand left vine interaction, avoiding center of independent key hotspot. Desktop/mobile click verification pending. |
| 21 | Investigation incomplete | Original named Skeleton voice verified via ElevenLabs read-only voice list (tw70uZj7FBQcBN1Ygaio). Both archived original and production files match documented SHA-256 and same voice ID, including the signature line. No audible comparison available in current environment, so no presumed-correct replacement or regeneration. |
| 22 | Implemented | Continuous campaign auto-transition no longer exposes redundant completion control; chapter replay retained. |
| 23 | Implemented | Lottie moved to left foreground in existing introductory scene. |
| 24 | Implemented, visual review pending | Original keyhole illustration reused by extracting clean final frame; layered dark translucent mist drifts and narrows into keyhole across all three previously supported Shadow Creature cutaways; respects reduced motion. |
| 25 | Implemented, visual review pending | Coordinated boy, Gargoyle, bucket and fishing pole placement; shared sprite/target bounds and bucket hit-region override updated. |
| 26 | Implemented, unit verified | Exact Lottie request shared for Talk and Hand while boy guards worms. Existing environmental override removed so it cannot bypass puzzle dialogue. |
| 27 | Implemented, unit verified | Exact text-only restriction while boy present; collect once he leaves. Mandatory-route and interruption tests now collect after departure. |
| 28 | Implemented, visual review pending | Frame fixed, inner gallery scroll, responsive 3/2/1-column layout with summary and controls outside scroller. |
| 29 | Implemented, unit verified | Owned Siren ability can dismiss boy, existing singing note animation and normal brother-gone completion, alternate achievement and remaining item access. New proposed boy line “I think I’ll go home.” is deferred for owner/audio approval. |
| 30 | Investigation incomplete | Dialogue only calls startVoice once per dialogue object/index; original 3.474s recording has three distinct audible-energy regions separated by silence (0.86–1.16s, 1.92–2.19s). Suspect repeated word recorded inside clip, but audible verification required before destructive trim or regeneration. |
| 31 | Implemented | Southward return arrow placed bottom center; sprite positions coordinated. |
| 32 | Implemented, visual review pending | Subtle yellow eyes over Troll silhouette, calculated from existing face anatomy and sprite fit. |
| 33 | Implemented, visual review pending | Lottie moved nearer Troll on his right, friendly distance. |

## Artwork
Built-in image generation used for these six illustrations; original artwork remains recoverable in base Git revision. All project files reside in `my-beautiful-nightmares/devtest/art/`.
- `study-chest-interior.webp`: wide, gothic grayscale view looking down into the empty matching ornate antique chest, fleur-de-lis latch, raised rounded lid, clear wooden bottom; no objects or UI.
- `cottage-toolbox-interior.webp`: wide empty weathered iron toolbox, scratched metal, moonlight, gothic monochrome painting, unobstructed interior, no tools or UI.
- `cemetery-entrance.webp` and `cemetery-entrance-open.webp`: edit sign to “Ash Cemetery” and remove both static crows, preserving the closed/locked vs open gate, scene layout and grayscale style.
- `graveyard.webp`: edit far-left arched sign to “Ash Cemetery” and remove perched crows, retain mausoleum/cottage/angel/paths.
- `cottage-front.webp`: remove only static crow from right stump; preserve cottage, sign, doorway and scene layout.
- `ability-keyhole-still.webp`: extracted clean final frame of previously approved animated WebP, not regenerated; existing illustration source remains untouched. Mist is code-driven.
Generated backgrounds were visually inspected independently, but rendered sprite composition and exact alignment must still be verified. The existing toolbox item art, crow idle/static sprites, other approved artwork and audio are reused.

## Audio manifest
See `final-audio-manifest.json` for exact speaker + text mapping keys, character names, voice IDs, environment, delivery, planned asset paths, existing source references, conditional recovery and per-line estimated/actual credit amounts. The five confirmed new lines total approximately 172.5 credits based on prior recorded 0.5 credits/character; optional new hypnosis line ~10.5, and conditional investigation items ~75 if all need regeneration. These are estimates, not charges. Actual new ElevenLabs credits **0**. No voice files were generated or changed.

## Verification
- Full deterministic Node suite: **245/245 passed** locally, including seven new targeted tests and both full mandatory campaign and save-interruption routes.
- Artwork individually decoded/visually inspected; new still extracted from accepted art. Source diff check passed.
- Rendered Chromium tests: **not locally completed**. Local Chromium launcher has no installed browser executable; official Playwright download was unavailable; separate browser could not reach local preview server.
- Added affected-environment browser fixtures and wired them into the existing main deployment build; no special remote branch or ElevenLabs generation.
- Rendered checks must pass before publication. Audible Skeleton / repeated-word review remains outstanding for the final audio batch.
