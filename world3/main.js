/* ============================================================================
   world3/main.js — Ashgrove, wearing the Observatory shell
   ---------------------------------------------------------------------------
   The town under town/ is adapted from the ashgrove-npc-online repo,
   guards and all (run `node tools/layers.js` from town/ and it still passes).
   Nothing in here edits it. This file is the seam:

     - the shell owns input, identity, character, settings, phone, transport
     - the town owns geometry, physics, NPCs and the simulation
     - peers are drawn by borrowing the town's own draw call

   WHAT IS SHARED TODAY, stated exactly:
   The town is derived from a fixed seed ("ashgrove-001" / townSeed 20260804,
   town/render/main.js), so the 49 founding buildings, the 12 residents, their
   homes, jobs and daily routes are byte-identical for every player already.
   Live players see each other move in real time. What is NOT yet shared is
   GROWTH -- buildings raised after founding, and the day counter -- which
   still lives in each browser's localStorage. public.world3_world exists to
   hold it; wiring the storage adapter to it is the next step, and until that
   lands two players who have been away different lengths of time can see a
   different number of houses.
   ========================================================================== */
(function () {
"use strict";
if (window.__HB_CLERK_REPLAY__) return;  // a still view never joins the multiplayer room

const T = window.TOWN;
if (!T) { console.warn("world3: the town did not load"); return; }

const canvas = document.getElementById("gl");

/* ------------------------------------------------------------------------ *
   2. Peer avatars. town/render/npcs.js receives the renderer's private
   drawMesh and setModel as ARGUMENTS (N.draw(drawMesh, setModelLike, ...)),
   so wrapping that one function gets peers drawn by the same pipeline as the
   NPCs -- same shader, same frustum, same material system. No fork needed.
 * ------------------------------------------------------------------------ */
const peers = new Map();          // id -> { meshes, x, y, z, yaw, name, ... }
let latestPeers = [];

const HIP = 0.74;
function buildAvatar(appearance) {
  const a = appearance || {};
  const fab = T.Mats.fabric, paint = T.Mats.paint;
  const shirt = hex(a.shirt || "#4fa3ff"), skin = hex(a.skin || "#e0b48c");
  const hair = hex(a.hair || "#5a3a22"), pants = hex(a.pants || "#3a4654");
  const w = a.build === "broad" ? 1.12 : a.build === "slim" ? 0.9 : 1;

  /* Same box grammar and the same +Z facing as the town's own people
     (town/render/npcs.js) -- the hair plate sits at negative z so the face
     points along travel. */
  const body = new T.Builder();
  body.box(-0.20 * w, 0.82, -0.12, 0.40 * w, 0.54, 0.24, fab, { tint: shirt });
  body.box(-0.30 * w, 0.86, -0.07, 0.10, 0.46, 0.14, fab, { tint: shirt });
  body.box( 0.20 * w, 0.86, -0.07, 0.10, 0.46, 0.14, fab, { tint: shirt });
  body.box(-0.115, 1.38, -0.105, 0.23, 0.25, 0.21, paint, { tint: skin });
  body.box(-0.125, 1.60, -0.115, 0.25, 0.08, 0.23, paint, { tint: hair });
  body.box(-0.125, 1.44, -0.115, 0.25, 0.18, 0.03, paint, { tint: hair });

  const legL = new T.Builder();
  legL.box(-0.19 * w, -HIP, -0.09, 0.16, HIP, 0.18, fab, { tint: pants });
  const legR = new T.Builder();
  legR.box(0.03 * w, -HIP, -0.09, 0.16, HIP, 0.18, fab, { tint: pants });

  return { body: body.build(), legL: legL.build(), legR: legR.build() };
}

function hex(s) {
  const n = parseInt(String(s).replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function syncPeerMeshes(list) {
  const live = new Set();
  for (const p of list) {
    live.add(p.id);
    let e = peers.get(p.id);
    const look = JSON.stringify(p.appearance || {});
    if (!e || e.look !== look) {
      if (e) freeAvatar(e);
      e = Object.assign({ look, phase: 0, amp: 0, px: p.x, pz: p.z }, buildAvatar(p.appearance));
      peers.set(p.id, e);
    }
    const moved = Math.hypot(p.x - e.px, p.z - e.pz);
    e.phase += moved * 2.6;
    e.amp += ((moved > 0.004 ? 1 : 0) - e.amp) * 0.18;
    e.px = p.x; e.pz = p.z;
    e.x = p.x; e.y = p.y; e.z = p.z; e.yaw = p.yaw; e.name = p.name;
  }
  for (const [id, e] of peers) if (!live.has(id)) { freeAvatar(e); peers.delete(id); }
}

function freeAvatar(e) {
  for (const k of ["body", "legL", "legR"]) if (e[k] && e[k].free) e[k].free();
}

const mBody = new Float32Array(16), mPart = new Float32Array(16);
function setM(m, x, y, z, yaw, fallback) { return fallback(m, x, y, z, yaw); }

const originalDraw = T.Npcs && T.Npcs.draw;
if (T.Npcs) {
  T.Npcs.draw = function (drawMesh, setModelLike, planes, ex, ez) {
    if (originalDraw) originalDraw.call(T.Npcs, drawMesh, setModelLike, planes, ex, ez);
    syncPeerMeshes(latestPeers);
    for (const e of peers.values()) {
      if (e.x === undefined) continue;
      /* the town's floor, so a peer stands on porches and steps like the
         local player does rather than sinking to terrain height */
      const gy = T.Player.floorAt(e.x, e.z, 1e5);
      const bob = Math.sin(e.phase * 2) * 0.02 * e.amp;
      drawMesh(e.body, setM(mBody, e.x, gy + bob, e.z, e.yaw, setModelLike), false);
      const sw = Math.sin(e.phase) * 0.09 * e.amp;
      const fx = Math.sin(e.yaw) * sw, fz = Math.cos(e.yaw) * sw;
      drawMesh(e.legL, setM(mPart, e.x + fx, gy + HIP, e.z + fz, e.yaw, setModelLike), false);
      drawMesh(e.legR, setM(mPart, e.x - fx, gy + HIP, e.z - fz, e.yaw, setModelLike), false);
    }
  };
}

/* ------------------------------------------------------------------------ *
   3. Mount the shell and wire it to the town.
 * ------------------------------------------------------------------------ */
const shell = window.HBShell.mount({
  world: "world3",
  worldLabel: "Ashgrove",
  gateUrl: "/world3/gate/",
  chrome: "clean",   // Jaron 11/5: a clean screen. Only the gear, the map button, and the door prompt when you're at one.
  input: false,      // walking + looking come from the shared invisible stick below (/hb-thumbstick.js), as in World 2

  getState() {
    const P = T.Player;
    if (!P || !P.pos) return null;
    return {
      x: P.pos[0], y: P.pos[1], z: P.pos[2],
      yaw: P.yaw, pitch: P.pitch,
      stance: P.sprint ? "run" : "stand",
      place: placeName(),
    };
  },

  onPeers(list) {
    latestPeers = list;
  },

  onMove({ x, y }) {
    const P = T.Player;
    if (!P) return;
    P.move[0] = x;
    P.move[1] = -y;
    P.sprint = Math.hypot(x, y) > 0.92;
  },

  onLook(dx, dy) {
    const P = T.Player, S = T.Settings || {};
    if (!P) return;
    const k = 0.0060 * (shell.settings.sensitivity || S.sens || 1);
    const inv = shell.settings.invertY ? -1 : 1;
    P.yaw -= dx * k;
    P.pitch = T.clamp(P.pitch - dy * k * inv, -1.52, 1.52);
  },

  onAction(name, source) {
    const P = T.Player;
    if (!P) return;
    /* E on a keyboard: the town's own key handler (town/render/player.js)
       already swung the door on this same keypress. Using it again here shut
       it straight back (11/5 fix: E at a house door did nothing on desktop). */
    if (source === "key" && name === "use" && P.nearDoor) return;
    if (source === "key" && name === "jump") return;   // the town reads Space itself
    if (name === "use") {
      /* One offer at a time, in this order: the door under your hand, then
         whatever the building you are standing in leads to, then the person
         you are facing. */
      if (P.nearDoor) P.useDoor();
      else if (T.Destinations && T.Destinations.use(shell)) { /* handled */ }
      else if (T.Npcs && T.Npcs.promptAction) T.Npcs.interact();
      else P.useDoor();
    } else if (name === "jump") {
      P.keys.Space = true;
      setTimeout(() => { P.keys.Space = false; }, 90);
    } else if (name === "duck-down") {
      P.keys.ShiftLeft = true;
    } else if (name === "duck-up") {
      P.keys.ShiftLeft = false;
    }
  },

  onSettings(s) {
    document.body.classList.toggle("dev", !!s.dev);
    if (!s.dev) {
      if (T.Edit && T.Edit.on) T.Edit.toggle(false);
      if (T.Debug) T.Debug.on = false;
      if (T.Tour && T.Tour.on) T.Tour.stop();
      if (T.Cam && T.Cam.mode !== "fps") T.Cam.exit();
      if (T.Player) T.Player.noclip = false;
    }
    if (T.Settings) {
      T.Settings.sens = s.sensitivity;
      T.Settings.invertY = s.invertY;
    }
  },
});

/* ------------------------------------------------------------------------ *
   3a. Walking: the shared invisible floating thumbstick (/hb-thumbstick.js),
   the same one World 2 uses. Nothing on screen until a thumb lands on the
   left half; the stick appears under it and is gone on release. The right
   half drags the view, both at once. Mouse: drag looks. A tap never walks.
   Desktop keys (WASD / arrows, Shift runs, Space jumps, E uses) stay the
   town's own (town/render/player.js).
 * ------------------------------------------------------------------------ */
let stick = null, stickWas = false;
function inputAllowed() {
  if (!T.Player || !T.Player.pos) return false;
  const load = document.getElementById("load");
  if (load && getComputedStyle(load).display !== "none" && +getComputedStyle(load).opacity > 0.05) return false;
  if (shell.isPanelOpen && shell.isPanelOpen()) return false;
  if (T.PlaceMap && T.PlaceMap.isOpen) return false;
  if (T.Destinations && T.Destinations.open) return false;
  if (document.body.classList.contains("orbiting") || (T.Edit && T.Edit.on) || (T.Tour && T.Tour.on)) return false;
  if (T.Cam && T.Cam.mode && T.Cam.mode !== "fps") return false;
  return true;
}
import("/hb-thumbstick.js?v=2026-11-05b").then(({ createThumbstick }) => {
  stick = createThumbstick(canvas, {
    enabled: inputAllowed,
    onLook(dx, dy, kind) {
      const P = T.Player; if (!P) return;
      const sens = shell.settings.sensitivity || 1, inv = shell.settings.invertY ? -1 : 1;
      const k = kind === "mouse" ? 0.0024 * sens : 0.0132 * sens;   // touch: same feel as before (2.2 x 0.006)
      P.yaw -= dx * k;
      P.pitch = T.clamp(P.pitch - dy * k * inv, -1.52, 1.52);
    },
    onTap() { /* tapping the ground never walks; doors are used from the prompt (tap it) or E */ },
  });
  T.Stick = stick;
}).catch((e) => console.error("world3: the thumbstick did not load", e));

/* The town reads its keys every frame (P.readKeys). While a thumb is on the
   stick, the stick drives instead; when it lifts, movement stops at once. */
const originalReadKeys = T.Player.readKeys;
T.Player.readKeys = function () {
  const P = T.Player;
  if (stick && stick.active) {
    P.move[0] = stick.x; P.move[1] = stick.y; P.sprint = stick.running;
    stickWas = true; return;
  }
  if (stickWas) { P.move[0] = P.move[1] = 0; P.sprint = false; stickWas = false; }
  return originalReadKeys.call(P);
};

/* ------------------------------------------------------------------------ *
   3b. Doors are shared.
   Jaron and Lillith found this together: she opened a door and he did not see
   it move. Door state lived entirely in each browser, so two people standing
   in one hallway saw different houses. Every door already carries a stable
   unique id (B01-L0-D02 and friends, 325 of them), so the id is all that has
   to travel.

   Deliberately NOT persisted. A door is the most ephemeral thing in the town
   and writing 325 rows to keep it would buy nothing; a late arrival instead
   asks whoever is already here what is currently open. If nobody is here,
   there is nobody to disagree with.
 * ------------------------------------------------------------------------ */
const W = T.World;

/* The town boots asynchronously, so W.doors is still empty when this file
   runs — an index built here would be permanently blank. It is also rebuilt
   whenever the town regrows. So the index is lazy and re-derived whenever the
   door count changes. */
let doorsById = null, doorIndexSize = -1;
function doorIndex() {
  if (doorIndexSize !== W.doors.length) {
    doorsById = new Map();
    for (const d of W.doors) doorsById.set(d.id, d);
    doorIndexSize = W.doors.length;
  }
  return doorsById;
}

function setDoor(id, open) {
  const d = doorIndex().get(id);
  if (!d) return false;
  d.target = open ? 1 : 0;      // animateDoors eases it and flips the collider
  return true;
}

/* our own toggles go out */
const originalUseDoor = T.Player.useDoor;
T.Player.useDoor = function () {
  const d = T.Player.nearDoor;
  const handled = originalUseDoor.call(T.Player);
  if (handled && d) shell.send("door", { door: d.id, open: d.target > 0.5 });
  return handled;
};

T.Shell = shell;   // the place map opens the phone (post office, diner) through this
shell.on("door", (msg) => setDoor(msg.door, msg.open));

/* a late arrival asks the room what is already open */
shell.on("door-sync-request", () => {
  const open = [];
  for (const d of W.doors) if (d.target > 0.5) open.push(d.id);
  shell.send("door-sync", { open });
});

let doorSyncApplied = false;
shell.on("door-sync", (msg) => {
  if (doorSyncApplied || !Array.isArray(msg.open)) return;
  /* Only count it as applied once a door actually moved. The answer can beat
     the town: the socket is up in a second or two while Town.build takes two
     to four, so an early reply would otherwise be marked handled and thrown
     away against an empty world — the late arrival would stand in a hallway
     seeing closed doors everyone else sees open. */
  let applied = 0;
  for (const id of msg.open) if (setDoor(id, true)) applied++;
  if (applied > 0 || msg.open.length === 0) doorSyncApplied = true;
});

/* Ask only when we can both send AND receive usefully — socket up and the
   town actually built. */
(function askForDoors(tries) {
  if (tries <= 0 || doorSyncApplied) return;
  const ready = W.doors.length > 0 && shell.send("door-sync-request", {});
  setTimeout(() => askForDoors(tries - 1), ready ? 1500 : 700);
})(20);

/* ------------------------------------------------------------------------ *
   3c. Editing is a PLAYER feature, and it is shared.
   Jaron's reason, which is the right one: rather than someone hunting down
   every prop that blocks a doorway, whoever finds one moves it and it stays
   moved for everybody. Later the same mechanism lets people furnish their own
   houses.

   The town already has all of this (town/render/edit.js): point at a piece of
   furniture, drag it, spin it, hide it. What it lacked was an audience — edits
   went to this browser's localStorage and nobody else ever saw them.

   Edits travel as DELTAS FROM THE ITEM'S HOME POSITION keyed by its permanent
   asset id (B22-L0-R03-F02), which is why they survive the town being
   regenerated, regrown, or reseeded. Nothing here stores coordinates.
 * ------------------------------------------------------------------------ */
const editApplying = { on: false };     // guard so applying a peer's edit does not echo
let lastSentEdits = {};

function currentEdits() {
  const out = {};
  for (const it of W.items) {
    const dx = it.x - it.home.x, dz = it.z - it.home.z, dr = it.yaw - it.home.yaw;
    if (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4 && Math.abs(dr) < 1e-4 && !it.deleted) continue;
    out[it.id] = { dx: +dx.toFixed(4), dz: +dz.toFixed(4), dr: +dr.toFixed(4), del: !!it.deleted };
  }
  return out;
}

function applyEdit(id, d) {
  const it = W.items.find((x) => x.id === id);
  if (!it) return false;
  it.x = it.home.x + (d.dx || 0);
  it.z = it.home.z + (d.dz || 0);
  it.yaw = it.home.yaw + (d.dr || 0);
  it.deleted = !!d.del;
  W.syncItem(it);                        // moves the collider and the mesh together
  return true;
}

/* Our own edits go out. E.save() is the town's own "something changed" moment,
   so wrapping it catches every path — drag, rotate, nudge, hide, reset — with
   no changes inside town/. Only the entries that actually differ are sent. */
const originalEditSave = T.Edit && T.Edit.save;
if (T.Edit && originalEditSave) {
  T.Edit.save = function () {
    originalEditSave.call(T.Edit);
    if (editApplying.on) return;
    const now = currentEdits();
    const changed = {};
    for (const id in now) {
      const a = now[id], b = lastSentEdits[id];
      if (!b || a.dx !== b.dx || a.dz !== b.dz || a.dr !== b.dr || a.del !== b.del) changed[id] = a;
    }
    for (const id in lastSentEdits) if (!(id in now)) changed[id] = { dx: 0, dz: 0, dr: 0, del: false };
    lastSentEdits = now;
    if (!Object.keys(changed).length) return;
    shell.send("edit", { edits: changed });                 // everyone here, now
    for (const id in changed) void persistEdit(id, changed[id]);   // and everyone later
  };
}

shell.on("edit", (msg) => {
  if (!msg.edits) return;
  editApplying.on = true;
  try { for (const id in msg.edits) applyEdit(id, msg.edits[id]); }
  finally { editApplying.on = false; }
});

/* Late arrivals ask the room what has been moved, exactly as they do for
   doors. Once world3_edits is applied this becomes a read from the table and
   the peer answer becomes the fallback rather than the source. */
shell.on("edit-sync-request", () => {
  const now = currentEdits();
  if (Object.keys(now).length) shell.send("edit-sync", { edits: now });
});

let editSyncApplied = false;
shell.on("edit-sync", (msg) => {
  if (editSyncApplied || !msg.edits) return;
  editApplying.on = true;
  let applied = 0;
  try { for (const id in msg.edits) if (applyEdit(id, msg.edits[id])) applied++; }
  finally { editApplying.on = false; }
  if (applied > 0) { editSyncApplied = true; lastSentEdits = currentEdits(); }
});

(function askForEdits(tries) {
  if (tries <= 0 || editSyncApplied) return;
  const ready = W.items.length > 0 && shell.send("edit-sync-request", {});
  setTimeout(() => askForEdits(tries - 1), ready ? 1500 : 700);
})(20);

/* Persistence. Peer sync makes an edit outlive the moment; the table makes it
   outlive everyone leaving. Both paths are guarded so the world plays exactly
   the same before supabase/world3-edits-APPLY-ME.sql has been applied — the
   reads simply come back empty and the writes quietly fail. */
async function loadEditsFromServer() {
  if (!shell.supa) return;
  try {
    const { data, error } = await shell.supa
      .from("world3_edits").select("asset_id,dx,dz,dr,hidden");
    if (error || !data || !data.length) return;
    editApplying.on = true;
    let n = 0;
    try {
      for (const row of data) {
        if (applyEdit(row.asset_id, { dx: row.dx, dz: row.dz, dr: row.dr, del: row.hidden })) n++;
      }
    } finally { editApplying.on = false; }
    if (n) {
      editSyncApplied = true;            // the table beats a peer's answer
      lastSentEdits = currentEdits();
      console.log("%cWORLD3", "color:#8fd0ff;font-weight:bold", `${n} saved edit(s) restored`);
    }
  } catch (_) { /* table not applied yet */ }
}

async function persistEdit(id, d) {
  if (!shell.supa || !shell.session) return;   // guests may move things live, not save them
  try {
    await shell.supa.rpc("world3_move_asset", {
      p_asset_id: id, p_dx: d.dx || 0, p_dz: d.dz || 0, p_dr: d.dr || 0, p_hidden: !!d.del,
    });
  } catch (_) { /* not applied yet */ }
}

/* wait for the town to exist, then for the socket, then read the table */
(function tryLoadEdits(tries) {
  if (tries <= 0) return;
  if (W.items.length > 0 && shell.supa) { void loadEditsFromServer(); return; }
  setTimeout(() => tryLoadEdits(tries - 1), 700);
})(20);

/* The phone is where a player looks for tools — not the HUD, and not behind
   the developer flag, which is for inspect/orbit/tour. */
if (T.Edit) {
  shell.addApp({
    id: "edit", glyph: "✥", label: "Edit",
    onOpen() {
      if (!document.body.classList.contains("dev")) return;
      T.Edit.toggle(!T.Edit.on);
      shell.setPrompt(T.Edit.on
        ? "Edit mode — point at furniture, drag to move. Open the phone again to stop."
        : null);
    },
  });
}

/* ------------------------------------------------------------------------ *
   4. The shell's chips and prompt, fed from the town every frame.
 * ------------------------------------------------------------------------ */
function placeName() {
  const P = T.Player;
  if (!P) return "Ashgrove";
  if (P.building && P.building.id) return P.building.id;
  return "Ashgrove";
}

let last = performance.now();
function pump(now) {
  requestAnimationFrame(pump);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  shell.frame(dt);
  shell.setPlace(placeName());

  /* one offer at a time, same precedence the action key uses */
  const P = T.Player;
  let text = null;
  if (P && P.nearDoor) text = "Open the door";
  else {
    const dest = T.Destinations && T.Destinations.here();
    if (dest) text = dest.verb;
    else if (T.Npcs && T.Npcs.prompt) text = String(T.Npcs.prompt).replace(/<[^>]*>/g, "");
  }
  shell.setPrompt(text);
}
requestAnimationFrame(pump);

/* ------------------------------------------------------------------------ *
   5. Announce the shared town row, so the seed and the day this browser is
   on are visible to everyone -- the read half of world3_world. Founding is
   idempotent; a second player's call returns the existing row untouched.
 * ------------------------------------------------------------------------ */
async function announceTown() {
  if (!shell.supa || !shell.session) return;
  try {
    const { data } = await shell.supa.from("world3_world").select("day,digest,seed").eq("id", "main").maybeSingle();
    if (!data) {
      await shell.supa.rpc("world3_found", {
        p_seed: "ashgrove-001", p_town_seed: "20260804",
        p_founding: [], p_sim_snapshot: null, p_digest: "",
      });
    }
  } catch (_) {
    /* The write-path functions may not be applied yet (see
       supabase/world3-shared-town-v0.sql). The world is fully playable
       without them; only cross-player growth sync waits on it. */
  }
}
setTimeout(() => void announceTown(), 4000);

/* Diagnostics. Peers live in a closure so nothing can accidentally mutate
   them; this is a read-only window for the console and for tests. */
window.__world3 = {
  get peers() {
    return [...peers.entries()].map(([id, e]) => ({
      id, name: e.name,
      at: e.x === undefined ? null : [+e.x.toFixed(1), +e.z.toFixed(1)],
      floor: e.x === undefined ? null : +T.Player.floorAt(e.x, e.z, 1e5).toFixed(2),
      hasMesh: !!(e.body && e.legL && e.legR),
      striding: +e.amp.toFixed(2),
    }));
  },
  get incoming() { return latestPeers.length; },
};

console.log("%cWORLD3", "color:#8fd0ff;font-weight:bold",
  "Ashgrove mounted on the Observatory shell");
})();
