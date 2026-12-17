(function(){
'use strict';
const key='mathezeitSchriftenV1', families={grund:{label:'Grundschrift',name:'MZ Grundschrift',local:'Grundschrift, "Grundschrift Regular"'},simple:{label:'Simple Print',name:'MZ Simple Print',local:'"Simple Print"'}};
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const validData=x=>typeof x==='string'&&x.length<=3000000&&/^data:[^,]*;base64,[A-Za-z0-9+/=\s]+$/i.test(x);
function validState(raw){const x=raw||{},faces={};for(const family of Object.keys(families)){faces[family]={};for(const weight of ['400','700']){const f=x.faces?.[family]?.[weight];if(f&&validData(f.data))faces[family][weight]={data:f.data,name:String(f.name||'').slice(0,200)}}}return {family:Object.hasOwn(families,x.family)?x.family:'grund',faces}}
let revision=0,loaded=[];
async function apply(raw=read()){
 if(window.mzSiteFont?.refresh){document.getElementById('mzGlobalFontStyle')?.remove();return window.mzSiteFont.refresh()}
 const seq=++revision;if(!raw){for(const f of loaded)document.fonts.delete(f);loaded=[];document.getElementById('mzGlobalFontStyle')?.remove();return}
 const cfg=validState(raw),family=families[cfg.family],newFaces=[];
 for(const weight of ['400','700']){let f=cfg.faces[cfg.family][weight];if(!f&&weight==='400'){try{const old=JSON.parse(localStorage.getItem('mathezeitMalFontV2')||'null');if(validData(old?.data)&&(cfg.family==='grund'?/grund[\s_-]*schrift/i:/simple[\s_-]*print/i).test(old.name||''))f=old}catch{}}
 if(f&&typeof FontFace==='function'){try{const face=new FontFace(family.name,'url('+JSON.stringify(f.data)+')',{weight});await face.load();newFaces.push(face)}catch{}}}
 if(seq!==revision)return;for(const f of loaded)document.fonts.delete(f);loaded=newFaces;for(const f of loaded)document.fonts.add(f);
 let style=document.getElementById('mzGlobalFontStyle');if(!style){style=document.createElement('style');style.id='mzGlobalFontStyle';document.head.append(style)}
 const stack='"'+family.name+'", '+family.local+', "Comic Sans MS", "Chalkboard SE", sans-serif';
 style.textContent=':root{--font:'+stack+' !important;--mz-global-font:'+stack+'}body,button,input,textarea,select{font-family:var(--mz-global-font)!important}svg text:not([data-preserve-font]){font-family:var(--mz-global-font)}';return loaded.length
}
function persist(cfg){localStorage.setItem(key,JSON.stringify(validState(cfg)));localStorage.setItem('mathezeitFontSourceV2',JSON.stringify('advanced'));window.mzSiteFont?.notify()}
function fromFile(file){return new Promise((ok,no)=>{if(!file||!(/\.(otf|ttf|woff2?)$/i.test(file.name))||file.size>1500000){no(Error('Bitte eine Schriftdatei (OTF, TTF, WOFF oder WOFF2) bis 1,5 MB wählen.'));return}const r=new FileReader();r.onload=()=>ok({data:r.result,name:file.name});r.onerror=()=>no(Error('Datei konnte nicht gelesen werden.'));r.readAsDataURL(file)})}
function el(tag,txt){const e=document.createElement(tag);if(txt)e.textContent=txt;return e}
function mount(){const trigger=document.getElementById('mzGlobalFontSettings');if(!trigger)return;
 const dialog=el('dialog');dialog.id='mzFontDialog';dialog.setAttribute('aria-labelledby','mzFontTitle');document.body.append(dialog);
 const style=el('style');style.textContent='#mzFontDialog{font-family:var(--font);width:min(94vw,630px);max-height:90dvh;overflow:auto;box-sizing:border-box;border:1.5px solid #d8b8a8;border-radius:20px;padding:22px;background:#fffaf2;color:#51372e}#mzFontDialog::backdrop{background:#443a3155}#mzFontDialog h2{margin:0 0 8px;color:#884d40}#mzFontDialog p{margin:8px 0;line-height:1.45}#mzFontDialog button,#mzFontDialog select,#mzFontDialog input{font:inherit}#mzFontDialog button,#mzFontDialog select{padding:9px 14px;border:1px solid #d8b8a8;border-radius:12px;background:#fffdf8;color:#713625}#mzFontDialog .mz-font-primary{background:#a5543b;color:white}#mzFontDialog label{display:grid;gap:6px;margin:12px 0}#mzFontDialog input[type=file]{max-width:100%;font-size:14px}#mzFontDialog .mz-font-preview{padding:14px;border-radius:13px;border:1px solid #e4cec0;background:#f3e2d8;font-size:23px;line-height:1.5}#mzFontDialog .mz-font-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}#mzFontDialog small{color:#78655b}body[data-studio-page=exercise] #mzGlobalFontSettings{display:none!important}';document.head.append(style);
 let draft,busy=false,previewFaces=[],previewRevision=0;
 function clearPreview(){for(const f of previewFaces)document.fonts.delete(f);previewFaces=[]}
 function render(){dialog.replaceChildren();const h=el('h2','Einstellungen · Grundschrift / Simple Print');h.id='mzFontTitle';dialog.append(h,el('p','Wähle die Schrift für Mathezeit. Du kannst beide Schriftfamilien einmal mit ihren normalen und fetten Dateien hinterlegen.'));
 const label=el('label','Schriftart'),select=el('select');for(const [id,f] of Object.entries(families)){const opt=el('option',f.label);opt.value=id;select.append(opt)}select.value=draft.family;label.append(select);dialog.append(label);
 const preview=el('div');preview.className='mz-font-preview';preview.append(el('div','Mathezeit · Aa Bb 123 · 7 + 5 = 12'),el('strong','Heute rechnen wir gemeinsam!'));dialog.append(preview);
 const feedback=el('p');feedback.setAttribute('role','status');
 async function showPreview(){const seq=++previewRevision;const family=families[draft.family],faces=[];for(const weight of ['400','700']){const v=draft.faces[draft.family][weight];if(!v)continue;try{const f=new FontFace('MZ Vorschau','url('+JSON.stringify(v.data)+')',{weight});await f.load();faces.push(f)}catch{}}if(seq!==previewRevision||!dialog.open)return;clearPreview();previewFaces=faces;for(const f of faces)document.fonts.add(f);preview.style.fontFamily='"MZ Vorschau", '+family.local+', "Comic Sans MS", sans-serif'}
 select.onchange=()=>{if(busy)return;draft.family=select.value;render()};
 for(const [weight,title] of [['400','Normal (Regular)'],['700','Fett (Bold)']]){const family=draft.family,lab=el('label',title),status=el('small',draft.faces[family][weight]?.name||'Noch keine Datei hinterlegt – installierte Schrift wird versucht.'),input=el('input');input.type='file';input.accept='.otf,.ttf,.woff,.woff2';lab.append(status,input);dialog.append(lab);input.onchange=async()=>{if(!input.files?.[0]||busy)return;busy=true;select.disabled=true;save.disabled=true;cancel.disabled=true;try{const v=await fromFile(input.files[0]);const face=new FontFace('MZ Prüfung','url('+JSON.stringify(v.data)+')',{weight});await face.load();draft.faces[family][weight]=v;status.textContent=v.name;feedback.textContent='Schriftdatei bereit.';await showPreview()}catch(e){feedback.textContent=e.message||'Schriftdatei konnte nicht geladen werden.'}finally{busy=false;select.disabled=false;save.disabled=false;cancel.disabled=false;input.value=''}}}
 dialog.append(el('small','Die Dateien und deine Auswahl bleiben in diesem Browser gespeichert. Sie werden nicht öffentlich hochgeladen. Auf anderen Geräten bitte einmal ebenfalls hinterlegen.'),feedback);
 const row=el('div');row.className='mz-font-row';const save=el('button','Übernehmen ✓');save.type='button';save.className='mz-font-primary';const cancel=el('button','Abbrechen');cancel.type='button';row.append(save,cancel);dialog.append(row);
 save.onclick=async()=>{if(busy)return;try{persist(draft);save.disabled=true;await apply();dialog.close()}catch{save.disabled=false;feedback.textContent='Speichern nicht möglich. Prüfe den freien Browserspeicher.'}};cancel.onclick=()=>dialog.close();showPreview()
 }
 trigger.addEventListener('click',()=>{draft=validState(read());if(!dialog.open)dialog.showModal();render()});dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});dialog.addEventListener('close',()=>{previewRevision++;clearPreview()})
}
function init(){apply();mount();window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply()});window.addEventListener('pageshow',()=>apply())}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();