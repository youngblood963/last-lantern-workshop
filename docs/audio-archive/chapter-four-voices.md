# Chapter Four — Spider & Witch Voice Archive

Created: 2026-12-13

This archive records the approved Chapter Four voice tracks and their dialogue-to-audio mapping.

## Approved saved voices

| Character | ElevenLabs voice | Voice ID | Delivery |
| --- | --- | --- | --- |
| Spider | Spider | `UMQ70QEuSA8o9qxlBWIk` | Owner-approved male New Jersey accent; expressive, comedic |
| Witch | Witch jen | `nlgEVIHd24NFtUSiqbrX` | Owner-approved custom clone of Jen’s voice |

Both use `eleven_v4`, one generation per line, with no voice parameter overrides. Spider and Witch source voice models were not redesigned, replaced, or recreated. Jen’s original cloning samples remain private in ElevenLabs; no cloning samples are stored in this repository or uploaded to public game assets.

## Generation and production settings

- Eight dialogue recordings generated: three Spider and five Witch.
- ElevenLabs credits consumed: 356.5 (actual reported charges; estimated at 356.5 before generation).
- Original generated masters are archived unchanged as MP3, mono, 44.1 kHz, 128 kbps.
- Production copies are MP3, mono, 44.1 kHz, 96 kbps, loudness-normalized to approximately -21 LUFS with a -1.5 dBTP ceiling.
- The established voice playback system matches on exact speaker and dialogue text, ducks music while a clip plays, stops prior playback on dialogue advancement, and respects the existing voice toggle.
- Generation word timings were checked against each source dialogue; all dialogue tokens match the game text exactly. Delivery tags are not part of dialogue text or displayed bubbles.

## Dialogue-to-audio mapping

| # | Character | Game trigger | Exact dialogue | Generation | Original master | Production clip |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Spider | Spider recruitment — first greeting | Hey, Lottie! How've you been? | `pQydclIDD5D7yyU0K7X1` | [spider-hey-lottie.original.mp3](./chapter-four-voices/spider-hey-lottie.original.mp3) | [spider-hello.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/9700c68ea188be579098e254a15a454342e11cd9cd578b766b77c080a47329be/spider-hello.mp3) |
| 2 | Spider | Spider recruitment — cemetery and Larry | Did you go through the cemetery? My cousin Larry lives in the mausoleum. | `KB9yRSuOMCFvIiJ9VquW` | [spider-larry-mausoleum.original.mp3](./chapter-four-voices/spider-larry-mausoleum.original.mp3) | [spider-mausoleum.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/96ff5846341f88c24d5944e43686b52424ae51ef851781456f2e5a012bc08901/spider-mausoleum.mp3) |
| 3 | Spider | Spider recruitment — punchline | That guy owes me money! | `1fZOUwQyOmvtlMZqNVRq` | [spider-larry-debt.original.mp3](./chapter-four-voices/spider-larry-debt.original.mp3) | [spider-debt.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/b25de105e381644136f325b05582589f7a59802daadd69cf973afece1ed2d7de/spider-debt.mp3) |
| 4 | Witch | Witch first arrival — greeting | Oh! I have company! What a lovely surprise! | `iSRsIV4zQiHFPi0TLEfT` | [witch-welcome.original.mp3](./chapter-four-voices/witch-welcome.original.mp3) | [witch-welcome.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/c8c4458afa2885289f3d833ca047c81986b3ee72de6f9689f01ad1ce9eb8313d/witch-welcome.mp3) |
| 5 | Witch | Witch first arrival — stew and request | I was just making a stew. You wouldn't happen to have a bone, would you, dear? | `aYaKPc6ZqmGVa1TO2XFT` | [witch-stew-request.original.mp3](./chapter-four-voices/witch-stew-request.original.mp3) | [witch-stew-request.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/7e90919366269456b014b2a2131e4f8a47e4f387ebefa5624c4e5007394ce9aa/witch-stew-request.mp3) |
| 6 | Witch | Witch repeat interaction — repeated bone request | Do you have a bone for the stew, dear? | `qMJtWOw9uTmO30Nxzcj0` | [witch-stew-repeat.original.mp3](./chapter-four-voices/witch-stew-repeat.original.mp3) | [witch-stew-repeat.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/0c05de5a917d12ef0e279cea861c2e2aa14c264d0c6763761fe1a385e39b879c/witch-stew-repeat.mp3) |
| 7 | Witch | Witch recruitment — accepts the bone | Wonderful! That's exactly what my stew was missing! | `KXvSL6mfo5CbGZJA382v` | [witch-stew-ready.original.mp3](./chapter-four-voices/witch-stew-ready.original.mp3) | [witch-stew-ready.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/adc81ff48c440f8fbe189603a7f5886c07e74c5504dd48bae26b799940f6d2e6/witch-stew-ready.mp3) |
| 8 | Witch | Witch recruitment — mysterious stew reply | Oh, sweetheart. You're probably better off not knowing. | `IispzTGP5OaCIlxdp7Qo` | [witch-stew-secret.original.mp3](./chapter-four-voices/witch-stew-secret.original.mp3) | [witch-stew-secret.mp3](https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/4066a3872d13935e6572629593f41e1d0dab9d0f84f695042bdae82a125a131c/witch-stew-secret.mp3) |

The Spider appears through the existing silk interaction and speaks the three lines shown above during recruitment. The Witch has two first-arrival lines, one repeat bone request, and two recruitment lines. No extra Spider or Witch dialogue is present in the Chapter Four source. All Lottie, “You,” NPC, puzzle, hint, and progression text is unchanged.

Machine-readable settings and hashes: [chapter-four-voices.json](./chapter-four-voices.json)
