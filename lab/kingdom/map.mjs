// Use the actual walkable outlines and retain the walker's position on distant fields.
// The long axis runs north to south, down the sheet in portrait and across in landscape.
const $ = id => document.getElementById(id);
const floor = r => r.n === 'vault' ? -3 : typeof r.z === 'number' ? r.z : 0;
const crop = { wheat: '#d9bd62', rye: '#c9bf86', fallow: '#b7a57c' };
const zones = { solar: 'the chamber block', out: 'outside', farm: 'the farm', hall: 'the great hall',
  guard: 'the gate tower', cell: 'under the gate tower', kitchen: 'the kitchen range' };

// Offset the badges on two rails. Sorting each rail by room position keeps the
// leaders in geographic order even for the upstairs and downstairs of one tower.
function separate(rail, length) {
  rail.sort((a,b) => a.along - b.along);
  const gap = Math.min(25, (length - 24) / Math.max(1, rail.length - 1));
  let last = 12 - gap;
  for (const pin of rail) last = pin.label = Math.max(pin.along, last + gap);
  last = length - 12 + gap;
  for (let i = rail.length - 1; i >= 0; i--) last = rail[i].label = Math.min(rail[i].label, last - gap);
}

function paint({ K, WALK, W }, places) {
  const cv = $('mapCanvas'), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const g = cv.getContext('2d');
  g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
  g.fillStyle = '#e6d9ba';
  g.fillRect(0, 0, w, h);
  const wide = innerWidth > innerHeight || h < 232;
  const length = wide ? w : h, width = wide ? h : w;
  const screen = (along, across) => wide ? [along, across] : [across, along];
  const y0 = Math.min(-34, K.y - 6), y1 = Math.max(137, K.y + 6);
  const x0 = Math.min(-24, K.x - 3), x1 = Math.max(18, K.x + 3);
  const scale = Math.min((length - 22) / (y1 - y0), (width - 72) / (x1 - x0));
  const along = y => length / 2 + (y - (y1+y0)/2) * scale;
  const across = x => width / 2 - (x - (x1+x0)/2) * scale;
  const rect = ([x0,x1,y0,y1], fill, line) => {
    const [x,y] = screen(along(y0), across(x1));
    const [w,h] = screen((y1-y0)*scale, (x1-x0)*scale);
    g.fillStyle = fill; g.fillRect(x,y,w,h);
    if (line) { g.strokeStyle = line; g.strokeRect(x,y,w,h); }
  };
  for (const strip of W.farm?.strips || []) rect([...strip.x, ...strip.y], crop[strip.crop] || '#9db56a');
  for (const r of [...WALK.regions].sort((a,b) => floor(a) - floor(b))) {
    if (r.n === 'roam') { rect(r.r, 'transparent', '#647348'); continue; }
    const fill = !WALK.open.has(r.part) ? '#cfc4a8' : floor(r) > 2 ? '#c98f5a' : floor(r) < -2 ? '#8d8f9c'
      : r.zone === 'farm' || r.n === 'lane' ? '#cdb98e' : '#f4ecd8';
    rect(r.r, fill, '#79654a');
  }

  const rails = [[], []];
  places.forEach(({n, r}, i) => {
    const x = (r[0] + r[1]) / 2, y = (r[2] + r[3]) / 2;
    rails[x >= 0 || n === 'fallow' ? 0 : 1].push({ num: i+1, along: along(y), across: across(x) });
  });
  const dot = (x, y, radius, fill, stroke) => {
    g.beginPath(); g.arc(x,y,radius,0,2*Math.PI);
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
  };
  for (const [i, rail] of rails.entries()) {
    separate(rail, length);
    const edge = i ? across(x0) + 21 : across(x1) - 21;
    for (const pin of rail) {
      const anchor = screen(pin.along, pin.across);
      const [x,y] = screen(pin.label, edge);
      g.beginPath(); g.moveTo(...anchor); g.lineTo(x,y);
      g.strokeStyle = '#806747'; g.lineWidth = 1; g.stroke();
      dot(...anchor, 1.9, '#754d32');
      dot(x,y,7.25,'#3a2c1c','#fff6d9');
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 10.5px Arial,sans-serif';
      g.fillStyle = '#fff'; g.fillText(String(pin.num), x, y+0.4);
    }
  }
  dot(...screen(along(K.y), across(K.x)), 5, '#b3261e', '#fff');
}

let observer;
export function drawKingdomMap({ K, WALK, W, MAPNAME }) {
  const places = WALK.regions.filter(r => MAPNAME[r.n]);
  const names = $('mapNames');
  names.style.setProperty('--rows', Math.ceil(places.length / 2));
  names.replaceChildren(...places.map((r,i) => {
    const row = document.createElement('span'), badge = document.createElement('b');
    row.setAttribute('role', 'listitem');
    if (K.region === r.n) row.setAttribute('aria-current', 'location');
    badge.textContent = String(i+1) + ' ';
    row.append(badge, MAPNAME[r.n]);
    // Keep the plain-text legend used by the existing canvas check.
    const separator = document.createElement('i');
    separator.hidden = true; separator.textContent = ' · '; row.append(separator);
    return row;
  }));
  const here = MAPNAME[K.region] || MAPNAME[K.zone] || zones[K.zone] || 'the castle';
  $('mapHere').textContent = 'You are here: ' + here.replace(/ \(.*\)/, '');
  const draw = () => paint({ K, WALK, W }, places);
  draw();
  observer?.disconnect();
  observer = new ResizeObserver(draw);
  observer.observe($('mapCanvas'));
}
