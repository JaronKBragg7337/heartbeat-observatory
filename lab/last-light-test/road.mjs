// Coordinates in metres. s is unwrapped horizontal progress, l is driver-right.
// Paths around start/finish use signed distances (negative on the approach).
export function offsetAt(path, s) {
  if (s < path[0][0] || s > path[path.length-1][0]) return null;
  for (let i = 1; i < path.length; i++) {
    const [end, b] = path[i];
    if (s <= end) {
      const [start, a] = path[i-1];
      return a + (b-a)*(s-start)/(end-start);
    }
  }
}

export function createRoad(data) {
  const {length, width, points, surface, walls, pit} = data;
  const n = points.length, spacing = length/n;
  const phase = s => s - length * Math.round(s/length);
  const slopes = points.map((_, i) => {
    const a = points[(i+n-1)%n], b = points[(i+1)%n];
    // Signed curvature is positive on right turns.
    return [(b[1]-a[1])/(2*spacing), (a[3]*b[4]-a[4]*b[3])/(2*spacing)];
  });

  function sample(s, l = 0) {
    const f = s/spacing, j = Math.floor(f), t = f-j;
    const i = ((j%n)+n)%n, next = (i+1)%n;
    const a = points[i], b = points[next];
    const mix = k => a[k] + t*(b[k]-a[k]);
    const dx = mix(3), dz = mix(4), norm = Math.hypot(dx,dz);
    const rx = dx/norm, rz = dz/norm, bank = mix(5)*Math.PI/180;
    const grade = (1-t)*slopes[i][0] + t*slopes[next][0];
    const k = (1-t)*slopes[i][1] + t*slopes[next][1];
    return {s,l, x: mix(0)+l*rx, y: mix(1)+l*Math.tan(bank), z: mix(2)+l*rz,
      rx,rz, yaw: Math.atan2(-rz,rx), bank,grade,k};
  }

  // Start at the last known station, so even at the exact crossing we stay
  // on the correct branch. A tow or spawn must explicitly supply its new s.
  function project(x, z, previousS) {
    let s = previousS;
    for (let i=0; i<3; i++) {
      const p = sample(s);
      const dx = x-p.x, dz = z-p.z, l = dx*p.rx+dz*p.rz;
      const ds = (dx*p.rz-dz*p.rx)/Math.max(0.5, 1-l*p.k);
      s += ds;
      if (Math.abs(ds)<1e-5) break;
    }
    const p = sample(s);
    return sample(s, (x-p.x)*p.rx + (z-p.z)*p.rz);
  }

  function bounds(s) {
    const u = phase(s);
    const boundary = offsetAt(walls.pitBoundary,u) ?? pit.side*walls.offset;
    return {
      left: pit.side<0 ? boundary : -walls.offset,
      right: pit.side>0 ? boundary : walls.offset,
      divider: offsetAt(walls.divider,u)
    };
  }

  // build_eight.py measures each skewed deck edge in the lower road frame.
  const lower=data.bridge&&sample(data.bridge.lower);
  function surfaceAt(s, l) {
    if (Math.abs(l) <= width/2) return 'asphalt';
    const u = phase(s);
    if (l*pit.side>0 && u>=surface.pitApron[0] && u<=surface.pitApron[1]) return 'asphalt';
    if (Math.abs(l) <= surface.curbEnd) return 'curb';
    if (lower && Math.abs(u-data.bridge.upper)<90){
      const edge=sample(s,Math.sign(l)*walls.offset);
      if(Math.abs((edge.x-lower.x)*lower.rx+(edge.z-lower.z)*lower.rz)<=28.32)return 'asphalt';
    }
    return surface.runoff;
  }
  return {data, length, phase, sample, project, bounds, surfaceAt};
}
