// codex-almanac: named log of every roost outcome + medal rules.
export const MEDALS = ["UNSEEN (alarm peak <20%)","NO PRINTS READ","KEY CARRIED"];
export function recordRoost(log, roost, result, alarmPeak){
  const medals = [alarmPeak < 20, !result.printsRead, result.carried]
    .filter(Boolean).length;
  log.push({ roost:roost.name, paid:result.paid, medals, alarmPeak:Math.round(alarmPeak) });
  return medals;
}
export function codexLine(log){
  const paid = log.reduce((a,e)=>a+e.paid,0), medals = log.reduce((a,e)=>a+e.medals,0);
  return `CODEX ${log.length} roosts · $${paid} banked · ${medals} medals`;
}
export function streak(log){
  let n=0; for (let i=log.length-1;i>=0 && log[i].paid>0;i--) n++;
  return n;
}
