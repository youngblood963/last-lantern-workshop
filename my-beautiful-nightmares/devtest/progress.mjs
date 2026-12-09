export function give(state,id) {
  if (state.acquired.includes(id)) return false;
  state.acquired.push(id);
  state.inventory.push(id);
  return true;
}
export function consume(state,...ids) {
  state.inventory = state.inventory.filter(id => !ids.includes(id));
}
export function speak(state,lines,after = null) {
  state.dialogue = {lines,index:0,after};
}
