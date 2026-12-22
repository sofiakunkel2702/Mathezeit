/* Mathezeit Lernweg – gemeinsamer, responsiver Pfad für Unterrichtsreihen. */
(function(){
'use strict';
const D=document;
const tiles={start:[0,0],finish:[1,0],eye:[2,0],ear:[3,0],nose:[0,1],tongue:[1,1],skin:[2,1],research:[3,1],magnet:[0,2],clip:[1,2],under:[2,2],pair:[3,2],wallet:[0,3],basket:[1,3],price:[2,3],receipt:[3,3]};
function node(tag,cls,text){const e=D.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function atlas(key){
  const pos=tiles[key];if(!pos)return null;
  const e=node('span','mz-lw-sprite');e.style.backgroundPosition=(pos[0]*100/3)+'% '+(pos[1]*100/3)+'%';e.setAttribute('aria-hidden','true');return e
}
const trafficTiles={left:[1,0],zebra:[2,0],pedlight:[0,1],vest:[1,1],school:[2,1],danger:[0,2],bike:[1,2],bus:[2,2]};
function trafficAtlas(key){const pos=trafficTiles[key];if(!pos)return null;const e=node('span','mz-lw-traffic-sprite');e.style.backgroundPosition=(pos[0]*50)+'% '+(pos[1]*50)+'%';e.setAttribute('aria-hidden','true');return e}
function button(text,action,cls=''){const b=node('button',cls,text);b.type='button';b.addEventListener('click',action);return b}
function compact(list){return Array.from(list||[]).filter(s=>s&&s.label&&typeof s.open==='function')}
function split(list){
 // Maximal neun Stationen pro Etappe; große Reihen werden gleichmäßig gegliedert.
 const pages=Math.max(1,Math.ceil(list.length/9)),result=[];
 for(let i=0;i<pages;i++)result.push(list.slice(Math.floor(i*list.length/pages),Math.floor((i+1)*list.length/pages)));
 return result
}
function layout(n){
 // Die sieben Stationen orientieren sich am minimalistischen Mathezeit-Entwurf.
 if(n===7)return [[8,86],[18,64],[18,34],[34,21],[53,20],[74,30],[63,61],[77,65],[92,85]];
 if(n===8)return [[8,15],[23,19],[42,18],[62,17],[82,24],[81,52],[60,51],[37,53],[51,82],[82,85]];
 if(n===9)return [[8,15],[22,19],[40,18],[58,18],[79,21],[88,45],[70,48],[49,50],[30,53],[48,81],[80,85]];
 if(n===6)return [[8,86],[20,63],[22,33],[43,21],[65,24],[79,47],[65,73],[92,85]];
 if(n===5)return [[8,87],[20,62],[31,26],[56,25],[77,41],[65,73],[92,85]];
 if(n===4)return [[8,87],[20,60],[37,25],[63,28],[78,58],[92,85]];
 if(n===3)return [[8,73],[27,48],[51,24],[74,47],[92,76]];
 if(n===2)return [[8,72],[34,36],[65,36],[92,72]];
 if(n===1)return [[9,70],[50,32],[91,70]];
 return [[9,75],[91,75]]
}
const callbacks=new WeakMap();
const observer=typeof ResizeObserver==='function'?new ResizeObserver(entries=>{for(const entry of entries){if(!entry.target.isConnected){observer.unobserve(entry.target);continue}callbacks.get(entry.target)?.()}}):null;
function drawPath(map,canvas,nodes){
 if(!map.isConnected)return;
 const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
 const narrow=w<840;if(map.classList.contains('mz-lw-narrow')!==narrow){map.classList.toggle('mz-lw-narrow',narrow);requestAnimationFrame(()=>drawPath(map,canvas,nodes));return}
 const box=map.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const c=canvas.getContext('2d');if(!c)return;c.scale(ratio,ratio);
 const points=nodes.map(n=>{const r=n.querySelector('.mz-lw-picture').getBoundingClientRect();return [r.left-box.left+r.width*.5,r.top-box.top+r.height*.82]});
 if(points.length<2)return;
 const trace=()=>{c.beginPath();c.moveTo(...points[0]);for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],d=points[i+1],e=points[Math.min(points.length-1,i+2)];const smooth=narrow?.10:.17;const p=[b[0]+(d[0]-a[0])*smooth,b[1]+(d[1]-a[1])*smooth],q=[d[0]-(e[0]-b[0])*smooth,d[1]-(e[1]-b[1])*smooth];c.bezierCurveTo(...p,...q,...d)}};
 const width=narrow?27:Math.max(31,Math.min(48,w*.043));c.lineCap='round';c.lineJoin='round';
 trace();c.lineWidth=width+2;c.strokeStyle='#c2a887';c.shadowColor='#92765536';c.shadowBlur=6;c.shadowOffsetY=3;c.stroke();c.shadowColor='transparent';
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ecd9b8');g.addColorStop(.47,'#f1dfc1');g.addColorStop(1,'#e4caa2');
 trace();c.lineWidth=width;c.strokeStyle=g;c.stroke();
 trace();c.lineWidth=width*.69;c.strokeStyle='#fff5dd36';c.stroke()
}
function artFor(spec){
 const frame=node('span','mz-lw-picture');let picture;
 try{picture=typeof spec==='function'?spec():atlas(spec)}catch{}
 if(picture&&picture.nodeType)frame.append(picture);else frame.append(node('span','mz-lw-fallback','✦'));
 frame.setAttribute('aria-hidden','true');return frame
}
function create(options){
 const stations=compact(options.stations),blocks=split(stations),root=node('section','mz-lw');root.setAttribute('aria-label','Mein Lernweg');
 if(options.subject==='math')root.classList.add('mz-lw-math');
 const header=node('div','mz-lw-header'),intro=node('div','mz-lw-intro');
 const title=node('h2','mz-lw-title','Mein Lernweg'),subtitle=node('p','mz-lw-subtitle',options.subtitle||'');intro.append(title,subtitle);
 const done=stations.filter(s=>s.done).length,total=stations.length;
 const progress=node('div','mz-lw-progress');progress.append(node('span','',done+' von '+total+' Stationen geschafft'));
 const track=node('div','mz-lw-track');track.setAttribute('role','progressbar');track.setAttribute('aria-label','Lernfortschritt');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(total));track.setAttribute('aria-valuenow',String(done));const fill=node('span');fill.style.width=(total?100*done/total:0)+'%';track.append(fill);progress.append(track);header.append(intro,progress);root.append(header);
 let page=0,firstOpen=stations.findIndex(s=>!s.done);if(firstOpen>=0)page=blocks.findIndex(b=>b.includes(stations[firstOpen]));if(page<0)page=0;
 const choose=node('div','mz-lw-pages'),holder=node('div','mz-lw-holder');root.append(choose,holder);
 function paint(){
   choose.replaceChildren();if(blocks.length>1){let offset=0;blocks.forEach((b,i)=>{const a=offset+1;offset+=b.length;const x=button('Etappe '+(i+1)+' · '+a+'–'+offset,()=>{page=i;paint()},'mz-lw-page');x.setAttribute('aria-pressed',String(i===page));choose.append(x)})}else choose.hidden=true;
   const block=blocks[page],offset=blocks.slice(0,page).reduce((a,b)=>a+b.length,0),map=node('div','mz-lw-map'),canvas=node('canvas','mz-lw-path');canvas.setAttribute('aria-hidden','true');map.append(canvas);
   const coords=layout(block.length),nodes=[];if(block.length>=8)map.classList.add('mz-lw-many');
   function position(item,i){item.style.setProperty('--x',coords[i][0]+'%');item.style.setProperty('--y',coords[i][1]+'%');map.append(item);nodes.push(item)}
   function endpoint(kind,label,detail,action){
     let item=action?button('',action,'mz-lw-node mz-lw-endpoint'):node('div','mz-lw-node mz-lw-endpoint');
     item.append(artFor(kind),node('span','mz-lw-label',label));if(detail)item.append(node('span','mz-lw-goal',detail));return item
   }
   position(endpoint('start',page===0?'Start':'Zurück',page>0?'Zu Etappe '+page:null,page>0?()=>{page--;paint()}:null),0);
   block.forEach((s,i)=>{
     const index=offset+i,b=button('',s.open,'mz-lw-node mz-lw-station');
     if(index===firstOpen){b.classList.add('mz-lw-current');b.setAttribute('aria-current','step')}
     if(s.done)b.classList.add('mz-lw-done');
     b.setAttribute('aria-label','Station '+(index+1)+': '+s.label+(s.done?', geschafft':index===firstOpen?', als Nächstes':', offen')+(s.goal?'. '+s.goal:''));
     if(s.goal)b.title=s.goal;
     b.append(artFor(s.art),node('span','mz-lw-label',(index+1)+' '+s.label));
     if(s.done)b.append(node('span','mz-lw-status','✓'));else if(index===firstOpen)b.append(node('span','mz-lw-status',''));
     position(b,i+1)
   });
   const final=page===blocks.length-1;
   let end=endpoint(final?'finish':'start',final?'Ziel':'Weiter',final?options.goal:'Zur nächsten Etappe',!final?()=>{page++;paint()}:null);
   if(final&&total&&done===total){end.classList.add('mz-lw-achieved');end.append(node('span','mz-lw-status','✓'))}
   position(end,coords.length-1);
   if(observer&&holder.firstElementChild)observer.unobserve(holder.firstElementChild);
   holder.replaceChildren(map);const redraw=()=>drawPath(map,canvas,nodes);callbacks.set(map,redraw);if(observer)observer.observe(map);
   requestAnimationFrame(redraw);
 }
 paint();return root
}
window.MZLernweg={create,atlas,trafficAtlas};
})();
