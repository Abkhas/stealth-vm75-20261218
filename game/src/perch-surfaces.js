// perch-surfaces: feather prints betray your last 25s, winding your
// spring is loud (150px), a canopy muffles hearing to 28px, bell
// perches ring for -$45 when brushed.
export const PRINT_TTL = 25;
export function dropPrint(prints, p, t){
  prints.push({ x:p.x, y:p.y, at:t });
  while (prints.length && t - prints[0].at > PRINT_TTL) prints.shift();
  return prints;
}
export function hearingRadius(inCanopyNow, winding){
  if (inCanopyNow) return 28;
  return winding ? 150 : 84;
}
export function heard(owl, p, inCanopyNow, winding){
  return Math.hypot(p.x-owl.x, p.y-owl.y) < hearingRadius(inCanopyNow, winding);
}
export function brushedBell(p, bells){
  return bells.find(b => Math.hypot(p.x-b.x, p.y-b.y) < b.r) || null;
}
export function printChain(prints){
  return prints.length ? `feather prints -> decoy · ${prints.length} prints · 25s` : "no prints";
}
