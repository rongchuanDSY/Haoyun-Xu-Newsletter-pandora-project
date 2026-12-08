(() => {
  'use strict';
  const canvas = document.createElement('canvas');
  canvas.id = 'orbital-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.createElement('button');
  button.className = 'orbit-control';
  button.type = 'button';
  button.setAttribute('aria-controls', canvas.id);
  document.body.append(button);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let printing = false;
  let frame = 0, previous = 0, elapsed = 0;
  let width = 0, height = 0, stars = [], orbits = [];
  let backdrop;
  const TAU = Math.PI * 2;
  function random(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function point(o, angle) {
    const x = o.rx * Math.cos(angle), y = o.ry * Math.sin(angle);
    return [o.x + x * Math.cos(o.tilt) - y * Math.sin(o.tilt), o.y + x * Math.sin(o.tilt) + y * Math.cos(o.tilt)];
  }
  function resize() {
    width = innerWidth; height = innerHeight;
    const mobile = width < 721;
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    backdrop = document.createElement('canvas'); backdrop.width = canvas.width; backdrop.height = canvas.height;
    const bg = backdrop.getContext('2d'); bg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rand = random(2050);
    stars = Array.from({length: mobile ? 35 : 130}, () => ({x: rand()*width, y: rand()*height, r: .4+rand()*.8, phase:rand()*TAU, speed:.2+rand()*.35}));
    orbits = Array.from({length: mobile ? 4 : 9}, (_,i) => ({x: width*(i%2 ? .86:.13), y:height*(.28+(i%3)*.23), rx:Math.max(150,width*.19)+i*17, ry:height*.12+i*12, tilt:(i%2 ? -.65:.55)+i*.09, speed:(i%2 ? -1:1)*TAU/(110+i*29), phase:rand()*TAU, red:i===2||i===7}));
    bg.lineWidth = .6; bg.strokeStyle = '#82918b'; bg.globalAlpha = .09;
    bg.beginPath(); for(let x=24;x<width;x+=64){bg.moveTo(x,0);bg.lineTo(x,height);} for(let y=20;y<height;y+=64){bg.moveTo(0,y);bg.lineTo(width,y);} bg.stroke();
    orbits.forEach((o,i) => {bg.globalAlpha=.15+(i%3)*.035;bg.beginPath();bg.ellipse(o.x,o.y,o.rx,o.ry,o.tilt,0,TAU);bg.stroke();});
    bg.globalAlpha=.2;
    for(let i=0;i<6;i++){const x=i%2 ? width-26:26,y=height*(.18+Math.floor(i/2)*.3);bg.beginPath();bg.moveTo(x-6,y);bg.lineTo(x+6,y);bg.moveTo(x,y-6);bg.lineTo(x,y+6);bg.stroke();}
    draw();
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(backdrop,0,0,width,height);
    stars.forEach(s=>{ctx.globalAlpha=.13+.22*(.5+.5*Math.sin(elapsed*s.speed+s.phase));ctx.fillStyle='#a7d3c5';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill();});
    orbits.forEach(o=>{
      const a=o.phase+elapsed*o.speed;
      for(let j=9;j>=0;j--){const p=point(o,a-j*Math.sign(o.speed)*.008);ctx.globalAlpha=j===0?.65:(1-j/10)*.12;ctx.fillStyle=o.red?'#b94b48':'#a7d3c5';ctx.beginPath();ctx.arc(p[0],p[1],j===0?2:1,0,TAU);ctx.fill();}
      const p=point(o,a);ctx.globalAlpha=.15;ctx.strokeStyle=o.red?'#b94b48':'#a7d3c5';ctx.beginPath();ctx.arc(p[0],p[1],6,0,TAU);ctx.stroke();
    });
    const gutter=(width-1060)/2;
    if(gutter>90){
      ctx.save();ctx.font='10px monospace';ctx.fillStyle='#82918b';ctx.globalAlpha=.55;
      ctx.beginPath();ctx.rect(12,0,Math.max(0,gutter-24),height);ctx.rect(width-gutter+12,0,Math.max(0,gutter-24),height);ctx.clip();
      const left=['SOL / ORBITAL REFERENCE','REF. FRAME / 00:SOL','MISSION YEAR: 2050','OXYGEN: REQUIRED'];
      const right=['ALPHA CENTAURI / PND-001','DESTINATION: PANDORA','SIGNAL: NOMINAL','CORPORATE OPTIMISM: 100%'];
      left.forEach((s,i)=>ctx.fillText(s,20,140+i*18));right.forEach((s,i)=>ctx.fillText(s,width-gutter+20,height*.59+i*18));
      const tick=Math.floor(elapsed/8);ctx.fillStyle='#a7d3c5';ctx.globalAlpha=.38;
      ctx.fillText('RA / '+(219.90+Math.sin(tick*.13)*.03).toFixed(3),20,height*.67);
      ctx.fillText('DEC / -60.83',20,height*.67+18);
      ctx.fillText('TRACK / '+String(tick).padStart(5,'0'),width-gutter+20,157);
      ctx.fillText('TELEMETRY / SIMULATED',width-gutter+20,175);ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  function running(){return !paused && !document.hidden && !printing;}
  function animate(now){frame=0;if(!running())return;if(previous)elapsed+=Math.min((now-previous)/1000,.1);previous=now;draw();frame=requestAnimationFrame(animate);}
  function sync(){cancelAnimationFrame(frame);frame=0;previous=0;button.textContent=paused?'Play background':'Pause background';button.setAttribute('aria-pressed',String(paused));draw();if(running())frame=requestAnimationFrame(animate);}
  button.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('resize',resize);
  window.addEventListener('beforeprint',()=>{printing=true;sync();});
  window.addEventListener('afterprint',()=>{printing=false;sync();});
  resize();sync();
})();
