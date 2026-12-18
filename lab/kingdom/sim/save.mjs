// A checkpoint includes the opening snapshot and its complete ordered chronicle.
// validateWorld is the game's synchronous rules check. It must throw on invalid state.
export const SAVE_FORMAT = 1;
const STORE = 'checkpoints';
const MAX_BYTES = 32 * 1024 * 1024; // Bound the memory used to parse a single M0 import.

export class SaveError extends Error {
  constructor(code, message, cause) {
    super(message, { cause });
    this.name = 'SaveError';
    this.code = code;
  }
}

function storageError(error) {
  if (error instanceof SaveError) return error;
  switch (error?.name) {
    case 'QuotaExceededError': return new SaveError('QUOTA', 'Storage is full. Export a copy before leaving.', error);
    case 'AbortError': return new SaveError('ABORTED', 'The save transaction was interrupted.', error);
    case 'VersionError': return new SaveError('UNSUPPORTED', 'This database requires a newer game.', error);
    default: return new SaveError('STORAGE', 'Could not access saved games.', error);
  }
}

function check(condition, message) {
  if (!condition) throw new SaveError('INVALID', message);
}

function validId(id) {
  return typeof id === 'string' && id.trim().length > 0;
}

// Avoid silent conversions such as NaN -> null, omitted fields, dates or sparse arrays.
function checkJSON(value, ancestors = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
  if (typeof value === 'number') {
    check(Number.isFinite(value), 'A saved number is not finite.');
    return;
  }
  check(typeof value === 'object' && !ancestors.has(value) && ancestors.size < 128,
    'Expected a finite tree of plain saved values.');
  const array = Array.isArray(value);
  const prototype = Object.getPrototypeOf(value);
  check(array || prototype === Object.prototype || prototype === null, 'Expected a plain saved record.');
  ancestors.add(value);
  let length = 0;
  for (const key of Reflect.ownKeys(value)) {
    if (array && key === 'length') continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    check(typeof key === 'string' && key !== '__proto__' && key !== 'constructor' && key !== 'prototype'
      && descriptor.enumerable && 'value' in descriptor && (!array || key === String(length)),
    'A saved property is unsafe or would be lost.');
    checkJSON(descriptor.value, ancestors);
    length++;
  }
  check(!array || value.length === length, 'Saved arrays must not contain holes.');
  ancestors.delete(value);
}

function immutable(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) immutable(child);
    Object.freeze(value);
  }
  return value;
}

function verify(world, validateWorld) {
  check(world && validId(world.worldId) && validId(world.rulerId)
    && Number.isSafeInteger(world.revision) && world.revision >= 0
    && Number.isSafeInteger(world.rulesVersion) && Number.isSafeInteger(world.mapVersion),
  'Missing or invalid world identity, revision or version.');
  if (world.rulesVersion !== 1 || world.mapVersion !== 1 ||
      (world.opening?.catalogVersion !== undefined && world.opening.catalogVersion !== 1)) {
    throw new SaveError('UNSUPPORTED', 'Unsupported game rules, map or catalog version.');
  }
  check(world.opening && Array.isArray(world.chronicle) && world.chronicle.length === world.revision,
    'The saved chronicle does not match the revision.');
  check(typeof validateWorld === 'function', 'A world validator is required.');
  try {
    const result = validateWorld(world);
    check(result !== false && typeof result?.then !== 'function', 'World validation must succeed synchronously.');
  } catch (error) {
    throw new SaveError('INVALID', 'The world failed its consistency checks.', error);
  }
}

