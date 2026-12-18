// aviary-render: bright painted dome, leaf canopies = HIDE, brass owls
// with orange cones, roster chips with turn/forget timers, dawn gate.
export function drawWorld(ctx, g){
  const { roost, player, state } = g;
  const grad = ctx.createLinearGradient(0,64,0,560);
  grad.addColorStop(0,"#ffe9b8"); grad.addColorStop(.5,"#bfe8d8"); grad.addColorStop(1,"#7fc8bc");
  ctx.fillStyle = grad; ctx.fillRect(0,0,1024,640);
  ctx.fillStyle = "#14213d"; ctx.fillRect(0,0,1024,64);
  ctx.fillStyle = "#ffc640"; ctx.font = "bold 32px Georgia";
  ctx.fillText("THE CLOCKWORK AVIARY", 22, 42);
  ctx.fillStyle = "#fff"; ctx.font = "bold 24px sans-serif"; ctx.textAlign = "right";
  ctx.fillText("BANK $280 UNSEEN · CARRY $560 = LOSE ALL", 1002, 40); ctx.textAlign = "left";
  // dawn gate exit, always visible
  ctx.fillStyle = "#f59e0b"; ctx.fillRect(roost.exit.x-42, roost.exit.y-70, 84, 140);
  ctx.fillStyle = "#14213d"; ctx.font = "bold 22px sans-serif";
  ctx.fillText("DAWN", roost.exit.x-34, roost.exit.y-16);
  ctx.fillText("GATE →", roost.exit.x-38, roost.exit.y+16);
  // canopies
  for (const c of roost.canopies){
    ctx.fillStyle = "#22c55e"; ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(c.x-c.w/2, c.y-c.h/2, c.w, c.h, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#064e3b"; ctx.font = "bold 20px sans-serif";
    ctx.fillText("HIDE · SAFE", c.x-58, c.y+7);
  }
  // feather prints
  ctx.fillStyle = "rgba(255,255,255,.9)";
  for (const p of g.prints){ ctx.beginPath(); ctx.ellipse(p.x,p.y,9,4,.6,0,7); ctx.fill(); }
  // owls + cones + roster
  roost.owls.forEach((o,i)=>{
    ctx.fillStyle = "rgba(255,140,40,.42)"; ctx.beginPath(); ctx.moveTo(o.x,o.y);
    ctx.arc(o.x,o.y,300,o.angle-.46,o.angle+.46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.hue; ctx.beginPath(); ctx.arc(o.x,o.y,30,0,7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath();
    ctx.arc(o.x-11,o.y-6,10,0,7); ctx.arc(o.x+11,o.y-6,10,0,7); ctx.fill();
    ctx.fillStyle = "#14213d"; ctx.beginPath();
    ctx.arc(o.x-11,o.y-6,4,0,7); ctx.arc(o.x+11,o.y-6,4,0,7); ctx.fill();
    ctx.font = "bold 17px sans-serif"; ctx.fillStyle = "#14213d";
    ctx.fillText(`${o.name} turn ${o.turn}s · forget ${o.forget}s`, 24, 596+i*0);
    ctx.fillText(o.name, o.x-24, o.y+52);
    if (o.memory) ctx.fillText(`${o.name} REMEMBERS ${o.memory.dir}`, o.x-70, o.y-44);
  });
  if (g.decoy){ ctx.fillStyle = "#a855f7"; ctx.beginPath();
    ctx.arc(g.decoy.x,g.decoy.y,18,0,7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px sans-serif";
    ctx.fillText("DECOY MOUSE 3.2s", g.decoy.x-70, g.decoy.y-30); }
  // player: wind-up sparrow with key
  ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(player.x,player.y,24,0,7); ctx.fill();
  ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(player.x-24,player.y); ctx.lineTo(player.x-48,player.y-18); ctx.stroke();
  ctx.beginPath(); ctx.arc(player.x-56,player.y-24,12,0,7); ctx.stroke();
  ctx.fillStyle = "#14213d"; ctx.font = "bold 18px sans-serif";
  ctx.fillText(state.carrying ? "YOU · KEY $560" : "YOU", player.x-30, player.y-36);
  // meters + banner + footer planner
  ctx.fillStyle = "rgba(20,33,61,.92)"; ctx.beginPath(); ctx.roundRect(18,78,360,92,14); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 23px sans-serif";
  ctx.fillText(`SEEN ${Math.round(state.seen)}%`, 34, 112);
  ctx.fillText(`ALARM ${Math.round(state.alarm)}%`, 34, 150);
  ctx.fillStyle = "#14213d"; ctx.font = "bold 24px sans-serif";
  ctx.fillText(g.banner, 24, 560);
  ctx.font = "bold 19px sans-serif";
  ctx.fillText("1 BANK +$280 · 2 DECOY -$40 · SHIFT WAIT cools 78%->34% · 4 CARRY $560 · bell -$45 · dawn -$2/s", 24, 618);
}
