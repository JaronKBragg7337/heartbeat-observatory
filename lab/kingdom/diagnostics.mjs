// Loaded only when ?debug=1 is requested. This readout never sends data anywhere.
// A wall-clock timer can still report a stopped animation loop.
const status = window.kingWatch;
const box = document.getElementById('king-debug');
let lastFrames = 0, lastTime = performance.now();
const road = (s) => Number.isFinite(s) ? s.toFixed(1) + 'm' : 'waiting';
function refresh() {
  const game = window.KINGDOM;
  const { people, animals, frames = 0, WORK, ROOMS, ktx, K } = game || {};
  const now = performance.now(), fps = Math.round((frames - lastFrames) * 1000 / Math.max(1, now - lastTime));
  lastTime = now;
  lastFrames = frames;
  const pics = ktx?.list || [];
  const pending = pics.filter(p => !p.how).length;
  const fallback = pics.filter(p => p.how === 'old (fallback)').length;
  const figs = people?.figs;
  const who = (name, label, action) => {
    const fig = figs?.[name];
    if (!fig) return label + ' waiting';
    const level = !fig.root.visible ? 'hidden' : fig.level < 0 ? 'offscreen' : 'L' + fig.level;
    return label + ' ' + (fig.fault || (fig.bow > .2 ? 'bow' : action)) + ' ' + level;
  };
  const farm = WORK?.job;
  const sacks = ROOMS?.sacks;
  const team = animals?.TM, cart = animals?.H;
  const task = (f, value) => f?.drive ? value : 'no driver';
  const lines = [
    'K2 ' + status.stage + ' ' + (K?.region || '') + ' ' + fps + 'fps  ' +
      (ktx?.can?.astc ? 'ASTC' : ktx?.on ? 'KTX' : 'plain') + ' ' + pending + ' pending ' + fallback + ' fallback',
    who('farmhand','Farmhand',task(figs?.farmhand, (farm?.st || 'wait') + ' ' + ((farm?.i ?? 0) + 1))) +
      '  Sacks ' + (!sacks ? 'missing' : sacks.visible ? sacks.count : 'hidden'),
    who('ploughman','Plough',task(figs?.ploughman,road(team?.s))) + '  Cart ' +
      (!cart ? 'missing' : (cart.wait > 0 ? 'rest ' : 'haul ') + road(cart.s)),
    who('cook','Cook','stir') + '  ' + who('goodwife','Cottage','stir'),
    who('miller','Miller',people?.walk?.state || 'wait') + '  ' + who('clerk','Clerk','read')
  ];
  if (status.notes.length) lines.push('Log ' + status.notes.join(' • '));
  else lines.push('No errors');
  box.textContent = lines.join('\n');
}
refresh();
setInterval(refresh, 750);
