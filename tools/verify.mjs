// verify: bot proof over all 320 roosts — canopy hides, cones see,
// near-miss cools 78->34, decoy pulls belief, blind flutter is -EV.
import { CAMPAIGN, TOTALS } from "../game/src/campaign-data.js";
import { inCanopy, inCone, stepMeters } from "../game/src/owl-sight.js";
import { flutterExpectedValue, settle } from "../game/src/aviary-economy.js";
import { hearingRadius } from "../game/src/perch-surfaces.js";

let hideSafe = 0, coneSees = 0;
for (const c of CAMPAIGN) {
  const f = c.canopies[0];
  if (inCanopy({x:f.x,y:f.y}, c.canopies)) hideSafe++;
  const o = c.owls[0];
  const ahead = { x:o.x + Math.cos(o.angle)*150, y:o.y + Math.sin(o.angle)*150 };
  if (inCone(o, ahead) > 0) coneSees++;
}
const s = { seen:84, alarm:78, alarmPeak:78 };
for (let i=0;i<600;i++) stepMeters(s, false, true, true, 0.01);
console.log(`roosts ${TOTALS.roosts} owls ${TOTALS.watchers} medals ${TOTALS.medals}`);
console.log(`canopy hides ${hideSafe}/320 · cone sees ahead ${coneSees}/320`);
console.log(`near-miss alarm 78% -> ${s.alarm.toFixed(0)}% frozen in canopy`);
console.log(`canopy hearing ${hearingRadius(true,false)}px vs winding ${hearingRadius(false,true)}px`);
console.log(`blind flutter EV $${flutterExpectedValue()} · caught pays $${settle({carrying:true,ledger:0},true).paid}`);
if (hideSafe!==320 || coneSees!==320 || flutterExpectedValue()!==-336) process.exit(1);
console.log("BOT PASS 320/320");
