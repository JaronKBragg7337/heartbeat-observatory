// Map metres, angles from +X, time in seconds since the team parked.
const PACE = .8, PICKUP = 2, APPROACH = 2.4, TURN = 2, STOP = .8;
const smooth = u => u*u*(3-2*u);
const roundMillis = seconds => Math.round(seconds*1000)/1000;

export function createSowPath(plot, land) {
  const parked = land.sample(land.length);
  const x0 = parked.px - 2*Math.cos(parked.yawP);
  const y0 = parked.py - 2*Math.sin(parked.yawP);
  const {from:high, to:low} = land.lanes[0];
  if (!parked.done || high-low !== 188 || plot.x[0] !== -8.1 || plot.x[1] !== -2.6 ||
      plot.y[0]+6 !== low || plot.y[1]-6 !== high)
    throw new RangeError('Expected the completed first fallow strip');

  // A short backward step clears the stilts. Keep the patch under the
  // parked gear out of the first lane instead of crediting unseen work.
  const back = .24, accelerate = 1.1;
  const startY = Math.round((y0 - back - PACE*accelerate/2)*100)/100;
  const lanes = [];
  let start = PICKUP + APPROACH;
  for (let i=0; i<7; i++) {
    const x = plot.x[0] + .3 + (i+.5)*.7;
    const from = i===0 ? startY : i%2 ? low : high;
    const to = i%2 ? high : low;
    const end = roundMillis(start + Math.abs(to-from)/PACE + (i===6 ? STOP/2 : 0));
    lanes.push({x,from,to,start,end});
    start = end + TURN;
  }
  const duration = lanes[6].end;

  function sample(t) {
    if (!Number.isFinite(t)) throw new RangeError('Expected finite elapsed seconds');
    if (t<lanes[0].start) {
      const d = Math.max(0,t-PICKUP);
      const x = x0 + (lanes[0].x-x0)*smooth(Math.max(0,d-.6)/(APPROACH-.6));
      const y = y0 - back*smooth(Math.min(1,d/.7))
        - PACE*Math.max(0,d-APPROACH+accelerate)**2/(2*accelerate);
      const yaw = parked.yawP - Math.PI*smooth(d/APPROACH);
      return {x,y,yaw,lane:0,sowing:false,done:false};
    }
    let lane = 0;
    while (lane<6 && t>=lanes[lane+1].start) lane++;
    const row = lanes[lane], dir = lane%2 ? 1 : -1;
    const forward = lane%2 ? parked.yawP : parked.yawP-Math.PI;
    if (t>=duration) return {x:row.x,y:row.to,yaw:forward,lane,sowing:false,done:true};
    if (t<row.end) {
      const left = duration-t;
      const y = left<STOP ? row.to-dir*PACE*left*left/(2*STOP) : row.from+dir*PACE*(t-row.start);
      return {x:row.x,y,yaw:forward,lane,sowing:true,done:false};
    }
    // Two-second U-turn. Its tangent matches the straight walk at both
    // ends and the half-way speed drops to 0.525 m/s. No seed on turns.
    const u = (t-row.end)/TURN, dx = lanes[lane+1].x-row.x;
    const x = row.x + dx*smooth(u);
    const y = row.to + dir*PACE*TURN*u*(1-u);
    const yaw = forward - dir*Math.atan2(dx*6*u*(1-u),PACE*TURN*(1-2*u));
    return {x,y,yaw,lane,sowing:false,done:false};
  }

  return {duration,lanes,sample};
}
