# 🖤 MY BEAUTIFUL NIGHTMARES — VESPER WORK ORDER

## Final Artistic Playthrough Corrections — Batch One

**Developer:** Last Lantern Workshop™  
**Scope:** Tutorial and Chapters One through Three, including identified global improvements.  
**Owner Approval:** Artwork, implementation and testing authorized.  
**ElevenLabs expenditure:** Deferred until final audio production batch.  
**Public deployment:** Hold until owner approval to avoid interrupting the ongoing artistic playthrough.

## 1. Owner Playthrough Assessment

The owner has successfully completed the tutorial and first three chapters without encountering a major progression failure.

The adventure is functioning well. The following corrections primarily concern artistic presentation, narrative continuity, interaction accessibility and animation polish.

Preserve the existing gameplay foundation and all previously approved production improvements.

---

# TUTORIAL — A LITTLE NIGHTMARE

### 01. Automatic Lottie Introduction

Automatically initiate Lottie's existing introductory dialogue shortly after the tutorial environment finishes loading.

- No initial player interaction required.
- Preserve existing dialogue and recordings.
- Trigger during fresh tutorial starts and intentional tutorial replays.
- Do not repeat when restoring an existing save.

### 02. Illustrated Chest Interior

Replace the awkward presentation of the bell pieces protruding from the chest with an illustrated close-up of the chest interior.

- Match the study's gothic grayscale aesthetic.
- Place the bell and clapper naturally inside as independent collectible sprites.
- Allow collection using Hand.
- Remove each piece from the illustration once collected.
- Provide a Return arrow.
- Preserve existing inventory combination and tutorial mechanics.

### 03. Mumbles — Hole Entry Animation

Improve Mumbles' entry into the tutorial opening using foreground layering.

He should appear to physically enter the hole rather than run behind it.

Coordinate with the ongoing Layered Environmental Animation Opportunity Audit. Preserve the existing animation if reconstruction introduces unnecessary gameplay risk.

---

# CHAPTER ONE — THINGS THAT GO BUMP

### 04. Street — Lottie's Front Yard Arrow

Move the navigation arrow closer to the visible front door of Lottie's house.

Align the artwork, reveal area, clickable hotspot and destination label.

### 05. Front Yard — Backyard Arrow

Rotate the Backyard arrow northward, indicating movement around the side of the house.

Preserve its existing location and functionality.

### 06. Front Yard — Street Arrow

Move the Street arrow slightly downward toward the bottom of the sidewalk.

Leave the Living Room arrow unchanged.

This is an artistic placement adjustment, not a confirmed hotspot conflict.

### 07. Living Room — Basement Arrow

Rotate the Basement arrow westward instead of southward, pointing toward the physical doorway.

### 08. Bedroom — Bed Interaction

Before recruiting the Monster Under the Bed, using Hand on the bed should display:

**You:** “I wouldn't do that. Who knows what's under there?”

Text only.

Preserve normal environmental responses after recruitment.

### 09. Continuous Chapter Transitions

Remove the redundant chapter completion popup containing the Complete Chapter One button.

When the player satisfies the completion requirements and chooses to leave the chapter, proceed directly to the next chapter's illustrated title screen.

Preserve the existing title screen options:

- Continue to Next Chapter
- Return to Title Screen

Ensure players retain a reasonable opportunity to continue exploring and recruit optional monsters before departing.

Preserve completion flags, achievements, autosaves and chapter unlocks.

Review equivalent transitions throughout the adventure for consistency.

---

# CHAPTER TWO — PLAYING WITH DEAD THINGS

### 10. Cemetery Entrance — Squeaky Toy

Move the squeaky toy in front of the tombstones on the right side of the cemetery entrance.

Ensure the item rests naturally on the ground rather than appearing to float.

Realign its collectible hotspot.

### 11. Ash Cemetery — Official Rename

Rename Ravenwood Cemetery to **Ash Cemetery**, establishing a subtle connection with Route 127.

Update all applicable artwork, including:

- Cemetery entrance — closed gate.
- Cemetery entrance — open gate.
- Cemetery interior.
- Any additional illustrations containing the original cemetery name.

