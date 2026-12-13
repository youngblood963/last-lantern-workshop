# My Beautiful Nightmares — Animal Touch Sound Archive

Created: 2026-12-13

This archive records the approved optional animal touch effects. Production MP3s are uploaded to the immutable R2 URLs below by `.github/workflows/animal-sfx-r2.yml`. The original source files and this license record remain in the repository.

## Gracie — playful bark

- Source asset: SFXMint, “Playful Dog Barking 41”
- Source page: https://sfxmint.com/sounds/animal-dog-bark-41
- Direct source file: https://sfxmint.com/dl/animal-dog-bark-41.mp3
- License: CC0 1.0; the source page states commercial games/apps and redistribution are permitted.
- Source notes: AI-generated from “Playful dog barking”; 44.1 kHz stereo, 3.03-second MP3 / 2.6 seconds of sound.
- Uncompressed source archived: `docs/audio-archive/gracie-bark-original.wav` (SHA-256 `a5ad72023f3373a76a8578aa474b29a4e386e5377327398541fed94daed547a0`).
- Production derivative: `my-beautiful-nightmares/devtest/art/gracie-bark.mp3`, mono 44.1 kHz, 96 kbps (SHA-256 `d6114c12f6f64e85692774fc11b23412b14fcf63a26396f5fb689032c597c289`).
- R2 production URL: https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/d6114c12f6f64e85692774fc11b23412b14fcf63a26396f5fb689032c597c289/gracie-bark.mp3
- Character personality note: happy, playful, friendly Basset Hound bark.

## Teddy — gentle purr

- Source recording: Belhene, “Cat Purring wav”
- Source page: https://freesound.org/people/Belhene/sounds/157837/
- License: CC0 1.0 (confirmed on the Freesound sound page).
- Archived source copy: `docs/audio-archive/teddy-purr-original.mp3` (the exact 19,661-byte MP3 already shipped in the game; SHA-256 `69d436681ea5497f6e0d95f57937528b19e6c42b65fa8ae0b22d788bca0108be`). It is retained without regeneration or re-encoding.
- Production R2 URL: https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/69d436681ea5497f6e0d95f57937528b19e6c42b65fa8ae0b22d788bca0108be/teddy-purr.mp3
- Character personality note: gentle, affectionate cat purr.

## Visible crows — single caw

- Source asset: SFXMint, “Graveyard Crow Caw 02”
- Source page: https://sfxmint.com/sounds/crow-caw-02
- Direct source file: https://sfxmint.com/dl/crow-caw-02.mp3
- License: CC0 1.0; the source page states commercial games/apps and redistribution are permitted.
- Source notes: AI-generated; one rough caw, about 0.7 seconds in the 2.5-second source file.
- Uncompressed source archived: `docs/audio-archive/crow-caw-original.wav` (SHA-256 `7864e472c5c73b0c642586d13cebd721a5088cb1a05530c9d7290a1d9eb8c954`).
- Production derivative: `my-beautiful-nightmares/devtest/art/crow-caw.mp3`, trimmed to the call, mono 44.1 kHz, 80 kbps with a modest level lift (SHA-256 `4e3155aa2547e66a6577782d303e3155eb40df05e802531fad78c34b1340327f`).
- R2 production URL: https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/4e3155aa2547e66a6577782d303e3155eb40df05e802531fad78c34b1340327f/crow-caw.mp3
- Character note: one short rough caw, shared by the visible farm-woods crow and Chapter Three’s visible lake flock.

## Dialogue-to-audio mapping

| Interaction | Dialogue bubble | Audio |
| --- | --- | --- |
| Hand-touch Teddy | Teddy: “Purrrrrr...” | `teddy-purr.mp3` |
| Hand-touch Gracie | Gracie: “Bark!” | `gracie-bark.mp3` |
| Hand-touch crow(s) | Crow: “Caw!” | `crow-caw.mp3` |

Lottie’s existing “Good kitty.” line and the Undertaker’s flea warning remain in their Teddy interactions after Teddy’s purr line. Gracie’s existing touch line remains after Gracie’s bark line. Existing Gracie Talk bark, all puzzle items, crow-feather pickup, and Scarecrow crow-sight ability remain intact. The newly added animal effects use the existing sound toggle and effect playback system; repeated animal effects share one audio instance to avoid duplicates.


## Player — doll humming effect

- Trigger: successful use of the sheet music at the Living Doll’s shelf, where the existing player dialogue remains “♪ …”.
- Source asset: SFXFree, “Steady Human Hum” by finestship.
- Source page: https://sfxfree.com/sound/fs-178109-steady-human-hum
- License: CC0 1.0 Universal (public domain dedication); the source page lists CC0 and no attribution requirement.
- Source notes: a person holds a steady, slightly wavering hum without lyrics, instruments, or an identifiable melody. The downloaded source is 16.039 seconds and contains four short hums separated by silence.
- Original source file archived: `docs/audio-archive/player-hum-original.mp3` (SHA-256 `23d6fb81f03917bcb0e70745435032fb278b8d279a5dc18c67741aa5dae9d82f`; 392,075 bytes).
- Production derivative: `my-beautiful-nightmares/devtest/art/player-hum.mp3`, trimmed to one 4.05-second phrase with short fade-in/out, mono 44.1 kHz, 80 kbps (SHA-256 `fc247e02a1137a4c4ebd35ac98ae5a48a86b739702758cd75ecbcf818259570f`; 40,795 bytes).
- R2 production URL: https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/fc247e02a1137a4c4ebd35ac98ae5a48a86b739702758cd75ecbcf818259570f/player-hum.mp3
- Playback uses the existing sound-effects toggle and a single audio instance; advancing the existing doll dialogue stops it.
- No ElevenLabs credits used. The character voice recordings and all dialogue text are unchanged.
