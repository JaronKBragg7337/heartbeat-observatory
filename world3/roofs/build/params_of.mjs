// Ashgrove roofs, part 2: what a town building's roof has to be built from, read off the building itself.
// One function, used in two places: town_params.mjs (the 49 founding buildings, no browser) and
// growth_params.mjs (the houses the town grows later, read out of the real page). It has to stand alone:
// growth_params.mjs sends its text into the page.
export function paramsOf(b, over) {
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const def = b.def, L = b.plan.levels, top = L[L.length - 1].y + L[L.length - 1].ceilH;
  const front = L[0].doors.find((d) => d.front);
  /* What the roofing is. The town's own data decides: metalRoof stays metal, a flat roof gets a membrane,
     and a pitch too low for shingles (under 2 in 12) or a barn gets standing-seam metal. */
  const kind = def.roof === 'flat' ? 'membrane'
    : (def.roofMat === 'metalRoof' || def.roof === 'gambrel' || (def.roof === 'shed' && (def.pitch || 0.5) < 0.2)) ? 'metal' : 'shingle';
  const o = {
    id: b.id, key: def.key, label: def.label, roof: def.roof, kind, pitch: def.pitch || 0.5,
    w: def.w, d: def.d, wx: r3(b.wx), wz: r3(b.wz), c: b.c, s: b.s, floorY: b.floorY, wallTop: r3(top), levels: L.length,
    over, roofTint: Array.from(b.tint.roof).map(r3), trim: Array.from(b.tint.trim).map(r3), wall: Array.from(b.tint.wall).map(r3),
    chimney: !!def.chimney, dormers: def.dormers || 0, noAC: !!def.noAC, com: !!def.com,
  };
  if (def.porch) { const p = def.porch; o.porch = { x0: p.full ? 0 : def.w * 0.12, w: p.full ? def.w : def.w * 0.62, dep: p.depth || 2.2, deckY: r3(b.floorY - 0.04), postH: 2.42 }; }
  else if (front && def.hood !== false) o.hood = { x: r3(front.x), y: r3(b.floorY + 2.35) };
  for (const k of ['bay', 'steeple', 'portico', 'bell', 'aframe', 'awning']) if (def[k]) o[k] = true;
  /* a signature: the page only uses a Blender roof on a building that is still exactly this one */
  o.sig = [o.key, o.wx, o.wz, o.c, o.s, o.wallTop, o.roofTint.join('/')].join('|');
  return o;
}
