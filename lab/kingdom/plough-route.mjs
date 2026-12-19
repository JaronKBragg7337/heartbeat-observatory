// Metres in the surveyed map plane (+Y maps to -Z). Distance follows the
// midpoint of the two oxen. The share, not that midpoint, defines the work.
const FOLLOW = 3.1;
const YOKE = 0.9, CHAIN = 3.3, BEAM = 2.2, SHARE = 0.62;
const AHEAD = CHAIN + BEAM - YOKE - SHARE;
const RADIUS = 2.4, RAMP = 1, LEAD = 0.5, LOWER = 0.45, LIFT = 0.12;
const { PI, cos, sin } = Math;

// Ramp curvature linearly at each end of an arc. Integrate the short entry
// spiral by Simpson's rule and mirror it on exit. The middle is circular.
function entry(s) {
  const a = s * s / (2 * RAMP * RADIUS);
  let u = 1 + cos(a), v = sin(a);
  for (let i = 1; i < 8; i++) {
    const w = i % 2 ? 4 : 2;
    u += w * cos(a * i * i / 64);
    v += w * sin(a * i * i / 64);
  }
  return {u:u*s/24, v:v*s/24, a};
}
const ramp = entry(RAMP);
const lead = ramp.u - RADIUS * sin(ramp.a);
const radius = ramp.v + RADIUS * cos(ramp.a);

function bend(angle) {
  const length = angle * RADIUS + RAMP;
  const c = cos(angle), s = sin(angle);
  const u = lead * (1 + c) + radius * s;
  const v = lead * s + radius * (1 - c);
  function sample(d) {
    if (d <= RAMP) return entry(d);
    if (d >= length - RAMP) {
      const tail = entry(length - d);
      return {u:u - c*tail.u - s*tail.v, v:v - s*tail.u + c*tail.v, a:angle - tail.a};
    }
    const a = (d - RAMP / 2) / RADIUS;
    return {u:lead + RADIUS * sin(a), v:radius - RADIUS * cos(a), a};
  }
  return {length, u, v, sample};
}

// In local coordinates u points out of the field, v along map X. Swing
// left on the map into the unused fallow, then steer back onto the adjacent
// lane. The two arcs displace X by -2*(radius*cos(beta) - lead*sin(beta)).
function turn(step) {
  const beta = Math.acos(step / (2*Math.hypot(radius,lead))) - Math.atan2(lead,radius);
  const first = bend(PI + beta), second = bend(beta);
  const c = -cos(beta), s = sin(beta);
  const exit = LEAD + first.u + c*second.u - s*second.v;
  const length = LEAD + first.length + second.length + exit + 2*AHEAD;
  function sample(d) {
    if (d <= LEAD) return {u:d, v:0, a:0};
    const b = d - LEAD;
    if (b < first.length) {
      const p = first.sample(b);
      return {u:LEAD + p.u, v:-p.v, a:-p.a};
    }
    if (b < first.length + second.length) {
      const p = second.sample(b - first.length);
      return {u:LEAD + first.u + c*p.u - s*p.v, v:-first.v + s*p.u + c*p.v, a:-PI-beta+p.a};
    }
    return {u:length - d - 2*AHEAD, v:-step, a:-PI};
  }
  return {length, sample};
}

function liftAt(d, span = LEAD) {
  const t = Math.max(0, Math.min(1, d / span));
  return LIFT * t*t*(3 - 2*t);
}

function pose(x,y,yaw,yawP,lift,lane,cut,done) {
  const px = x + (YOKE - CHAIN)*cos(yaw) - BEAM*cos(yawP);
  const py = y + (YOKE - CHAIN)*sin(yaw) - BEAM*sin(yawP);
  return {x,y,yaw,px,py,yawP,lift,lane,cut,done};
}

export function createPloughRoute(plot) {
  if (plot?.x?.[0] !== -8.1 || plot.x[1] !== -2.6 || plot.y?.[0] !== 108 || plot.y[1] !== 308)
    throw new RangeError('Expected the surveyed first fallow strip');
  // Leave six metres of uncultivated headland at each end of the survey.
  // Hugh swings closest to the paddock fence (y=104.28) and the reeds
  // (y=311.75). At these limits his 40 cm envelope still clears both by
  // over 40 cm. No soil on either headland counts towards the 188 m run.
  const low = plot.y[0] + 6, high = plot.y[1] - 6, work = high - low;
  const edge = turn(0.675), middle = turn(0.7);
  const lanes = [], turns = [edge,middle,middle,middle,middle,middle,edge];
  let right = plot.x[1], at = 0;
  for (let i=0; i<8; i++) {
    const width = i===0 || i===7 ? 0.65 : 0.7;
    const x = right - width/2, from = i%2 ? low : high, to = i%2 ? high : low;
    lanes.push({x,width,from,to,startS:at,endS:at+work});
    right -= width;
    at += work + (i===7 ? LEAD : turns[i].length);
  }
  const length = at;
  function sample(s) {
    if (!Number.isFinite(s)) throw new RangeError('Expected finite distance');
    s = Math.max(0,Math.min(length,s));
    let i = 0;
    while (i<7 && s>=lanes[i+1].startS) i++;
    const row = lanes[i], sign = i%2 ? 1 : -1;
    // Keep yaw continuous at both ends of every turn.
    const forward = i%2 ? -3*PI/2 : -PI/2;
    const d = s - row.endS;
    if (d<=0 || i===7) {
      const y = row.from + sign*(s - row.startS + AHEAD);
      return pose(row.x,y,forward,forward,d<=0 ? 0 : liftAt(d),i,d<=0,s===length);
    }
    const path = turns[i];
    const p = path.sample(d);
    const yaw = forward - sign*p.a;
    // The chain stays centred between the oxen. The lifted beam turns
    // at its iron ring, following the team's earlier heading. The exit
    // straight is longer than this delay plus the lowering distance.
    const behind = path.sample(Math.max(0,d-FOLLOW));
    const yawP = forward - sign*behind.a;
    const lift = Math.min(liftAt(d), liftAt(path.length-d, LOWER));
    return pose(row.x+p.v,row.to+sign*(AHEAD+p.u),yaw,yawP,lift,i,false,false);
  }
  return {length,defaultS:lanes[0].endS-12,lanes,sample};
}
