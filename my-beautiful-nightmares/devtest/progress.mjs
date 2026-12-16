export function give(state,id) {
  if (state.acquired.includes(id)) return false;
  state.acquired.push(id);
  state.inventory.push(id);
  return true;
}
export function consume(state,...ids) {
  state.inventory = state.inventory.filter(id => !ids.includes(id));
}
// Per-objective hint history survives ordinary saves without altering progression.
export function progressiveClue(state,id,observation,reminder=observation) {
  const hints=state.hints ??= {};
  const key='clue:'+id;
  const wording=hints[key] ? reminder : observation;
  hints[key]=true;
  return wording;
}
export function speak(state,lines,after = null) {
  state.dialogue = {lines,index:0,after};
}
