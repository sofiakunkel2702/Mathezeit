/* Mathezeit: eigenständige Tafelwerkzeuge für alle Ansichten. */
(function boardTools(){
'use strict';
const NS='http://www.w3.org/2000/svg',D=document;
const el=(tag,cls)=>{const a=D.createElement(tag);if(cls)a.className=cls;return a};
const svg=(tag,attrs={},parent)=>{const a=D.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));if(parent)parent.append(a);return a};
const style=el('style');style.textContent=`
#mzInkLayer{position:fixed;inset:0;width:100%;height:100%;z-index:10010;pointer-events:none;touch-action:none;overflow:hidden}
#mzInkLayer.mz-ink-active{pointer-events:auto;cursor:crosshair}
#mzInkLayer .mz-geo-move{cursor:grab;touch-action:none}
#mzInkLayer .mz-geo-turn{cursor:alias;touch-action:none}
#mzInkLayer:not(.mz-ink-active) .mz-geo-move,#mzInkLayer:not(.mz-ink-active) .mz-geo-turn,#mzInkLayer:not(.mz-ink-active) .mz-geo-ray{pointer-events:all}
#mzInkLayer.mz-ink-active #mzGeometryObjects,#mzInkLayer.mz-ink-active #mzGeometryObjects *{pointer-events:none!important}
#mzInkLayer .mz-geo-ray{cursor:crosshair;touch-action:none}
#mzGeoAdjust{background:var(--sage);border-radius:10px;padding:6px}
#mzGeoAdjust input[type=range]{width:120px}
#mzGeoAdjust input[type=number]{width:70px;padding:5px;border:1px solid var(--line);border-radius:6px;font:inherit}
#mzInkPanel #mzGeoAngle{font-weight:bold;min-width:55px;text-align:center}
#mzInkPanel{position:fixed;left:12px;bottom:14px;z-index:10011;max-width:min(720px,calc(100vw - 24px));font-family:var(--font);color:var(--ink);display:flex;flex-direction:column;align-items:flex-start;gap:6px}
#mzInkControls{background:var(--paper);border:2px solid var(--line);border-radius:16px;box-shadow:0 6px 24px #26352c30;padding:9px;max-height:58dvh;overflow:auto;box-sizing:border-box}
#mzInkControls .mz-ink-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
#mzInkPanel button{background:var(--paper);border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;font:inherit;color:inherit;min-height:40px;touch-action:manipulation}
#mzInkPanel button[aria-pressed=true]{background:var(--sage);border-color:var(--green);box-shadow:inset 0 0 0 1px var(--green)}
#mzInkPanel button:disabled{opacity:.5}
#mzInkPanel label{display:flex;align-items:center;gap:5px;font-size:14px}
#mzInkPanel input[type=range]{width:90px}
#mzInkHint{font-size:13px;max-width:620px;margin:6px 0 0}
#mzInkPanel input[type=color]{height:35px;width:42px;border:1px solid var(--line);border-radius:6px;background:white}
@media(max-width:600px){#mzInkPanel{bottom:8px;left:8px}#mzInkPanel button{padding:7px;font-size:13px}}
`;
style.textContent+=`body[data-mzw-standalone] #mzInkLayer{z-index:4}body[data-mzw-standalone] #mzwHeader,body[data-mzw-standalone] #mzwToolbar,body[data-mzw-standalone] #mzwPages{position:relative;z-index:6}`;
D.head.append(style);
const surface=svg('svg',{id:'mzInkLayer','aria-label':'Zeichenfläche und Geometriewerkzeuge'});(D.body.hasAttribute('data-mzw-standalone')&&D.getElementById('mzWidgetBoard')||D.body).append(surface);
const ink=svg('g',{},surface),preview=svg('g',{},surface),geo=svg('g',{id:'mzGeometryObjects'},surface);
const panel=el('div');panel.id='mzInkPanel';D.body.append(panel);
const toggle=el('button');toggle.type='button';toggle.textContent='✎ Tafelwerkzeuge';toggle.setAttribute('aria-expanded','false');panel.append(toggle);
const controls=el('section');controls.id='mzInkControls';controls.hidden=true;controls.setAttribute('aria-label','Zeichen- und Geometriewerkzeuge');panel.append(controls);
function row(){const a=el('div','mz-ink-row');controls.append(a);return a}
function button(parent,label,action){const b=el('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b}
const top=row(),settings=row(),geometry=row(),adjust=row(),actions=row();adjust.id='mzGeoAdjust';adjust.hidden=true;
const hint=el('p');hint.id='mzInkHint';hint.setAttribute('aria-live','polite');controls.append(hint);
let mode='select',color='#293b31',width=4,scale=1,items=[],history=[],active=null,measure=[],pendingText='';
const tools=new Map(),objects=new Map();let sequence=0,selectedGeometry=null;
const instructions={select:'Auswahl: Bediene die Seite wie gewohnt. Lineal und Geodreieck lassen sich am Körper verschieben. Drehung am grünen Griff oder mit den Drehknöpfen. Beim Geodreieck den orangefarbenen Messschenkel auf den zweiten Winkelschenkel ziehen.',pen:'Mit Maus, Finger oder Stift auf der Seite schreiben.',marker:'Text und Bereiche transparent markieren.',calligraphy:'Mit breiter, schräger Feder schreiben.',erase:'Berühre einen gezeichneten Strich oder eine Form, um ihn zu entfernen.',line:'Start- und Endpunkt einer Linie ziehen.',rect:'Ein Rechteck aufziehen.',circle:'Eine Ellipse aufziehen.',text:'Text eingeben und anschließend an die gewünschte Stelle tippen.',angle:'Tippe nacheinander auf einen Punkt am ersten Schenkel, den Scheitelpunkt und einen Punkt am zweiten Schenkel.'};
function setMode(m){mode=mode===m&&m!=='select'?'select':m;active=null;measure=[];preview.replaceChildren();surface.classList.toggle('mz-ink-active',mode!=='select');for(const [id,b] of tools)b.setAttribute('aria-pressed',String(id===mode));for(const o of objects.values())o.g.style.pointerEvents=mode==='select'?'auto':'none';hint.textContent=instructions[mode];}
for(const [id,label] of [['select','↖ Auswahl'],['pen','✎ Stift'],['marker','▰ Textmarker'],['calligraphy','✒ Kalligrafie'],['erase','◇ Radierer'],['line','╱ Linie'],['rect','□ Rechteck'],['circle','○ Kreis'],['text','T Text']]){
 tools.set(id,button(top,label,()=>{if(id==='text'&&mode!=='text'){const t=window.prompt('Welchen Text möchtest du auf die Tafel schreiben?','');if(t===null||!t.trim())return;pendingText=t.trim().slice(0,500)}setMode(id)}))
}
const colorLabel=el('label');colorLabel.append('Farbe ');const cp=el('input');cp.type='color';cp.value=color;cp.oninput=()=>color=cp.value;colorLabel.append(cp);settings.append(colorLabel);
const wLabel=el('label');wLabel.append('Strichstärke ');const wr=el('input');wr.type='range';wr.min=1;wr.max=22;wr.value=width;wr.oninput=()=>width=Number(wr.value);wLabel.append(wr);settings.append(wLabel);
const scaleLabel=el('label');scaleLabel.append('Maßstab ');const sr=el('input');sr.type='range';sr.min=.5;sr.max=2;sr.step=.05;sr.value=1;sr.title='Maßstab des Lineals an die Tafel anpassen';sr.oninput=()=>{scale=Number(sr.value);for(const o of objects.values())position(o)};scaleLabel.append(sr);geometry.append(scaleLabel);
const save=()=>{history.push(items.slice());if(history.length>60)history.shift()};
const coord=e=>({x:e.clientX,y:e.clientY});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const segmentDistance=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return dist(p,{x:a.x+t*dx,y:a.y+t*dy})};
function paintItem(item,parent){
 const p=item.points,a=p[0],b=p[p.length-1],common={stroke:item.color,'stroke-width':item.width,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
 if(item.kind==='pen'||item.kind==='marker'||item.kind==='calligraphy'){
   if(item.kind==='calligraphy'){const g=svg('g',{},parent);for(let i=0;i<p.length;i++){const q=p[i];if(i){const prev=p[i-1];svg('line',{x1:prev.x,y1:prev.y,x2:q.x,y2:q.y,stroke:item.color,'stroke-width':Math.max(1,item.width*.5),'stroke-linecap':'round'},g)}svg('ellipse',{cx:q.x,cy:q.y,rx:Math.max(1,item.width),ry:Math.max(.7,item.width*.3),transform:'rotate(-45 '+q.x+' '+q.y+')',fill:item.color},g)}return g}
   return svg('path',{...common,d:'M '+p.map(q=>q.x+' '+q.y).join(' L ')+(p.length===1?' l .1 0':''),'stroke-width':item.kind==='marker'?Math.max(12,item.width*3):item.width,opacity:item.kind==='marker'?.32:1},parent);
 }
 if(item.kind==='line')return svg('line',{...common,x1:a.x,y1:a.y,x2:b.x,y2:b.y},parent);
 if(item.kind==='rect')return svg('rect',{...common,x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.abs(a.x-b.x),height:Math.abs(a.y-b.y)},parent);
 if(item.kind==='circle')return svg('ellipse',{...common,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,rx:Math.abs(a.x-b.x)/2,ry:Math.abs(a.y-b.y)/2},parent);
 if(item.kind==='text'){const t=svg('text',{x:a.x,y:a.y,fill:item.color,'font-size':Math.max(18,item.width*6),'font-family':'var(--font)'},parent);t.textContent=item.text;return t}
 if(item.kind==='angle'){
   const [u,v,w]=p,g=svg('g',{},parent);const aa=Math.atan2(u.y-v.y,u.x-v.x),bb=Math.atan2(w.y-v.y,w.x-v.x);let delta=((bb-aa+3*Math.PI)%(2*Math.PI))-Math.PI;const radius=Math.min(48,dist(u,v)*.55,dist(w,v)*.55),end=aa+delta;
   svg('path',{...common,d:'M '+u.x+' '+u.y+' L '+v.x+' '+v.y+' L '+w.x+' '+w.y},g);
   svg('path',{...common,'stroke-width':2,d:'M '+(v.x+radius*Math.cos(aa))+' '+(v.y+radius*Math.sin(aa))+' A '+radius+' '+radius+' 0 0 '+(delta>=0?1:0)+' '+(v.x+radius*Math.cos(end))+' '+(v.y+radius*Math.sin(end))},g);
   const t=svg('text',{x:v.x+(radius+23)*Math.cos(aa+delta/2),y:v.y+(radius+23)*Math.sin(aa+delta/2),fill:item.color,stroke:'#fffefa','stroke-width':4,'paint-order':'stroke','font-size':21,'font-weight':700,'text-anchor':'middle','dominant-baseline':'middle'},g);t.textContent=Math.round(Math.abs(delta)*180/Math.PI*10)/10+'°';return g;
 }
}
function redraw(){ink.replaceChildren();for(const item of items){const g=svg('g',{'data-ink-id':item.id},ink);paintItem(item,g)}undo.disabled=!history.length}
function eraseAt(p){let idx=-1;for(let i=items.length-1;i>=0;i--){const a=items[i],pts=a.points,tol=12+Math.max(a.width,a.kind==='marker'?a.width*3:0)/2;let hit=false;if(['pen','marker','calligraphy','line','angle'].includes(a.kind)){hit=pts.some(q=>dist(q,p)<tol)||pts.slice(1).some((q,j)=>segmentDistance(p,pts[j],q)<tol)}else{const node=ink.children[i];if(node){const b=node.getBoundingClientRect();hit=p.x>=b.left-tol&&p.x<=b.right+tol&&p.y>=b.top-tol&&p.y<=b.bottom+tol}}if(hit){idx=i;break}}if(idx>=0){if(!active?.saved){save();if(active)active.saved=true}items.splice(idx,1);redraw()}}
surface.addEventListener('pointerdown',e=>{if(mode==='select'||active||e.button>0)return;e.preventDefault();const p=coord(e);
 if(mode==='angle'){if(measure.length&&dist(p,measure[measure.length-1])<4)return;measure.push(p);preview.replaceChildren();for(const q of measure)svg('circle',{cx:q.x,cy:q.y,r:4,fill:color},preview);if(measure.length===2)svg('line',{x1:measure[0].x,y1:measure[0].y,x2:p.x,y2:p.y,stroke:color,'stroke-width':2},preview);if(measure.length===3){save();items.push({id:++sequence,kind:'angle',points:measure.slice(),color,width:Math.max(2,width)});measure=[];preview.replaceChildren();redraw();hint.textContent='Winkel eingezeichnet. Tippe auf drei weitere Punkte für den nächsten Winkel.'}else hint.textContent=measure.length===1?'Jetzt den Scheitelpunkt antippen.':'Jetzt einen Punkt auf dem zweiten Schenkel antippen.';return}
 if(mode==='text'){save();items.push({id:++sequence,kind:'text',points:[p],color,width,text:pendingText});redraw();setMode('select');return}
 active={id:++sequence,pointer:e.pointerId,kind:mode,points:[p],color,width,saved:false};surface.setPointerCapture(e.pointerId);if(mode==='erase'){eraseAt(p);return}preview.replaceChildren();paintItem(active,preview);
});
surface.addEventListener('pointermove',e=>{if(!active||active.pointer!==e.pointerId)return;const p=coord(e);if(active.kind==='erase'){eraseAt(p);return}if(['pen','marker','calligraphy'].includes(active.kind))active.points.push(p);else active.points=[active.points[0],p];preview.replaceChildren();paintItem(active,preview)});
function end(e){if(!active||active.pointer!==e.pointerId)return;if(active.kind!=='erase'){save();items.push(active);redraw()}active=null;preview.replaceChildren()}
surface.addEventListener('pointerup',end);surface.addEventListener('pointercancel',e=>{if(active?.pointer===e.pointerId){active=null;preview.replaceChildren()}});
function normalized(a){return (a%360+360)%360}
function position(o){o.g.setAttribute('transform','translate('+o.x+' '+o.y+') rotate('+o.angle+') scale('+o.factor*scale+')');o.readout.textContent=Math.round(normalized(o.angle))%360+'°';if(o===selectedGeometry)syncAdjust()}
function syncAdjust(){adjust.hidden=!selectedGeometry;if(!selectedGeometry)return;geoName.textContent=selectedGeometry.kind==='triangle'?'Geodreieck':'Lineal';const v=Math.round(normalized(selectedGeometry.angle))%360;rotRange.value=v;rotNumber.value=v;angleControl.hidden=selectedGeometry.kind!=='triangle';angleOutput.textContent=selectedGeometry.kind==='triangle'?Math.round(selectedGeometry.ray)+'°':'';if(selectedGeometry.kind==='triangle')rayRange.value=Math.round(selectedGeometry.ray)}
function selectGeometry(o){selectedGeometry=o;syncAdjust()}
function setRotation(a){if(!selectedGeometry||!Number.isFinite(a))return;selectedGeometry.angle=normalized(a);position(selectedGeometry)}
const geoName=el('strong');adjust.append(geoName);
button(adjust,'↶ 15°',()=>{if(selectedGeometry)setRotation(selectedGeometry.angle-15)});
button(adjust,'↶ 1°',()=>{if(selectedGeometry)setRotation(selectedGeometry.angle-1)});
const rotRange=el('input');rotRange.type='range';rotRange.min=0;rotRange.max=359;rotRange.step=1;rotRange.setAttribute('aria-label','Drehwinkel');rotRange.oninput=()=>setRotation(Number(rotRange.value));adjust.append(rotRange);
const rotNumber=el('input');rotNumber.type='number';rotNumber.min=0;rotNumber.max=359;rotNumber.step=1;rotNumber.setAttribute('aria-label','Drehwinkel in Grad');rotNumber.onchange=()=>setRotation(Number(rotNumber.value));adjust.append(rotNumber);
button(adjust,'1° ↷',()=>{if(selectedGeometry)setRotation(selectedGeometry.angle+1)});
button(adjust,'15° ↷',()=>{if(selectedGeometry)setRotation(selectedGeometry.angle+15)});
button(adjust,'0°',()=>setRotation(0));
const angleControl=el('label');angleControl.append('Messwinkel ');const rayRange=el('input');rayRange.type='range';rayRange.min=0;rayRange.max=180;rayRange.step=1;rayRange.setAttribute('aria-label','Messschenkel in Grad');rayRange.oninput=()=>{if(selectedGeometry?.kind==='triangle'){selectedGeometry.ray=Number(rayRange.value);paintRay(selectedGeometry)}};angleControl.append(rayRange);const angleOutput=el('strong');angleOutput.id='mzGeoAngle';angleControl.append(angleOutput);adjust.append(angleControl);
function paintRay(o){if(!o.rayGroup)return;const a=o.ray*Math.PI/180,x=152*Math.cos(a),y=-152*Math.sin(a),r=43;const endX=r*Math.cos(a),endY=-r*Math.sin(a);o.rayLine.setAttribute('x2',x);o.rayLine.setAttribute('y2',y);o.rayKnob.setAttribute('cx',x);o.rayKnob.setAttribute('cy',y);o.rayArc.setAttribute('d',o.ray===0?'':('M '+r+' 0 A '+r+' '+r+' 0 0 0 '+endX+' '+endY));o.rayText.setAttribute('x',62*Math.cos(a/2));o.rayText.setAttribute('y',-62*Math.sin(a/2));o.rayText.textContent=Math.round(o.ray)+'°';if(o===selectedGeometry)syncAdjust()}
function dragGeometry(target,o,type){
 target.addEventListener('pointerdown',e=>{if(mode!=='select'||e.button>0)return;e.preventDefault();e.stopPropagation();selectGeometry(o);const id=e.pointerId,start=coord(e),x=o.x,y=o.y,angle=o.angle,initial=Math.atan2(start.y-y,start.x-x);
 const move=ev=>{if(ev.pointerId!==id)return;ev.preventDefault();if(type==='turn'){const a=Math.atan2(ev.clientY-y,ev.clientX-x);o.angle=angle+(a-initial)*180/Math.PI;if(ev.shiftKey)o.angle=Math.round(o.angle/5)*5;position(o)}else if(type==='ray'){const local=normalized(-(Math.atan2(ev.clientY-o.y,ev.clientX-o.x)*180/Math.PI-o.angle));o.ray=local<=180?local:(local<270?180:0);paintRay(o)}else{o.x=Math.max(0,Math.min(innerWidth,x+ev.clientX-start.x));o.y=Math.max(0,Math.min(innerHeight,y+ev.clientY-start.y));position(o)}};
 const end=ev=>{if(ev.pointerId!==id)return;window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);window.removeEventListener('blur',cancel)};const cancel=()=>end({pointerId:id});
 window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);window.addEventListener('blur',cancel);try{surface.setPointerCapture(id)}catch{}
 });
}
function geometryTool(kind){
 if(objects.has(kind)){const old=objects.get(kind);old.g.remove();objects.delete(kind);geoButtons.get(kind).setAttribute('aria-pressed','false');if(selectedGeometry===old)selectGeometry([...objects.values()].at(-1)||null);return}
 setMode('select');const g=svg('g',{},geo),body=svg('g',{class:'mz-geo-move'},g);
 const o={g,kind,x:Math.round(innerWidth*.5),y:Math.round(innerHeight*(kind==='ruler'?.35:.52)),angle:0,ray:60,factor:Math.min(1,(innerWidth-45)/(kind==='ruler'?756:400))};
 if(kind==='ruler'){
  svg('rect',{x:-378,y:0,width:756,height:65,rx:6,fill:'#fff2a1','fill-opacity':.63,stroke:'#796a35','stroke-width':1.5},body);
  for(let i=0;i<=200;i++){const x=-378+i*3.78,h=i%10===0?24:i%5===0?16:9;svg('line',{x1:x,y1:0,x2:x,y2:h,stroke:'#514b31','stroke-width':i%10===0?1.5:.8},body);if(i%10===0){const t=svg('text',{x,y:39,'text-anchor':'middle','font-size':12,fill:'#514b31'},body);t.textContent=i/10}}
  const label=svg('text',{x:0,y:56,'text-anchor':'middle','font-size':12,fill:'#514b31'},body);label.textContent='cm · Maßstab einstellbar';
 }else{
  svg('path',{d:'M -190 0 L 190 0 L 0 -190 Z',fill:'#d9ead4','fill-opacity':.69,stroke:'#426746','stroke-width':1.7},body);
  for(let i=0;i<=100;i++){const x=-189+i*3.78,h=i%10===0?13:i%5===0?9:5;svg('line',{x1:x,y1:0,x2:x,y2:-h,stroke:'#314e36','stroke-width':.85},body);if(i%10===0){const t=svg('text',{x,y:-19,'text-anchor':'middle','font-size':10,fill:'#314e36'},body);t.textContent=(i/10)-5}}
  svg('path',{d:'M 92 0 A 92 92 0 0 0 -92 0',fill:'none',stroke:'#426746','stroke-width':1.2},body);
  for(let i=0;i<=180;i++){const a=i*Math.PI/180,rad=92,inner=rad-(i%10===0?10:i%5===0?6:3);svg('line',{x1:rad*Math.cos(a),y1:-rad*Math.sin(a),x2:inner*Math.cos(a),y2:-inner*Math.sin(a),stroke:'#314e36','stroke-width':i%10===0?1:.6},body);if(i%15===0){const t=svg('text',{x:70*Math.cos(a),y:-70*Math.sin(a),'text-anchor':'middle','dominant-baseline':'central','font-size':10,fill:'#314e36'},body);t.textContent=i;if(i>0&&i<180){const t2=svg('text',{x:106*Math.cos(a),y:-106*Math.sin(a),'text-anchor':'middle','dominant-baseline':'central','font-size':9,fill:'#557c9c'},body);t2.textContent=180-i}}}
  svg('path',{d:'M -7 0 H 7 M 0 -7 V 7',stroke:'#b33b31','stroke-width':1.5},body);
  const title=svg('text',{x:0,y:-137,'font-size':12,'text-anchor':'middle',fill:'#314e36'},body);title.textContent='Geodreieck';
 }
 if(kind==='triangle'){
  const rayGroup=svg('g',{},g);o.rayGroup=rayGroup;
  svg('line',{x1:0,y1:0,x2:165,y2:0,stroke:'#bd6329','stroke-width':2.5,'stroke-dasharray':'5 3','pointer-events':'none'},rayGroup);
  o.rayArc=svg('path',{fill:'none',stroke:'#bd6329','stroke-width':2.5,'pointer-events':'none'},rayGroup);
  o.rayText=svg('text',{'font-size':15,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',fill:'#a74c1d',stroke:'#fffefa','stroke-width':3,'paint-order':'stroke','pointer-events':'none'},rayGroup);
  const rayHandle=svg('g',{class:'mz-geo-ray'},rayGroup);
  o.rayLine=svg('line',{x1:0,y1:0,stroke:'#bd6329','stroke-width':3,'stroke-linecap':'round'},rayHandle);
  o.rayKnob=svg('circle',{r:17,fill:'#bd6329',stroke:'white','stroke-width':2},rayHandle);
  dragGeometry(rayHandle,o,'ray');paintRay(o);
 }
 const handle=svg('g',{class:'mz-geo-turn'},g),hx=kind==='ruler'?340:174,hy=kind==='ruler'?-33:-34;
 svg('circle',{cx:hx,cy:hy,r:23,fill:'#426746',stroke:'white','stroke-width':2},handle);const rotate=svg('text',{x:hx,y:hy+5,'font-size':21,'text-anchor':'middle',fill:'white','pointer-events':'none'},handle);rotate.textContent='↻';
 o.readout=svg('text',{x:0,y:kind==='ruler'?-12:22,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'#293b31',stroke:'#fffefa','stroke-width':3,'paint-order':'stroke','pointer-events':'none'},g);
 dragGeometry(body,o,'move');dragGeometry(handle,o,'turn');objects.set(kind,o);selectGeometry(o);position(o);geoButtons.get(kind).setAttribute('aria-pressed','true');g.style.pointerEvents='auto';
}
const geoButtons=new Map();
for(const [id,name] of [['ruler','Lineal'],['triangle','Geodreieck']]){const b=button(geometry,name,()=>geometryTool(id));b.setAttribute('aria-pressed','false');geoButtons.set(id,b)}
tools.set('angle',button(geometry,'∠ Winkel messen',()=>setMode('angle')));
const undo=button(actions,'↶ Rückgängig',()=>{if(history.length){items=history.pop();redraw()}});
button(actions,'Zeichnung löschen',()=>{if(items.length&&window.confirm('Alle Tafelzeichnungen dieser Sitzung löschen?')){save();items=[];redraw()}});
button(actions,'Schließen',()=>{controls.hidden=true;toggle.setAttribute('aria-expanded','false');setMode('select')});
toggle.onclick=()=>{controls.hidden=!controls.hidden;toggle.setAttribute('aria-expanded',String(!controls.hidden));if(controls.hidden)setMode('select')};
D.addEventListener('keydown',e=>{if(e.key==='Escape'&&!controls.hidden){setMode('select')}});
window.addEventListener('resize',()=>{for(const o of objects.values()){o.x=Math.min(o.x,innerWidth);o.y=Math.min(o.y,innerHeight);position(o)}});
window.mzTafelTools={open(){controls.hidden=!controls.hidden;toggle.setAttribute('aria-expanded',String(!controls.hidden));if(controls.hidden)setMode('select')},choose(m){if(tools.has(m)){if(mode!==m)setMode(m);else if(m!=='select')setMode('select');controls.hidden=true;toggle.setAttribute('aria-expanded','false')}},geometry(k){if(geoButtons.has(k)){geometryTool(k);controls.hidden=false;toggle.setAttribute('aria-expanded','true')}},undo(){undo.click()},current(){return mode}};
setMode('select');redraw();
})();
