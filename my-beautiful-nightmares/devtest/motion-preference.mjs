// A player preference, not an adventure or replay checkpoint.
export const motionPreferenceKey='llw-mbn-motion-reduced-v1';
let sessionPreference;
export function motionPreference(fallback=false,storage=globalThis.localStorage) {
  if(sessionPreference!==undefined)return sessionPreference;
  try {
    const value=storage?.getItem(motionPreferenceKey);
    if(value==='on'||value==='off')return value==='on';
  }catch{}
  return fallback===true;
}
export function setMotionPreference(value,storage=globalThis.localStorage) {
  sessionPreference=value===true;
  try {storage?.setItem(motionPreferenceKey,sessionPreference?'on':'off');}catch{}
  return sessionPreference;
}
export function initializeMotionPreference(fallback=false,storage=globalThis.localStorage) {
  const value=motionPreference(fallback,storage);
  return setMotionPreference(value,storage);
}