Update all player-facing location headings, navigation labels, environmental descriptions, hints and dialogue references.

Preserve internal identifiers for save compatibility.

Identify any existing spoken references requiring replacement recordings and add them to the final audio manifest.

### 12. Cemetery — Animated Crows

Replace the stationary birds perched on the cemetery entrance pillars with the existing animated crow sprites.

Apply consistently to the closed gate, open gate and cemetery interior illustrations.

Preserve natural perspective, scale and placement.

Use subtle, preferably unsynchronized idle movements.

These crows remain decorative and must respect Motion Effects.

Coordinate artwork revisions with Correction #11.

### 13. Spoiler-Free Location Names

Rename:

- Werewolf's Meadow → Meadow
- Undertaker's Cottage → Cottage

Review all 64 explorable environments for navigation labels and location headings that prematurely reveal monster identities.

Use descriptive environmental names instead.

Preserve internal identifiers and existing save compatibility.

### 14. Werewolf — Conversation Conclusion

Append the following Lottie line to the end of the existing initial Werewolf conversation:

**Lottie:** “Aww... maybe we can help him?”

Delivery: Gentle sympathy and concern.

Do not create a separate interaction or reveal the puzzle solution.

Add the line to the final audio manifest.

### 15. Behind the Cottage — Crowbar Toolbox

Replace the exposed crowbar with a weathered toolbox.

Using Hand on the toolbox should display an illustrated close-up of its interior.

- Place the crowbar naturally inside.
- Allow normal collection.
- Remove the item once collected.
- Provide a Return arrow.
- No lock or additional puzzle required.

Preserve all existing crowbar uses and alternate puzzle solutions.

### 16. Cottage Exterior — Animated Crow

Replace the stationary crow perched on the stump with the existing animated crow sprite.

Preserve its original placement, scale and environmental perspective.

Keep it decorative and compatible with Motion Effects.

### 17. Contextual Cottage Hint

Before meeting the Undertaker, while the cottage door remains locked, use:

**Lottie:** “The cottage door seems to be locked. I wonder if there's a key around here?”

Preserve the existing shovel hint, but make it available only after the player has met the Undertaker and reached the appropriate puzzle stage.

Add the new Lottie line to the final audio manifest.

### 18. Human Undertaker — Introduction

Prepend the following dialogue to the existing initial human Undertaker conversation:

**Undertaker:** “Oh, wonderful. Children breaking into my cottage. Just what I needed. Well, since you're here, you might as well make yourselves useful.”

Continue into his existing recorded dialogue:

“I can't find my shovel. Can't dig a grave with a coffee cup, can I?”

Record the new introduction as one continuous audio clip during the final audio batch.

Preserve the distinction between his human and transformed voices.

Do not regenerate his existing transformation or subsequent monster dialogue.

### 19. Premature Burrow Attempt

After meeting the Undertaker, but before obtaining his shovel, attempting to use Burrow on the freshly dug grave should trigger:

**Lottie:** “Come on, silly! We need to find the Undertaker's shovel first.”

Ensure the displayed text and eventual recording match exactly.

Preserve the generic Burrow response for unrelated locations.

Correct the identified audio-to-text mismatch wherever the existing generic recording is retained.

Verify the actual progression prerequisites without unnecessarily changing the digging mechanics.

Add the new Lottie line to the final audio manifest.

### 20. Mausoleum — Nightshade Hotspot

Expand the Nightshade Sprig hotspot to encompass a generous portion of the surrounding wall vine.

- Do not extend it to every ivy-covered surface.
- Preserve independent access to the key hotspot.
- Preserve existing artwork and collection mechanics.
- Verify desktop and mobile accessibility.

### 21. Skeleton — Original Voice Restoration

The owner identified an incorrect Skeleton voice during the playthrough.

The original approved Skeleton voice remains available in ElevenLabs.

- Search existing audio assets and recording history for the original recordings.
- Restore correct recordings wherever possible.
- Review all Skeleton dialogue, including the Sanctuary signature line.
- Identify recordings requiring regeneration.
- Preserve his distinctive accent, comedic delivery and personality.
- Do not redesign or substitute his voice.

