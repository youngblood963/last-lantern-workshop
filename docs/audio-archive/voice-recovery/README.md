# Recovered My Beautiful Nightmares Voice Assets

This archive contains the original MP3 payloads downloaded from the completed ElevenLabs generation histories and separate optimized production MP3s. The original source flow returned MP3 audio (44.1 kHz / 128 kbps where recorded by the archive); it did not expose lossless PCM/WAV files. No dialogue was regenerated during recovery.

- Dialogue inventory and exact speaker/text mapping: `dialogue-inventory.json`
- Automated source/manifest audit: `tools/audit-voice-coverage.mjs`
- Production files uploaded to R2 are checksum-keyed; see `docs/audio-hosting/voice-recovery-r2.tsv`.
- Voice IDs, generation-history IDs, original and production SHA-256 values, sizes, durations, and source paths are in the inventory.
- Flow archives did not return detailed synthesis settings or voice design prompts. The recorded model is Eleven v4; production processing used mono 44.1 kHz MP3, 96 kbps, loudness normalized to -21 LUFS and -1.5 dB true peak.
- The exact original generation files are preserved separately from the processed production assets.
- Sixteen source dialogue lines remain without a matching existing dialogue-generation history. They are intentionally unmapped; no replacements were generated.

