// aviary-economy: every verb is priced on the cover. Bank $280 unseen,
// or carry the dawn key for $560 and lose everything if caught.
export const PRICES = {
  bank:   { label:"BANK",   delta: 280, note:"key +$280 · seen 18%" },
  decoy:  { label:"DECOY",  delta: -40, note:"wind-up mouse 3.2s · seen 18%" },
  wait:   { label:"WAIT",   delta:   0, note:"cools 78%->34% · 6s canopy" },
  carry:  { label:"CARRY",  delta: 560, note:"caught = -$560 · seen 82%" },
  bell:   { label:"BELL",   delta: -45, note:"bell perch rings -$45" },
  dawn:   { label:"DAWN",   delta:  -2, note:"dawn tax -$2/s" },
};
export function applyPrice(state, key){
  const p = PRICES[key]; if (!p) return state;
  state.ledger += p.delta; state.log.push(`${p.label} ${p.delta>=0?"+":""}$${p.delta}`);
  return state;
}
export function settle(state, caught){
  if (caught) return { paid:0, line:"CAUGHT · LOSE ALL $560" };
  const paid = state.ledger + (state.carrying ? PRICES.carry.delta : PRICES.bank.delta);
  return { paid, line: state.carrying ? `CARRIED OUT · $${paid}` : `BANKED UNSEEN · $${paid}` };
}
// Blind flutter through a cone you cannot see: 80% caught, so pressing
// blind is negative-EV by construction, never a free shortcut.
export function flutterExpectedValue(){
  const pCaught = 0.8;
  return Math.round((1-pCaught)*PRICES.carry.delta - pCaught*PRICES.carry.delta);
}
export function windCost(seconds){ return seconds * PRICES.dawn.delta; }
