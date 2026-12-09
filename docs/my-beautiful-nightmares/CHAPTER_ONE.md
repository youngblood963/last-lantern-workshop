# MY BEAUTIFUL NIGHTMARES — FORGE WORK ORDER
## Chapter One: playable adventure and foundational systems
Last Lantern Workshop™ | Implementation authorized | Chapter One only

Execute independently in the existing Last Lantern Workshop repository. Build and verify a private development version; preserve the public teaser and all unrelated games. This is an execution assignment, not a request for another proposal. Use the supplied asset package and this document as the canonical source of truth. Establish the canonical design document in GitHub before implementing; distinguish approved requirements from implementation choices. Do not invent or rename monsters, change puzzle solutions, or expand the chapter without owner approval.

## 1. Scope and presentation
A first-person point-and-click adventure inspired by classic King's Quest inventory puzzles, creature collecting without combat, and misunderstood monsters. Eight playable locations, four monsters (two main, one missable, one hidden), a chapter ending, and a non-playable sanctuary showcase. Human world entirely grayscale, including ordinary human NPCs and objects; Lottie and revealed monsters in full color. Use supplied artwork, not new interpretations. No combat, money, crafting economy, timers, leveling, survival meters, management, or procedural encounters. No playable Chapter Two yet.

## 2. Canonical roster
| Chapter | Monsters (in established order; roles beyond Chapter One not finalized) |
|---|---|
| 1 | Living Doll (main); Monster Under the Bed (main); Shadow Creature (missable); Doppelgänger (hidden) |
| 2 | Werewolf; Undertaker; Skeleton; Zombie |
| 3 | Siren; Gargoyle; Banshee; Troll |
| 4 | Witch; Spider Creature; Living Scarecrow; Medusa |
| 5 | Living Machine; The Hollow Stag; Marionettist; Living Slime |
| 6 | Vampire; Abomination; Ghost; Hellhound |

Exactly 24 monsters. The Hollow Stag replaced Living Wax Figure. Lottie is the mysterious guide, not a collectible monster. Her stitched rabbit is a toy, NOT the Living Doll. The Living Doll is the stitched humanoid doll with a teddy bear. Use stable canonical IDs throughout encounter state, sanctuary, ability and biography references. Do not assign unapproved abilities to later-chapter monsters.

## 3. Locations and supplied artwork
All scene backgrounds are grayscale, at night, with sprites and interactive hotspots layered separately. Preserve aspect ratio and align hotspots to the rendered image (including letterboxing/resizing). No additional playable screens.

| Location | Asset filename (under assets/) |
|---|---|
| Street | Moonlit Suburban Street at Night.png |
| Lottie's front yard / house exterior | Moonlit Victorian House with Tire Swing.png |
| Living room | Creepy Cozy Moonlit Living Room.png |
| Bedroom | Moonlit Patchwork Bedroom.png |
| Basement | Moonlit Noir Basement Laundry Room.png |
| Kitchen | Moonlit Vintage Kitchen.png |
| Backyard | Moonlit Backyard with Swing and Shed.png |
| Neighbor porch, closed | Moonlit Neighbor’s Porch.png |
| Neighbor porch, open (same location, variant) | Moonlit Open Doorway.png |

Proposed navigation implementation: street ↔ front yard and neighbor; front yard ↔ living room and backyard; living room ↔ bedroom, basement and kitchen; backyard ↔ front yard and kitchen. Use natural visual hotspots and discreet accessible navigation controls. These connections are implementation choices, not additional rooms. Ensure return routes and no accidental chapter exits. Do not add a separate hallway.

## 4. Character assets
| Role | Filename |
|---|---|
| Standing Lottie, story encounters | Mischievous Gothic Girl with Stitched Bunny.png |
| Seated Lottie, persistent hint control | Gothic Girl Hugging Ragdoll Bunny.webp |
| Living Doll revealed | Gothic Patchwork Doll with Teddy Bear.png |
| Bedroom shelf row | Victorian Porcelain Doll Parade.png |
| Monster Under the Bed | Snarling Purple Furry Monster.png |
| Shadow Creature | Shadow Wraith with Purple Eyes.png |
| Doppelgänger | Gothic Purple Punk Character.png |
| Grumpy old neighbor | Grumpy Elderly Man in Plaid Robe.png |

