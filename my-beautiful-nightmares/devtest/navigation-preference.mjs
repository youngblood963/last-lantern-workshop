const key='llw-mbn-navigation-visibility';
const valid=new Set(['hover','always','off']);
const browserStorage=()=>{try{return globalThis.localStorage}catch{return null}};
export function navigationPreference(storage=browserStorage(),coarse=globalThis.matchMedia?.('(hover:none) and (pointer:coarse)').matches??false){
  try{const saved=storage?.getItem(key);if(valid.has(saved))return saved;}catch{}
  return coarse?'always':'hover';
}
export function setNavigationPreference(value,storage=browserStorage()){
  if(!valid.has(value))return navigationPreference(storage);
  try{storage?.setItem(key,value);}catch{}
  return value;
}
export function navigationOpacity(preference,{revealed=false,active=false}={}){
  if(preference==='off')return 0;
  if(preference==='always'||active)return 65;
  return revealed?30:0;
}
