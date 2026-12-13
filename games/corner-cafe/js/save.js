// Versioned localStorage save with a backup copy; every failure is survivable.
import { VERSION } from './data.js';
const KEY = 'cornerCafe.save', BAK = 'cornerCafe.save.bak';
export let storageOK = true; export let lastError = null;
function parse(raw) { if (!raw) return null; const o = JSON.parse(raw); if (!o || typeof o !== 'object' || !o.data || typeof o.v !== 'number') throw new Error('malformed'); if (o.v > VERSION) throw new Error('newer version'); return o; }
export function loadSave() {
  try { const raw = localStorage.getItem(KEY); if (!raw) return null; try { return parse(raw); } catch (e) { const b = localStorage.getItem(BAK); try { const o = parse(b); if (o) return { ...o, error: 'Your latest save was damaged, so the previous one was restored.' }; } catch (e2) { } return { data: null, error: 'Your save was damaged and could not be restored. A fresh cafe was started.' }; } }
  catch (e) { storageOK = false; lastError = 'Saving is blocked in this browser, so progress will not be kept.'; return null; }
}
export function writeSave(sim) {
  try { const data = sim.serialize(); const prev = localStorage.getItem(KEY); if (prev) localStorage.setItem(BAK, prev); localStorage.setItem(KEY, JSON.stringify({ v: VERSION, data, ts: Date.now() })); storageOK = true; lastError = null; return true; }
  catch (e) { storageOK = false; lastError = 'Could not save progress (storage full or blocked).'; sim.emit('savefail', { text: lastError }); return false; }
}
export function clearSave() { try { localStorage.removeItem(KEY); localStorage.removeItem(BAK); } catch (e) { } }
