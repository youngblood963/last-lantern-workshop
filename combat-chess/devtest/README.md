# Route 127: Combat Chess

Phase 1 runs at `/combat-chess/devtest/`. It is a standalone static browser app. The only persisted value is this prototype’s local sprite placement configuration.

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
| Black bishops | `cemetery/ash_elias_vane_undertaker.png` and `cemetery/ash_elias_vane_restoration.png` |
| White knight | `scenarios/tomorrow_courier_mounted.webp` |
| Black knight | `scenarios/dominion_outrider.webp` |
| White pawn | `tomorrow_project/flora/flora_run.gif`, static frame |
| Black pawn | `enemies/feral_dog.png` |

The game uses transparent static WebP derivatives where needed. Source artwork remains in its original project. The new full-resolution character atlas is retained with the generated artwork. The prototype serves the Feral Dog through the shared artwork resolver when mapped and uses local static derivatives for the other pieces. Use **Sprite placement** to tune horizontal and vertical offsets and scale for each army and role. **Reset piece** restores its defaults. The two black bishops use different artwork with identical legal moves.

## Verification

Run `node --test tests/chess.test.mjs` from this directory. The standalone page must be served over HTTP to use its module worker.
