import { localKey, readProgress } from './world.mjs?v=scarecrow-outfit-1';

export const manualSlots = 10;
const prefix = 'llw-mbn-saves-v1';
const slotKey = slot => `${prefix}:${slot}`;

function decode(raw) {
  const record = JSON.parse(raw);
  if (record?.version !== 1 || typeof record.name !== 'string') return null;
  const progress = readProgress(JSON.stringify(record.progress));
  return progress ? { ...record, progress } : null;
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
    if (raw !== null) return decode(raw);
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
  if (progress.tutorial) return false;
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
