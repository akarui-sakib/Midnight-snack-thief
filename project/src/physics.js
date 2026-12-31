import { solids, doors, cans } from "./house.js";
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function near(x, z, r = 0) {
  return solids.filter(
    (a) => !a.off && Math.abs(a.x - x) < a.w + r && Math.abs(a.z - z) < a.d + r,
  );
}
export function clear(x, z, y, h, r) {
  return !near(x, z, r).some((a) => a.h > y + 0.001 && a.base < y + h);
}
export const clamp = (x, l, h) => Math.min(h, Math.max(l, x));
export function line(a, b, y = 0.8) {
  let n = Math.ceil(dist(a, b) * 7);
  for (let i = 1; i < n; i++)
    if (
      !clear(
        a.x + ((b.x - a.x) * i) / n,
        a.z + ((b.z - a.z) * i) / n,
        y,
        0.02,
        0.035,
      )
    )
      return false;
  return true;
}
export function route(a, b) {
  let q = [{ x: a.x, z: a.z }],
    seen = new Set(),
    best = q[0];
  for (let i = 0; i < q.length; i++) {
    let cur = q[i];
    if (dist(cur, b) < dist(best, b)) best = cur;
    if (dist(best, b) < 0.39) break;
    for (let [dx, dz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      let x = cur.x + dx * 0.5,
        z = cur.z + dz * 0.5,
        k = Math.round(x * 2) + 100 * Math.round(z * 2);
      if (seen.has(k)) continue;
      seen.add(k);
      if (Math.abs(x) < 6 && z < 6 && z > -42 && clear(x, z, 0, 2, 0.37))
        q.push({ x, z, prev: cur });
    }
  }
  let path = [];
  while (best.prev) {
    path.unshift(best);
    best = best.prev;
  }
  return path;
}
export function reset(l) {
  doors.forEach(({ a, g }, i) => {
    a.off = i < l - 1;
    g.rotation.y = a.off ? 1.57 : 0;
  });
  cans.forEach((c) => {
    c.down = false;
    c.g.rotation.z = 0;
  });
}
export function walk(p, dx, dz, dt, low, jump) {
  let under = near(p.x, p.z, 0.21).some((a) => a.base && p.y < a.base);
  p.low = low || under;
  let h = p.low ? 0.59 : 1.04;
  if (jump && p.ground && !under) {
    p.v = 7.6;
    p.ground = false;
  }
  let y = p.y + (p.v -= 17 * dt) * dt;
  if (y > p.y && !clear(p.x, p.z, y, h, 0.21)) {
    p.v = 0;
    y = p.y;
  }
  for (let key of ["x", "z"]) {
    let old = p[key];
    p[key] += dt * (key == "x" ? dx : dz);
    if (!clear(p.x, p.z, Math.max(p.y, y), h, 0.21)) p[key] = old;
  }
  let floor = Math.max(
    0,
    ...near(p.x, p.z, 0.21).map((a) => (a.h <= p.y + 0.001 ? a.h : 0)),
  );
  p.landed = !p.ground && y <= floor;
  p.ground = y <= floor;
  if (p.ground) p.v = 0;
  p.y = Math.max(y, floor);
  p.hidden = near(p.x, p.z).some((a) => a.base > p.y);
}
