# Last Lantern Workshop — permanent paid audio asset storage policy

Owner amendment, 2026-12-18. Applies to current and future Witch of Wintermere narration and is the default handling for paid studio audio.

- Immediately download and preserve the approved original, highest-quality downloadable recording. Preserve uncompressed masters if offered; do not manufacture a WAV from a compressed MP3 and call it a master. Keep original bytes and checksum. Never regenerate an existing valid recording merely to refresh a link.
- Upload original masters to the existing studio R2 bucket. Store normalized/optimized playback separately, using immutable content-addressed keys. Never overwrite a master with a derivative or overwrite an existing conflicting key.
- Use adventure/chapter/passage organization; keep a manifest of stable passage IDs, original and playback locations, SHA-256, byte lengths, duration, generation identity, voice and model. Use the current approved chapter manuscript body only. Retain earlier masters when changing the engine or adding chapters.
- Verify every uploaded file by authenticating to R2 and downloading/hash-comparing the bytes; verify playback URLs, MIME, byte range and decode. Use permanent R2 URLs in reader/editor packages, not temporary ElevenLabs links.
- Chapter One uses the existing Abomination clone, Multilingual v2, one generation per passage. Originals are MP3s returned by ElevenCreative. The playback target is approximately -18 LUFS, with headroom and no deliberate changes to dialogue.
- Maintain repository archives/receipts and retain licensed assets independent of ongoing tool subscriptions, subject to applicable provider licensing terms. Periodically verify existing R2 asset maps against actual object metadata. No license expansion is assumed.
- Never publish the private editor or private manuscript separately; the already-authorized unlisted reader and its recordings are the prototype release.
