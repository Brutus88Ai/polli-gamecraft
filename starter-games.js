const BASE_CSS = `
html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #050814; color: #e2e8f0; font-family: system-ui, monospace; }
canvas { display: block; width: 100%; height: 100%; }
`;

export const STARTER_GAMES = [
    {
        id: "neon-dodger",
        title: "Neon Asteroid Dodger (Demo Example)",
        dream: "Fast neon starfighter dodging pulsing hexagonal asteroids and collecting plasma cells in deep space.",
        html: `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><style>${BASE_CSS}</style></head>
<body><canvas id="c"></canvas><script>
const c = document.getElementById('c'), ctx = c.getContext('2d');
let W=800,H=500, px=400,py=410, vx=0, score=0, lives=3, over=false, keys={};
let rocks=[], orbs=[], stars=[];
function resize(){ W=c.width=innerWidth||800; H=c.height=innerHeight||500; if(!stars.length) for(let i=0;i<70;i++) stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+0.5}); }
addEventListener('resize', resize); resize();
addEventListener('keydown', e=>{ keys[e.code]=true; if(e.code==='KeyR'&&over) reset(); });
addEventListener('keyup', e=>{ keys[e.code]=false; });
c.addEventListener('pointermove', e=>{ if(e.buttons||e.pointerType!=='mouse') px=e.clientX; });
c.addEventListener('click', ()=>{ if(over) reset(); });
function reset(){ score=0; lives=3; over=false; rocks=[]; orbs=[]; px=W/2; }
let tick=0;
function loop(){
  requestAnimationFrame(loop); tick++;
  ctx.fillStyle='#060916'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,0.45)';
  for(const s of stars){ s.y=(s.y+s.s)%H; ctx.fillRect(s.x,s.y,2,2); }
  if(!over){
    if(keys.ArrowLeft||keys.KeyA) vx-=1.1;
    if(keys.ArrowRight||keys.KeyD) vx+=1.1;
    vx*=0.86; px=Math.max(22,Math.min(W-22,px+vx)); py=H-64;
    if(tick%22===0) rocks.push({x:Math.random()*(W-40)+20,y:-24,r:14+Math.random()*16,vy:2.4+Math.random()*2.2+score*0.015});
    if(tick%75===0) orbs.push({x:Math.random()*(W-40)+20,y:-15,vy:2.4});
    for(let i=rocks.length-1;i>=0;i--){
      const r=rocks[i]; r.y+=r.vy;
      ctx.strokeStyle='#fb7185'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,Math.PI*2); ctx.stroke();
      if(Math.hypot(r.x-px,r.y-py)<r.r+14){ rocks.splice(i,1); lives--; if(lives<=0) over=true; continue; }
      if(r.y>H+40){ rocks.splice(i,1); score+=1; }
    }
    for(let i=orbs.length-1;i>=0;i--){
      const o=orbs[i]; o.y+=o.vy;
      ctx.fillStyle='#2dd4bf'; ctx.beginPath(); ctx.arc(o.x,o.y,8,0,Math.PI*2); ctx.fill();
      if(Math.hypot(o.x-px,o.y-py)<24){ orbs.splice(i,1); score+=10; continue; }
      if(o.y>H+20) orbs.splice(i,1);
    }
  }
  ctx.fillStyle='#38bdf8'; ctx.beginPath(); ctx.moveTo(px,py-18); ctx.lineTo(px+16,py+14); ctx.lineTo(px-16,py+14); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f8fafc'; ctx.font='bold 16px monospace'; ctx.fillText('SCORE: '+score+'   LIVES: '+lives, 16, 28);
  if(over){ ctx.fillStyle='rgba(5,8,20,0.78)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#f97316'; ctx.textAlign='center'; ctx.font='bold 30px monospace'; ctx.fillText('GAME OVER · SCORE '+score, W/2, H/2); ctx.font='16px monospace'; ctx.fillStyle='#cbd5e1'; ctx.fillText('Press R or Click to Restart', W/2, H/2+36); ctx.textAlign='left'; }
}
loop();
</script></body></html>`
    },
    {
        id: "lunar-lander",
        title: "Lunar Gravity Lander (Demo Example)",
        dream: "Precision thruster lunar lander balancing fuel and descent velocity onto narrow canyon pads.",
        html: `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><style>${BASE_CSS}</style></head>
<body><canvas id="c"></canvas><script>
const c = document.getElementById('c'), ctx = c.getContext('2d');
let W=800,H=500, x=200,y=70,vx=1.2,vy=0,fuel=100,padX=360,padW=110,state='play',keys={};
function resize(){ W=c.width=innerWidth||800; H=c.height=innerHeight||500; padX=Math.max(80,Math.min(W-180,padX)); }
addEventListener('resize', resize); resize();
addEventListener('keydown', e=>{ keys[e.code]=true; if(e.code==='KeyR') reset(); });
addEventListener('keyup', e=>{ keys[e.code]=false; });
c.addEventListener('click', ()=>{ if(state!=='play') reset(); });
function reset(){ x=W*0.25; y=70; vx=1.2; vy=0; fuel=100; padX=W*0.3+Math.random()*(W*0.45); state='play'; }
function loop(){
  requestAnimationFrame(loop);
  ctx.fillStyle='#070b18'; ctx.fillRect(0,0,W,H);
  const groundY = H-46;
  ctx.fillStyle='#1e293b'; ctx.fillRect(0,groundY,W,46);
  ctx.fillStyle='#22c55e'; ctx.fillRect(padX,groundY-4,padW,8);
  if(state==='play'){
    vy += 0.045;
    if((keys.ArrowUp||keys.KeyW||keys.Space)&&fuel>0){ vy-=0.12; fuel=Math.max(0,fuel-0.35); }
    if((keys.ArrowLeft||keys.KeyA)&&fuel>0){ vx-=0.06; fuel=Math.max(0,fuel-0.18); }
    if((keys.ArrowRight||keys.KeyD)&&fuel>0){ vx+=0.06; fuel=Math.max(0,fuel-0.18); }
    x=Math.max(18,Math.min(W-18,x+vx)); y+=vy;
    if(y+14>=groundY){
      const onPad = x>=padX && x<=padX+padW;
      state = (onPad && vy<2.2 && Math.abs(vx)<1.6) ? 'win' : 'crash';
    }
  }
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#e2e8f0'; ctx.fillRect(-10,-12,20,20);
  if(state==='play'&&(keys.ArrowUp||keys.KeyW||keys.Space)&&fuel>0){ ctx.fillStyle='#f97316'; ctx.beginPath(); ctx.moveTo(-6,10); ctx.lineTo(0,24); ctx.lineTo(6,10); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle='#f8fafc'; ctx.font='bold 15px monospace';
  ctx.fillText('FUEL: '+Math.round(fuel)+'%   VY: '+vy.toFixed(1), 16, 28);
  if(state!=='play'){ ctx.textAlign='center'; ctx.font='bold 28px monospace'; ctx.fillStyle=state==='win'?'#4ade80':'#f87171'; ctx.fillText(state==='win'?'SAFE TOUCHDOWN!':'HARD CRASH!', W/2, H/2); ctx.font='15px monospace'; ctx.fillStyle='#cbd5e1'; ctx.fillText('Press R or Click to Relaunch', W/2, H/2+32); ctx.textAlign='left'; }
}
loop();
</script></body></html>`
    },
    {
        id: "crystal-collector",
        title: "Crystal Cavern Dash (Demo Example)",
        dream: "Dungeon dash collecting glowing cyan crystals while patrolling sentinels sweep the cavern.",
        html: `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><style>${BASE_CSS}</style></head>
<body><canvas id="c"></canvas><script>
const c = document.getElementById('c'), ctx = c.getContext('2d');
let W=800,H=500, px=120,py=120, score=0, over=false, keys={};
let gem={x:350,y:220}, guards=[{x:400,y:140,vx:2.4,vy:1.8},{x:240,y:340,vx:-2.1,vy:2.2}];
function resize(){ W=c.width=innerWidth||800; H=c.height=innerHeight||500; }
addEventListener('resize', resize); resize();
addEventListener('keydown', e=>{ keys[e.code]=true; if(e.code==='KeyR'&&over) reset(); });
addEventListener('keyup', e=>{ keys[e.code]=false; });
c.addEventListener('click', ()=>{ if(over) reset(); });
function reset(){ px=100;py=100;score=0;over=false; }
function loop(){
  requestAnimationFrame(loop);
  ctx.fillStyle='#090d1a'; ctx.fillRect(0,0,W,H);
  if(!over){
    const spd=3.8;
    if(keys.ArrowLeft||keys.KeyA) px-=spd;
    if(keys.ArrowRight||keys.KeyD) px+=spd;
    if(keys.ArrowUp||keys.KeyW) py-=spd;
    if(keys.ArrowDown||keys.KeyS) py+=spd;
    px=Math.max(16,Math.min(W-16,px)); py=Math.max(40,Math.min(H-16,py));
    if(Math.hypot(px-gem.x,py-gem.y)<24){ score+=10; gem={x:40+Math.random()*(W-80),y:60+Math.random()*(H-100)}; }
    for(const g of guards){ g.x+=g.vx; g.y+=g.vy; if(g.x<18||g.x>W-18) g.vx*=-1; if(g.y<40||g.y>H-18) g.vy*=-1; if(Math.hypot(px-g.x,py-g.y)<22) over=true; }
  }
  ctx.fillStyle='#22d3ee'; ctx.beginPath(); ctx.moveTo(gem.x,gem.y-12); ctx.lineTo(gem.x+10,gem.y); ctx.lineTo(gem.x,gem.y+12); ctx.lineTo(gem.x-10,gem.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f43f5e'; for(const g of guards){ ctx.beginPath(); ctx.arc(g.x,g.y,12,0,Math.PI*2); ctx.fill(); }
  ctx.fillStyle='#a855f7'; ctx.beginPath(); ctx.arc(px,py,12,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f8fafc'; ctx.font='bold 15px monospace'; ctx.fillText('CRYSTALS: '+score+' (Move with Arrows / WASD)', 16, 26);
  if(over){ ctx.textAlign='center'; ctx.font='bold 28px monospace'; ctx.fillStyle='#f97316'; ctx.fillText('CAUGHT! SCORE '+score, W/2, H/2); ctx.font='15px monospace'; ctx.fillStyle='#cbd5e1'; ctx.fillText('Press R or Click to Retry', W/2, H/2+32); ctx.textAlign='left'; }
}
loop();
</script></body></html>`
    }
];
