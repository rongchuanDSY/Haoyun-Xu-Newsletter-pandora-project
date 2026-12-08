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
  let paused = false;
  let printing = false, frame = 0, last = null;
  let w = 0, h = 0, t = 0, mobile = false, orbitScale = 1;
  const stars = Array.from({length:190}, (_,i)=>({
    x:(i*137.51%997)/997, y:(i*73.73%991)/991,
    r:i%11===0?1.5:.65, p:i*2.3
  }));
  const TAU=Math.PI*2;
  let comets=[], nextComet=.7;
  function updateComets(dt){
    if(reduced.matches){comets=[];return;}
    nextComet-=dt;
    if(nextComet<=0){
      const left=Math.random()<.5;
      const gutter=Math.max(24,(w-1060)/2);
      const life=2.8+Math.random()*1.2;
      const travelX=gutter*.45;
      const travelY=Math.min(h*.55,420);
      const distance=Math.hypot(travelX,travelY);
      // Keep the entire straight flight inside a visible side gutter.
      comets.push({x:left?gutter*.2:w-gutter*.2,y:h*(.12+Math.random()*.15),
        dx:(left?1:-1)*travelX/distance,dy:travelY/distance,
        speed:distance/life,age:0,life,tail:mobile?45:110+Math.random()*40});
      nextComet=(mobile?9:3)+Math.random()*(mobile?5:2);
    }
    for(const c of comets){c.age+=dt;c.x+=c.dx*c.speed*dt;c.y+=c.dy*c.speed*dt;}
    comets=comets.filter(c=>c.age<c.life&&c.y<h+c.tail);
  }
  function paintComets(){
    if(reduced.matches)return;
    ctx.save();
    for(const c of comets){
      ctx.globalAlpha=.9*Math.min(1,c.age/.3,(c.life-c.age)/.6);
      const x=c.x-c.dx*c.tail,y=c.y-c.dy*c.tail;
      const trail=ctx.createLinearGradient(x,y,c.x,c.y);
      trail.addColorStop(0,'rgba(167,211,197,0)');
      trail.addColorStop(1,'rgba(167,211,197,.8)');
      ctx.strokeStyle=trail;ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(c.x,c.y);ctx.stroke();
      ctx.fillStyle='#A7D3C5';ctx.shadowColor='#A7D3C5';ctx.shadowBlur=5;
      ctx.beginPath();ctx.arc(c.x,c.y,2,0,TAU);ctx.fill();ctx.shadowBlur=0;
    }
    ctx.restore();
  }
  function resize(){
    const bounds=canvas.getBoundingClientRect();w=bounds.width;h=bounds.height;
    mobile=w<721;
    const dpr=Math.min(devicePixelRatio||1,mobile?1.25:2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Preserve the reference proportions while filling wider desktop gutters.
    const gutter=Math.max(0,(w-1060)/2);
    orbitScale=mobile?.8:1.2*Math.max(1,Math.min(1.65,gutter/180));
    paint();
  }
  function paint(){
    ctx.fillStyle='#171B1C';ctx.fillRect(0,0,w,h);
    const count=mobile?80:190;
    for(let i=0;i<count;i++){
      const s=stars[i],alpha=reduced.matches?.43:.18+.5*(.5+.5*Math.sin(t*2+s.p));
      ctx.fillStyle=`rgba(207,220,211,${alpha})`;
      ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,TAU);ctx.fill();
    }
    for(let k=0;k<2;k++){
      ctx.save();ctx.translate(k?w*.96:w*.04,k?h*.27:h*.70);
      ctx.rotate(-.65+k*.2);
      for(let i=0;i<9;i++){
        const r=(36+i*24)*orbitScale;
        ctx.strokeStyle='rgba(137,163,151,0.24)';ctx.lineWidth=.65;
        ctx.beginPath();ctx.ellipse(0,0,r,r*.62,0,0,TAU);ctx.stroke();
        const a=t*(i%2?-.77:1.21)+i*1.8;
        const red=i%3===0;
        ctx.fillStyle=red?'#B94B48':'#A7D3C5';
        ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=6;
        ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r*.62,red?2.6:1.5,0,TAU);ctx.fill();
        ctx.shadowBlur=0;
      }
      ctx.restore();
    }
    ctx.strokeStyle='#82918B25';ctx.lineWidth=.5;ctx.setLineDash([3,6]);
    for(let x=0;x<w;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    ctx.setLineDash([]);
    paintComets();
    ctx.font='8px monospace';ctx.fillStyle='#82918B';
    // Place the top readings below the existing fixed/sticky navigation.
    const nav=document.querySelector('nav');
    const top=Math.max(20,(nav?nav.getBoundingClientRect().bottom:0)+18);
    ctx.fillText('SOL / ORBITAL REF.',10,top);
    ctx.fillText('PND-001 / TRACKING',Math.max(0,w-130),top);
    ctx.fillText('SIGNAL: NOMINAL',10,h-18);
    ctx.fillText('SCAN '+String(Math.floor(t*40)%10000).padStart(4,'0'),10,top+18);
    // Slow, stepped telemetry keeps the terminal readable between updates.
    if(!mobile && w>1250){
      const tick=Math.floor(t/.6), phase=tick*.12;
      const right=w-210;
      ctx.font='10px monospace';
      const readout=(x,y,lines)=>lines.forEach((line,i)=>ctx.fillText(line,x,y+i*17));
      readout(14,top+62,[
        'SOL / ORBITAL REFERENCE',
        'MISSION YEAR: 2050',
        'RA  '+(14.62+Math.sin(phase)*.08).toFixed(4)+' H',
        'DEC '+(-60.83+Math.cos(phase)*.06).toFixed(4)+' DEG',
        'VECTOR '+(224.16+Math.sin(phase*.7)*.12).toFixed(3),
        'SCAN '+String(tick).padStart(5,'0')+' / ACTIVE'
      ]);
      readout(right,Math.max(top+62,h*.60),[
        'ALPHA CENTAURI / PND-001',
        'DESTINATION: PANDORA',
        'SIGNAL: NOMINAL',
        'LOCK '+(99.4+Math.sin(phase)*.3).toFixed(2)+'%',
        'PHASE '+(t*12%360).toFixed(2)+' DEG',
        'OXYGEN: REQUIRED',
        'CORPORATE OPTIMISM: 100%'
      ]);
    }
  }
  function running(){return !paused&&!document.hidden&&!printing;}
  function animate(now){
    frame=0;if(!running())return;
    // Equivalent to 0.005 per frame at 60 Hz, independent of display refresh rate.
    if(last!==null){
      const dt=Math.min((now-last)/1000,.1);
      t+=dt*(reduced.matches?.06:.3);
      updateComets(dt);
    }
    last=now;paint();frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;last=null;
    button.textContent=paused?'Play background':'Pause background';
    button.setAttribute('aria-pressed',String(paused));
    paint();if(running())frame=requestAnimationFrame(animate);
  }
  button.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  addEventListener('resize',resize);
  addEventListener('beforeprint',()=>{printing=true;sync();});
  addEventListener('afterprint',()=>{printing=false;sync();});
  resize();sync();
})();
