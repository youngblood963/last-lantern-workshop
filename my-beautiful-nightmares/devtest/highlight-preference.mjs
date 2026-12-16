// Presentation-only, independent of campaign saves and replay state.
export const highlightPreferenceKey = 'llw-mbn-interaction-highlights';
let enabled = false;
try { enabled = localStorage.getItem(highlightPreferenceKey) === 'on'; }
catch { /* Storage may be blocked; default remains OFF. */ }
export function interactionHighlightsEnabled() { return enabled; }
export function setInteractionHighlightsEnabled(value) {
  enabled = value === true;
  try { localStorage.setItem(highlightPreferenceKey, enabled ? 'on' : 'off'); }
  catch { /* The choice remains effective in this session. */ }
}
// A future minigame must pass suppressed:true without modifying the saved choice.
export function interactionHighlightsActive({suppressed=false}={}) {
  return enabled && !suppressed;
}
