const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const env={};env.window=env;vm.runInNewContext(fs.readFileSync('js/pandora-globe.js','utf8'),env);
const C=env.PandoraCoordinates,G=env.PandoraGlobe;
const globe=Object.create(G.prototype);globe.zoom=1;
// Every cell centre must return to its original unique atlas ID.
for(let y=0;y<1000;y++)for(let x=0;x<1000;x++){
 const v=globe.vector({x,y}),p=C.fromVector(...v);assert.equal(p.x,x);assert.equal(p.y,y);
}
assert.equal(C.fromVector(0,0,-1).x,C.fromVector(-0,0,-1).x);
for(const pole of [-1,1])for(const residual of [-1e-16,0,1e-16])assert.equal(C.fromVector(residual,pole,residual).x,500);
assert.equal(C.wrap(-1),999);assert.equal(C.wrap(1000),0);
for(const view of ['front','back','left','right','top','bottom']){
 globe.view(view);const b=globe.basis();
 for(const p of [{x:0,y:0},{x:999,y:999},{x:818,y:72},{x:500,y:500}]){
  const v=globe.vector(p),dot=a=>v.reduce((sum,n,i)=>sum+n*a[i],0);
  if(dot(b.front)>.01){const hit=globe.hit(300+dot(b.right)*248,300-dot(b.up)*248);assert.equal(hit.x,p.x);assert.equal(hit.y,p.y);}
 }
}
console.log('PASS: 1,000,000 cell centres, seam, poles, keyboard wrap, six-view projection');