Keep ordinary dolls grayscale; composite the shelf row onto the empty bedroom shelf and distinguish the Living Doll only as appropriate to encounter state. After recruitment remove the Living Doll from the shelf while retaining ordinary dolls; use a derived mask/layer if needed. Do not confuse her with Lottie's rabbit. Place the bed monster beneath the bed via masking/occlusion (the existing bed skirt may need a local derived mask or a reveal layer; do not redesign the room). Check sprite alpha edges and remove unwanted background haze if present while preserving character design.

## 5. Interface, inventory, dialogue and hints
Use Gothic Inventory of Haunted Relics.png strictly as a design reference: dark gothic framing, purple accents, readable slots and typography. Recreate as functional UI; do NOT bake the reference into the interface or use its placeholder monster portraits. Keep exploration artwork prominent. Provide inventory accessible throughout exploration, item selection, item-on-item combination, item-on-environment and item-on-character interactions, monster ability selection, sanctuary, save/load and options. Display only acquired items and unlocked abilities. Support clicks/taps, accessible keyboard interaction, clear selection/cancel feedback, and harmless responses for wrong combinations. No inventory capacity limit required. Use canonical creature artwork.

Comic speech bubbles near the speaker, with tails, one at a time; click/tap or keyboard advance, then dismiss at the end. Never auto-dismiss before reading; choices when appropriate. No permanent dialogue box obscuring the scene. Initial monster encounters should use dark silhouettes and glowing eyes, transitioning to full-color canonical sprites during conversation. Exceptions: ordinary disguise remains intact until the Doppelgänger reveal, and doll shelf should look like a normal collection until the lullaby interaction. Implement reveals with masks/filters and transitions rather than new character designs.

Seated Lottie is a small persistent full-color clickable sprite in the upper-right corner, not an extra collectible or story character instance. Hints appear in speech bubbles, first cryptic then more direct based on current main-puzzle state; no cost or cooldown. Never reveal missable or hidden monster solutions. Keep her clear of puzzle targets. Example hints: “Forgotten things tend to end up downstairs.” / “There's another piece of that song somewhere in the living room.” / “Something rolled under the couch. I'm not reaching under there.” / “He likes cookies. Just don't let him eat the plate again.” / “Those claws look useful. Have you looked beneath the tree?”

## 6. Main story and puzzle chain
### Opening — suburban street
Standing Lottie carries her ordinary stitched rabbit. Intro dialogue (approved tone; minor connective lines may be added without changing facts):
- Lottie: “Oh! You can see me.”
- Player: “Shouldn't you be home? It's awfully late.”
- Lottie: “Shouldn't you?”
- Player: “What are you doing out here?”
- Lottie: “Looking for my friends. They're very good at hiding.”
- Player: “What kind of friends?”
- Lottie: “The kind that make grown-ups scream.”
- Lottie: “Would you like to meet one? She's in my bedroom. She's pretending to be a doll again. She's not particularly good at it.”

### Main monster 1 — Living Doll: The Forgotten Lullaby
Examine shelf: one doll seems to watch the player. Lottie hints that nobody sings her little song anymore. Search basement storage box for one torn sheet-music half; search an old living-room book for the other. Combine halves in either order to produce complete sheet music. Use it on the bedroom doll shelf; player hums the melody (no musical skill or microphone required). Doll responds, jumps down (simple sprite movement/transition acceptable), silhouette-to-color reveal and conversation. Dialogue:
- Doll: “You missed a note.”
- Player: “You can talk?!”
- Doll: “And apparently you can't sing.”
- Player: “Lottie sent me.”
- Doll: “Oh, that dreadful child. I adore her.”
Complete friendly conversation and unlock Living Doll, sanctuary entry, biography and **Small Spaces** ability: physically crawl into narrow spaces and retrieve inaccessible objects; cannot pass through solid barriers or keyholes.

