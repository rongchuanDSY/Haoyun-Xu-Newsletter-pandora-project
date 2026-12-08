(() => {
 'use strict';
 const root=document.querySelector('#pixel');
 const terminal=root.querySelector('.terminal');
 terminal.classList.add('pixel-ui');
 terminal.innerHTML=`<div class="meta">PANDORA / PUBLIC ACCESS TERMINAL · LOCAL DEMONSTRATION</div><div class="terminal-inner"><div><div class="pixel-map-wrap"><canvas id="pixel-map" width="600" height="600" tabindex="0" role="img" aria-label="Pandora map. Click to select a pixel; arrow keys move the selection. Coordinate inputs provide an alternative."></canvas></div><div class="globe-views" role="group" aria-label="Globe viewpoint"><button type="button" data-view="front" aria-pressed="true">Front</button><button type="button" data-view="back" aria-pressed="false">Back</button><button type="button" data-view="left" aria-pressed="false">Left</button><button type="button" data-view="right" aria-pressed="false">Right</button><button type="button" data-view="top" aria-pressed="false">Top</button><button type="button" data-view="bottom" aria-pressed="false">Bottom</button></div><div class="pixel-tools"><label for="map-zoom">ZOOM <output id="zoom-label">1×</output></label><input id="map-zoom" type="range" min="1" max="10" value="1"><button type="button" id="reset-map">Reset view</button></div><p class="small">Choose a view, then click the globe. Arrow keys move one pixel. Zoom centres on your selection. All six views share one atlas: X and Y range from 0 to 999. Coordinates mark each cell’s centre. Longitude wraps at 180°; the exact poles use the prime-meridian cell. Cells near the poles cover less surface area.</p></div><form id="pixel-form"><p class="territory-line">Choose your “territory”.<br>Sovereignty not included.</p><p class="label" style="color:#b5d4d5">SELECTED PIXEL</p><h3 id="selected-id"></h3><p class="meta" id="selected-coordinates"></p><div class="pixel-coordinates"><label>X COORDINATE<input id="pixel-x" type="number" min="0" max="999" step="1" value="818" required></label><label>Y COORDINATE<input id="pixel-y" type="number" min="0" max="999" step="1" value="72" required></label></div><button type="button" id="select-coordinates">Select coordinates</button><button type="button" class="random-action" id="random-pixel">Select a random pixel</button><label for="explorer-name">EXPLORER NAME</label><input id="explorer-name" placeholder="Enter your name" maxlength="60" autocomplete="name" required><button type="submit" class="claim-action">Create my certificate</button><p class="small pixel-status" id="pixel-status" role="status" aria-live="polite">Choose a pixel and enter your name.</p><p class="small">This demo runs in your browser. Your name is not sent to a server. Pixels are not reserved; other visitors may select the same one.</p></form></div>`;
 const panel=root.querySelector('.certificate');
 panel.innerHTML='<canvas id="explorer-certificate" width="1600" height="1100" role="img" aria-label="Sample certificate. Create a personalised certificate using the form."></canvas><button type="button" class="certificate-download" id="download-certificate" disabled>Download certificate · PNG</button><p class="small" id="certificate-caption">Sample only. Enter your name and create a certificate.</p>';
 const $=id=>document.getElementById(id);
 const canvas=$('pixel-map'),ctx=canvas.getContext('2d');
 const atlas=document.createElement('canvas');atlas.width=atlas.height=1000;
 PandoraTerrain(atlas.getContext('2d'));
 let selected={x:818,y:72},zoom=1,view={x:0,y:0,size:1000},record=null;
 const id=p=>'PND-'+String(p.y*1000+p.x+1).padStart(6,'0');
 const globe=new PandoraGlobe(canvas,atlas);
 function render(){globe.draw(selected,zoom);}
 function clearView(){terminal.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));}
 function invalidate(){record=null;$('download-certificate').disabled=true;$('certificate-caption').textContent='Create a certificate using your current name and pixel selection.';drawCertificate(null);}
 function select(x,y,focus=true){selected={x,y};if(focus){globe.focus(selected);clearView();}$('pixel-x').value=x;$('pixel-y').value=y;$('selected-id').textContent=id(selected);$('selected-coordinates').textContent=`${PandoraCoordinates.label(selected)} · ATLAS X: ${x} / Y: ${y}`;canvas.setAttribute('aria-label',`Pandora map. Selected ${id(selected)}, X ${x}, Y ${y}. Click or use arrow keys to change selection.`);invalidate();render();$('pixel-status').textContent=`Selected ${id(selected)}. X: ${x}, Y: ${y}.`;}
 function inputCoordinates(){const a=$('pixel-x'),b=$('pixel-y');if(!a.reportValidity()||!b.reportValidity())return false;select(Number(a.value),Number(b.value));return true;}
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),p=globe.hit((e.clientX-r.left)/r.width*600,(e.clientY-r.top)/r.height*600);if(p)select(p.x,p.y,false);});
 terminal.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{globe.view(button.dataset.view);clearView();button.setAttribute('aria-pressed','true');render();}));
 canvas.addEventListener('keydown',e=>{const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!moves[e.key])return;e.preventDefault();const [dx,dy]=moves[e.key];select(PandoraCoordinates.wrap(selected.x+dx),Math.max(0,Math.min(999,selected.y+dy)));});
 $('select-coordinates').addEventListener('click',inputCoordinates);
 $('random-pixel').addEventListener('click',()=>select(Math.floor(Math.random()*1000),Math.floor(Math.random()*1000)));
 $('map-zoom').addEventListener('input',e=>{zoom=Number(e.target.value);globe.focus(selected);clearView();$('zoom-label').textContent=zoom+'×';render();});
 $('reset-map').addEventListener('click',()=>{zoom=1;$('map-zoom').value=1;$('zoom-label').textContent='1×';render();});
 $('explorer-name').addEventListener('input',()=>{$('explorer-name').setCustomValidity('');invalidate();});
 for(const name of ['pixel-x','pixel-y'])$(name).addEventListener('input',invalidate);
 const cert=$('explorer-certificate'),c=cert.getContext('2d');
 function drawCertificate(r){
   c.fillStyle='#eee7d7';c.fillRect(0,0,1600,1100);drawVoyagerCertificateArt(c);c.strokeStyle='#a72529';c.lineWidth=5;c.strokeRect(35,35,1530,1030);c.lineWidth=1;c.strokeRect(52,52,1496,996);
   c.textAlign='center';c.fillStyle='#242522';c.font='22px Arial';c.fillText('SPACEX / PANDORA EXPLORATION PROGRAM',800,113);
   c.fillStyle='#a72529';c.font='bold 66px Arial';c.fillText('EXPLORER CERTIFICATE',800,224);
   c.font='21px Arial';c.fillStyle='#242522';c.fillText('THIS CERTIFICATE RECOGNISES',800,330);
   let font=76;const name=r?r.name:'YOUR NAME';c.font=font+'px Georgia';while(c.measureText(name).width>1350&&font>20){font--;c.font=font+'px Georgia';}c.fillText(name,800,452);
   c.font='28px Georgia';c.fillText('as a participant in the Pandora Pixel Initiative.',800,518);
   c.strokeStyle='#82918b';c.beginPath();c.moveTo(160,575);c.lineTo(1440,575);c.stroke();
   c.font='bold 36px monospace';c.fillText(r?id(r):id(selected),800,650);c.font='24px monospace';c.fillText(`IMAGE COORDINATES / X: ${r?r.x:selected.x} · Y: ${r?r.y:selected.y}`,800,700);
   c.font='22px monospace';c.fillText('CELL CENTRE / '+PandoraCoordinates.label(r||selected),800,733);
   c.font='23px Arial';c.fillText('ISSUE DATE / DECEMBER 2050 · FICTIONAL TIMELINE',800,762);
   c.fillStyle='#a72529';c.font='bold 30px Arial';c.fillText('ONE WORLD. ONE MILLION PIXELS.',800,857);
   c.fillStyle='#242522';c.font='20px Arial';c.fillText('A souvenir, not a land deed. Pixel selections are symbolic and non-exclusive.',800,930);c.fillText('Independent academic fiction. Not affiliated with SpaceX or Avatar.',800,965);
   if(!r){c.fillStyle='#a72529';c.font='bold 20px Arial';c.fillText('SAMPLE / NOT PERSONALISED',800,1010);}
 }
 $('pixel-form').addEventListener('submit',e=>{e.preventDefault();const input=$('explorer-name'),name=input.value.trim();if(!name){input.setCustomValidity('Please enter your name.');input.reportValidity();return;}if(!inputCoordinates())return;record={...selected,name};drawCertificate(record);$('download-certificate').disabled=false;$('certificate-caption').textContent=`${name} · ${id(record)} · ${PandoraCoordinates.label(record)} · X: ${record.x}, Y: ${record.y}`;cert.setAttribute('aria-label',`Certificate for ${name}, ${id(record)}, X ${record.x}, Y ${record.y}, December 2050.`);$('pixel-status').textContent='Your certificate is ready. Download the PNG below.';});
 $('download-certificate').addEventListener('click',()=>{if(!record)return;const filename='Pandora-'+id(record)+'.png';cert.toBlob(blob=>{if(!blob){$('pixel-status').textContent='Image export failed. Please try again.';return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);},'image/png');});
 select(818,72,false);
})();
