// main: THE CLOCKWORK AVIARY loop — a wind-up sparrow steals the dawn
// key past four named brass owls. WASD/arrows move, Shift freeze in
// canopy, 1 bank, 2 decoy mouse, 4 carry, N next roost, R retry.
import { CAMPAIGN, TOTALS } from "./campaign-data.js";
import { inCanopy, inCone, stepOwl, stepMeters, remember } from "./owl-sight.js";
import { applyPrice, settle } from "./aviary-economy.js";
import { dropPrint, heard, brushedBell } from "./perch-surfaces.js";
import { recordRoost, codexLine } from "./codex-almanac.js";
import { drawWorld } from "./aviary-render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = {}, log = [];
let idx = 0, g = null, last = performance.now(), printAt = 0;

function newRoost(i){
  const roost = structuredClone(CAMPAIGN[i % CAMPAIGN.length]);
  return { roost, player:{ ...roost.start }, decoy:null, prints:[], bellAt:0,
    state:{ seen:0, alarm:0, alarmPeak:0, ledger:0, carrying:false, log:[] },
    time:0, wind:100, done:false,
    banner:`${roost.name} · ${TOTALS.roosts} ROOSTS · ${TOTALS.watchers} OWLS` };
}
function finish(caught){
  if (g.done) return; g.done = true;
  const r = settle(g.state, caught);
  recordRoost(log, g.roost, { paid:r.paid, printsRead:g.prints.length>8,
    carried:g.state.carrying && !caught }, g.state.alarmPeak);
  g.banner = `${r.line} · ${codexLine(log)} · N next roost`;
}
g = newRoost(0);
addEventListener("keydown", e => { keys[e.key.toLowerCase()] = true;
  if (e.key === "2" && !g.decoy){ g.decoy = { x:g.player.x+200, y:g.player.y-140, until:g.time+3.2 };
    applyPrice(g.state,"decoy"); g.banner = "DECOY MOUSE -$40 · ODILE CHASES THE GHOST 3.2s"; }
  if (e.key === "4"){ g.state.carrying = true; g.banner = "CARRYING DAWN KEY $560 · CAUGHT = LOSE ALL"; }
  if (e.key === "1" && Math.hypot(g.player.x-g.roost.exit.x, g.player.y-g.roost.exit.y) < 90) finish(false);
  if (e.key.toLowerCase() === "n"){ idx++; g = newRoost(idx); }
  if (e.key.toLowerCase() === "r") g = newRoost(idx);
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

function frame(now){
  const dt = Math.min(.05, (now-last)/1000); last = now;
  if (!g.done){
    g.time += dt; g.wind = Math.max(0, g.wind - dt*2.2);
    const frozen = !!keys["shift"], sp = frozen ? 0 : 190;
    if (keys["a"]||keys["arrowleft"]) g.player.x -= sp*dt;
    if (keys["d"]||keys["arrowright"]) g.player.x += sp*dt;
    if (keys["w"]||keys["arrowup"]) g.player.y -= sp*dt;
    if (keys["s"]||keys["arrowdown"]) g.player.y += sp*dt;
    g.player.x = Math.max(30, Math.min(994, g.player.x));
    g.player.y = Math.max(90, Math.min(540, g.player.y));
    if (g.time - printAt > .8 && !frozen){ dropPrint(g.prints, g.player, g.time); printAt = g.time; }
    if (g.decoy && g.time > g.decoy.until) g.decoy = null;
    const hidden = inCanopy(g.player, g.roost.canopies);
    let seenNow = false;
    for (const o of g.roost.owls){
      stepOwl(o, g.time, dt, g.decoy, g.prints);
      if (!hidden && inCone(o, g.player) > 0){ seenNow = true;
        if (!o.memory) g.banner = remember(o, g.player, g.time); }
      if (heard(o, g.player, hidden, g.wind < 25) && !hidden)
        g.banner = `${o.name} HEARS WINDING · 150px`;
    }
    const bell = brushedBell(g.player, g.roost.bells);
    if (bell && g.time - g.bellAt > 3){ g.bellAt = g.time;
      applyPrice(g.state,"bell"); g.banner = "BELL PERCH RANG -$45"; }
    g.state.ledger += -2*dt; // dawn tax
    if (stepMeters(g.state, seenNow, hidden, frozen, dt)) finish(true);
    if (Math.hypot(g.player.x-g.roost.exit.x, g.player.y-g.roost.exit.y) < 60) finish(false);
  }
  drawWorld(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
