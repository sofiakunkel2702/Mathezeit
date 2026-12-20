/* Mathezeit – gemeinsame Vorleseeinstellungen */
(function(){
'use strict';
if(window.mzVoice)return;
const KEY='mathezeitVoiceV1',DEFAULT={voiceURI:'',name:'',lang:'',rate:.9};
const synth=window.speechSynthesis;
const supported=!!synth&&typeof window.SpeechSynthesisUtterance==='function';
let temporary=null,active=null,dialog,select,slider,rateLabel,status,preview,stop,save,draft;
function normalize(s){
 const r=Number(s?.rate);
 return {voiceURI:typeof s?.voiceURI==='string'?s.voiceURI:'',name:typeof s?.name==='string'?s.name:'',lang:typeof s?.lang==='string'?s.lang:'',rate:s?.rate!=null&&Number.isFinite(r)?Math.min(1.3,Math.max(.6,r)):DEFAULT.rate};
}
function getSettings(){
 try{const raw=localStorage.getItem(KEY);return raw?normalize(JSON.parse(raw)):normalize(temporary||DEFAULT)}
 catch{return normalize(temporary||DEFAULT)}
}
function persist(s){temporary=normalize(s);try{localStorage.setItem(KEY,JSON.stringify(temporary));return true}catch{return false}}
function voices(){try{return supported?Array.from(synth.getVoices()):[]}catch{return []}}
const isGerman=v=>/^de(?:[-_]|$)/i.test(v.lang||'');
function selected(s,list){
 if(s.voiceURI){const exact=list.find(v=>v.voiceURI===s.voiceURI);if(exact)return exact}
 if(s.name){const exact=list.find(v=>v.name===s.name&&v.lang===s.lang);if(exact)return exact}
 return null;
}
function voiceFor(s,list){
 return selected(s,list)||list.find(v=>isGerman(v)&&v.default)||list.find(v=>/^de[-_]DE$/i.test(v.lang))||list.find(isGerman)||null;
}
function cancel(){if(supported)try{synth.cancel()}catch{}active=null}
function speak(text,settings,callbacks){
 if(!supported)return false;
 try{
  cancel();
  const s=normalize(settings||getSettings()),v=voiceFor(s,voices()),u=new window.SpeechSynthesisUtterance(String(text));
  u.lang=v?.lang||'de-DE';u.rate=s.rate;if(v)u.voice=v;
  active=u;
  u.onend=()=>{if(active===u){active=null;callbacks?.end?.()}};
  u.onerror=e=>{if(active===u){active=null;callbacks?.error?.(e)}};
  synth.speak(u);return true;
 }catch{active=null;return false}
}
function make(tag,txt){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;return el}
function button(txt,fn,primary=false){const b=make('button',txt);b.type='button';b.className=primary?'mz-voice-primary':'mz-voice-secondary';b.addEventListener('click',fn);return b}
function option(txt,value){const o=make('option',txt);o.value=value;return o}
let visibleVoices=[];
function updateOptions(){
 if(!select)return;
 const list=voices().filter(v=>v.voiceURI||v.name).sort((a,b)=>a.name.localeCompare(b.name,'de'));
 visibleVoices=list;
 select.replaceChildren(option('Automatisch (Deutsch)','auto'));
 const match=selected(draft,list);
 if((draft.voiceURI||draft.name)&&!match)select.append(option((draft.name||'Gespeicherte Stimme')+' (hier nicht verfügbar)','missing'));
 for(const [label,group] of [['Deutsche Stimmen',list.filter(isGerman)],['Weitere Stimmen',list.filter(v=>!isGerman(v))]]){
  if(!group.length)continue;
  const g=make('optgroup');g.label=label;
  for(const v of group)g.append(option(v.name+' · '+v.lang+(v.default?' (Standard)':''),String(list.indexOf(v))));
  select.append(g);
 }
 select.value=match?String(list.indexOf(match)):(draft.voiceURI||draft.name?'missing':'auto');
 select.disabled=!supported;
 if(!supported)status.textContent='Auf diesem Gerät ist die Vorlesefunktion nicht verfügbar.';
 else if(!list.length)status.textContent='Die Stimmen werden vom Gerät bereitgestellt. Automatisch wird Deutsch verwendet.';
 else if(select.value==='missing')status.textContent='Diese Stimme ist hier nicht verfügbar. Bis dahin wird automatisch eine deutsche Stimme genutzt.';
 else if(!isGerman(match||{lang:'de'}))status.textContent='Für deutsche Rechenaufgaben empfehlen wir eine deutsche Stimme.';
}
function updateRate(){slider.value=String(draft.rate);rateLabel.textContent=draft.rate.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:2})+'×'}
function createDialog(){
 const css=make('style');css.textContent=`
 #mzVoiceDialog{box-sizing:border-box;width:min(470px,calc(100vw - 32px));max-width:470px;max-height:calc(100dvh - 32px);overflow:auto;border:1px solid #e4dccb;border-radius:22px;background:#fffefa;color:#293b31;padding:24px;box-shadow:0 20px 70px #293b3133;font-family:inherit;text-align:left;line-height:1.45}
 #mzVoiceDialog::backdrop{background:#293b3155}
 #mzVoiceDialog h2{margin:0 0 8px;font-size:1.45rem;color:#293b31;font-weight:800;line-height:1.2}
 #mzVoiceDialog p{margin:0 0 16px;font-size:.95rem;color:#5e6f61}
 #mzVoiceDialog .mz-voice-label{display:block;font-weight:750;margin:16px 0 7px;font-size:1rem}
 #mzVoiceDialog select{box-sizing:border-box;width:100%;font:inherit;background:#fff;border:1px solid #c9d4c3;border-radius:11px;padding:12px;color:#293b31}
 #mzVoiceDialog input[type=range]{width:100%;margin:8px 0;accent-color:#426746}
 #mzVoiceDialog .mz-voice-line{display:flex;justify-content:space-between;align-items:center;gap:12px}
 #mzVoiceDialog .mz-voice-hints{display:flex;justify-content:space-between;font-size:.8rem;color:#647263}
 #mzVoiceDialog .mz-voice-sample{background:#f0f5e9;border:1px solid #e0ead8;border-radius:14px;padding:14px;margin:18px 0 12px}
 #mzVoiceDialog .mz-voice-sample p{margin:0 0 12px;color:#293b31}
 #mzVoiceDialog .mz-voice-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:12px}
 #mzVoiceDialog .mz-voice-sample .mz-voice-actions{justify-content:flex-start;margin:0}
 #mzVoiceDialog button{font:inherit;font-weight:700;border-radius:12px;padding:10px 14px;cursor:pointer;min-height:44px}
 #mzVoiceDialog .mz-voice-primary{background:#426746;color:#fff;border:1px solid #426746}
 #mzVoiceDialog .mz-voice-secondary{background:#fffefa;color:#426746;border:1px solid #c9d4c3}
 #mzVoiceDialog button:disabled{opacity:.5;cursor:default}
 #mzVoiceDialog button:focus-visible,#mzVoiceDialog select:focus-visible,#mzVoiceDialog input:focus-visible{outline:2px solid #426746;outline-offset:3px}
 #mzVoiceDialog .mz-voice-status{min-height:1.25em;margin:8px 0 0;color:#58685a;font-size:.86rem}
 `;document.head.append(css);
 dialog=make('dialog');dialog.id='mzVoiceDialog';dialog.setAttribute('aria-labelledby','mzVoiceTitle');
 const h=make('h2','🔊 Vorlesestimme');h.id='mzVoiceTitle';
 dialog.append(h,make('p','Wähle die Stimme und das Tempo für die Vorlesefunktionen in Mathezeit.'));
 const lab=make('label','Stimme');lab.className='mz-voice-label';lab.htmlFor='mzVoiceSelect';
 select=make('select');select.id='mzVoiceSelect';dialog.append(lab,select);
 const row=make('div');row.className='mz-voice-line mz-voice-label';
 const rlab=make('label','Sprechtempo');rlab.htmlFor='mzVoiceRate';rateLabel=make('output');rateLabel.htmlFor='mzVoiceRate';row.append(rlab,rateLabel);
 slider=make('input');slider.id='mzVoiceRate';slider.type='range';slider.min='.6';slider.max='1.3';slider.step='.05';
 const hints=make('div');hints.className='mz-voice-hints';hints.append(make('span','Langsamer'),make('span','Schneller'));dialog.append(row,slider,hints);
 const sample=make('section');sample.className='mz-voice-sample';
 const phrase='Hallo! Willkommen bei Mathezeit. Heute lernen wir gemeinsam.';
 sample.append(make('p',phrase));const testActions=make('div');testActions.className='mz-voice-actions';
 preview=button('▶ Probehören',()=>{
  status.textContent='Die Stimme wird vorgelesen …';
  if(!speak(phrase,draft,{end:()=>{status.textContent='Fertig.'},error:()=>{status.textContent='Die Stimme konnte nicht vorgelesen werden. Versuche eine andere Stimme.'}}))
   status.textContent='Vorlesen ist auf diesem Gerät momentan nicht möglich.';
 },true);
 stop=button('Stopp',()=>{cancel();status.textContent='Wiedergabe gestoppt.'});testActions.append(preview,stop);sample.append(testActions);dialog.append(sample);
 status=make('p');status.className='mz-voice-status';status.setAttribute('role','status');dialog.append(status);
 const note=make('p','Deine Auswahl wird in diesem Browser gespeichert. Welche Stimmen verfügbar sind, hängt vom Gerät ab.');note.style.marginTop='12px';dialog.append(note);
 const actions=make('div');actions.className='mz-voice-actions';
 save=button('Übernehmen',()=>{cancel();if(persist(draft))dialog.close();else status.textContent='Die Auswahl konnte nicht dauerhaft gespeichert werden. Bitte prüfe die Browsereinstellungen.'},true);
 actions.append(button('Abbrechen',()=>dialog.close()),save);dialog.append(actions);
 select.addEventListener('change',()=>{
  if(select.value==='missing')return;
  const v=select.value==='auto'?null:visibleVoices[Number(select.value)];
  draft={...draft,voiceURI:v?.voiceURI||'',name:v?.name||'',lang:v?.lang||''};cancel();status.textContent=v&&!isGerman(v)?'Für deutsche Rechenaufgaben empfehlen wir eine deutsche Stimme.':'';
 });
 slider.addEventListener('input',()=>{draft.rate=Number(slider.value);updateRate()});
 dialog.addEventListener('close',cancel);document.body.append(dialog);
}
function open(){
 if(!dialog)createDialog();
 if(dialog.open)return;
 draft=getSettings();status.textContent='';updateOptions();updateRate();
 preview.disabled=stop.disabled=save.disabled=slider.disabled=!supported;
 dialog.showModal();
}
if(supported){
 if(typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',()=>{if(dialog?.open)updateOptions()});
 // Some browsers load their installed voices only after the first request.
 voices();
}
window.mzVoice={open,speak,cancel,getSettings};
})();
