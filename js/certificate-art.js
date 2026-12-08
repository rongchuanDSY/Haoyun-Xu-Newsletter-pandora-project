/* Original stylised deep-space probe engraving for the certificate. */
window.drawVoyagerCertificateArt = function(c){
 c.save();c.beginPath();c.rect(62,62,1476,976);c.clip();
 // Offset record sleeve and metallic disc, beneath the probe engraving.
 c.save();c.translate(300,740);c.rotate(-.19);
 c.fillStyle='#9c8046';c.globalAlpha=.10;c.fillRect(-228,-211,456,456);
 c.strokeStyle='#92713b';c.lineWidth=2;c.globalAlpha=.28;c.strokeRect(-228,-211,456,456);
 c.translate(38,-32);
 const gold=c.createLinearGradient(-210,-210,210,210);
 gold.addColorStop(0,'#dcc68a');gold.addColorStop(.3,'#b39654');gold.addColorStop(.55,'#ead8a2');gold.addColorStop(1,'#9e7a3f');
 c.globalAlpha=.32;c.fillStyle=gold;c.beginPath();c.arc(0,0,220,0,Math.PI*2);c.fill();
 c.strokeStyle='#896a36';c.lineWidth=1;
 for(let radius=78;radius<216;radius+=4){c.globalAlpha=radius%12===2?.27:.15;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();}
 c.globalAlpha=.45;c.lineWidth=2;c.beginPath();c.arc(0,0,220,0,Math.PI*2);c.arc(0,0,67,0,Math.PI*2);c.stroke();
 c.fillStyle='#eee7d7';c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();
 c.fillStyle='#806534';c.font='bold 10px Arial';c.textAlign='center';c.fillText('THE SOUNDS OF EARTH',0,-30);c.font='9px monospace';c.fillText('VOYAGER / GOLDEN RECORD',0,35);
 // Schematic radial engraving on the exposed sleeve corner.
 c.strokeStyle='#806534';c.lineWidth=1;c.globalAlpha=.35;
 for(let i=0;i<12;i++){const a=i*2.399,r=27+(i*17)%41;c.beginPath();c.moveTo(-190,150);c.lineTo(-190+Math.cos(a)*r,150+Math.sin(a)*r);c.stroke();}
 c.restore();
 c.save();c.translate(1200,510);c.rotate(-.32);c.strokeStyle='#242522';c.fillStyle='#eee7d7';c.globalAlpha=.12;c.lineWidth=2;
 c.beginPath();c.ellipse(0,-130,205,80,0,0,Math.PI*2);c.stroke();
 c.beginPath();c.moveTo(-205,-130);c.quadraticCurveTo(-115,15,0,30);c.quadraticCurveTo(115,15,205,-130);c.stroke();
 for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*47,-130+Math.sqrt(Math.max(0,1-(i/4.4)**2))*72);c.quadraticCurveTo(i*21,-15,0,30);c.stroke();}
 c.beginPath();c.moveTo(-160,-145);c.lineTo(0,-290);c.lineTo(160,-145);c.moveTo(0,-290);c.lineTo(0,-130);c.stroke();c.strokeRect(-13,-310,26,25);
 c.strokeRect(-62,30,124,82);c.strokeRect(-45,43,90,55);
 for(let i=0;i<6;i++){c.beginPath();c.moveTo(-55+i*22,30);c.lineTo(-55+i*22,112);c.stroke();}
 c.beginPath();c.moveTo(-62,65);c.lineTo(-320,165);c.lineTo(-325,145);c.lineTo(-62,45);c.moveTo(62,65);c.lineTo(265,205);c.lineTo(275,190);c.lineTo(62,45);c.stroke();
 for(let i=0;i<9;i++){const x=-84-i*27,y=64+i*10;c.beginPath();c.moveTo(x,y-20);c.lineTo(x-27,y+10);c.stroke();}
 c.strokeRect(-371,139,55,47);c.strokeRect(-402,139,25,47);
 for(let i=0;i<7;i++){c.beginPath();c.moveTo(-400+i*12,132);c.lineTo(-400+i*12,192);c.stroke();}
 c.strokeRect(256,177,76,50);c.beginPath();c.arc(315,201,13,0,Math.PI*2);c.stroke();
 c.beginPath();c.moveTo(20,112);c.lineTo(105,460);c.lineTo(93,464);c.lineTo(2,112);c.stroke();
 for(let i=0;i<10;i++){const y=130+i*30;c.beginPath();c.moveTo(7+(y-112)*.26,y);c.lineTo(20+(y-112)*.245,y+25);c.stroke();}
 c.beginPath();c.moveTo(-36,105);c.lineTo(-170,480);c.moveTo(40,105);c.lineTo(300,430);c.stroke();c.restore();
 c.save();c.globalAlpha=.07;c.strokeStyle='#a72529';c.lineWidth=1;
 for(let i=0;i<4;i++){c.beginPath();c.ellipse(1130,540,330+i*56,150+i*27,-.38,0,Math.PI*2);c.stroke();}
 for(let x=100;x<1510;x+=70){c.beginPath();c.moveTo(x,100);c.lineTo(x,1010);c.stroke();}for(let y=100;y<1020;y+=70){c.beginPath();c.moveTo(90,y);c.lineTo(1510,y);c.stroke();}c.restore();
 c.restore();
 c.save();c.strokeStyle='#a72529';c.fillStyle='#a72529';c.lineWidth=2;
 for(const [x,y,sx,sy] of [[76,76,1,1],[1524,76,-1,1],[76,1024,1,-1],[1524,1024,-1,-1]]){c.beginPath();c.moveTo(x,y+35*sy);c.lineTo(x,y);c.lineTo(x+35*sx,y);c.stroke();}
 c.font='14px monospace';c.textAlign='left';c.fillText('VOYAGER 1 / THE GOLDEN RECORD',92,1008);c.textAlign='right';c.fillText('PND / COMMEMORATIVE SERIES 001',1508,1008);
 c.translate(1335,825);c.rotate(-.12);c.globalAlpha=.65;c.beginPath();c.arc(0,0,64,0,Math.PI*2);c.arc(0,0,55,0,Math.PI*2);c.stroke();c.textAlign='center';c.font='bold 13px Arial';c.fillText('EXPLORER',0,-8);c.fillText('2051',0,13);c.font='9px Arial';c.fillText('SYMBOLIC CLAIM',0,32);c.restore();
};
