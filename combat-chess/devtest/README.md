# Route 127: Combat Chess

The prototype runs at `/combat-chess/devtest/` as a standalone static browser app. Sprite placement and the capture cinematic preference are stored locally.

## Chess and computer play

- `chess.js` 1.4.0 validates moves and supplies legal notation, captures, check, castling, en passant, promotion and terminal-position predicates. Its BSD 2-Clause license is in the vendor directory.
- `js-chess-engine` 2.4.6 supplies the computer move in a module worker. Its MIT license is in the vendor directory. The game validates every returned move through chess.js. If a worker fails or exceeds the response budget, the game plays the first available legal move.
- Both licenses permit commercial redistribution subject to their included copyright, license and disclaimer terms. Retain the accompanying notices when distributing the game.
- White plays from the bottom. The player controls White in computer mode. Buttons identify the role even when several sprites share a silhouette.
- Repetition and 50-move draws can be claimed. Use Draw to claim a current position or select an intended qualifying move. The game also recognizes stalemate, insufficient material, fivefold repetition and the 75-move rule. Local players can agree to a draw.

## Artwork

The board surface is a top-down adaptation of `route127/devtest/assets/scenarios/the_silent_picnic.png`. The 8×8 hit grid is independent of the artwork. The four new standing illustrations are Syn, Luna, The Foreman and User4387.

| Piece | Original Route 127 asset under `route127/devtest/assets/` |
| --- | --- |
| White rook | `scenarios/corvette-restored-blue.webp` |
| Black rook | `enemies/the_last_autonomous_taxi.gif`, static frame |
| White bishop | `scenarios/crazy_steve.png` |
| Black bishops | `cemetery/ash_elias_vane_undertaker.png` |
| White knight | `scenarios/tomorrow_courier_mounted.webp` |
| Black knight | `scenarios/dominion_outrider.webp` |
| White pawn | `tomorrow_project/flora/flora_run.gif`, static frame |
| Black pawn | `enemies/feral_dog.png` |

The game uses transparent static WebP derivatives where needed. Source artwork remains in its original project. The new full-resolution character atlas is retained with the generated artwork. The prototype serves the Feral Dog through the shared artwork resolver when mapped and uses local static derivatives for the other pieces. Use **Sprite placement** to tune horizontal and vertical offsets and scale for each army and role. **Reset piece** restores its defaults. The two black bishops share one standing sprite and idle clip, with independent timers.

## Capture cinematics

The chess engine commits each capture once, then the director plays a short side-view scene. Flora has special scenes against the Feral Dog and User4387. Vehicle captures use Fender Bender. Other captures combine the attacker’s winning move with the defender’s specific reaction. Repeated pawn captures alternate variations. Quiet checkmates have their own presentation, with the king remaining on the board.

The director sequences actor poses, sprite swaps, effects and victory reactions. The scenes reuse existing Route 127 backgrounds, the Flora run GIF and the board's character sprites. A damaged fender is a temporary visual overlay. **Skip** closes the current scene, and **Capture cinematics** controls future captures. The default honors the browser's reduced-motion preference, which also suppresses board idles. All roster sprites use character-specific idle profiles with independent 15–45 second delays. The taxi idle reuses the six source GIF frames.

## Verification

Run `node --test tests/*.test.mjs` from this directory. The standalone page must be served over HTTP to use its module worker.
