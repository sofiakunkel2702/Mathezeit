'use strict';
const $=id=>document.getElementById(id);
const e=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el};
const button=(txt,fn,cls='')=>{let b=e('button',cls,txt);b.type='button';b.onclick=fn;return b};
const row=(...children)=>{const r=e('div','row');r.append(...children);return r};
const mascot=()=>{let img=e('img');img.alt='';img.setAttribute('data-mz-mascot','');img.hidden=true;setMascot(img);return img};
function setMascot(i){if(window.mzMascot){i.src=window.mzMascot.url();i.alt=window.mzMascot.name();i.hidden=!window.mzMascot.get().visible}else if(window.MZKlassentiere){const a=window.MZKlassentiere.get('dachshund')||window.MZKlassentiere.items[0];i.src=a.src;i.hidden=false;i.alt=a.label}}
function syncPets(){document.querySelectorAll('[data-mz-mascot]').forEach(setMascot)}
document.addEventListener('mz-mascot-change',syncPets);
const qp=new URLSearchParams(location.search);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let grade=[1,2,3,4].includes(+qp.get('klasse'))?+qp.get('klasse'):read('mzVerkehrGrade',1);
if(!routes[grade])grade=1;
const allowed=['overview','words','lesson','escape','teacher'];
let view=({reihe:'overview',wortspeicher:'words',stunden:'lesson',escape:'escape',lehrkraft:'teacher'}[qp.get('ansicht')])||(qp.get('stunde')?'lesson':'overview');
let lessonId=routes[grade].includes(qp.get('stunde'))?qp.get('stunde'):routes[grade][0];
let difficulty=read('mzVerkehrDiff','normal');if(!['help','normal','plus'].includes(difficulty))difficulty='normal';
let history=read('mzVerkehrProgress',{});if(!history||typeof history!=='object'||Array.isArray(history))history={};
let speech=false, lessonIndex=0, lessonDone=false, activity=null, query='',wordFilter='grade',routeMode='map';
const escState=Object.fromEntries([1,2,3,4].map(g=>[g,{started:false,room:0,done:false,solved:false,state:null}]));
const getLesson=id=>L.find(x=>x.id===id);
const goal=l=>l.goal[l.grades.indexOf(grade)];
const complete=id=>Boolean(history[grade]?.[id]);
const numComplete=()=>routes[grade].filter(complete).length;
const mark=id=>{history[grade]??={};history[grade][id]=true;save('mzVerkehrProgress',history)};
const shuffle=a=>{let r=[...a];for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const shuffledDifferent=a=>{const x=shuffle(a);return x.length>1&&x.every((v,i)=>v===a[i])?x.slice(1).concat(x[0]):x};
function speak(t){if(window.mzVoice?.speak(t))return;if(!('speechSynthesis' in window))return;const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=.88;speechSynthesis.cancel();speechSynthesis.speak(u)}
function cleanActivity(){lessonIndex=0;lessonDone=false;activity=null}
function chooseGrade(g){if(g===grade)return;grade=g;save('mzVerkehrGrade',g);if(!routes[g].includes(lessonId))lessonId=routes[g][0];cleanActivity();render()}
function openLesson(id){if(!routes[grade].includes(id))return;lessonId=id;cleanActivity();setView('lesson')}
function setView(v){if(!allowed.includes(v))return;view=v;render();$('screen').scrollIntoView({block:'start',behavior:'smooth'})}
function focusHeading(root){let h=root.querySelector('h2,h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function skillPanel(t,p){let d=e('div','goal');d.append(e('strong','',t),e('span','',p));return d}
function icon(key,label=''){let d=e('div','visual-card');d.append(art(key,label));return d}
function prog(value,total){let d=e('div','progress');d.setAttribute('role','progressbar');d.setAttribute('aria-valuemin','0');d.setAttribute('aria-valuemax',String(total));d.setAttribute('aria-valuenow',String(value));let v=e('span');v.style.width=(100*value/total)+'%';d.append(v);return d}
function showGrades(){const g=$('gradeButtons');g.replaceChildren();for(let n=1;n<=4;n++){const b=button('Klasse '+n,()=>chooseGrade(n));b.setAttribute('aria-pressed',String(grade===n));g.append(b)}}
function render(){
 showGrades();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
 const screen=$('screen');screen.replaceChildren();
 if(view==='overview')overview(screen);else if(view==='words')wordView(screen);else if(view==='lesson')lessonView(screen);else if(view==='escape')escapeView(screen);else teacherView(screen);
 syncPets()
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('speakToggle').onclick=()=>{if(!('speechSynthesis' in window)){alert('Vorlesen ist in diesem Browser nicht verfügbar.');return}speech=!speech;$('speakToggle').setAttribute('aria-pressed',String(speech));$('speakToggle').textContent=speech?'🔊 Vorlesen an':'🔊 Vorlesen';if(speech){const h=$('screen').querySelector('.question,h2');if(h)speak(h.textContent)}else if(window.mzVoice)window.mzVoice.cancel();else speechSynthesis.cancel()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('Vollbild ist in diesem Browser oder Fenster nicht verfügbar. Verwende ggf. die Vollbildfunktion der Mathezeit-Tafel.')}};
function overview(root){
 const d=e('section','panel'),intro=e('div','intro'),body=e('div');body.append(e('p','eyebrow','Klasse '+grade),e('h2','',gradeIntro[grade]),e('p','','Schritt für Schritt wirst du zum Verkehrsprofi.'));intro.append(mascot(),body);d.append(intro);
 let p=row(e('strong','',numComplete()+' von '+routes[grade].length+' Stunden geübt'),prog(numComplete(),routes[grade].length));p.classList.add('spread');if(routeMode!=='map'||!window.MZLernweg)d.append(p);
 let r=row(button('Lernweg',()=>{routeMode='map';render()},routeMode==='map'?'primary':''),button('Lernkarten',()=>{routeMode='cards';render()},routeMode==='cards'?'primary':''),button('Reihentransparenz',()=>{routeMode='list';render()},routeMode==='list'?'primary':''),button('Drucken',()=>window.print()));r.style.marginTop='16px';d.append(r);
 if(routeMode==='map'&&window.MZLernweg){
 const labels={verkehr:'Im Verkehr',richtungen:'Links und rechts',queren:'Straße überqueren',ampel:'Ampel',schilder:'Verkehrszeichen',sicht:'Gesehen werden',schulweg:'Mein Schulweg',bus:'Bus und Haltestelle',gefahren:'Gefahren erkennen',fahrrad:'Mein Fahrrad',rad:'Sicher Rad fahren',kreuzung:'Kreuzung und Vorfahrt'};
 const title={1:'Ich bin sicher unterwegs!',2:'Ich kenne wichtige Verkehrsregeln!',3:'Ich bin zu Fuß und auf dem Rad sicher!',4:'Ich fahre sicher und vorausschauend Rad!'};
 d.append(MZLernweg.create({subtitle:'Verkehrserziehung · Klasse '+grade,goal:title[grade],stations:routes[grade].map(id=>{const l=getLesson(id);return {label:labels[id]||l.title,goal:goal(l),done:complete(id),art:()=>MZLernweg.trafficAtlas(id==='sicht'?'vest':l.icon)||art(id==='ampel'?'redman':l.icon,l.title),open:()=>openLesson(id)}})}));
 }else if(routeMode==='cards'){
  const grid=e('div','lesson-grid');
  routes[grade].forEach((id,i)=>{const l=getLesson(id),b=button('',()=>openLesson(id),'tile'),a=e('div','tile-art');a.style.setProperty('--accent',l.color);a.append(art(l.icon,l.title),mascot());let bottom=e('div','tile-bottom');bottom.append(e('span','',complete(id)?'✓ Geübt':'Öffnen'),e('span','',complete(id)?'':'›'));b.append(a,e('strong','',(i+1)+'. '+l.title),e('small','',goal(l)),bottom);grid.append(b)});d.append(grid);
 }else{
 const list=e('div','sequence');routes[grade].forEach((id,i)=>{const l=getLesson(id),r=e('div','route-row'),info=e('div','route-info');info.append(e('strong','',l.title),e('small','',goal(l)));r.append(e('div','stepno',String(i+1)),art(l.icon,l.title),info,button(complete(id)?'✓ Geübt':'Zur Stunde',()=>openLesson(id),'small'));list.append(r)});let fin=e('div','route-row');fin.append(e('div','stepno','🔐'),e('div','route-info','Abschluss: Escape Room'),button('Starten',()=>setView('escape')));list.append(fin);d.append(list)
 }
 const end=e('div','goal');end.append(e('strong','','Dein Abschluss'),e('p','','Öffne fünf Rätselräume und beweise dein Wissen.'),button('Escape Room starten',()=>setView('escape'),'primary'));d.append(end);root.append(d)
}
function wordView(root){
 let d=e('section','panel'),head=e('div','intro'),b=e('div');b.append(e('h2','','Unser Wortspeicher'),e('p','','Bilder, Wörter und kurze Erklärungen für deinen Lernweg.'));head.append(mascot(),b);d.append(head);
 let tools=e('div','word-tools'),input=e('input');input.type='search';input.placeholder='Wort suchen…';input.setAttribute('aria-label','Wort suchen');input.value=query;tools.append(input,button('Meine Klasse',()=>{wordFilter='grade';render()},wordFilter==='grade'?'primary':''),button('Alle Wörter',()=>{wordFilter='all';render()},wordFilter==='all'?'primary':''),button('Drucken',()=>print()));d.append(tools);
 const grid=e('div','word-grid');d.append(grid);root.append(d);
 function fill(){grid.replaceChildren();const terms=new Set(routes[grade].flatMap(id=>getLesson(id).terms));let results=words.filter((w,i)=>(wordFilter==='all'||terms.has(i))&&(w.label+' '+w.text).toLowerCase().includes(query.toLowerCase()));if(!results.length){grid.append(e('p','muted','Kein passendes Wort gefunden.'));return}
 results.forEach(w=>{let card=e('article','word-card'),a=e('div','word-art');a.append(art(w.icon,w.label));let p=e('p','',w.text);const r=row(button('🔊 Hören',()=>speak(w.label+'. '+w.text)),button('Erklärung verdecken',()=>{},'small'));const btn=r.lastChild;btn.onclick=()=>{p.hidden=!p.hidden;btn.textContent=p.hidden?'Erklärung zeigen':'Erklärung verdecken'};card.append(a,e('h3','',w.label),p,r);grid.append(card)})}
 input.oninput=()=>{query=input.value;fill()};fill()
}
const diffInfo={help:['Mit Hilfe','Tipp zuerst, weniger Ablenkung'],normal:['Selbstständig','Aufgaben mit Tipp auf Wunsch'],plus:['Forscherauftrag','Zusätzlich erklären und übertragen']};
const transfer={
 verkehr:'Erkläre deinem Partner, weshalb Verkehrsbereiche wichtig sind. Was passiert, wenn jemand den Gehweg versperrt?',
 richtungen:'Beschreibe eine Stelle mit mehreren Verkehrsrichtungen. Wo musst du hinschauen?',
 queren:'Begründe, warum auch ein Zebrastreifen keine automatische Sicherheit bedeutet.',
 ampel:'Erkläre einem jüngeren Kind, was zu tun ist, wenn es beim Überqueren rot wird.',
 sicht:'Plane ein kleines Experiment mit Licht und Reflektoren. Was beobachtest du?',
 schilder:'Wähle zwei Verkehrszeichen. Beschreibe Gemeinsamkeiten, Unterschiede und eine passende Handlung.',
 schulweg:'Zeichne zwei erfundene Routen. Begründe, welche sicherer wirkt.',
 bus:'Erkläre, weshalb ein stehender Bus die Sicht erschweren kann.',
 gefahren:'Beschreibe eine Gefahr, begründe sie und entwickle eine sichere Alternative.',
 fahrrad:'Erkläre den Unterschied zwischen Fahrradausstattung, die vorgeschrieben ist, und Schutzkleidung.',
 rad:'Warum sind Handzeichen und Beobachtung beide wichtig? Erkläre an einem Beispiel.',
 kreuzung:'Erfinde eine Situation, in der rechts vor links nicht gilt, und erkläre, welche Regel dann gilt.'
};
function lessonView(root){
 const l=getLesson(lessonId),tasks=l.tasks[grade],p=e('section','panel'),pick=e('select','lesson-pick');pick.setAttribute('aria-label','Unterrichtsstunde wählen');routes[grade].forEach((id,i)=>{let o=e('option','',(i+1)+'. '+getLesson(id).title);o.value=id;o.selected=id===lessonId;pick.append(o)});pick.onchange=()=>openLesson(pick.value);p.append(pick);
 const h=e('div','lesson-head');h.style.marginTop='18px';const htext=e('div');htext.append(e('p','eyebrow','Stunde '+(routes[grade].indexOf(lessonId)+1)+' · Klasse '+grade),e('h2','',l.title));h.append(icon(l.icon,l.title),htext);p.append(h,skillPanel('Das lerne ich heute',goal(l)));
 const layout=e('div','lesson-layout'),body=e('div'),side=e('aside','lesson-side'),sideimg=mascot();side.append(sideimg,e('h3','','Dein Lernweg'));const lv=e('div','level-grid');for(const mode of ['help','normal','plus']){let b=button('',()=>{difficulty=mode;save('mzVerkehrDiff',mode);activity=null;render()});b.setAttribute('aria-pressed',String(difficulty===mode));b.append(e('strong','',diffInfo[mode][0]),e('small','',diffInfo[mode][1]));lv.append(b)}side.append(lv,e('p','small muted','Du darfst jederzeit mehr oder weniger Hilfe wählen.'));
 const details=e('details');details.append(e('summary','','Einstieg und Merkwissen'),e('p','',l.entry),skillPanel('Merke dir',l.secure));body.append(details);details.open=lessonIndex===0&&!lessonDone;
 if(lessonDone){
  const done=e('div','finish');done.append(mascot(),e('h3','','Klasse! Du hast die Stunde geschafft.'),e('p','',l.secure),row(button('Noch einmal üben',()=>{cleanActivity();render()}),button('Zum Lernweg',()=>setView('overview'),'primary')));
  const next=routes[grade].indexOf(lessonId)+1;if(next<routes[grade].length)done.append(button('Nächste Stunde ›',()=>openLesson(routes[grade][next]),'primary'));
  body.append(done);if(difficulty==='plus')body.append(skillPanel('Forscherauftrag',transfer[lessonId]))
 }else{
  body.append(row(e('span','pill','Aufgabe '+(lessonIndex+1)+' von '+tasks.length),prog(lessonIndex,tasks.length)));
  if(!activity)activity=initTask(tasks[lessonIndex],difficulty==='help');
  const box=e('div');body.append(box);renderTask(box,tasks[lessonIndex],activity,{onSuccess:()=>{},onNext:()=>{if(!activity.correct)return;lessonIndex++;activity=null;if(lessonIndex>=tasks.length){lessonDone=true;mark(lessonId)}render();focusHeading($('screen'))},nextLabel:lessonIndex===tasks.length-1?'Stunde abschließen':'Nächste Aufgabe ›',help:difficulty==='help'});
  if(difficulty==='plus')body.append(skillPanel('Denke weiter',transfer[lessonId]))
 }
 layout.append(body,side);p.append(layout);root.append(p)
}
function initTask(t,help=false){let s={correct:false,selected:[],order:[],message:'',wrong:false,hint:help,help,first:null,matched:[],memoryOpen:[],memoryMatched:[],busy:false};
 if(t.type==='choice'||t.type==='multi'){let idx=t.opts.map((_,i)=>i);if(help&&t.type==='choice'&&idx.length>2){let others=idx.filter(i=>i!==t.a);idx=[t.a,others[0]]}s.pool=shuffle(idx)}
 if(t.type==='order')s.pool=shuffledDifferent(t.opts.map((_,i)=>i));
 if(t.type==='match'){s.left=shuffle(t.pairs.map((_,i)=>i));s.right=shuffle(t.pairs.map((_,i)=>i))}
 if(t.type==='memory'){s.deck=shuffle(t.pairs.flatMap((_,i)=>[{i,kind:'pic'},{i,kind:'txt'}]))}
 return s
}
// Lernrelevante Bildhinweise: nie allein richtig/falsch farbig markieren.
// Identische Lösungsbilder werden in Zuordnung und Wort-Memory bewusst nicht dupliziert.
function optionVisual(t,label){
 const x=label.trim().replace(/[.!?]$/,'').toLowerCase();
 if(/welche richtung zeigt der pfeil/i.test(t.q))return null;
 const exact={
  'links':'left','rechts':'right','links schauen':'left','rechts schauen':'right','noch einmal links schauen':'left',
  'auf dem gehweg':'walkway','auf den gehweg':'walkway','mitten auf der fahrbahn':'road','auf die fahrbahn':'road','gehweg':'walkway','fahrbahn':'road','freie sicht':'eye',
  'sofort hinterherlaufen':'run','stehen bleiben und hilfe holen':'help','zwischen parkenden autos':'obstacle','am gut einsehbaren zebrastreifen':'zebra','warten und sicherstellen, dass es hält':'wait','einfach auf die straße springen':'run',
  'ich warte':'wait','warten':'wait','ich gehe los':'walk','ich laufe blind los':'run','ich schaue, dann gehe ich, wenn es sicher ist':'eye',
  'auf der fahrbahn stehen bleiben':'wait','zügig und aufmerksam weitergehen':'walk',
  'dunkle kleidung ohne reflexmaterial':'darkcoat','helle kleidung mit reflexmaterial':'vest','dahinter hervorspringen':'run','eine übersichtliche querungsstelle suchen':'zebra',
  'ein kurzer weg zwischen parkenden autos':'obstacle','ein weg über den gehweg und einen gut einsehbaren überweg':'map',
  'einfach auf die fahrbahn gehen':'road','am sicheren ort bleiben und eine vertraute erwachsene person um hilfe bitten':'help',
  'rennen zwischen autos':'run','ball auf der fahrbahn hinterherlaufen':'ball','am gehweg warten':'wait','zwischen autos hervorlaufen':'obstacle',
  'davor vorbeirennen':'run','an einer sicheren stelle warten und hilfe holen':'help','schnell loslaufen':'run',
  'am bordstein stehen bleiben':'curb','links, rechts, links und rundum schauen':'eye','warten, bis der weg sicher ist':'wait','zügig gehen und weiter schauen':'walk',
  'klingel':'bell','bremse':'brake','scheinwerfer':'frontlight','rücklicht':'backlight','reflektor':'reflect','fahrradhelm':'helmet','bus':'bus','auto':'car',
  'fahrrad':'bike','stoppschild':'stop','radweg':'bikepath','fußgängerüberweg':'crosssign','zebrastreifen':'zebra','verbot der einfahrt':'noentry','einbahnstraße':'oneway','vorfahrt gewähren':'yield',
  'ich bleibe stehen und hole hilfe':'help','ich laufe hinterher':'run','reflexmaterial an heller kleidung':'vest','dunkle jacke ohne reflektoren':'darkcoat','losrennen':'run','stehen bleiben':'wait','alle richtungen prüfen':'eye','zügig gehen und weiter schauen':'walk',
  'fußgängerampel':'pedlight','fahrzeugampel':'light','zwei unabhängige bremsen':'brake','helltönende klingel':'bell','pedalrückstrahler':'reflect'
 };
 return exact[x]||null
}
function decoratedOption(b,t,label,key){
 if(!key)return;
 b.textContent='';let img=art(key);img.setAttribute('aria-hidden','true');img.removeAttribute?.('role');b.append(img,e('span','option-text',label));b.classList.add('pictured-option')
}
const hints={
 choice:'Schau genau auf das Bild. Überlege: Welche Handlung schützt dich und andere? Oder welches Wort passt genau?',
 multi:'Prüfe jede Antwort einzeln. Es können mehrere Antworten richtig sein.',
 order:'Welche Handlung muss zuerst passieren? Stelle dir die Situation vor. Beginne mit Beobachten oder Warten, bevor du handelst.',
 match:'Wähle zuerst ein Bild, dann den passenden Begriff. Erkläre dir die Bedeutung.',
 memory:'Merke dir, wo das Bild oder das passende Wort liegt.'
};
function renderTask(root,t,s,cfg){
 function paint(){root.replaceChildren();const card=e('section','task'+(!s.painted?' task-enter':'')+(s.correct?' task-solved':'')+(s.wrong?' task-retry':''));s.painted=true;const top=row(e('span','pill',({choice:'Wähle eine Antwort',multi:'Mehrere Antworten möglich',order:'Bringe in Reihenfolge',match:'Ordne zu',memory:'Memory'})[t.type]));top.classList.add('spread');top.append(button('🔊 Aufgabe hören',()=>speak(t.q+(t.opts?'. '+t.opts.join('. '):'')),'small'));card.append(top,e('h3','question',t.q));
 if(t.visual){let v=e('div','task-visual'),stage=e('div','illustration-stage');stage.append(art(t.visual,'',['street','zebra','cross','obstacle'].includes(t.visual)));v.append(stage);card.append(v)}
 function success(){if(s.correct)return;s.correct=true;s.wrong=false;s.message=t.why;cfg.onSuccess?.();paint();if(speech)speak('Richtig. '+t.why);root.querySelector('[data-next]')?.focus({preventScroll:true})}
 function fail(msg){s.wrong=true;s.message=msg;paint();if(speech)speak(msg)}
 if(t.type==='choice'||t.type==='multi'){
  let grid=e('div','choices');const pictureKeys=s.pool.map(i=>optionVisual(t,t.opts[i]));const usePictures=pictureKeys.every(Boolean);if(usePictures)grid.classList.add('visual-choices');for(const i of s.pool){let selected=s.selected.includes(i),b=button(t.opts[i],()=>{if(s.correct)return;if(t.type==='choice')s.selected=[i];else s.selected=selected?s.selected.filter(x=>x!==i):[...s.selected,i];s.wrong=false;s.message='';paint()},'choice'+(selected?' selected':'')+(s.correct&&selected?' good':'')+(s.wrong&&selected?' bad':''));b.disabled=s.correct;b.setAttribute('aria-pressed',String(selected));if(usePictures)decoratedOption(b,t,t.opts[i],optionVisual(t,t.opts[i]));grid.append(b)}card.append(grid);
  if(!s.correct){let ck=button('Prüfen',()=>{let yes=t.type==='choice'?s.selected.length===1&&s.selected[0]===t.a:s.selected.length===t.a.length&&t.a.every(i=>s.selected.includes(i));if(yes)success();else fail('Noch nicht ganz. Prüfe deine Auswahl und versuche es noch einmal.')},'primary');ck.disabled=!s.selected.length;card.append(row(ck))}
 } else if(t.type==='order'){
  let area=e('div','order-area');area.append(e('p','small muted','Deine Reihenfolge (antippen zum Entfernen):'));
  if(!s.order.length)area.append(e('div','order-empty','Wähle den ersten Schritt.'));
  s.order.forEach((v,pos)=>{let b=button('',()=>{if(!s.correct){s.order.splice(pos,1);s.message='';s.wrong=false;paint()}},'order-item'+(s.correct?' good':''));b.disabled=s.correct;b.append(e('span','',String(pos+1)),e('b','',t.opts[v]),e('small','','×'));area.append(b)});card.append(area);
  if(!s.correct){let pool=e('div','pool');const pictured=t.opts.every(label=>optionVisual(t,label));if(pictured)pool.classList.add('picture-pool');s.pool.filter(v=>!s.order.includes(v)).forEach(v=>{let b=button(t.opts[v],()=>{s.order.push(v);s.wrong=false;s.message='';paint()},'secondary');if(pictured)decoratedOption(b,t,t.opts[v],optionVisual(t,t.opts[v]));pool.append(b)});card.append(pool);let b=button('Reihenfolge prüfen',()=>{if(s.order.length===t.a.length&&s.order.every((v,i)=>v===t.a[i]))success();else fail('Die Reihenfolge passt noch nicht. Tippe einen Schritt an, um ihn zu verändern.')},'primary');b.disabled=s.order.length!==t.opts.length;card.append(row(b,button('Neu ordnen',()=>{s.order=[];s.message='';s.wrong=false;paint()})))}
 }else if(t.type==='match'){
  let grid=e('div','match-grid'),left=e('div','match-col'),right=e('div','match-col');
  for(const i of s.left){let b=button('',()=>{s.first=i;s.wrong=false;s.message='';paint()},'match-card'+(s.matched.includes(i)?' good':'')+(s.first===i?' selected':''));b.append(art(t.pairs[i][0]));b.setAttribute('aria-label','Bild '+(s.left.indexOf(i)+1));b.setAttribute('aria-pressed',String(s.first===i));b.disabled=s.correct||s.matched.includes(i);left.append(b)}
  for(const i of s.right){let b=button(t.pairs[i][1],()=>{if(s.first===null){fail('Wähle zuerst ein Bild.');return}if(s.first===i){s.matched.push(i);s.first=null;s.message='Dieses Paar stimmt!';s.wrong=false;if(s.matched.length===t.pairs.length)success();else paint()}else{fail('Das Paar passt noch nicht. Schau genau hin.')}},'match-card'+(s.matched.includes(i)?' good':''));b.disabled=s.correct||s.matched.includes(i);right.append(b)}grid.append(left,right);card.append(grid,e('p','small muted',s.matched.length+' von '+t.pairs.length+' Paaren gefunden.'));
 }else if(t.type==='memory'){
  const grid=e('div','memory');s.deck.forEach((pair,j)=>{let matched=s.memoryMatched.includes(j),open=s.memoryOpen.includes(j)||matched,b=button('',()=>{if(s.busy||open||s.correct)return;s.memoryOpen.push(j);if(s.memoryOpen.length===2){let [a,b]=s.memoryOpen;let same=s.deck[a].i===s.deck[b].i&&s.deck[a].kind!==s.deck[b].kind;if(same){s.memoryMatched.push(a,b);s.memoryOpen=[];s.message='Paar gefunden!';if(s.memoryMatched.length===s.deck.length){success();return}}else{s.busy=true;s.message='Merke dir die Karten. Versuche ein weiteres Paar.';setTimeout(()=>{s.busy=false;s.memoryOpen=[];if(root.isConnected)paint()},900)}}paint()},(open?'open ':'')+(matched?'good':''));b.disabled=s.busy||matched||s.correct;b.setAttribute('aria-label',open?(pair.kind==='pic'?'Bildkarte '+pair.i:t.pairs[pair.i][1]):'Verdeckte Karte '+(j+1));if(!open)b.textContent='?';else if(pair.kind==='pic')b.append(art(t.pairs[pair.i][0]));else b.textContent=t.pairs[pair.i][1];grid.append(b)});card.append(grid);
 }
 let feedback=e('div','feedback'+(s.wrong?' error':'')+(s.correct?' feedback-success':'')+(s.message?' has-message':''));feedback.setAttribute('role','status');if(s.message)feedback.append(mascot(),e('span','',s.correct?'✓ '+s.message:s.message));card.append(feedback);
 if(s.correct){let b=button(cfg.nextLabel,()=>{if(s.correct)cfg.onNext()},'primary');b.dataset.next='true';card.append(row(b))}
 else {let hb=button(s.hint?'Tipp schließen':'💡 Tipp',()=>{s.hint=!s.hint;paint()},'small');card.append(row(hb));if(s.hint){let h=e('div','hint');h.append(mascot(),e('p','',hints[t.type]));let lessonHint=cfg.hint;if(lessonHint)h.append(e('p','',lessonHint));card.append(h)}}
 root.append(card);syncPets()
 }
 paint()
}
function decorateDoor(box,done,cur,n){
 const stage=e('div','door-stage'),frame=e('div','door-frame'),leaf=e('div','door-leaf');
 stage.setAttribute('aria-hidden','true');leaf.append(e('div','door-inset'),e('span','door-num',String(n)),e('span','door-latch',done?'🔓':'🔒'));
 frame.append(leaf);stage.append(frame);box.append(stage,e('strong','door-status',done?'Offen':cur?'Dein Raum':'Gesperrt'));
}
function escapeView(root){
 let st=escState[grade],rooms=escape[grade],d=e('section','panel'),hero=e('div','escape-hero'),tx=e('div');tx.append(e('p','eyebrow','Escape Room · Klasse '+grade),e('h2','','Mission: Sicher zur Schule!'),e('p','','Die Verkehrszentrale ist verschlossen. Dein Klassentier braucht dich: Löse fünf Rätsel und öffne alle Türen.'));hero.append(mascot(),tx);d.append(hero);
 const locks=e('div','locks');rooms.forEach((r,i)=>{let done=st.done||i<st.room||(i===st.room&&st.solved),cur=st.started&&!st.done&&i===st.room,box=e('div','lock'+(done?' done':cur?' current':''));decorateDoor(box,done,cur,i+1);box.append(e('small','',r.room));locks.append(box)});d.append(locks);
 if(!st.started){d.append(e('p','','Du kommst nur mit der richtigen Lösung in den nächsten Raum. Du darfst so oft versuchen, wie du möchtest. Es gibt keine Zeitbegrenzung.'),button('Mission starten',()=>{st.started=true;st.room=0;st.state=null;render();focusHeading($('screen'))},'primary'))}
 else if(st.done){let f=e('div','finish');f.append(mascot(),e('h3','','Alle fünf Räume geöffnet!'),e('p','','Du hast die Verkehrszentrale gerettet. Besprecht gemeinsam: Welche Regel hilft dir morgen auf dem Schulweg?'),e('p','pill','5 von 5 Räumen geschafft'),row(button('Zum Lernweg',()=>setView('overview'),'primary'),button('Noch einmal spielen',()=>{Object.assign(st,{started:false,room:0,done:false,solved:false,state:null});render()})));d.append(f)}
 else {
  let r=rooms[st.room];d.append(row(e('span','pill','Raum '+(st.room+1)+' von '+rooms.length),prog(st.room+(st.solved?1:0),rooms.length)),e('h3','',r.room));let box=e('div');d.append(box);
  if(!st.state)st.state=initTask(r.task,false);
  renderTask(box,r.task,st.state,{onSuccess:()=>{st.solved=true;/* no navigation until learner chooses next */const door=locks.children[st.room];door.classList.add('done','just-opened');door.querySelector('.door-status').textContent='Offen';door.querySelector('.door-latch').textContent='🔓';let bar=d.querySelector('.progress');bar.setAttribute('aria-valuenow',String(st.room+1));bar.firstChild.style.width=(100*(st.room+1)/rooms.length)+'%'},onNext:()=>{if(!st.solved||!st.state?.correct)return;if(st.room===rooms.length-1){st.done=true}else{st.room++;st.solved=false;st.state=null}render();focusHeading($('screen'))},nextLabel:st.room===rooms.length-1?'Letzte Tür öffnen':'Nächsten Raum öffnen ›'});
  d.append(button('Mission neu starten',()=>{if(confirm('Möchtest du wirklich erneut bei Raum 1 beginnen?')){Object.assign(st,{started:false,room:0,done:false,solved:false,state:null});render()}},'small'))
 }
 d.append(e('p','small muted','Der Escape Room bleibt während dieser Seite geöffnet. Beim Neuladen beginnt die Mission erneut.'));root.append(d)
}
function teacherView(root){
 const p=e('section','panel');p.append(e('h2','','Unterrichtsplanung · Klasse '+grade),e('p','','Kompetenzorientierter Vorschlag für je etwa 45 Minuten. Passe die Sequenz an die Vorerfahrungen, Lerngruppe und Verkehrssituation vor Ort an.'),row(button('Reihentransparenz',()=>{routeMode='list';setView('overview')}),button('Planung drucken',()=>print())));
 const l=getLesson(lessonId),select=e('select','lesson-pick');select.setAttribute('aria-label','Stunde für Unterrichtsplanung auswählen');routes[grade].forEach((id,i)=>{let o=e('option','',(i+1)+'. '+getLesson(id).title);o.value=id;o.selected=id===lessonId;select.append(o)});select.onchange=()=>{lessonId=select.value;cleanActivity();render()};p.append(select,e('h3','',l.title));p.append(skillPanel('Beobachtbares Lernziel',goal(l)));
 const steps=[['Einstieg · ca. 5 Min. ',l.entry],['Erarbeitung · ca. 15 Min.',l.practice],['Übung · ca. 15 Min.','Interaktive Aufgaben der Stunde bearbeiten, im Tandem oder einzeln. Entscheidungen laut begründen.'],['Sicherung · ca. 10 Min.',l.secure+' Die Kinder beenden einen Satz: „Heute weiß ich … / In dieser Situation würde ich …“']];
 let grid=e('div','teacher-grid');steps.forEach(([h,t])=>{let a=e('div','teacher-step');a.append(e('h3','',h),e('p','',t));grid.append(a)});p.append(grid,e('h3','','Differenzierung'));
 let dif=e('div','teacher-grid');[['Unterstützung','Bildmaterial, Vorlesen, Satzstarter („Ich sehe …“, „Ich warte, weil …“), Auswahl reduzieren, in Partnerarbeit Handlungsschritte nachstellen.'],['Regelanforderung','Aufgaben selbstständig lösen, Merksatz am Beispiel erklären und eine Entscheidung begründen.'],['Erweiterung',transfer[l.id]+' Ergebnisse vergleichen und Rückmeldung geben.']].forEach(([h,t])=>{let a=e('div','teacher-step');a.append(e('strong','',h),e('p','',t));dif.append(a)});p.append(dif,skillPanel('Lernbeobachtung','Benennen die Kinder wichtige Merkmale? Begründen sie ihr Verhalten? Wenden sie die Regel im angeleiteten Modell an? Dokumentiere Beobachtungen außerhalb dieser Website.'));
 const links=e('div','sources');links.append(e('h3','','Fachliche Hinweise & Quellen'),e('p','','Die Aufgaben sind eigenständig gestaltet. Angelehnt an die Themen aus den bereitgestellten Materialien von Odd Bird & Company, Grundschulmaterialshop und extraklasse. Die Vorlagen, Cliparts und Rätselcodes wurden nicht übernommen.'),e('p','','Rechtsgrundlagen und Hinweise für Deutschland:'));
 const ul=e('ul');for(const [title,url] of [['StVO § 2 – Straßenbenutzung, Kinder mit Fahrrad','https://www.gesetze-im-internet.de/stvo_2013/__2.html'],['StVO § 8 – Vorfahrt','https://www.gesetze-im-internet.de/stvo_2013/__8.html'],['StVO § 25 – Fußgänger','https://www.gesetze-im-internet.de/stvo_2013/__25.html'],['StVO § 26 – Fußgängerüberwege','https://www.gesetze-im-internet.de/stvo_2013/__26.html'],['StVO § 37 – Lichtzeichen','https://www.gesetze-im-internet.de/stvo_2013/__37.html'],['ADFC – Das verkehrssichere Fahrrad','https://www.adfc.de/artikel/das-verkehrssichere-fahrrad']]){let li=e('li'),a=e('a','',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li)}links.append(ul,e('p','','Die digitalen Übungen ersetzen weder praktische Schulwegübungen mit Erwachsenen noch das Radfahrtraining bzw. eine Prüfung durch die zuständige Stelle. Die Darstellung von Verkehrszeichen ist didaktisch vereinfacht. Keine personenbezogenen Daten werden abgefragt; der Lernfortschritt wird nur lokal im Browser gespeichert.'));p.append(links);root.append(p)
}
render();syncPets();
