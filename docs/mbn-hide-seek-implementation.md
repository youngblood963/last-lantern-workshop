# Lottie's Hide-and-Seek — implementation and release checklist

Owner amendment: full-color title, artwork and monsters during every phase of play. No grayscale or completion color change. All seven illustrations are original, generated specifically for this minigame. Existing monster bio portraits are reused, not painted into the environment. Artwork is 1440 × 810 WebP.

## Access, persistence and mechanics

Permanent unlock derives from the persistent collection and actual achievement evidence, including legacy saves. The existing Sanctuary exposes the secret only when unlocked. Completionists without an ordinary save can reach Sanctuary from the title menu. A separate profile key holds the unlock and fastest completed time; round data stays entirely in memory. Exactly 25 unique monsters are shuffled across 75 unique hotspots at the start of each round, with no per-room quota. All doors are accessible; empty and previously discovered targets are visually inert. Successful taps reveal the existing full-color sprite and suppress duplicates for the duration of its fade. Completed rounds stop the elapsed timer immediately and leave all six rooms full color and navigable. No voice or discovery effects. Existing three secret achievement IDs are activated after collecting all 25. Closing credits no longer show the disabled ??? button.

## Navigation

Woodland Pond ↔ Enchanted Garden ↔ Cottage Exterior ↔ Cottage Living Room ↔ Cottage Bedroom; Cottage Living Room ↔ Cottage Basement. Arrows are in a reserved navigation rail below the board rather than covering the painted targets.

## Actual artwork-aligned locations

### Enchanted Garden (14)

- Hanging lantern — 16, 10, 10, 20%
- Wooden birdhouse — 27, 11, 9, 15%
- Hanging beehive — 42, 12, 9, 11%
- Rabbit and cat statues — 47, 23, 12, 17%
- Carved fountain — 34, 40, 27, 28%
- Garden bench — 20, 34, 14, 16%
- Stone sundial — 9, 50, 14, 27%
- Mushroom cluster — 21, 77, 10, 15%
- Flower-filled wheelbarrow — 73, 34, 15, 24%
- Spiral topiary — 59, 11, 12, 29%
- Watering can — 55, 69, 11, 16%
- Purple flowerpot — 67, 67, 11, 22%
- Wicker basket — 79, 68, 13, 18%
- Distant stone bridge — 2, 25, 13, 20%

### Cottage Exterior (12)

- Porch bench — 0, 60, 20, 24%
- Left cottage shutters — 22, 39, 12, 17%
- Boot rack — 23, 58, 10, 11%
- Watering can — 27, 69, 10, 14%
- Hydrangea planter — 34, 51, 11, 18%
- Porch basket — 49, 60, 10, 13%
- Upper window — 50, 0, 11, 16%
- Cottage birdhouse — 64, 21, 10, 14%
- Ornate mailbox — 59, 59, 10, 36%
- Stacked firewood — 69, 62, 10, 18%
- Rain barrel — 79, 56, 11, 25%
- Cottage balcony — 77, 6, 19, 27%

### Woodland Pond (13)

- Hollow tree — 2, 18, 13, 27%
- Woodland birdhouse — 20, 10, 9, 17%
- Stone footbridge — 32, 21, 29, 24%
- Path lantern — 78, 19, 11, 18%
- Stacked stone cairn — 76, 39, 12, 20%
- Tree stump — 80, 67, 17, 25%
- Stepping stones — 65, 68, 13, 15%
- Floating log — 53, 45, 18, 12%
- Water lily and lily pads — 51, 57, 14, 11%
- Wooden rowboat — 24, 55, 26, 24%
- Fishing basket — 12, 61, 11, 16%
- Toadstools — 0, 69, 12, 18%
- Tall pond reeds — 50, 68, 10, 20%

### Cottage Living Room (13)

- Standing lantern — 2, 30, 10, 28%
- Cellar hatch — 0, 63, 19, 28%
- Grandfather clock — 21, 17, 10, 32%
- Fireplace — 34, 40, 15, 11%
- Velvet armchair — 23, 51, 21, 30%
- Framed landscape — 31, 8, 14, 24%
- Chandelier — 45, 0, 19, 17%
- Curtained window — 52, 18, 15, 27%
- Bookshelf — 72, 17, 13, 19%
- Antique cabinet — 71, 49, 15, 20%
- Porcelain teapot — 49, 60, 11, 13%
- Flower vase — 57, 45, 12, 15%
- Antique trunk — 83, 70, 17, 28%

### Cottage Bedroom (12)

- Wardrobe — 19, 17, 14, 34%
- Toy chest — 10, 52, 17, 34%
- Chandelier — 38, 0, 18, 17%
- Vanity mirror — 34, 34, 10, 22%
- Bedroom bookcase — 33, 19, 12, 15%
- Window — 48, 18, 16, 31%
- Bed and window curtains — 66, 17, 12, 31%
- Dresser clock — 83, 20, 10, 16%
- Four-poster bed — 64, 49, 23, 22%
- Trunk beneath the bed — 65, 72, 18, 11%
- Laundry basket — 85, 72, 14, 24%
- Rocking horse — 28, 59, 14, 27%

### Cottage Basement (11)

- Painted wardrobe — 14, 17, 16, 42%
- Hanging copper pots — 28, 0, 20, 17%
- Shelves of jars — 50, 18, 14, 21%
- Basement fireplace — 34, 41, 13, 22%
- Stacked traveling trunks — 47, 42, 13, 23%
- Wooden barrels — 60, 39, 10, 24%
- Grandfather clock — 70, 10, 10, 48%
- Under-stair alcove — 81, 30, 11, 26%
- Broom — 81, 56, 10, 19%
- Wooden crate — 74, 76, 18, 23%
- Apple basket — 33, 66, 12, 21%

**Total: 75**. All rectangles are contained in the image and nonoverlapping.

## Audio and verification

Owner-supplied Come Out, Come Out.mp3 is stored in checksum-preserving archive parts. R2 release assembles the exact original, checks SHA-256 f50423c89e2a6d4c3ce6de03412be6df26e071b2edd964c055c1c1ed3899bd1d, verifies public delivery and CORS, and registers the encoded filename with the existing shared Web Audio soundtrack engine. The new score is completely absent from the Music Library before the shared permanent 25-monster unlock. Once unlocked, it appears immediately with the new title illustration and the existing playback/volume controls, without completing a round. If the collection is completed before the closing credits, only the bonus track is accessible; the nine existing tracks and Chapter Selection retain their original post-credits gate. Playback uses one looping score and returns to the prior adventure/title track without overlapping music.

Local targeted verification: 14/14 tests, including 5,000 randomized and completely searched rounds (all unique and winnable), a room with no monsters, no overlaps, identity integrity, timer, fastest-only personal best, replay and unlock. The existing achievement tests pass. Browser tests cover real desktop, portrait and landscape layouts, image loading and color, tap alignment, duplicate clicks, save protection and music continuity. These tests and R2 delivery must pass in GitHub Actions before public deployment. No ElevenLabs credits or audio generation used.

Owner music-library amendment: browser coverage exercises 24-monster concealment, existing completionists, pre-credits unlock, persistence, unchanged adventure save, full-size title artwork and native library audio playback/volume controls using the original R2 MP3. The release-candidate audio browser test uses the production page origin while loading the candidate locally, so the real R2 request uses production CORS.
