// Dressing for written scenes ("make anything"): the writer says WHAT is there, this decides how it is lit and what it is made of.
// It only fills in what a scene did not ask for itself, and it does nothing to a scene that already has a `look`.
//   dressScene(scene, words)  -> the same scene object, changed in place, with `scene.dressed = [plain notes]`
// Surfaces: every `look` word gets ONE hand-picked Poly Haven CC0 surface (looked at by eye, 2026-12-25) instead of the first name that matches;
// `avg` is that picture's average colour in linear light, so a "blue" wall comes out blue and not blue times brown.
const PH = 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/';
const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// kind: paint = comes out in the colour the writer gave; own = keeps the picture's own colour and leans toward the writer's
// lum: how bright this stuff really is (share of light it reflects)
const S = {
  plaster:      { id: 'painted_plaster_wall', avg: [0.405, 0.364, 0.349], kind: 'paint', lum: [0.05, 0.62], uv: [0.3, 0.6], add: { patches: 0.2, roughness: 0.85 } },
  wood:         { id: 'wood_floor', avg: [0.217, 0.117, 0.055], kind: 'paint', spread: 2.6, lum: [0.03, 0.28], uv: [0.6, 1], add: { patches: 0.25, vary: 0.35, wear: 0.35, wearColor: [0.5, 0.36, 0.22], dirt: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.3 } },
  'wood floor': { id: 'wood_floor', avg: [0.217, 0.117, 0.055], kind: 'paint', lum: [0.05, 0.3], uv: [0.4, 0.6], add: { patches: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.28 } },
  'wood deck':  { id: 'brown_planks_08', avg: [0.285, 0.197, 0.119], kind: 'own', gain: 0.85, uv: [0.4, 0.7], add: { patches: 0.3 } },
  metal:        { id: 'metal_plate_02', avg: null, kind: 'plain', lum: [0.2, 0.75], uv: [0.6, 1.2], maps: ['rough'], add: { metallic: 0.95, wear: 0.4, wearColor: [0.75, 0.74, 0.72], wearRoughness: 0.25, dirt: 0.3 } },
  concrete:     { id: 'brushed_concrete_2', avg: [0.178, 0.141, 0.101], kind: 'paint', lum: [0.1, 0.36], uv: [0.25, 0.45], add: { patches: 0.45, dirt: 0.4, wear: 0.25, wearColor: [0.55, 0.53, 0.5] } },
  asphalt:      { id: 'asphalt_04', avg: [0.237, 0.221, 0.21], kind: 'paint', lum: [0.04, 0.12], uv: [0.3, 0.6], add: { patches: 0.6, roughness: 0.9 } },
  brick:        { id: 'brick_wall_001', avg: [0.138, 0.076, 0.05], diff: 'diffuse', kind: 'own', gain: 1.5, uv: [0.4, 0.7], add: { patches: 0.3 } },
  grass:        { id: 'grass_ground', avg: [0.156, 0.117, 0.048], kind: 'paint', lum: [0.05, 0.12], uv: [0.3, 0.6], add: { patches: 0.7, roughness: 0.95 } },
  gravel:       { id: 'clean_pebbles', avg: [0.296, 0.245, 0.206], kind: 'own', gain: 0.8, uv: [0.5, 1], add: { patches: 0.4 } },
  tiles:        { id: 'brown_floor_tiles', avg: [0.253, 0.159, 0.089], kind: 'paint', spread: 2.4, lum: [0.05, 0.42], uv: [0.5, 0.9], add: { patches: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.12 } },
  sand:         { id: 'coast_sand_01', avg: [0.224, 0.171, 0.108], kind: 'own', gain: 1.6, uv: [0.3, 0.6], add: { patches: 0.4 } },
  mud:          { id: 'brown_mud', avg: [0.113, 0.095, 0.072], kind: 'own', gain: 0.9, uv: [0.3, 0.6], add: { patches: 0.5 } },
  cobble:       { id: 'cobblestone_05', avg: [0.199, 0.168, 0.112], kind: 'own', gain: 0.9, uv: [0.4, 0.8], add: { patches: 0.35 } },
  snow:         { id: 'snow_02', avg: [0.376, 0.376, 0.386], kind: 'paint', lum: [0.6, 0.82], uv: [0.25, 0.5], add: { patches: 0.15 } },
  marble:       { id: null, avg: null, kind: 'plain', lum: [0.03, 0.72], add: { roughness: 0.18, patches: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.05 } },
  rust:         { id: 'rust_coarse_01', avg: [0.127, 0.043, 0.015], kind: 'own', gain: 1.2, uv: [0.5, 1], add: { patches: 0.4 } },
  leather:      { id: 'leather_white', avg: [0.301, 0.288, 0.214], kind: 'paint', lum: [0.02, 0.5], uv: [1, 2], add: { clearcoat: 0.25, clearcoatRoughness: 0.35, wear: 0.3, wearColor: [0.45, 0.33, 0.22] } },
  fabric:       { id: 'caban', avg: null, kind: 'plain', lum: [0.02, 0.6], uv: [2, 4], maps: ['nor_gl', 'rough'], add: { sheen: 0.4, roughness: 0.9, patches: 0.15 } },
  stone:        { id: 'castle_brick_01', avg: [0.257, 0.198, 0.125], kind: 'own', gain: 0.8, uv: [0.4, 0.7], add: { patches: 0.35 } },
  rock:         { id: 'rock_01', avg: [0.18, 0.147, 0.111], kind: 'own', gain: 1, uv: [0.5, 1.2], add: { patches: 0.45 } },
};
// what the writer's own word list used to attach for each word; only these are swapped, a picture the writer chose by name stays
const OLD = { concrete: 'concrete', asphalt: 'asphalt_01', brick: 'brick_4', wood: 'wood_cabinet_worn_long', metal: 'metal_grate_rusty', grass: 'grass_concrete_pavement', gravel: 'gravel', plaster: 'plaster_brick_01', tiles: 'stone_embedded_tiles', sand: 'sand_01', mud: 'mud_cracked_dry_03', cobble: 'cobblestone_01', snow: 'snow_01', marble: 'marble_01', rust: 'rust_coarse_01', leather: 'leather_white', fabric: 'fabric_leather_01', stone: 'stone_block_wall' };

