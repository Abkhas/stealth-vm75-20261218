// owl-sight: brass-owl cones, canopy hiding, two-stage SEEN->ALARM,
// per-owl turn/forget timers and directional memory (REMEMBERS WEST).
export const CONE_LEN = 300, CONE_HALF = 0.46;
export function inCanopy(p, canopies){
  return canopies.some(c => Math.abs(p.x-c.x) < c.w/2 && Math.abs(p.y-c.y) < c.h/2);
}
export function inCone(owl, p){
  const dx=p.x-owl.x, dy=p.y-owl.y, d=Math.hypot(dx,dy);
  if (d > CONE_LEN) return 0;
  let a = Math.atan2(dy,dx) - owl.angle;
  while (a > Math.PI) a -= 2*Math.PI;
  while (a < -Math.PI) a += 2*Math.PI;
  return Math.abs(a) < CONE_HALF ? 1 - d/CONE_LEN : 0;
}
export function stepOwl(owl, t, dt, decoy, prints){
  // belief: a decoy mouse or fresh feather prints pull the gaze first.
  const target = decoy || (prints.length ? prints[prints.length-1] : null);
  if (target && owl.cool <= 0) {
    owl.belief = { x:target.x, y:target.y };
    owl.angle = Math.atan2(target.y-owl.y, target.x-owl.x);
  } else {
    owl.belief = null;
    owl.angle += Math.sin(t/ (owl.turn) + owl.phase) * dt * 0.9 * owl.speed;
  }
  owl.cool = Math.max(0, owl.cool - dt);
  if (owl.memory && t - owl.memory.at > owl.forget) owl.memory = null;
}
export function remember(owl, p, t){
  const dir = p.x < owl.x - 40 ? "WEST" : p.x > owl.x + 40 ? "EAST"
            : p.y < owl.y ? "NORTH" : "SOUTH";
  owl.memory = { dir, at:t };
  return `${owl.name} REMEMBERS ${dir} · forgets ${owl.forget}s`;
}
export function stepMeters(s, seenNow, hidden, frozen, dt){
  // SEEN fills fast in a cone; ALARM lags behind it. Freezing inside a
  // canopy cools a near miss 78% -> 34% instead of failing outright.
  s.seen = Math.max(0, Math.min(100, s.seen + (seenNow ? 46 : hidden ? -30 : -12) * dt));
  const rate = hidden && frozen ? -7.5 : s.seen > 55 ? 30 : hidden ? -8 : -3; // 78->34 in 6s canopy
  s.alarm = Math.max(0, Math.min(100, s.alarm + rate * dt));
  s.alarmPeak = Math.max(s.alarmPeak, s.alarm);
  return s.alarm >= 100;
}
export function cooldownBar(owl){ // quantified: pct -> 18% over forget seconds
  return { pct: Math.round(18 + 82 * Math.min(1, owl.cool / owl.forget)),
           secs: owl.forget };
}
