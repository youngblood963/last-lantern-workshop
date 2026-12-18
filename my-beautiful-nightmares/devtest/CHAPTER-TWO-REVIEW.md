# Chapter Two — Playing With Dead Things — owner review

**Status:** Draft only; not publicly deployed. This revision is stacked on the existing environmental-polish review, preserving its unrelated changes.

## Review materials

- [Scene and collectible state comparison](CHAPTER-TWO-VISUAL-REVIEW.jpg) — composites using the packaged scene artwork and actual sprite geometry, not browser screenshots.
- [Dialogue recording ledger](CHAPTER-TWO-VOICE-LEDGER.json) — exact text, voice IDs, generation IDs, both takes, word-alignment verification, selected recording checksums, loudness, and cost.
- New grayscale artwork: old burial grounds (blocked and cleared), shed exterior, shed interior, axe-free cottage rear (axe sprite separate), open toolbox, axe/shovel/crowbar sprites, axe inventory icon.
- Gravedigger interior packaged as neutral grayscale. All nine new scene/prop assets use the existing grayscale visual treatment.

## Gameplay
Discover the Werewolf's condition, talk to the Undertaker, witness the scripted Last Memory without unlocking the ability, collect axe, clear fallen tree, enter shed through damaged boards using Small Spaces, Shrink or Burrow, open latch and collect shovel. Dig the identified grave with the shovel or Burrow after acquiring it. Return the recovered ointment to the Undertaker (retained in inventory), complete recruitment, prepare treatment, and recruit the Werewolf. Axe is retired after clearing the path. Burrow does not bypass the fallen tree: the path is blocked by substantial timber, so the axe is the clear mandatory solution. Old porch shovel interactions are retired.

The toolbox opens as a dedicated illustrated inspection. Only the crowbar is collectible; the ordinary tools remain. New Eye/Hand interactions and hints cover all new environments. The award for using Shrink on the original porch puzzle moves to Shrink entry into the shed. Existing Skeleton/Zombie quests, casket worm, and all later chapters retain functionality. Subtle mist reuses existing transparent assets and respects reduced motion.

## Voice
Recovered owner-approved human Undertaker: **Kendall – Comforting**, EHv5lWelUfHBY3RU1D50, archived generation vyfbaPGRY4sgRgKTNf2r.
Original Lottie: GQNFiEnrzP0WCUrsW5tE. 12 Undertaker lines and 4 Lottie lines recorded, two variations each; both takes per line downloaded and exact alignment checked. Selected files level-matched by measured attenuation to existing approximately -21 LUFS dialogue. Retired old mappings remain available for interrupted legacy dialogue only. The Sanctuary quote now uses the matching Kendall recording. No replacement voice or extra sound-effect credits required.
**Estimated and actual generation expenditure: 926 credits.** The local draft MP3s must be promoted to R2 with their hashes after owner visual approval; this has not been done.

## Save compatibility and regression
Completed legacy class tests include old shovel, excavation, ointment, crafted treatment, recruited Werewolf, and recruited Undertaker; neither earned monsters nor legitimate items are fabricated or removed. Fresh campaigns enforce the revised prerequisites, unlike legitimate historical treatment saves which may finish the legacy recruitment transaction. The entire mandatory route and the 25-monster completionist route both reach the finale; interruption test covers 533 persisted transitions.
**308/308 deterministic tests pass.** Browser executable is not installed (Chromium wrapper resolves to a missing binary), so desktop/mobile interactive rendering and browser screenshots remain unverified. Composited visual review is supplied for approval; live browser validation remains a release gate. Audio was validated by exact alignment, voice ID, decoding and loudness; subjective performance review remains an owner-review item.

No deployment or production promotion performed.