### Flashlight puzzle
Find flashlight missing a battery in bedroom. Inspect living-room couch: battery visible but unreachable. Select Small Spaces and use on couch; retrieve battery. Doll: “A battery? That's what you needed? Do you have any idea what's living under that couch? Disgusting.” Combine battery and flashlight to make Working Flashlight; consume component inventory entries once, retain working flashlight for both encounters. No battery depletion or time pressure.

### Main monster 2 — Monster Under the Bed
Use working flashlight under bedroom bed: glowing amber eyes in a dark silhouette; creature retreats or refuses to emerge. Obtain chocolate chip cookie from kitchen cookie jar. Offer cookie at the bed after revealing creature; it crawls out and is revealed in full color. Suggested dialogue: “Is that chocolate chip?” / Player: “Yes.” / Monster: “Finally. Someone with manners.” Befriend it and unlock **Burrow** (dig soil, uncover buried objects/hidden passages). Cookie is available without any optional monster or neighbor interaction; do not make the neighbor a mandatory source. No repeated feeding mechanic.

### Chapter ending — cemetery key
Inspect disturbed soil at the roots of the backyard swing tree. Use Burrow to uncover an antique cemetery key with a recognizable cemetery-gate symbol. Lottie appears in her standing sprite:
- Lottie: “You found my friends! I knew you'd like them.”
- Lottie: “Ooh! What's that?”
- Lottie: “I recognize that symbol. It's on the gates outside the cemetery up the street.”
- Player: “You visit the cemetery?”
- Lottie: “Of course! I have friends there too!”
- Player: “Should I be worried?”
- Lottie: “Only if you're planning on staying buried.”
Display Chapter One Complete, discovered monsters and sanctuary access. Preserve cemetery key and acquired abilities for future chapter integration. Implementation choice: offer a clear continue/finish confirmation so players can explore the remaining Chapter One secrets before finalizing; no playable Chapter Two or misleading enabled button yet. Optional monsters never block completion.

## 7. Optional encounters
### Missable — Shadow Creature
After flashlight is working, an unusual black shadow with glowing eyes appears on street. Use flashlight on it; it disappears. Next shadow appears in front yard; flashlight makes it vanish again. Third appears in backyard; flashlight triggers confrontation. Track sequence in save state; only correct hotspot and working flashlight advance it; no repeated triggering on same location. Third encounter: “HEY! STOP THAT! How would YOU like someone shining a light in your face?!” Follow with humorous friendly conversation and full-color reveal. Unlock **Shadow Form**: turn into mist, pass through a keyhole/barrier and unlock suitable doors from the other side. Never required for main progression; later chapters may use as alternate solution or secret access. No arbitrary expiration timer; missable by overlooking the sequence or leaving chapter without completing it.

### Hidden — Doppelgänger
Neighbor porch door initially closed. Knock once: open door variant and grumpy grayscale man sprite. Offer “Ask for cookies” even if player has not yet found the cookie clue (keep hidden encounter independent). He responds: “Are you insane?! It's the middle of the night! SCRAM!” Door closes. Second knock: ask for flashlight; “What the damn hell?! I told you to get out of here!” Door closes. Third knock: no answer. Fourth knock: open door and angry neighbor: “LISTEN HERE, YOU LITTLE NUISANCE—” Clicking his elbow (unlabeled hidden hotspot, no explicit Pinch button) triggers “OUCH!” and a flickering disguise, then reveal the full-color Doppelgänger sprite. Suggested dialogue: “OW! How did you know?!” / Player: “Lucky guess.” / Doppelgänger: “Three hours practicing that old man's voice. Three hours!” Befriend; unlock **Mimicry**: assume another person's appearance. Keep fourth-knock interaction accessible while in scene; preserve progression through save/load. No visible secret giveaway or Lottie hint. Optional; never required to solve main story.