// Detect accidental damage to the serialized world. Imported data must still pass verify().
function checksum(json) {
  let hash = 2166136261;
  for (let i = 0; i < json.length; i++) hash = Math.imul(hash ^ json.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function bounded(text) {
  check(typeof text === 'string' && text.length <= MAX_BYTES && new TextEncoder().encode(text).length <= MAX_BYTES,
    'Expected a JSON save of at most 32 MiB.');
  return text;
}

export function encodeSave(world, validateWorld) {
  checkJSON({ world }); // Include the wrapper when checking the decoder's depth limit.
  verify(world, validateWorld);
  const { worldId, rulerId, revision, rulesVersion, mapVersion } = world;
  return bounded(JSON.stringify({
    formatVersion: SAVE_FORMAT, rulesVersion, mapVersion, worldId, rulerId,
    lastEvent: revision, checksum: checksum(JSON.stringify(world)), world,
  }));
}

export function decodeSave(text, validateWorld) {
  bounded(text);
  let save;
  try { save = JSON.parse(text); }
  catch (error) { throw new SaveError('INVALID', 'Unreadable save file.', error); }
  checkJSON(save);
  check(Number.isSafeInteger(save?.formatVersion), 'Missing save format.');
  // Prototype format 0 stored the complete world under state. Work only on this
  // parsed copy. Do not rewrite the source file or database when reading it.
  if (save.formatVersion === 0) {
    check(Object.keys(save).length === 2 && 'state' in save, 'Invalid prototype save.');
    verify(save.state, validateWorld);
    return immutable(save.state);
  }
  if (save.formatVersion !== SAVE_FORMAT) throw new SaveError('UNSUPPORTED', 'Unsupported save format.');
  const { world } = save;
  check(world && save.worldId === world.worldId && save.rulerId === world.rulerId
    && save.lastEvent === world.revision && save.rulesVersion === world.rulesVersion
    && save.mapVersion === world.mapVersion && save.checksum === checksum(JSON.stringify(world)),
  'The save header or contents are damaged.');
  verify(world, validateWorld);
  return immutable(world);
}

export function exportSaveFile(world, validateWorld) {
  return new Blob([encodeSave(world, validateWorld)], { type: 'application/json' });
}

// The caller chooses where to keep an imported world. Reading a file never
// replaces an existing checkpoint or alters the active game.
export async function importSaveFile(blob, validateWorld) {
  check(blob instanceof Blob && blob.size <= MAX_BYTES, 'Expected a save file of at most 32 MiB.');
  let text;
  try { text = await blob.text(); }
  catch (error) { throw new SaveError('STORAGE', 'Could not read the selected save.', error); }
  return decodeSave(text, validateWorld);
}

function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every(k => Object.hasOwn(b, k) && same(a[k], b[k]));
}

function extendsHistory(before, after) {
  if (before.revision === after.revision) return same(before, after);
  return before.revision < after.revision && same(before.opening, after.opening)
    && before.chronicle.every((event, i) => same(event, after.chronicle[i]));
}

function readSlot(row, worldId, validateWorld) {
  if (row === undefined) return null;
  if (!validId(row?.token)) throw new SaveError('CORRUPT', 'The checkpoint identity is missing.');
  for (const field of ['current', 'previous']) {
    try {
      const world = decodeSave(row[field], validateWorld);
      if (world.worldId === worldId) return { world, token: row.token, recovered: field === 'previous' };
    } catch (error) {
      // Never silently replace a newer game version with an older fallback.
      if (error.code !== 'INVALID') throw error;
    }
  }
  throw new SaveError('CORRUPT', 'No valid checkpoint was found. Keep this save and try an exported copy.');
}

// Do the read, comparison, and single-row replacement in one IndexedDB transaction.
// A successful put can still abort later, so only acknowledge on complete.
function transaction(db, worldId, mode, update) {
  return new Promise((resolve, reject) => {
    let tx, result, failure;
    try {
      tx = db.transaction(STORE, mode, { durability: 'strict' });
      tx.oncomplete = () => resolve(result);
      tx.onerror = event => { failure ??= event.target.error; };
      tx.onabort = () => reject(storageError(failure ?? tx.error ?? { name: 'AbortError' }));
      const store = tx.objectStore(STORE);
      const request = store.get(worldId);
      request.onsuccess = () => {
        try { result = update(request.result, store); }
        catch (error) {
          failure = error;
          tx.abort();
        }
      };
    } catch (error) { reject(storageError(error)); }
  });
}

export async function openSaveStore({ name = 'kingdom-saves', validateWorld, indexedDB } = {}) {
  check(typeof validateWorld === 'function', 'A world validator is required.');
  const db = await new Promise((resolve, reject) => {
    let blocked = false;
    try {
      // Accessing IndexedDB itself can throw in a restricted browser context.
      const factory = indexedDB === undefined ? globalThis.indexedDB : indexedDB;
      const request = factory.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onerror = () => reject(storageError(request.error));
      request.onblocked = () => {
        blocked = true;
        reject(new SaveError('STORAGE', 'A different tab has the save database open.'));
      };
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) return db.close();
        db.onversionchange = () => db.close();
        resolve(db);
      };
    } catch (error) { reject(storageError(error)); }
  });

  return {
    close() { db.close(); },
    async load(worldId) {
      check(validId(worldId), 'Specify a world identity.');
      return transaction(db, worldId, 'readonly', row => readSlot(row, worldId, validateWorld));
    },
    // Omit expectedToken for a new world. Existing worlds require the token
    // returned by the last successful load or save, including after recovery.
    async save(world, { expectedToken = null } = {}) {
      const current = encodeSave(world, validateWorld);
      const snapshot = immutable(JSON.parse(current).world); // caller may continue playing during the write
      const { worldId } = snapshot;
      return transaction(db, worldId, 'readwrite', (row, store) => {
        const before = readSlot(row, worldId, validateWorld);
        if (expectedToken !== (before?.token ?? null) || (before && !extendsHistory(before.world, snapshot))) {
          throw new SaveError('CONFLICT', 'The saved world changed or belongs to another branch.');
        }
        // An unchanged revision can have a different property order. Avoid
        // replacing the actual rollback point with a second copy of this state.
        if (before && !before.recovered && before.world.revision === snapshot.revision
          && JSON.parse(row.current).formatVersion === SAVE_FORMAT) return before;
        const previous = before ? (before.recovered ? row.previous : row.current) : null;
        const token = crypto.getRandomValues(new Uint32Array(4)).join('-');
        store.put({ current, previous, token }, worldId);
        return { world: snapshot, token, recovered: false };
      });
    },
  };
}
