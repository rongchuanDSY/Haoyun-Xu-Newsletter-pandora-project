/* Orthographic globe; all views share the same 1000 × 1000 atlas. */
window.PandoraCoordinates = {
 wrap(x){return ((x%1000)+1000)%1000;},
 centre(p){return {lon:(p.x+.5)*.36-180,lat:90-(p.y+.5)*.18};},
 fromVector(x,y,z){
  const pole=Math.hypot(x,z)<1e-12;
  const lon=pole?0:Math.atan2(x,z);
  return {x:this.wrap(Math.floor((lon+Math.PI)/(2*Math.PI)*1000)),y:Math.max(0,Math.min(999,Math.floor((.5-Math.asin(Math.max(-1,Math.min(1,y)))/Math.PI)*1000)))};
 },
 label(p){const {lon,lat}=this.centre(p);return Math.abs(lat).toFixed(2)+'° '+(lat<0?'S':'N')+' / '+Math.abs(lon).toFixed(2)+'° '+(lon<0?'W':'E');}
};
window.PandoraGlobe = class {
 constructor(canvas, atlas) { this.canvas=canvas;this.ctx=canvas.getContext('2d');this.texture=atlas.getContext('2d').getImageData(0,0,1000,1000).data;this.lon=0;this.lat=0;this.zoom=1; }
 basis(){const a=this.lon,b=this.lat;return {right:[Math.cos(a),0,-Math.sin(a)],up:[-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b)],front:[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)]};}
 vector(p){const a=(p.x+.5)/1000*2*Math.PI-Math.PI,b=Math.PI/2-(p.y+.5)/1000*Math.PI;return [Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];}
 focus(p){this.lon=(p.x+.5)/1000*2*Math.PI-Math.PI;this.lat=Math.PI/2-(p.y+.5)/1000*Math.PI;}
 view(name){const views={front:[0,0],back:[Math.PI,0],left:[-Math.PI/2,0],right:[Math.PI/2,0],top:[0,Math.PI/2],bottom:[0,-Math.PI/2]};[this.lon,this.lat]=views[name];}
 hit(x,y){const r=248*this.zoom,nx=(x-300)/r,ny=(300-y)/r,q=nx*nx+ny*ny;if(q>1)return null;const z=Math.sqrt(1-q),b=this.basis();const v=b.front.map((f,i)=>f*z+b.right[i]*nx+b.up[i]*ny);return PandoraCoordinates.fromVector(...v);}
 draw(selected,zoom){this.zoom=zoom;const c=this.ctx,r=248*zoom,b=this.basis(),img=c.createImageData(600,600),t=this.texture;
 for(let y=0;y<600;y++)for(let x=0;x<600;x++){const i=(y*600+x)*4,nx=(x+.5-300)/r,ny=(300-y-.5)/r,q=nx*nx+ny*ny;img.data[i]=20;img.data[i+1]=27;img.data[i+2]=29;img.data[i+3]=255;if(q>1)continue;const z=Math.sqrt(1-q),vx=b.front[0]*z+b.right[0]*nx+b.up[0]*ny,vy=b.front[1]*z+b.right[1]*nx+b.up[1]*ny,vz=b.front[2]*z+b.right[2]*nx+b.up[2]*ny;
 const lon=Math.atan2(vx,vz),lat=Math.asin(Math.max(-1,Math.min(1,vy)));const cell=PandoraCoordinates.fromVector(vx,vy,vz),j=(cell.y*1000+cell.x)*4;
 const light=.24+.88*Math.max(0,-nx*.35+ny*.3+z*.88),grid=Math.abs(Math.sin(lon*6))<.012||Math.abs(Math.sin(lat*6))<.012,limb=Math.pow(1-z,5)*20;
 for(let k=0;k<3;k++)img.data[i+k]=Math.min(255,t[j+k]*light+(grid?13:0)+limb*(k===0?.45:1));}
 c.putImageData(img,0,0);c.strokeStyle='#a7d3c54d';c.lineWidth=1;c.beginPath();c.arc(300,300,r+2,0,Math.PI*2);c.stroke();
 const v=this.vector(selected),dot=a=>v.reduce((s,n,i)=>s+n*a[i],0),visible=dot(b.front)>0;const px=300+dot(b.right)*r,py=300-dot(b.up)*r;
 if(visible&&px>=0&&px<=600&&py>=0&&py<=600){c.strokeStyle='#eee7d7';c.lineWidth=2;c.strokeRect(px-7,py-7,14,14);c.beginPath();c.moveTo(px-19,py);c.lineTo(px-11,py);c.moveTo(px+11,py);c.lineTo(px+19,py);c.moveTo(px,py-19);c.lineTo(px,py-11);c.moveTo(px,py+11);c.lineTo(px,py+19);c.stroke();}
 c.fillStyle='#a7d3c5';c.font='12px monospace';c.fillText('PANDORA / SURFACE OBSERVATORY',14,24);c.fillText('GLOBAL ATLAS / 1000 × 1000',14,581);if(!visible){c.fillStyle='#eee7d7';c.fillText('SELECTED PIXEL ON FAR SIDE',14,559);}
 }
};