## 8. Inventory artwork
The package does NOT contain separate inventory item sprites. Create eight small transparent icons matching the approved style, using the interface mockup only as visual reference: torn sheet music left and right (matching tear), complete sheet music, unpowered flashlight, battery, working flashlight (same body illuminated), chocolate chip cookie, antique cemetery key. Give key a distinctive cemetery symbol usable in Chapter Two. Add separately composited world props/hotspots where needed; no new backgrounds. Use stable IDs, no duplicate item acquisition, and sensible feedback for invalid actions. Do not add extra puzzle items or consumption rules.

## 9. Sanctuary and biographies
Four supplied full-color scenes are a non-playable collection showcase, not another world. Lottie always visible; independently mask undiscovered monsters in solid black with centered ???. Remove only the corresponding mask on discovery. Trace visible contours carefully where figures overlap; do not obscure Lottie or neighboring discovered monsters. Each of the 24 appears once as a collectible; any rabbit or teddy toy is not an additional monster. Use the following verified-by-visual-design grouping (check actual art before tracing):
| File | Six collectibles |
|---|---|
| Gothic Garden Tea Party Monsters-1.png | Living Doll, Monster Under the Bed, Shadow Creature, Doppelgänger (mirror figure/associated visible double), Werewolf, Undertaker |
| Enchanted Gothic Forest Picnic-2.png | Skeleton, Zombie, Siren, Gargoyle, Banshee, Troll |
| Gothic Garden Picnic with Monster Friends-3.png | Witch, Spider Creature, Living Scarecrow, Medusa, Living Machine, The Hollow Stag |
| Joyful Nightmares in an Enchanted Meadow-4.png | Marionettist, Living Slime, Vampire, Abomination, Ghost, Hellhound |

Click a discovered creature for a biography with canonical portrait, name, ability, short personality/backstory, likes/dislikes, discovery location and quote. Undiscovered entries stay locked and anonymous. Chapter One entries only need complete bios now; future entries must not reveal spoilers or invent future abilities. Use existing portraits/sprites or crops. Suggested Chapter One flavor: Doll loves lullabies and dislikes off-key singing; Bed Monster loves chocolate-chip cookies and dislikes lights in his eyes; Shadow Creature enjoys darkness and dislikes flashlights; Doppelgänger loves impersonations and dislikes being pinched. Preserve all unlocked monsters and abilities across future chapters. No resource management, puzzles, walking, feeding, or sanctuary maintenance.

## 10. Implementation phases and release safeguards
- Phase A: canonical design/asset map, scene navigation, UI, inventory/combination, save and dialogue/hints. Verify and push checkpoint.
- Phase B: main encounters and cemetery-key ending. Verify main route independently, including no optional monsters. Push checkpoint.
- Phase C: optional encounters, four sanctuary scenes with independent masks, Chapter One biographies. Push checkpoint.
- Phase D: integration, visual QA, regressions and private development deployment. Preserve public teaser, existing Route 127, Chess and Neon files. Use existing approved GitHub/R2 pipeline where applicable, no architecture migration. Check remote bytes/hashes, image decode, transparency and syntax to prevent 8,000-byte truncation. Do not rely on scratch-only work.

Test complete main path, optional paths individually and together, all 4 discovery states and sanctuary masks, both combination orders, wrong item/ability attempts, repeated clicks, item consumption, save/reload mid-puzzle and during shadow/knock sequences, ending with 2/3/4 monsters, hint secrecy, grayscale vs color consistency, doorway variant, responsive hotspots, no navigation dead ends, no premature unlocks. Verify remote CI and actual private deployed build; report exact URL, commit, tests executed, missing assets and any limitations. Do not claim unexecuted tests passed. No chapter expansion or unrelated feature development.

**Eight locations. Four monsters. One complete chapter. Preserve the canon.**

## Implementation record

Use a self-contained browser build, versioned local saves, image-relative coordinates, and a separate authenticated development origin. The work order above identifies proposed connections and presentation details that are implementation choices. Public release is outside this assignment.
