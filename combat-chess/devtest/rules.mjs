export const repetitionKey = game => game.fen().split(' ').slice(0,4).join(' ');
export function gameResult(game, repetitions) {
  const count = repetitions.get(repetitionKey(game)) ?? 1;
  const clock = Number(game.fen().split(' ')[4]);
  if (game.isCheckmate()) return game.turn() === 'w' ? 'Checkmate. Black wins.' : 'Checkmate. White wins.';
  if (game.isStalemate()) return 'Draw by stalemate.';
  if (game.isInsufficientMaterial()) return 'Draw by insufficient material.';
  if (count >= 5) return 'Draw by fivefold repetition.';
  if (clock >= 150) return 'Draw by the 75-move rule.';
  return '';
}
export function canClaim(game, repetitions, nextMove) {
  const probe = nextMove && new game.constructor(game.fen());
  if (probe) probe.move(nextMove);
  const position = probe || game;
  return (repetitions.get(repetitionKey(position)) ?? 0) + Number(!!probe) >= 3 ||
    position.isDrawByFiftyMoves();
}
export function engineMove(game, result) {
  const [from,to] = Object.entries(result?.move || {})[0] || [];
  return game.moves({verbose:true}).filter(move => move.from === from?.toLowerCase() && move.to === to?.toLowerCase())
    .sort((first,second) => Number(second.promotion === 'q') - Number(first.promotion === 'q'))[0];
}