Add only unrecoverable or incorrect recordings to the final audio manifest.

### 22. Chapter Two — Exit Transition

Remove the redundant chapter completion hotspot that appears when the bush is cleared.

Allow the existing automatic transition to proceed after the animation and concluding dialogue.

Coordinate with Correction #09.

Preserve completion flags, achievements, autosaves and the Chapter Three title illustration.

---

# CHAPTER THREE — LITTLE SINNERS

### 23. Cathedral Exterior — Lottie Placement

Move Lottie toward the left side of the environment during her introductory dialogue.

Position her naturally on the foreground stone pathway without obstructing important scenery or interactions.

### 24. Shadow Creature — Keyhole Animation

Preserve the approved keyhole close-up illustration.

Replace the shrinking Shadow Creature sprite with a dark, translucent, swirling mist.

Animate the mist narrowing and flowing naturally into the keyhole.

Reuse the approved animation across applicable keyhole puzzles throughout the adventure.

The animation must remain visually distinct from Mumbles' Shrink ability.

Preserve existing puzzle mechanics and Motion Effects compatibility.

### 25. Cathedral Rooftop — Coordinated Sprite Placement

Improve the rooftop composition:

- Move the Upstairs Brother farther back and closer to the banister so he appears to be looking over it.
- Move the bucket of worms and fishing rod farther back along the right-hand railing.
- Move the revealed Gargoyle farther back along the rooftop walkway.
- Adjust sprite scale where necessary for natural perspective.
- Realign all associated interaction hotspots.

Reserve the bottom-center foreground for the Cathedral Interior navigation arrow.

Coordinate with Correction #31.

### 26. Upstairs Brother — Worm Dialogue

Both of the following interactions should initiate the existing worm conversation:

- Talk on the Upstairs Brother.
- Hand on the bucket of worms.

Prepend:

**Lottie:** “Could we borrow some of your worms, please?”

Continue immediately into the boy's existing response:

“These are my worms. I don't give them away.”

Preserve all subsequent dialogue.

Reuse the same new Lottie recording for both interaction methods.

Prevent premature worm collection.

Add the new line to the final audio manifest.

### 27. Fishing Line — Collection Restriction

Prevent the player from taking the fishing line while the Upstairs Brother remains present.

Display:

**You:** “I wouldn't take that while he's still here.”

Text only.

Allow normal collection after the boy departs.

Preserve save compatibility and puzzle progression.

### 28. Achievement Gallery — Layout Correction

Apply the previously established Abilities menu layout correction to the Achievement gallery.

- Keep the decorative frame aligned with the visible menu boundaries.
- Contain scrolling within the framed content area.
- Keep headings, completion statistics and menu controls accessible.
- Preserve existing achievement artwork.
- Preserve the three-column desktop layout.
- Verify responsive mobile behavior.

Do not modify achievement unlock conditions or existing player progress.

### 29. Upstairs Brother — Hypnotic Singing

Allow Hypnotic Singing as an alternate solution for the Upstairs Brother when the player has already acquired the ability.

Reuse the existing ability animation and appropriate successful puzzle outcome.

Preserve normal access to the worms and fishing line following the boy's departure.

Award the A Different Way achievement where applicable.

Preserve the original solution.

Identify any genuinely necessary dialogue changes for the final audio manifest.

### 30. Upstairs Brother — Repeated Audio

The displayed dialogue reads:

“Already? Wait for me!”

The owner reports that the recording repeats “Already?” twice.

Determine whether this is caused by the recording itself or duplicate playback.

Correct using existing assets wherever possible.

Add the line to the final audio manifest only if regeneration is necessary.

### 31. Cathedral Rooftop — Return Arrow

Move the Cathedral Interior arrow toward the bottom center of the rooftop walkway.

Preserve its southward direction.

Coordinate with Correction #25 to ensure the boy, Gargoyle, worms and fishing rod do not obstruct the navigation area.

### 32. Troll — Silhouette Eyes

Add subtly glowing yellow eyes to the unrevealed Troll silhouette.

Match the established aesthetic of other hidden monsters.

Align the eyes with the Troll's facial anatomy.