function surface(m, s) {
  const given = Array.isArray(m.baseColor) && m.baseColor.length === 3 ? m.baseColor.map((v) => clamp(+v || 0, 0.005, 1)) : [0.7, 0.7, 0.7], L = lum(given);
  let c = given; if (s.lum) { const k = clamp(L, s.lum[0], s.lum[1]) / L; c = given.map((v) => Math.min(0.92, v * k)); }
  if (s.kind === 'own') { const hue = given.map((v) => clamp(v / L, 0.5, 1.7)); c = hue.map((h) => s.gain * (0.65 + 0.35 * h)); }
  else if (s.avg) { c = c.map((v, i) => clamp(v / s.avg[i], 0.05, 6)); const top = Math.max(...c); c = c.map((v) => Math.max(v, top / (s.spread ?? 4))); const lo = Math.min(...c); if (top / lo > (s.spread ?? 4)) c = c.map((v) => Math.min(v, lo * (s.spread ?? 4))); }
  m.baseColor = c.map((v) => +v.toFixed(4)); for (const k of ['baseColorTexture', 'normalTexture', 'roughnessTexture', 'metallicRoughnessTexture']) delete m[k];
  const maps = s.maps || ['diff', 'nor_gl', 'rough'];
  if (s.id) { const u = (k) => PH + s.id + '/' + s.id + '_' + k + '_1k.jpg'; if (maps.includes('diff')) m.baseColorTexture = u(s.diff || 'diff'); if (maps.includes('nor_gl')) m.normalTexture = u('nor_gl'); if (maps.includes('rough')) m.roughnessTexture = u('rough'); }
  if (s.uv) m.uvScale = clamp(m.uvScale ?? s.uv[0], s.uv[0], s.uv[1]);
  for (const [k, v] of Object.entries(s.add || {})) if (m[k] === undefined || k === 'roughness' || (k === 'metallic' && m[k] < 0.5)) m[k] = v;
}

