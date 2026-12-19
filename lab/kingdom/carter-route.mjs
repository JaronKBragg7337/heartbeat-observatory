// Walter's loaded walk in survey metres. Yaw is measured from -Y towards
// +X, unwrapped so the west-side trip doesn't spin at the angle boundary.
const SPEED = 1.03, RAMP = .6, PIVOT = 1.45, RIGHT = Math.PI/2;
const AXLE_X = -23.2, AXLE_Y = 88.75, GAP = 88.78;

export function carterRoute(i) {
  if (!Number.isInteger(i) || i < 0 || i > 3) throw new RangeError('Expected sack 0–3');
  const startY = 84.05 + .58*i, endY = AXLE_Y + (i%2 ? -.54 : .54);
  const legs = [];
  let x = -11.32, y = startY, yaw = -RIGHT, length = 0;

  // A signed radius joins the two tangents with a constant-speed arc.
  function append(distance, radius = 0) {
    const x0 = x, y0 = y, a = yaw, offset = length;
    function at(s) {
      if (!radius) return {x:x0+s*Math.sin(a), y:y0-s*Math.cos(a), yaw:a};
      const b = a+s/radius;
      return {x:x0+radius*(Math.cos(a)-Math.cos(b)), y:y0+radius*(Math.sin(a)-Math.sin(b)), yaw:b};
    }
    ({x,y,yaw} = at(distance));
    length += distance;
    legs.push({offset,end:length,at});
  }
  const bend = (r,angle) => append(r*Math.abs(angle), r*Math.sign(angle));

  // Turn away from the remaining sacks, pass through the centre of the
  // barn doorway, then clear the outward-opening leaves before going west.
  append(x-(-13+.92));
  bend(.92,-RIGHT);
  append(GAP-.70-y);
  bend(.70,RIGHT);
  if (i < 2) {
    // Hold the gap centre until the low corner of the shed. Two opposite
    // arcs give the side-step to the rail and finish square to the cart.
    append(x+21.30);
    const dx = x-(AXLE_X+.86), dy = endY-y;
    const r = (dx*dx+dy*dy)/(4*Math.abs(dy)), angle = -2*Math.atan2(dy,dx);
    bend(r,angle);
    bend(r,-angle);
  } else {
    // Drop behind the cart only after clearing the barn's west wall.
    append(x+19.74);
    bend(.82,RIGHT);
    append(y-(86.88+.82));
    bend(.82,-RIGHT);
    append(x+24.40);
    bend(.60,-RIGHT);
    append(endY-.60-y);
    bend(.60,-RIGHT);
    append(AXLE_X-.86-x);
  }

  // The first turn is in place, through -Y to miss the next sack. Equal
  // start and stop ramps cost half a ramp of distance at each end.
  const duration = PIVOT+length/SPEED+RAMP;
  function sample(seconds) {
    if (!Number.isFinite(seconds)) throw new RangeError('Expected finite elapsed seconds');
    if (seconds < PIVOT) {
      const u = Math.max(0,seconds)/PIVOT;
      return {x:-11.32,y:startY,yaw:RIGHT-Math.PI*u*u*(3-2*u)};
    }
    if (seconds >= duration) return {x,y,yaw};
    const t = seconds-PIVOT, left = duration-seconds;
    const s = t<RAMP ? SPEED*t*t/(2*RAMP)
      : left<RAMP ? length-SPEED*left*left/(2*RAMP)
      : SPEED*(t-RAMP/2);
    const leg = legs.find(l=>s<=l.end);
    return leg.at(s-leg.offset);
  }
  return {duration,sample};
}
