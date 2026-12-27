import { localKey, readProgress, normalizeChapter, normalizeMonsterIds, validateSavedDialogue } from './world.mjs?v=playtester-repairs-20261227';

export const manualSlots = 10;
const prefix = 'llw-mbn-saves-v1';
const slotKey = slot => `${prefix}:${slot}`;
const recoveryKey = slot => `${prefix}:recovery:${slot}`;
// Preserve the exact original before a repair or replacement; do not overwrite
// an existing recovery copy with subsequent routine saves.
function retainOriginal(slot,raw) {
  try {
    for(let n=0;;n++){
      const key=recoveryKey(slot)+(n?':'+n:'');
      const existing=localStorage.getItem(key);
      if(existing===raw)return true;
      if(existing===null){localStorage.setItem(key,raw);return true;}
    }
  } catch {return false;}
}
function validatedProgress(rawProgress) {
  return rawProgress?.campaignTutorial===true ? readCampaignTutorial(structuredClone(rawProgress)) : readProgress(JSON.stringify(rawProgress));
}

function structuralRepair(before,after) {
  return ['chapter','room','found'].some(key=>JSON.stringify(before[key])!==JSON.stringify(after[key]))
    ||(before.dialogue&&!before.dialogue.temporary&&before.dialogue.index!==after.dialogue?.index);
}
function decode(raw, slot) {
  const record = JSON.parse(raw);
  if (record?.version !== 1 || typeof record.name !== 'string') return null;
  const rawProgress=record.progress;
  const progress=validatedProgress(rawProgress);
  if (!progress) {retainOriginal(slot,raw);return null;}
  // Keep the source of structural repairs before any migration/autosave.
  if(structuralRepair(rawProgress,progress)&&!retainOriginal(slot,raw))return null;
  if (progress.chapter === 4 && (progress.finished || progress.story.farm?.complete)
      && (record.progress.inventory.length !== 1 || record.progress.inventory[0] !== 'light')) {
    // Migrate only the inventory, preserving the save's timestamp and other fields.
    write(slot,{ ...record, progress:{ ...record.progress, inventory:progress.inventory } });
  }
  return { ...record, progress };
}

// Only the integrated campaign tutorial is saveable. Replay/legacy standalone
// tutorials are never written to campaign slots.
function readCampaignTutorial(s){
  if(s?.campaignTutorial!==true||s.version!==1||normalizeChapter(s.chapter)!==1||s.room!=='study'
    ||!Number.isInteger(s.tutorial)||s.tutorial<1||s.tutorial>14
    ||!['inventory','acquired','found'].every(key=>Array.isArray(s[key]))
    ||!s.story||!s.hints)return null;
  s.chapter=1;
  s.found=normalizeMonsterIds(s.found);
  return validateSavedDialogue(s,{tutorial:true})?s:null;
}
function write(slot, record) {
  try {
    localStorage.setItem(slotKey(slot),JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function getSave(slot) {
  try {
    const raw = localStorage.getItem(slotKey(slot));
    if (raw !== null) {try{return decode(raw,slot);}catch{retainOriginal(slot,raw);return null;}}
    const legacyKey = slot === 'auto' ? localKey : slot === 1 ? `${localKey}-manual` : null;
    if (!legacyKey) return null;
    const progress = readProgress(localStorage.getItem(legacyKey));
    if (!progress) return null;
    const record = {
      version:1, name:slot === 'auto' ? 'Autosave' : 'Previous Manual Save', timestamp:null, progress,
    };
    write(slot,record);
    return record;
  } catch {
    return null;
  }
}

export function putSave(slot, name, progress) {
  if (progress.tutorial && !readCampaignTutorial(structuredClone(progress))) return false;
  // A new adventure or explicit overwrite must not destroy an unreadable record.
  try {
    const raw=localStorage.getItem(slotKey(slot));
    if(raw!==null){
      let record;try{record=JSON.parse(raw);}catch{}
      const restored=record?.version===1&&typeof record.name==='string'?validatedProgress(record.progress):null;
      if((!restored||structuralRepair(record.progress,restored))&&raw!=='null'&&!retainOriginal(slot,raw))return false;
    }
  }catch{}
  return write(slot,{ version:1, name, timestamp:new Date().toISOString(), progress });
}

export function deleteSave(slot) {
  if (!Number.isInteger(slot) || slot < 1 || slot > manualSlots) return false;
  // Keep an empty record so a migrated legacy save cannot reappear after deletion.
  return write(slot,null);
}

const mumblesRewardKey = 'llw-mbn-mumbles-unlocked';
let unlockedThisSession = false;

export function unlockMumbles() {
  unlockedThisSession = true;
  try { localStorage.setItem(mumblesRewardKey,'1'); } catch {}
}

export function applyTutorialReward(progress) {
  if (progress.tutorial || progress.found.includes('mumbles')) return;
  let unlocked = unlockedThisSession;
  try { unlocked ||= localStorage.getItem(mumblesRewardKey) === '1'; } catch {}
  if (unlocked) progress.found.push('mumbles');
}