export function dressScene(scene, words = '') {
  if (!scene || scene.look || scene.dressed) return scene;
  const notes = [], text = (words + ' ' + (scene.description || '')).toLowerCase(), objs = scene.objects || [], mats = scene.materials || {};
  const room = objs.find((o) => o.type === 'room'), has = (re) => re.test(text);

  // 1. what things are made of
  const usedBy = {}; for (const o of objs) for (const n of [o.material, ...Object.values(o.materials || {})]) if (typeof n === 'string') (usedBy[n] = usedBy[n] || []).push(o);
  for (const [name, m] of Object.entries(mats)) {
    let word = String(m.look || '').toLowerCase().trim(); if (!S[word] || m.transmission > 0.3) continue;
    const pic = m.baseColorTexture || '', old = !pic || pic.includes('/' + OLD[word] + '/'); if (!old) continue;
    const us = usedBy[name] || [], flat = us.length && us.every((o) => /plane|heightfield/.test(o.type)), floor = room && room.materials?.floor === name;
    if (word === 'wood') word = floor ? 'wood floor' : flat ? 'wood deck' : 'wood';
    if (word === 'stone' && us.some((o) => o.type === 'rock')) word = 'rock';
    const leaves = us.some((o) => o.type === 'tree' && o.materials?.leaves === name), bark = us.some((o) => o.type === 'tree' && o.materials?.bark === name);
    if (leaves) { for (const k of ['baseColorTexture', 'normalTexture', 'roughnessTexture']) delete m[k]; m.thin = 0.3; m.patches = 0.6; m.roughness = 0.75; continue; }
    if (bark) { m.patches = 0.4; continue; }
    surface(m, S[word]); for (const r of scene.report || []) if (r.object === name && /^polyhaven:/.test(r.source || '')) { r.source = S[word].id ? 'polyhaven:' + S[word].id : 'procedural:' + word; r.note = `${word} surface, matched to the colour asked for`; }
  }
  // 2. real edges, and walls whose picture runs at true size
  for (const o of objs) {
    if (o.type === 'box' && !o.bevel) { const s = Math.min(...(o.size || [1, 1, 1])); o.bevel = +clamp(s * 0.06, 0.0008, 0.012).toFixed(4); }
    if (o.type === 'room') o.trueSize = true;
    if (o.type === 'model' && o.kenneyId && !o.surface) o.surface = /car-kit|vehicle/.test(o.kenneyId) ? { roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.06, shade: 0.8 } : { roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.35, shade: 0.7 };
  }
  // 3. a room gets the woodwork a real one has
  if (room && !objs.some((o) => /skirt|baseboard/i.test(o.name || ''))) {
    const [cx, cy, cz] = room.position || [0, 0, 0], w = room.width ?? 4, d = room.depth ?? 4, h = room.height ?? 2.7; mats._trim = { baseColor: [0.62, 0.6, 0.56], roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.25, dirt: 0.35, wear: 0.15, wearColor: [0.5, 0.42, 0.32] };
    const bar = (name, position, size) => objs.push({ name, type: 'box', material: '_trim', size, position, rotation: [0, 0, 0], scale: [1, 1, 1], bevel: 0.004, rest: false }); const t = 0.018, k = 0.1;
    bar('skirting back', [cx, cy + k / 2, cz - d / 2 + t / 2], [w, k, t]); bar('skirting front', [cx, cy + k / 2, cz + d / 2 - t / 2], [w, k, t]); bar('skirting right', [cx + w / 2 - t / 2, cy + k / 2, cz], [t, k, d]); bar('skirting left', [cx - w / 2 + t / 2, cy + k / 2, cz], [t, k, d]);
    if (room.window) { const { y0 = 0.9, y1 = 2.2, z0 = -0.6, z1 = 0.6 } = room.window, x = cx - w / 2, zc = cz + (z0 + z1) / 2, yc = cy + (y0 + y1) / 2, W = z1 - z0, H = y1 - y0, f = 0.07;
      for (const [n, p, s] of [['left', [x + 0.005, yc, cz + z0 - f / 2 + 0.01], [0.03, H + 2 * f, f]], ['right', [x + 0.005, yc, cz + z1 + f / 2 - 0.01], [0.03, H + 2 * f, f]], ['top', [x + 0.005, cy + y1 + f / 2 - 0.01, zc], [0.034, f, W + 2 * f]], ['sill', [x + 0.05, cy + y0 - 0.012, zc], [0.16, 0.03, W + 2 * f + 0.06]]]) bar('window ' + n, p, s);
      const nz = Math.max(1, Math.round(W / 0.75)), ny = H > 0.9 ? 2 : 1; for (let i = 1; i < nz; i++) bar('window bar v' + i, [x - 0.05, yc, cz + z0 + (W * i) / nz], [0.045, H, 0.035]); for (let i = 1; i < ny; i++) bar('window bar h' + i, [x - 0.05, cy + y0 + H * 0.55, zc], [0.04, 0.03, W]); }
    notes.push('skirting boards' + (room.window ? ' and a real window frame' : ''));
  }
  // 4. light, air and developing
  const night = room && has(/\b(night|midnight|evening|after dark)\b/), sunny = has(/\b(sun|sunny|sunlight|sunlit|morning|afternoon|golden|dawn|sunset|window ?light)\b/), misty = has(/\b(mist|misty|fog|foggy|haze|hazy|steam|steamy|smoky|smoke)\b/), dusty = has(/\b(dust|dusty|attic|barn|workshop|old|abandoned|sunbeam|sun ?rays?)\b/), look = { lightPick: true, roughMetal: true, expose: room ? { target: 0.24, bright: 1.3, sky: 3.2 } : { target: 0.34, bright: 2.0, sky: 4.8 }, finish: { curve: 'agx', contrast: room ? 1.35 : 1.5, saturation: room ? 1.25 : 1.3, glow: 0.04, falloff: 0.16, grain: 0.01 } };
  // air costs about as much time as the picture itself, so a plain room goes without
  if (night && scene.environment && !/night|moon|star/.test(scene.environment.hdriId || '')) { scene.environment.intensity = (scene.environment.intensity ?? 1) * 0.06; notes.push('night outside the window'); }
  if (room && (misty || dusty || (sunny && !night))) { const [cx, cy, cz] = room.position || [0, 0, 0], w = room.width ?? 4, d = room.depth ?? 4, h = room.height ?? 2.7; look.haze = { density: misty ? 0.03 : dusty ? 0.009 : 0.005, forward: 0.5, beams: 1.5, box: [[cx - w / 2 + 0.01, cy, cz - d / 2 + 0.01], [cx + w / 2 - 0.01, cy + h, cz + d / 2 - 0.01]] }; }
  else if (misty && !room) look.haze = { density: 0.02, forward: 0.45, box: [[-60, -1, -60], [60, 7, 60]] };
  scene.look = look; scene.render = { ...(scene.render || {}), clamp: Math.max(40, scene.render?.clamp ?? 0), clampIndirect: scene.render?.clampIndirect ?? 12 };
  if (misty) { notes.push('mist from the engine'); scene.report = (scene.report || []).filter((r) => !(/mist|fog|haze|steam|smoke/i.test(r.object || '') && /skip|not available/i.test(r.source || ''))); }
  scene.dressed = notes; return scene;
}
