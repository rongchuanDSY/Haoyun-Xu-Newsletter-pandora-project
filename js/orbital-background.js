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
  let printing = false, frame = 0, last = null;
  let w = 0, h = 0, t = 0, mobile = false, orbitScale = 1;
  const stars = Array.from({length:190}, (_,i)=>({
    x:(i*137.51%997)/997, y:(i*73.73%991)/991,
    r:i%11===0?1.5:.65, p:i*2.3
  }));
  const TAU=Math.PI*2;
  function resize(){
    const bounds=canvas.getBoundingClientRect();w=bounds.width;h=bounds.height;
    mobile=w<721;
    const dpr=Math.min(devicePixelRatio||1,mobile?1.25:2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    // Preserve the reference proportions while filling wider desktop gutters.
    const gutter=Math.max(0,(w-1060)/2);
    orbitScale=mobile?.8:Math.max(1,Math.min(1.65,gutter/180));
    paint();
  }
  function paint(){
    ctx.fillStyle='#171B1C';ctx.fillRect(0,0,w,h);
    const count=mobile?80:190;
    for(let i=0;i<count;i++){
      const s=stars[i],alpha=.18+.5*(.5+.5*Math.sin(t*2+s.p));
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
        const a=t*(i%2?-.35:.55)+i*1.8;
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
    ctx.font='8px monospace';ctx.fillStyle='#82918B';
    // Place the top readings below the existing fixed/sticky navigation.
    const nav=document.querySelector('nav');
    const top=Math.max(20,(nav?nav.getBoundingClientRect().bottom:0)+18);
    ctx.fillText('SOL / ORBITAL REF.',10,top);
    ctx.fillText('PND-001 / TRACKING',Math.max(0,w-130),top);
    ctx.fillText('SIGNAL: NOMINAL',10,h-18);
    ctx.fillText('SCAN '+String(Math.floor(t*40)%10000).padStart(4,'0'),10,top+18);
  }
  function running(){return !paused&&!document.hidden&&!printing;}
  function animate(now){
    frame=0;if(!running())return;
    // Equivalent to 0.005 per frame at 60 Hz, independent of display refresh rate.
    if(last!==null)t+=Math.min((now-last)/1000,.1)*.3;
    last=now;paint();frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;last=null;
    button.textContent=paused?'Play background':'Pause background';
    button.setAttribute('aria-pressed',String(paused));
    paint();if(running())frame=requestAnimationFrame(animate);
  }
  button.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  addEventListener('resize',resize);
  addEventListener('beforeprint',()=>{printing=true;sync();});
  addEventListener('afterprint',()=>{printing=false;sync();});
  resize();sync();
})();
