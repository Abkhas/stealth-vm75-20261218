// campaign-data: 320 roosts = 20 halls x 16 perches, 4 named brass owls
// per roost (1,280 watchers), 3 medals each (960), 24 leaf canopies.
export const HALLS = ["Dome","Gear Loft","Orchard Rows","Dawn Gate","Bell Tower",
  "Fern Gallery","Copper Roost","Rain Court","Seed Vault","Mirror Perch",
  "Ivory Arcade","Thorn Walk","Sun Dial","Mist Balcony","Amber Nave",
  "Willow Ring","Clock Bridge","Petal Stair","Ember Loft","First Light"];
export const OWLS = [
  { name:"ODILE",  turn:2.4, forget:6,  speed:1.0, hue:"#e8641b" },
  { name:"BRAM",   turn:3.1, forget:9,  speed:0.8, hue:"#7c3aed" },
  { name:"VESPER", turn:1.9, forget:12, speed:1.2, hue:"#0e7490" },
  { name:"MOTH",   turn:4.0, forget:4,  speed:0.6, hue:"#be185d" },
];
function rng(seed){ let s=seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
export const CAMPAIGN = [];
for (let h=0; h<20; h++) for (let p=0; p<16; p++) {
  const r = rng(1000+h*97+p*13), i = h*16+p;
  const canopies = Array.from({length:6},(_,k)=>({
    x:120+((k*149+i*37)%760), y:150+((k*83+i*29)%330), w:170, h:74 }));
  const owls = OWLS.map((o,k)=>({ ...o,
    x:200+((k*211+i*53)%620), y:180+((k*127+i*41)%300),
    angle:r()*6.28, phase:r()*6.28, memory:null, belief:null, cool:0 }));
  CAMPAIGN.push({ id:i, hall:HALLS[h], perch:p+1, name:`${HALLS[h]} · perch ${p+1}/16`,
    start:{x:70,y:500}, exit:{x:930,y:150}, canopies, owls,
    bells:[{x:430+((i*61)%220),y:330,r:46},{x:640,y:210+((i*37)%160),r:46}],
    dawnTax:2, bank:280, carry:560 });
}
export const TOTALS = { roosts:CAMPAIGN.length,
  watchers:CAMPAIGN.length*4, medals:CAMPAIGN.length*3, canopies:24 };
