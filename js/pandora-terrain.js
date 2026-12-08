/* Fictional plate-inspired geography sampled on a sphere, seamless at the meridian. */
window.PandoraTerrain = function (context) {
 const size=1000,image=context.createImageData(size,size);
 const rad=Math.PI/180;
 const vector=(lon,lat)=>[Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)];
 // Continental blocks, oceanic blocks, and their approximate surface drift.
 const plates=[[-115,32,1,20],[-78,-24,1,115],[10,48,1,210],[51,12,1,285],[118,-35,1,35],[162,27,0,145],[-10,-46,0,260],[-170,-35,0,70],[90,67,0,310],[0,-85,1,160]].map(([lon,lat,land,bearing])=>{
  const p=vector(lon,lat),a=bearing*rad,r=[Math.cos(lon*rad),0,-Math.sin(lon*rad)],u=[-Math.sin(lon*rad)*Math.sin(lat*rad),Math.cos(lat*rad),-Math.cos(lon*rad)*Math.sin(lat*rad)];
  return {p,land,drift:r.map((v,i)=>v*Math.cos(a)+u[i]*Math.sin(a))};
 });
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 function noise(x,y,z){return (Math.sin(x*1.73+y*2.31+z*.77)+Math.sin(x*-2.17+y*.83+z*1.91)+Math.sin(x*.61-y*1.47+z*2.63))/3;}
 function fractal(p){return .57*noise(p[0]*3,p[1]*3,p[2]*3)+.26*noise(p[0]*8+7,p[1]*8-4,p[2]*8+2)+.12*noise(p[0]*22,p[1]*22,p[2]*22)+.05*noise(p[0]*61,p[1]*61,p[2]*61);}
 for(let y=0;y<size;y++){
  const lat=Math.PI/2-(y+.5)/size*Math.PI,cl=Math.cos(lat),sl=Math.sin(lat);
  for(let x=0;x<size;x++){
   const lon=(x+.5)/size*Math.PI*2-Math.PI,p=[cl*Math.sin(lon),sl,cl*Math.cos(lon)];
   const warp=[p[0]+.11*noise(p[0]*4+8,p[1]*4,p[2]*4),p[1]+.09*noise(p[0]*4,p[1]*4+9,p[2]*4),p[2]+.11*noise(p[0]*4,p[1]*4,p[2]*4+6)];
   const length=Math.hypot(...warp);for(let i=0;i<3;i++)warp[i]/=length;
   let first=0,second=1,a=-9,b=-9;
   for(let i=0;i<plates.length;i++){const d=dot(warp,plates[i].p);if(d>a){b=a;second=first;a=d;first=i;}else if(d>b){b=d;second=i;}}
   const plate=plates[first],other=plates[second],edge=a-b,rough=fractal(p);
   const between=other.p.map((n,i)=>n-plate.p[i]);const len=Math.hypot(...between);const relative=plate.drift.map((n,i)=>n-other.drift[i]);const convergence=dot(relative,between)/len;
   const boundary=Math.exp(-edge*edge/ .0018);
   let elevation=plate.land ? (a-.89)*3.4+rough*.36-.04 : -.42+rough*.2;
   if(plate.land&&other.land&&convergence>0)elevation+=boundary*.22;
   // Convergent ocean margins form narrow island arcs; divergence forms submerged ridges.
   if(!plate.land&&convergence>.15){const arc=Math.exp(-Math.pow((edge-.032)/.022,2));elevation+=arc*(.39+.16*noise(p[0]*48,p[1]*48,p[2]*48));}
   let color;
   if(elevation<0){const shelf=1-smooth(-.16,-.015,-elevation);const shallow=smooth(-.19,0,elevation);const ridge=convergence<0?boundary*.08:0;color=[20+shallow*21+ridge*30,48+shallow*39+ridge*35,62+shallow*29+ridge*30];}
   else {
    const mountain=Math.max(0,convergence)*boundary*.52+Math.max(0,elevation-.22)*1.3;
    const dry=Math.exp(-Math.pow((Math.abs(lat)-.49)/.2,2))*.7+rough*.2;
    const cold=smooth(1.08,1.48,Math.abs(lat))+mountain*.3;
    const green=[58+dry*38,94+dry*13,78-dry*2];const rock=[133,132,113];const blend=smooth(.16,.6,mountain);
    color=green.map((c,i)=>c*(1-blend)+rock[i]*blend);
    const snow=smooth(.67,.94,cold+mountain*.4);color=color.map((c,i)=>c*(1-snow)+[193,207,195][i]*snow);
    if(elevation<.018){const coast=1-elevation/.018;color=color.map((c,i)=>c*(1-coast*.35)+[126,145,124][i]*coast*.35);}
   }
   const grain=noise(p[0]*180,p[1]*180,p[2]*180)*3,index=(y*size+x)*4;
   for(let i=0;i<3;i++)image.data[index+i]=color[i]+grain;image.data[index+3]=255;
  }
 }
 context.putImageData(image,0,0);
};
