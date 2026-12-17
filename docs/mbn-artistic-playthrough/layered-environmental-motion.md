# Layered Environmental Animation — final artistic polish
Owner-authorized production polish; no audio edits or ElevenLabs usage.

## Implementation
- Undertaker cottage: both small character pose sequences retain the original character art, omit their pre-rendered blank final frame, and travel behind static porch board/step pixels.
- Cathedral: both entrants scale into the existing bait bucket behind its front rim. The bucket and surrounding rooftop are unchanged.
- Gracie: four articulated gallop poses in an animated WebP, derived from the established character design. Cornfield and farmhouse departure paths use matching static foreground vegetation.
- Castle side entrance: both small characters approach and pass beneath the existing doggie-door frame. The window sequence and unlock flags remain untouched.
- Castle ordinary ball/biscuit: four articulated German Shepherd gallop poses, behind the existing open room jamb. The ordinary item solution sets only dogIn; manual door closure remains necessary. The original Furry Friends cutaway is retained because it is a distinct, approved chase.
- Phase Walk: full-color original Ghost, old masonry illustration and a fixed foreground wall, gradual blue spectral transparency; the room transition commits before presentation, with no animation-dependent save.
- Spidercraft: three staggered paths under the existing closed bathroom door. No new puzzle conditions or dialogue.
- Tutorial: existing Mumbles journey and carried key, now behind the actual opening's foreground. If the layer fails decoding, the existing path remains.
- Backyard digging: retained; embedded digging movement and ground-level composition already communicate the action, and there is no meaningful fixed foreground obstruction to add.
- Sofa, digging cutaways, crows, keyhole, Helping Hand, Siren, cinematics, transitions, credits, and Sanctuary assets were not reconstructed.
- Foreground extraction uses static scene-space polygons on unchanged original illustrations. These are not animated character clip paths. Background layers are not duplicated except when covering an already committed room transition for Phase Walk.
- Existing achievement gallery horizontal overflow corrected to meet its previous public-release validation contract.

## Safety and verification
- Entire 250-test deterministic suite passes locally, including new asset, dog item consumption/manual closure, Phase Walk save, Spidercraft and boiler tests.
- Standalone visual preflight inspected exact scene/pose composites and adjusted dog path depth. Actual gameplay browser verification could not execute locally: the Chromium wrapper points to an absent executable. This is not a claim of browser verification.
- The standard public production workflow has targeted automated browser cases on desktop, mobile portrait, mobile landscape, reduced motion and failed-art fallback, producing real gameplay screenshots; public publishing remains gated on the full workflow. No separate deployment or remote branch.
- Pending voice discrepancy manifest remains unchanged; no recordings, SFX or voice credits were modified.
