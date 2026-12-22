/* Mathezeit: eigenständige Tafelwerkzeuge für alle Ansichten. */
(function boardTools(){
'use strict';
const NS='http://www.w3.org/2000/svg',D=document;
// The standalone board waits for Cloud.prepare() before creating its DOM.
// Do not mount the ink surface or bind the dock until that DOM exists.
if(D.body.hasAttribute('data-mzw-standalone')&&(!D.getElementById('mzWidgetBoard')||!D.getElementById('mzwDock')?.querySelector('button[aria-label="Stift"]'))){
 const observer=new MutationObserver(()=>{
  if(!D.getElementById('mzWidgetBoard')||!D.getElementById('mzwDock')?.querySelector('button[aria-label="Stift"]'))return;
  observer.disconnect();boardTools();
 });
 observer.observe(D.body,{childList:true,subtree:true});
 return;
}
if(D.getElementById('mzInkLayer'))return;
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
style.textContent+=`body[data-mzw-standalone] #mzInkLayer{z-index:4}body[data-mzw-standalone] #mzInkLayer.mz-ink-active{z-index:5}body[data-mzw-standalone] #mzwDock{position:relative;z-index:6}body[data-mzw-standalone] #mzwHeader,body[data-mzw-standalone] #mzwToolbar,body[data-mzw-standalone] #mzwPages{position:relative;z-index:6}`;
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
function setMode(m){mode=mode===m&&m!=='select'?'select':m;active=null;measure=[];preview.replaceChildren();surface.classList.toggle('mz-ink-active',mode!=='select');for(const [id,b] of tools)b.setAttribute('aria-pressed',String(id===mode));for(const o of objects.values())o.g.style.pointerEvents=mode==='select'?'auto':'none';hint.textContent=instructions[mode]||(shapeInfo.has(mode)?'Form auf der Tafel aufziehen.':'');syncDockSelection();}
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

const dockShapes=[
 ['square','Quadrat','M12 12 H88 V88 H12 Z'],['rectangle','Rechteck','M5 22 H95 V78 H5 Z'],['diamond','Raute','M50 5 L95 50 50 95 5 50 Z'],['parallelogram','Parallelogramm','M25 15 H95 L75 85 H5 Z'],['trapezoid','Trapez','M25 15 H75 L95 85 H5 Z'],
 ['righttriangle','Rechtwinkliges Dreieck','M8 8 V92 H92 Z'],['triangle','Dreieck','M50 5 L95 90 H5 Z'],['pentagon','Fünfeck','M50 5 L95 38 78 92 H22 L5 38 Z'],['hexagon','Sechseck','M25 8 H75 L97 50 75 92 H25 L3 50 Z'],['octagon','Achteck','M30 5 H70 L95 30 V70 L70 95 H30 L5 70 V30 Z'],
 ['circle','Kreis','M50 5 A45 45 0 1 1 50 95 A45 45 0 1 1 50 5 Z'],['ellipse','Oval','M50 18 A45 32 0 1 1 50 82 A45 32 0 1 1 50 18 Z'],['heart','Herz','M50 92 C35 79 5 58 5 31 C5 5 37 2 50 25 C63 2 95 5 95 31 C95 58 65 79 50 92 Z'],['star','Stern','M50 3 L61 35 96 35 68 56 79 92 50 70 21 92 32 56 4 35 39 35 Z'],['speech','Sprechblase','M8 12 H92 Q97 12 97 20 V70 Q97 78 89 78 H43 L22 94 V78 H8 Q3 78 3 70 V20 Q3 12 8 12 Z']
];
const dockSolids=[
 ['cube','Würfel','M8 30 H68 V90 H8 Z M8 30 L32 6 H92 V66 L68 90 M68 30 L92 6','M32 6 V66 L8 90 M32 66 H92'],
 ['cuboid','Quader','M5 35 H74 V85 H5 Z M5 35 L25 15 H95 V65 L74 85 M74 35 L95 15','M25 15 V65 L5 85 M25 65 H95'],
 ['cylinder','Zylinder','M10 18 A40 13 0 1 0 90 18 A40 13 0 1 0 10 18 M10 18 V82 A40 13 0 0 0 90 82 V18','M10 82 A40 13 0 0 1 90 82'],
 ['cone','Kegel','M10 80 L50 5 90 80 A40 13 0 0 1 10 80','M10 80 A40 13 0 0 1 90 80'],
 ['sphere','Kugel','M50 5 A45 45 0 1 1 50 95 A45 45 0 1 1 50 5 M5 50 A45 15 0 0 0 95 50','M5 50 A45 15 0 0 1 95 50'],
 ['pyramid','Pyramide','M50 5 L5 75 55 95 95 65 Z M50 5 L55 95','M5 75 L45 45 95 65 M45 45 L50 5'],
 ['prism','Dreiecksprisma','M5 70 L35 15 65 70 Z M35 15 L65 5 95 60 65 70 M95 60 L65 5','M5 70 L35 60 95 60 M35 60 L65 5'],
 ['hemisphere','Halbkugel','M5 70 A45 45 0 0 1 95 70 A45 15 0 0 1 5 70','M5 70 A45 15 0 0 1 95 70']
];
const dockLines=[['straight','Linie','M8 92 L92 8'],['dashed','Gestrichelte Linie','M8 92 L92 8'],['arrow','Pfeil','M8 92 L92 8 M60 8 H92 V40'],['doublearrow','Doppelpfeil','M8 92 L92 8 M60 8 H92 V40 M8 60 V92 H40']];
const shapeInfo=new Map([...dockShapes,...dockSolids,...dockLines].map(d=>['shape-'+d[0],d]));
let dockFill=false;
function paintDockShape(item,parent,common,a,b){
 const entry=shapeInfo.get(item.kind),key=entry[0];
 if(dockLines.includes(entry)){
  const g=svg('g',{},parent),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
  svg('line',{...common,x1:a.x,y1:a.y,x2:b.x,y2:b.y,...(key==='dashed'?{'stroke-dasharray':Math.max(5,item.width*3)+' '+Math.max(4,item.width*2)}:{})},g);
  function head(p,t){if(len<2)return;const h=Math.min(len*.35,Math.max(13,item.width*4));svg('path',{...common,d:'M '+(p.x-h*Math.cos(t-.48))+' '+(p.y-h*Math.sin(t-.48))+' L '+p.x+' '+p.y+' L '+(p.x-h*Math.cos(t+.48))+' '+(p.y-h*Math.sin(t+.48))},g)}
  if(key==='arrow'||key==='doublearrow')head(b,ang);if(key==='doublearrow')head(a,ang+Math.PI);return g;
 }
 let x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y);
 if(['square','circle','cube','sphere'].includes(key)){const n=Math.min(w,h);if(b.x<a.x)x=a.x-n;if(b.y<a.y)y=a.y-n;w=h=n}
 const g=svg('g',{transform:'translate('+x+' '+y+') scale('+Math.max(.01,w/100)+' '+Math.max(.01,h/100)+')'},parent);
 const attrs={...common,'vector-effect':'non-scaling-stroke'};
 svg('path',{...attrs,d:entry[2],fill:item.fill&&dockShapes.includes(entry)?item.color:'none'},g);
 if(entry[3])svg('path',{...attrs,d:entry[3],'stroke-dasharray':'5 4'},g);return g;
}

function paintItem(item,parent){
 const p=item.points,a=p[0],b=p[p.length-1],common={stroke:item.color,'stroke-width':item.width,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
 if(item.kind==='pen'||item.kind==='marker'||item.kind==='calligraphy'){
   if(item.kind==='calligraphy'){const g=svg('g',{},parent);for(let i=0;i<p.length;i++){const q=p[i];if(i){const prev=p[i-1];svg('line',{x1:prev.x,y1:prev.y,x2:q.x,y2:q.y,stroke:item.color,'stroke-width':Math.max(1,item.width*.5),'stroke-linecap':'round'},g)}svg('ellipse',{cx:q.x,cy:q.y,rx:Math.max(1,item.width),ry:Math.max(.7,item.width*.3),transform:'rotate(-45 '+q.x+' '+q.y+')',fill:item.color},g)}return g}
   return svg('path',{...common,d:'M '+p.map(q=>q.x+' '+q.y).join(' L ')+(p.length===1?' l .1 0':''),'stroke-width':item.kind==='marker'?Math.max(12,item.width*3):item.width,opacity:item.kind==='marker'?.32:1},parent);
 }
 if(shapeInfo.has(item.kind))return paintDockShape(item,parent,common,a,b);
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
let restoringInk=false;
function drawingBounds(){const stage=D.getElementById('mzwStage'),r=stage?.getBoundingClientRect();return r&&r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height}:{x:0,y:0,w:innerWidth||1,h:innerHeight||1}}
function serializeDrawing(){const r=drawingBounds(),unit=Math.max(1,Math.min(r.w,r.h));return {version:1,items:items.map(item=>({kind:item.kind,color:item.color,width:item.width/unit,points:item.points.map(p=>({x:(p.x-r.x)/r.w,y:(p.y-r.y)/r.h})),text:item.text||'',fill:!!item.fill}))}}
function restoreDrawing(data){restoringInk=true;try{const r=drawingBounds(),unit=Math.max(1,Math.min(r.w,r.h));const allowed=new Set(['pen','marker','calligraphy','line','rect','circle','text','angle',...shapeInfo.keys()]);items=[];for(const item of (data?.version===1&&Array.isArray(data.items)?data.items:[])){if(!item||!allowed.has(item.kind)||!Array.isArray(item.points)||!item.points.length||item.points.length>30000)continue;const points=item.points.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<10&&Math.abs(p.y)<10).map(p=>({x:r.x+p.x*r.w,y:r.y+p.y*r.h}));if(!points.length||(item.kind==='angle'&&points.length!==3))continue;items.push({id:++sequence,kind:item.kind,color:/^#[0-9a-f]{6}$/i.test(item.color)?item.color:'#293b31',width:Math.max(.5,Math.min(80,Number(item.width)*unit||4)),points,text:String(item.text||'').slice(0,500),fill:!!item.fill})}history=[];active=null;measure=[];preview.replaceChildren();redraw()}finally{restoringInk=false}}
function redraw(){ink.replaceChildren();for(const item of items){const g=svg('g',{'data-ink-id':item.id},ink);paintItem(item,g)}undo.disabled=!history.length;if(!restoringInk&&D.body.hasAttribute('data-mzw-standalone')&&D.getElementById('mzWidgetBoard'))window.dispatchEvent(new CustomEvent('mz-board-ink-change',{detail:serializeDrawing()}))}

function eraseAt(p){let idx=-1;for(let i=items.length-1;i>=0;i--){const a=items[i],pts=a.points,tol=12+Math.max(a.width,a.kind==='marker'?a.width*3:0)/2;let hit=false;if(['pen','marker','calligraphy','line','angle'].includes(a.kind)){hit=pts.some(q=>dist(q,p)<tol)||pts.slice(1).some((q,j)=>segmentDistance(p,pts[j],q)<tol)}else{const node=ink.children[i];if(node){const b=node.getBoundingClientRect();hit=p.x>=b.left-tol&&p.x<=b.right+tol&&p.y>=b.top-tol&&p.y<=b.bottom+tol}}if(hit){idx=i;break}}if(idx>=0){if(!active?.saved){save();if(active)active.saved=true}items.splice(idx,1);redraw()}}
surface.addEventListener('pointerdown',e=>{if(mode==='select'||active||e.button>0)return;e.preventDefault();const p=coord(e);
 if(mode==='angle'){if(measure.length&&dist(p,measure[measure.length-1])<4)return;measure.push(p);preview.replaceChildren();for(const q of measure)svg('circle',{cx:q.x,cy:q.y,r:4,fill:color},preview);if(measure.length===2)svg('line',{x1:measure[0].x,y1:measure[0].y,x2:p.x,y2:p.y,stroke:color,'stroke-width':2},preview);if(measure.length===3){save();items.push({id:++sequence,kind:'angle',points:measure.slice(),color,width:Math.max(2,width)});measure=[];preview.replaceChildren();redraw();hint.textContent='Winkel eingezeichnet. Tippe auf drei weitere Punkte für den nächsten Winkel.'}else hint.textContent=measure.length===1?'Jetzt den Scheitelpunkt antippen.':'Jetzt einen Punkt auf dem zweiten Schenkel antippen.';return}
 if(mode==='text'){save();items.push({id:++sequence,kind:'text',points:[p],color,width,text:pendingText});redraw();setMode('select');return}
 active={id:++sequence,pointer:e.pointerId,kind:mode,points:[p],color,width,fill:dockFill,saved:false};surface.setPointerCapture(e.pointerId);if(mode==='erase'){eraseAt(p);return}preview.replaceChildren();paintItem(active,preview);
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

let dockMenu=null,dockAnchor=null,dockType=null,dockCloseTimer=null,dockTouch=false;
const toolPrefs={pen:{color:'#293b31',width:4},marker:{color:'#f4d03f',width:5},shapes:{color:'#293b31',width:3}};
const palette=[['Dunkel','#293b31'],['Grau','#87928a'],['Rot','#d63838'],['Orange','#e78a28'],['Gelb','#f4d03f'],['Grün','#479856'],['Blau','#327bc4'],['Lila','#8a59bd'],['Rosa','#e77ea5']];
const markerPalette=[['Grau','#87928a'],['Rot','#ef7777'],['Orange','#f4a44b'],['Gelb','#f4d03f'],['Grün','#78c987'],['Türkis','#4bbdbb'],['Blau','#78b2ef'],['Lila','#b48ee5'],['Rosa','#ef9fca']];
function syncDockSelection(){
 const d=D.getElementById('mzwDock');if(!d)return;
 for(const [name,id] of [['Auswahl','select'],['Stift','pen'],['Marker','marker'],['Radierer','erase'],['Linie','line'],['Formen','shapes']]){
 const b=d.querySelector('button[aria-label="'+name+'"]');if(b)b.setAttribute('aria-pressed',String(id==='shapes'?mode.startsWith('shape-')||mode==='rect'||mode==='circle':mode===id));
 }
}
function activateDock(id){if(mode!==id)setMode(id);syncDockSelection()}
function applyDockPrefs(type){const p=toolPrefs[type];color=p.color;width=p.width;cp.value=color;wr.value=width}
function closeDockMenu(){clearTimeout(dockCloseTimer);if(dockAnchor)dockAnchor.setAttribute('aria-expanded','false');if(dockMenu)dockMenu.hidden=true;dockAnchor=null;dockType=null;dockTouch=false}
function scheduleDockClose(){clearTimeout(dockCloseTimer);if(!dockTouch)dockCloseTimer=setTimeout(closeDockMenu,450)}
function positionDockMenu(){
 if(!dockAnchor||!dockMenu||dockMenu.hidden)return;
 const r=dockAnchor.getBoundingClientRect(),dock=D.getElementById('mzwDock'),dr=dock?.getBoundingClientRect();
 dockMenu.style.left='8px';dockMenu.style.top='auto';dockMenu.style.bottom='8px';
 const w=dockMenu.offsetWidth,h=dockMenu.offsetHeight,side=dr&&dr.height>dr.width&&dr.width<innerWidth*.4;
 if(side){dockMenu.style.bottom='auto';dockMenu.style.left=Math.max(8,Math.min(innerWidth-w-8,dr.right+7))+'px';dockMenu.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top))+'px'}
 else{dockMenu.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';dockMenu.style.bottom=Math.max(8,Math.min(innerHeight-h-8,innerHeight-r.top+5))+'px'}
}
function menuButton(parent,label,fn){const b=button(parent,'',fn);b.title=label;b.setAttribute('aria-label',label);return b}
function settingsForDock(parent,type){
 const p=toolPrefs[type],colors=type==='marker'?markerPalette:palette;
 const title=el('div','mz-dm-title');title.textContent=type==='marker'?'Markerfarben':'Farben';parent.append(title);
 const colorRow=el('div','mz-dm-palette');parent.append(colorRow);
 const swatches=[];
 for(const [name,value] of colors){
 const b=menuButton(colorRow,name,()=>{p.color=value;applyDockPrefs(type);if(type!=='shapes')activateDock(type);update()});
 b.className='mz-dm-swatch';const dot=el('span');dot.style.background=value;if(type==='marker')dot.style.opacity='.58';b.append(dot);swatches.push([b,value]);
 }
 const custom=el('input');custom.type='color';custom.value=p.color;custom.title='Eigene Farbe';custom.setAttribute('aria-label','Eigene Farbe');custom.oninput=()=>{p.color=custom.value;applyDockPrefs(type);if(type!=='shapes')activateDock(type);update()};colorRow.append(custom);
 const wTitle=el('div','mz-dm-title');wTitle.textContent='Strichstärke';parent.append(wTitle);
 const sizes=el('div','mz-dm-sizes');parent.append(sizes);const widths=[];
 for(const n of [2,4,7,12]){const b=menuButton(sizes,'Strichstärke '+n,()=>{p.width=n;applyDockPrefs(type);if(type!=='shapes')activateDock(type);update()});const dot=el('span');dot.style.width=dot.style.height=(type==='marker'?Math.min(26,n*2+4):n+3)+'px';b.append(dot);widths.push([b,n])}
 function update(){for(const [b,v] of swatches)b.setAttribute('aria-pressed',String(p.color===v));for(const [b,v] of widths)b.setAttribute('aria-pressed',String(p.width===v));custom.value=p.color}update();
}
function shapeSection(parent,label,entries){
 const title=el('div','mz-dm-title');title.textContent=label;parent.append(title);
 const grid=el('div','mz-dm-shapes');parent.append(grid);
 for(const entry of entries){const [key,name,d,hidden]=entry,id='shape-'+key;
 const b=menuButton(grid,name,()=>{applyDockPrefs('shapes');activateDock(id);closeDockMenu()});
 b.setAttribute('aria-pressed',String(mode===id));const icon=svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'},b);
 svg('path',{d,fill:dockShapes.includes(entry)?'currentColor':'none',stroke:'currentColor','stroke-width':dockShapes.includes(entry)?2:5,'stroke-linecap':'round','stroke-linejoin':'round',...(key==='dashed'?{'stroke-dasharray':'12 10'}:{})},icon);
 if(hidden)svg('path',{d:hidden,fill:'none',stroke:'currentColor','stroke-width':3,'stroke-dasharray':'8 6'},icon);
 }
}
function openDockMenu(anchor,type,touch=false){
 clearTimeout(dockCloseTimer);
 if(dockAnchor===anchor&&!dockMenu.hidden){dockTouch=dockTouch||touch;return}
 closeDockMenu();dockAnchor=anchor;dockType=type;dockTouch=touch;dockMenu.replaceChildren();dockMenu.classList.toggle('mz-dm-wide',type==='shapes');anchor.setAttribute('aria-expanded','true');
 if(type==='shapes'){
 const sections=el('div','mz-dm-sections'),flat=el('div'),solid=el('div');sections.append(flat,solid);dockMenu.append(sections);
 shapeSection(flat,'Flächen',dockShapes);shapeSection(flat,'Linien & Pfeile',dockLines);shapeSection(solid,'Körper',dockSolids);
 const fill=el('div','mz-dm-fill');dockMenu.append(fill);const outline=button(fill,'Umrandung',()=>{dockFill=false;syncFill()}),filled=button(fill,'Gefüllt',()=>{dockFill=true;syncFill()});function syncFill(){outline.setAttribute('aria-pressed',String(!dockFill));filled.setAttribute('aria-pressed',String(dockFill))}syncFill();
 settingsForDock(dockMenu,type);
 button(dockMenu,'Weitere Tafelwerkzeuge',()=>{closeDockMenu();controls.hidden=false;toggle.setAttribute('aria-expanded','true')});
 }else settingsForDock(dockMenu,type);
 dockMenu.hidden=false;positionDockMenu();
}
function initDockMenus(){
 const dock=D.getElementById('mzwDock');if(!dock)return;
 const css=el('style');css.textContent=`
 #mzDockMenu{position:fixed;z-index:10020;box-sizing:border-box;width:max-content;max-width:calc(100vw - 16px);max-height:calc(100dvh - 78px);overflow:auto;background:var(--paper,#fffefa);color:var(--ink,#293b31);border:1.5px solid var(--line,#d5dacd);border-radius:16px;padding:12px;box-shadow:0 6px 24px #26352c30;font-family:var(--font,inherit)}
 #mzDockMenu[hidden]{display:none!important}
 #mzDockMenu button{border:1px solid transparent;background:transparent;color:inherit;border-radius:9px;min-height:36px;min-width:36px;padding:5px;font:inherit;touch-action:manipulation;cursor:pointer}
 #mzDockMenu button:hover,#mzDockMenu button[aria-pressed=true]{background:var(--sage,#dce9cb);border-color:var(--green,#426746)}
 #mzDockMenu .mz-dm-title{font-size:13px;font-weight:bold;margin:5px 0 4px;color:var(--muted,#667163)}
 #mzDockMenu .mz-dm-palette,#mzDockMenu .mz-dm-sizes,#mzDockMenu .mz-dm-fill{display:flex;flex-wrap:wrap;gap:3px;align-items:center;margin-bottom:5px}
 #mzDockMenu .mz-dm-swatch{display:grid;place-items:center;min-height:31px;min-width:31px;padding:3px}
 #mzDockMenu .mz-dm-swatch span{display:block;width:23px;height:23px;border-radius:50%;border:1px solid #0002}
 #mzDockMenu input[type=color]{width:32px;height:31px;padding:2px;border:1px solid var(--line,#d5dacd);border-radius:7px;background:white}
 #mzDockMenu .mz-dm-sizes button{display:grid;place-items:center;width:42px}
 #mzDockMenu .mz-dm-sizes span{display:block;background:currentColor;border-radius:50%}
 #mzDockMenu .mz-dm-sections{display:grid;grid-template-columns:auto auto;gap:12px}
 #mzDockMenu .mz-dm-sections>div+div{border-left:1px solid var(--line,#d5dacd);padding-left:12px}
 #mzDockMenu .mz-dm-shapes{display:grid;grid-template-columns:repeat(5,38px);gap:3px}
 #mzDockMenu .mz-dm-sections>div+div .mz-dm-shapes{grid-template-columns:repeat(4,38px)}
 #mzDockMenu .mz-dm-shapes button{display:grid;place-items:center;width:38px;height:38px;padding:6px}
 #mzDockMenu .mz-dm-shapes svg{width:26px;height:26px}
 @media(max-width:520px){#mzDockMenu .mz-dm-sections{grid-template-columns:1fr;gap:4px}#mzDockMenu .mz-dm-sections>div+div{border-left:0;padding-left:0;border-top:1px solid var(--line,#d5dacd)}#mzDockMenu .mz-dm-shapes{grid-template-columns:repeat(5,38px)}}
 `;D.head.append(css);
 dockMenu=el('section');dockMenu.id='mzDockMenu';dockMenu.hidden=true;dockMenu.setAttribute('aria-label','Werkzeugoptionen');D.body.append(dockMenu);
 dockMenu.addEventListener('pointerenter',()=>clearTimeout(dockCloseTimer));dockMenu.addEventListener('pointerleave',scheduleDockClose);
 for(const [label,type] of [['Stift','pen'],['Marker','marker'],['Formen / Farben','shapes']]){
  const anchor=dock.querySelector('button[aria-label="'+label+'"]');if(!anchor)continue;
  if(type==='shapes'){anchor.setAttribute('aria-label','Formen');anchor.title='Formen';anchor.lastElementChild.textContent='Formen'}
  anchor.setAttribute('aria-haspopup','true');anchor.setAttribute('aria-expanded','false');anchor.setAttribute('aria-controls','mzDockMenu');
  anchor.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')openDockMenu(anchor,type)});
  anchor.addEventListener('pointerleave',scheduleDockClose);
  let pointerType='';anchor.addEventListener('pointerdown',e=>{pointerType=e.pointerType});
  anchor.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();const touch=pointerType==='touch'||pointerType==='pen'||e.detail===0;
   if(type==='shapes'||touch){if(touch&&dockAnchor===anchor&&dockTouch){closeDockMenu();return}openDockMenu(anchor,type,touch);if(type!=='shapes'){applyDockPrefs(type);activateDock(type)}}
   else{applyDockPrefs(type);activateDock(type);openDockMenu(anchor,type)}
  },true);
 }
 D.addEventListener('pointerdown',e=>{if(dockAnchor&&!dockAnchor.contains(e.target)&&!dockMenu.contains(e.target))closeDockMenu()},true);
 D.addEventListener('keydown',e=>{if(e.key==='Escape'&&dockAnchor){const b=dockAnchor;closeDockMenu();b.focus()}});
 window.addEventListener('resize',positionDockMenu);dock.addEventListener('scroll',closeDockMenu);
}

initDockMenus();setMode('select');undo.disabled=true;
// Publish only after all tools and menus are initialized; the board can now restore saved ink.
window.mzTafelTools={open(){controls.hidden=!controls.hidden;toggle.setAttribute('aria-expanded',String(!controls.hidden));if(controls.hidden)setMode('select')},choose(m){if(tools.has(m)){if(mode!==m)setMode(m);else if(m!=='select')setMode('select');controls.hidden=true;toggle.setAttribute('aria-expanded','false')}},geometry(k){if(geoButtons.has(k)){geometryTool(k);controls.hidden=false;toggle.setAttribute('aria-expanded','true')}},undo(){undo.click()},current(){return mode},serializeDrawing,restoreDrawing};
window.dispatchEvent(new Event('mz-board-ink-ready'));
})();