Preserve the existing reveal and recruitment sequence.

### 33. Under the Bridge — Lottie Placement

Move Lottie closer to the Troll during their conversation.

Position her naturally to his right, maintaining a friendly conversational distance.

The composition should communicate curiosity and compassion rather than fear.

Preserve existing dialogue, animations and recruitment mechanics.

---

# APPROVED ARTWORK AND AUDIO — PRESERVE

The owner specifically approves:

- The new Monster Under the Bed digging illustration and transition.
- The existing Mumbles tutorial sequence, apart from the minor hole-entry improvement.
- The Shadow Creature keyhole close-up illustration, apart from the mist animation correction.
- The current Banshee voice, despite differing from the original voice.
- The remaining Upstairs Brother dialogue.

Do not unnecessarily revise or regenerate these approved assets.

---

# FINAL AUDIO PRODUCTION MANIFEST

## Deferred ElevenLabs Recording Batch

Do not spend ElevenLabs credits during this implementation batch.

Create and maintain a persistent recording manifest within the project documentation.

The manifest must include:

- Correction number.
- Chapter and environment.
- Character.
- Exact approved dialogue.
- Required voice and voice ID.
- Delivery instructions.
- Dialogue identifier.
- Existing audio asset path, where applicable.
- Intended replacement asset path.
- Recording status.
- Estimated credit requirement.
- Actual credit expenditure when eventually generated.

### Confirmed New Recordings

| Correction | Character | Dialogue |
|---|---|---|
| 14 | Lottie | Aww... maybe we can help him? |
| 17 | Lottie | The cottage door seems to be locked. I wonder if there's a key around here? |
| 18 | Human Undertaker | Oh, wonderful. Children breaking into my cottage. Just what I needed. Well, since you're here, you might as well make yourselves useful. |
| 19 | Lottie | Come on, silly! We need to find the Undertaker's shovel first. |
| 26 | Lottie | Could we borrow some of your worms, please? |

### Conditional Recording Requirements

| Correction | Requirement |
|---|---|
| 11 | Spoken Ravenwood references, if any exist. |
| 21 | Skeleton recordings that cannot be correctly recovered. |
| 29 | Essential alternate-solution dialogue, if required. |
| 30 | Upstairs Brother recording, only if the repetition cannot be corrected without regeneration. |

### Text-Only Dialogue

The following lines require no recordings:

- Correction #08: Bedroom bed interaction.
- Correction #27: Fishing line restriction.

Preserve all other existing recordings wherever possible.

New or revised dialogue awaiting recordings must be explicitly tracked. Do not attach incorrect or mismatched audio as a temporary substitute.

The final audio production batch will be authorized after completion of the owner's entire artistic playthrough.

---

# IMPLEMENTATION AND VERIFICATION

Implement the 33 corrections in a dedicated development branch.

Coordinate with the ongoing Layered Environmental Animation Opportunity Audit to avoid duplicated work or conflicting artwork revisions.

Preserve:

- All 25 monsters and abilities.
- Existing mandatory and optional puzzle solutions.
- Continuous adventure progression.
- Save integrity and legacy compatibility.
- Achievement progression.
- Spectral Navigation and visibility preferences.
- Independent audio controls.
- Motion Effects.
- Monster Curtain Call.
- Lottie's Hide-and-Seek.
- Existing soundtrack and music library functionality.

Run the complete regression suite and perform rendered browser verification of affected environments.

Test new interaction restrictions and alternate solutions against both fresh and existing saves.

Do not introduce unnecessary gameplay changes.

# FINAL REPORT

Provide:

1. Completion status for all 33 corrections.
2. Artwork created or revised.
3. Navigation and hotspot adjustments.
4. Dialogue and narrative corrections.
5. Alternate puzzle solution verification.
6. Skeleton recording recovery results.
7. Updated final audio production manifest.
8. Estimated future ElevenLabs credit requirements.
9. Regression and browser verification results.
10. Outstanding limitations or blockers.
11. Development branch and commit identifiers.

Hold public deployment until owner approval.

**Artwork first. Preserve gameplay stability. Zero ElevenLabs credits during Batch One.**