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

The chess engine commits each capture once, then the director plays a short side-view scene. All 60 distinct opposing-piece directions have authored scenes, including both outcomes for matching non-king pieces. Identical Preacher artwork shares the applicable scenes. En passant uses the captured pawn, and promotion captures use the attacking pawn for the scene before returning to the promoted piece on the board.

Encounters combine the roster's one-shot sprite clips, Flora's run GIF, timed movement, effects and props. Fender Bender retains its approved collision frames. Corvette versus Outrider uses an illustrated collision GIF in both directions. Quiet checkmate remains distinct. **Skip** closes the current scene, and **Capture cinematics** controls future captures. Reduced motion defaults to suppressing capture scenes and suppresses board and faction animations.

## Capture coverage

Each row names the piece that captured. Each column names the piece defeated. Kings appear only as capturers because the chess engine ends the game at checkmate. The 60 distinct directions cover 71 roster pairings when the two Preacher positions are counted separately.

### The Tomorrow Project captures

| Capturer | User4387 | Autonomous Taxi | Preacher | Outrider | Feral Dog |
| --- | --- | --- | --- | --- | --- |
| Syn | Unplugged | Out of Service | A Step to the Side | End of the Road | The Bigger Growl |
| Luna | Coffee Break | Taxi! | Selective Hearing | Coffee Before Chaos | Come Here, You |
| Corvette | Burnout | Fender Bender | Exhausted Sermon | Two Wheels Too Many | High Beams |
| Crazy Steve | Sign Through Static | Stop Means Stop | Interrupted Sermon | Ramp Special | A Very Loud Sign |
| Jinx | Ride Through the Static | Reverse, Please | Borrowed Scripture | Wasteland Jousting | Easy, Now |
| Flora | Unwanted Passenger | Under the Hood | Something Under the Robes | Unwanted Pillion | Dust Bowl |

### The New Dominion captures

| Capturer | Luna | Corvette | Crazy Steve | Jinx | Flora |
| --- | --- | --- | --- | --- | --- |
| Foreman | Closing Time | Under New Management | The Exit Is That Way | Carrot Negotiations | A Small Containment Issue |
| User4387 | Coffee Break | Check Engine | Too Many Shadows | Bad Ground | Signal Interference |
| Autonomous Taxi | No Coffee in the Cab | Fender Bender | Horn Section | High Beams on the Trail | High Beams |
| Preacher | Storm in a Coffee Cup | Divine Service Warning | Interrupted Sermon | Thunder on the Trail | A Small Sign from Above |
| Outrider | Coffee to Go | Two Wheels Too Many | Playing Dead | Wasteland Jousting | Loud Pipes |
| Feral Dog | Coffee to Go | Hold That Bumper | That Is a Big Dog | Heel! | Dust Bowl |

## Match results

White represents the Tomorrow Project and Black represents the New Dominion. After the final move presentation, the winning faction appears with all six characters. Draws share a neutral result screen and the public Route 127 link. Play Again starts a match with the current settings, while Main Menu offers a choice of opponent.

## Verification

Run `node --test tests/*.test.mjs` from this directory. The standalone page must be served over HTTP to use its module worker.
