/* Mathezeit: frei gestaltbare Widget-Unterrichtstafel. */
(function widgetBoard(){
'use strict';
const D=document, key='mathezeitWidgetBoardV1', templatesKey='mathezeitWidgetTemplatesV1';
const make=(tag,cls,text)=>{const a=D.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a};
const append=(p,...children)=>{p.append(...children);return p};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>JSON.parse(JSON.stringify(o));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const catalog={text:'Text / Überschrift',tasks:'Arbeitsauftrag',timer:'Timer',phase:'Sozialform',noise:'Lautstärke',day:'Tagesplan',clock:'Uhr',random:'Zufallsauswahl',image:'Bild / Sticker',canva:'Canva-Präsentation',genially:'Genially-Präsentation',web:'Webseite',calc:'Taschenrechner',numberline:'Zahlenstrahl',beads:'Rechenrahmen',place:'Stellenwerttafel',counters:'Wendeplättchen',traffic:'Lautstärke-Ampel',date:'Datum',dice:'Würfel'};
const phaseList=[['single','Einzelarbeit','Mucksmäuschen','Ich arbeite allein und ganz leise.'],['partner','Partnerarbeit','Partnerpandas','Wir arbeiten zu zweit und flüstern.'],['group','Gruppenarbeit','Gruppengiraffen','Wir arbeiten zusammen und achten auf unsere Lautstärke.'],['whisper','Flüstern','Flüsterfuchs','Wir flüstern.'],['jelly','Normal sprechen','Quasselqualle','Wir dürfen in normaler Lautstärke miteinander sprechen.'],['front','Alle Augen nach vorne','Stille-Zeichen','Augen nach vorne, Ohren auf, Mund zu.'],['circle','Sitzkreis','Sitzkreis','Wir hören einander zu.'],['cinema','Kinositz','Kinositz','Wir schauen nach vorne und hören aufmerksam zu.'],['cleanup','Aufräumen','Aufräumen','Wir räumen gemeinsam auf.'],['breakfast','Frühstückspause','Frühstückspause','Wir frühstücken in Ruhe.'],['movement','Bewegungspause','Bewegungspause','Wir machen eine Bewegungspause.']];
const noiseList=[['single','Still'],['whisper','Flüstern'],['jelly','Normal sprechen'],['front','Zuhören']];
const defaults={text:{text:'Guten Morgen, liebe Klasse!'},tasks:{text:'Bearbeite die Aufgaben.'},timer:{minutes:5,left:300,end:0},phase:{phase:'single'},noise:{phase:'single'},day:{text:'Morgenkreis\nMathematik\nFrühstückspause\nDeutsch',done:[]},clock:{},random:{text:'',result:''},image:{url:'',alt:'Eigenes Bild'},canva:{url:''},genially:{url:''},web:{url:''},calc:{value:'0'},numberline:{max:20,mark:0},beads:{rows:[0,0,0,0,0,0,0,0,0,0]},place:{h:0,t:0,o:0},counters:{cells:Array(20).fill(0)},traffic:{light:'green'},date:{},dice:{value:1}};
function newPage(name='Tafelseite'){return {id:uid(),name,bg:'#f7f1e6',grid:'blank',gridSize:56,widgets:[]}}
function read(k,fallback){try{const x=JSON.parse(localStorage.getItem(k)||'null');return x??fallback}catch{return fallback}}
let book=read(key,null);if(!book||!Array.isArray(book.pages)||!book.pages.length)book={pages:[newPage('Meine Unterrichtstafel')],current:null};
book.pages=book.pages.filter(p=>p&&Array.isArray(p.widgets));if(!book.pages.length)book.pages=[newPage('Meine Unterrichtstafel')];book.current=book.pages.some(p=>p.id===book.current)?book.current:book.pages[0].id;
let templates=read(templatesKey,[]);if(!Array.isArray(templates))templates=[];
let edit=true,shown=false,selected=null,saveTimeout=0,timerInterval=0,clockInterval=0,rects=new Map(),settingsOpen=false;let favorites=read('mathezeitWidgetFavoritesV1',[]);if(!Array.isArray(favorites))favorites=[];
const page=()=>book.pages.find(p=>p.id===book.current);
function save(){try{localStorage.setItem(key,JSON.stringify(book));status.textContent='Gespeichert in diesem Browser';return true}catch{status.textContent='Speicher voll – Änderungen sind noch geöffnet. Bitte exportieren.';return false}}
function scheduleSave(){clearTimeout(saveTimeout);saveTimeout=setTimeout(save,180)}
function button(p,label,fn,cls=''){const b=make('button',cls,label);b.type='button';b.onclick=fn;p.append(b);return b}
function selectBox(p,options,value,fn,aria){const s=make('select');s.setAttribute('aria-label',aria);for(const [v,t] of options){const o=make('option','',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);p.append(s);return s}
const css=make('style');css.textContent=`
#mzWidgetBoard{position:fixed;inset:0;z-index:8500;background:#f7f1e6;color:var(--ink,#293b31);font-family:var(--font,system-ui);display:flex;flex-direction:column;overflow:hidden}
#mzWidgetBoard[hidden],#mzWidgetBoard [hidden]{display:none!important}
#mzWidgetBoard button,#mzWidgetBoard select,#mzWidgetBoard input,#mzWidgetBoard textarea{font:inherit;color:inherit}
#mzWidgetBoard button,#mzWidgetBoard select,#mzWidgetBoard input[type=number],#mzWidgetBoard input[type=text]{border:1.5px solid #d5dacd;border-radius:9px;padding:7px 10px;background:#fffefa;min-height:34px}
#mzWidgetBoard button{cursor:pointer;touch-action:manipulation}
#mzWidgetBoard button:hover{border-color:#426746}
#mzWidgetBoard button[aria-pressed=true],#mzWidgetBoard .mzw-primary{background:#426746;color:white;border-color:#426746}
#mzWidgetBoard button:disabled{opacity:.5;cursor:default}
#mzwHeader{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 14px;background:#fffefa;border-bottom:1px solid #d5dacd}
#mzwHeader strong{font-size:clamp(16px,2vw,24px);margin-right:auto}
#mzwToolbar,#mzwPages{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:7px 12px;background:#fffefa;border-bottom:1px solid #e4dccb}
#mzwPages button{max-width:175px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mzwStage{flex:1;min-height:0;position:relative;overflow:hidden;isolation:isolate;touch-action:pan-x pan-y}
#mzwStage.mzw-grid,.mzw-bg-preview.mzw-grid{background-image:linear-gradient(to right,#71856c32 1px,transparent 1px),linear-gradient(to bottom,#71856c32 1px,transparent 1px);background-size:var(--mzw-grid-size,56px) var(--mzw-grid-size,56px)}
#mzwStage.mzw-lines,.mzw-bg-preview.mzw-lines{background-image:repeating-linear-gradient(transparent 0,transparent 31px,#71856c55 32px,#71856c55 33px)}
#mzwStage.mzw-school,.mzw-bg-preview.mzw-school{background-image:repeating-linear-gradient(transparent 0,transparent 19px,#71856c40 20px,#71856c40 21px,transparent 22px,transparent 39px,#71856c70 40px,#71856c70 41px,transparent 42px,transparent 59px,#71856c40 60px,#71856c40 61px,transparent 62px,transparent 80px)}
#mzwStage.mzw-dots,.mzw-bg-preview.mzw-dots{background-image:radial-gradient(circle,#71856c88 1.5px,transparent 2px);background-size:var(--mzw-grid-size,56px) var(--mzw-grid-size,56px)}
#mzwStage.mzw-schoolwide,.mzw-bg-preview.mzw-schoolwide{background-image:repeating-linear-gradient(transparent 0,transparent 23px,#71856c66 24px,#71856c66 25px,transparent 26px,transparent 47px,#71856c99 48px,#71856c99 49px,transparent 50px,transparent 71px,#71856c66 72px,#71856c66 73px,transparent 74px,transparent 96px)}
#mzwStage.mzw-image{background-repeat:no-repeat;background-position:center;background-size:contain}
#mzwBackgroundDialog{width:min(720px,calc(100vw - 28px));max-height:85vh;overflow:auto;border:1px solid #c9d2c2;border-radius:20px;padding:20px;background:#fffefa;color:#293b31;font-family:var(--font)}
#mzwBackgroundDialog::backdrop{background:#293b3155}
#mzwBackgroundDialog button{font:inherit;color:inherit;background:#fffefa;border:1px solid #c9d2c2;border-radius:10px;padding:10px;cursor:pointer;min-height:42px}
#mzwBackgroundDialog .mzw-bg-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
#mzwBackgroundDialog .mzw-bg-choices button{display:flex;flex-direction:column;gap:7px;align-items:center}
#mzwBackgroundDialog .mzw-bg-preview{height:65px;width:100%;border:1px solid #aeb9a8;border-radius:6px;--mzw-grid-size:18px}
#mzwBackgroundDialog button[aria-pressed=true]{border:2px solid #426746;background:#e6efdf}
#mzwBackgroundDialog .mzw-bg-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:15px 0}
#mzwBackgroundDialog input[type=range]{width:min(220px,45vw)}
.mzw-widget{position:absolute;display:flex;flex-direction:column;min-width:0;min-height:0;box-sizing:border-box;border:1.5px solid #d8ddcf;border-radius:16px;background:#fffefa;box-shadow:0 3px 12px #253c251c;overflow:hidden;container-type:size}
.mzw-widget.mzw-selected{outline:2px solid #71966a}
.mzw-widget-head{display:flex;align-items:center;gap:4px;padding:5px 7px;background:#dce9cb;min-height:35px;flex:none;user-select:none;touch-action:none;cursor:grab}
.mzw-widget-head strong{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}
#mzWidgetBoard .mzw-widget-head button{min-height:27px;padding:3px 7px;font-size:12px;background:#fffefa}
.mzw-widget-body{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:6px;padding:10px;overflow:auto}
.mzw-widget-body.mzw-embed{padding:0;overflow:hidden}
.mzw-widget-body iframe{border:0;width:100%;height:100%;flex:1;min-height:0;background:white}
.mzw-widget-body img{display:block;max-width:100%;max-height:100%;object-fit:contain;min-height:0}
.mzw-widget-body .mzw-art{flex:1;min-height:0;width:100%;object-fit:contain}
.mzw-widget-body .mzw-phase-name{text-align:center;font-size:clamp(14px,8cqw,35px);font-weight:bold;line-height:1.15}
.mzw-widget-body .mzw-rule{text-align:center;font-size:clamp(12px,5cqw,20px)}
.mzw-widget-body .mzw-words{font-size:clamp(15px,7cqw,44px);white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3}
.mzw-widget-body .mzw-time{text-align:center;font-size:clamp(22px,min(20cqw,32cqh),110px);font-weight:bold;font-variant-numeric:tabular-nums;line-height:1.15}
.mzw-widget-body .mzw-actions{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;align-items:center}
.mzw-widget-body .mzw-check{display:flex;align-items:start;gap:7px;font-size:clamp(13px,5cqw,24px);line-height:1.3;overflow-wrap:anywhere}
.mzw-widget-body .mzw-check input{flex:none}
.mzw-widget-body .mzw-external{font-size:12px;padding:4px 8px;color:#426746;text-align:right}
.mzw-resize{position:absolute;bottom:0;right:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 45%,#71966a 46%,#71966a 53%,transparent 54%,transparent 65%,#71966a 66%,#71966a 73%,transparent 74%)}
.mzw-present .mzw-widget-head{display:flex;min-height:28px;padding:3px 8px;gap:6px;background:#dce9cb;border-bottom:1px solid #d5dacd;cursor:grab}
.mzw-present .mzw-widget-head button{display:none}
.mzw-present .mzw-widget-head strong{font-size:12px}
.mzw-present .mzw-widget{outline:none}
.mzw-present .mzw-resize{display:block;width:28px;height:28px;z-index:2;background:linear-gradient(135deg,transparent 38%,#fffefa 39%,#fffefa 48%,#71966a 49%,#71966a 56%,#fffefa 57%,#fffefa 64%,#71966a 65%,#71966a 72%,#fffefa 73%)}
.mzw-widget[data-mzw-locked="true"] .mzw-resize{display:none}
.mzw-widget[data-mzw-locked="true"] .mzw-widget-head{cursor:default}
.mzw-present .mzw-widget-head:active{cursor:grabbing}
#mzwHeader{padding:5px 10px;gap:6px;min-height:44px}
#mzwHeader strong{font-size:17px}
#mzwToolbar{padding:6px;gap:6px}
#mzwPages{display:none!important}#mzwPages.mzw-show-pages:not([hidden]){display:flex!important}
#mzwDock{display:flex;align-items:center;gap:5px;padding:6px 9px;background:#fffefa;border-top:1px solid #d5dacd;min-height:58px;overflow-x:auto;flex:none;white-space:nowrap;z-index:5}
#mzwDock button{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:45px;padding:4px 8px;min-height:43px;flex-shrink:0;font-size:11px}
#mzwDock button span:first-child{font-size:20px;line-height:1}
#mzwDock .mzw-separator{width:1px;height:34px;background:#d5dacd;flex:none;margin:0 3px}
#mzwDock .mzw-page-count{font-size:13px;font-weight:bold;flex:none}
#mzwDock .mzw-spacer{flex:1}
body[data-mzw-standalone] #mzInkPanel{bottom:68px}
body[data-mzw-standalone] #mzInkPanel>button{display:none}
body[data-mzw-standalone] #mzwDirectQuick{display:none!important}
#mzwLibrary{width:min(920px,calc(100vw - 24px));max-height:85dvh;border:1px solid #c9d2c2;border-radius:20px;padding:20px;background:#fffefa;color:#293b31;font-family:var(--font);overflow:auto}
#mzwLibrary::backdrop{background:#293b3155}
#mzwLibrary .mzw-lib-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#mzwLibrary input,#mzwLibrary select,#mzwLibrary button{font:inherit;padding:8px;border:1px solid #c9d2c2;border-radius:9px;background:#fffefa;color:#293b31}
#mzwLibrary input{flex:1;min-width:150px}
#mzwLibrary .mzw-lib-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}
#mzwLibrary .mzw-lib-card{border:1px solid #d5dacd;border-radius:12px;background:#e9f0e2;padding:9px;display:flex;flex-direction:column;gap:6px}
#mzwLibrary .mzw-lib-card button:first-child{min-height:85px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:#fffefa}
#mzwLibrary .mzw-lib-icon{font-size:32px;line-height:1}
#mzwLibrary .mzw-lib-star{align-self:flex-end;font-size:14px}
.mzw-math-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#mzWidgetBoard .mzw-math-grid button{padding:5px;min-height:28px;font-size:clamp(12px,6cqw,26px)}
.mzw-math-input{min-width:0;width:100%;text-align:center}
.mzw-counters{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;align-content:center}
#mzWidgetBoard .mzw-counters button{aspect-ratio:1;border-radius:50%;min-height:0;padding:0}
.mzw-beads{display:grid;gap:3px;overflow:auto}
.mzw-beads-row{display:flex;gap:3px;justify-content:center;background:linear-gradient(transparent 46%,#a7a99e 47%,#a7a99e 53%,transparent 54%);align-items:center}
#mzWidgetBoard .mzw-beads-row button{border-radius:50%;min-height:0;width:min(8cqw,30px);aspect-ratio:1;padding:0}
.mzw-traffic{background:#39433b;border-radius:30px;padding:8px;display:flex;flex-direction:column;gap:5px;align-self:center;flex:1;min-height:0;justify-content:center}
#mzWidgetBoard .mzw-traffic button{width:min(18cqw,14cqh);aspect-ratio:1;min-height:0;padding:0;border-radius:50%;border:2px solid #ffffff44}
#mzwStatus{font-size:12px;color:#53634d}
#mzwPhaseQuick{position:fixed;right:14px;bottom:14px;z-index:9000;display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:calc(100vw - 28px)}
#mzwPhaseQuick>button{border-radius:24px;padding:10px 15px;box-shadow:0 3px 14px #26352c22}
#mzwPhaseQuickPanel{width:min(380px,calc(100vw - 28px));background:#fffefa;border:1px solid #d5dacd;border-radius:16px;padding:12px;box-shadow:0 6px 26px #26352c33;display:flex;flex-direction:column;gap:9px}
#mzwPhaseQuickPanel .mzw-qrow{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#mzwPhaseQuickPanel input[type=number]{width:75px}
#mzwPhaseQuickPanel select{max-width:100%}
#mzwPhaseQuickPanel .mzw-qhint{font-size:12px;color:#53634d}
@media(max-width:600px){#mzwPhaseQuick{right:8px;bottom:8px}#mzwPhaseQuick>button{font-size:12px}}
#mzwEditor,#mzwTemplateDialog{width:min(580px,calc(100vw - 28px));max-height:85vh;overflow:auto;border:2px solid #d5dacd;border-radius:18px;padding:20px;background:#fffefa;color:#293b31;font-family:var(--font)}
#mzwEditor::backdrop,#mzwTemplateDialog::backdrop{background:#293b3155}
#mzwEditor label,#mzwTemplateDialog label{display:flex;flex-direction:column;gap:4px;margin:12px 0}
#mzwEditor input:not([type=color]),#mzwEditor textarea,#mzwEditor select,#mzwTemplateDialog input,#mzwTemplateDialog select{width:100%;box-sizing:border-box;padding:9px;border:1px solid #c9d2c2;border-radius:8px;font:inherit}
#mzwEditor textarea{min-height:110px;resize:vertical}
#mzwEditor button,#mzwTemplateDialog button{font:inherit;border:1px solid #c9d2c2;border-radius:8px;padding:9px 12px;background:#fffefa;color:#293b31;margin:4px}
#mzwEditor .mzw-primary,#mzwTemplateDialog .mzw-primary{background:#426746;color:white}
@media(max-width:700px){#mzwHeader,#mzwToolbar,#mzwPages{padding:5px;gap:4px}#mzWidgetBoard button,#mzWidgetBoard select{font-size:12px;padding:5px 7px}#mzwHeader strong{width:100%}.mzw-widget-body{padding:5px}}
`;D.head.append(css);
const board=make('section');board.id='mzWidgetBoard';board.hidden=true;board.setAttribute('aria-label','Meine Unterrichtstafel');D.body.append(board);
const head=make('div');head.id='mzwHeader';board.append(head);append(head,make('strong','','Meine Unterrichtstafel'));
const modeButton=button(head,'Präsentieren',()=>setEdit(!edit),'mzw-primary');
button(head,'⛶ Vollbild',async()=>{try{if(D.fullscreenElement)await D.exitFullscreen();else await D.documentElement.requestFullscreen()}catch{status.textContent='Vollbild bitte im Browser einschalten.'}});
button(head,'← Zurück zu Mathezeit',()=>{save();if(D.body.hasAttribute('data-mzw-standalone'))window.location.assign('./index.html');else close()});
const toolbar=make('div');toolbar.id='mzwToolbar';board.append(toolbar);
const widgetType=selectBox(toolbar,[['','Widget auswählen …'],...Object.entries(catalog)],'',()=>{},'Widget auswählen');
const addWidgetButton=button(toolbar,'＋ Widget hinzufügen',()=>{if(!edit)return;if(widgetType.value)add(widgetType.value);else{status.textContent='Bitte zuerst ein Widget im Auswahlfeld auswählen.';widgetType.focus()}},'mzw-primary');
const bg=make('input');bg.type='color';bg.setAttribute('aria-label','Tafelhintergrund');bg.title='Tafelhintergrund';bg.oninput=()=>{page().bg=bg.value;paintBackground();scheduleSave()};toolbar.append(bg);
const backgroundTypes=[['blank','Ohne Linien'],['grid','Kästchen'],['dots','Punktraster'],['lines','Linien'],['school','Grundschullineatur'],['schoolwide','Große Schreiblineatur'],['image','Eigenes Hintergrundbild']];
const validBackgroundType=v=>backgroundTypes.some(x=>x[0]===v)?v:'blank';
const validBackgroundImage=v=>typeof v==='string'&&v.length<=1600000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:'';
const grid=selectBox(toolbar,backgroundTypes,'blank',v=>{page().grid=v;paintBackground();scheduleSave()},'Lineatur');
const gridSizeValue=v=>clamp(Math.round(Number(v)||56),12,160);
const gridSizeControls=make('div');gridSizeControls.style.cssText='display:flex;align-items:center;gap:7px;flex-wrap:wrap';toolbar.append(gridSizeControls);
const gridSizeLabel=make('label','','Karogröße: ');gridSizeControls.append(gridSizeLabel);
const gridSizeRange=make('input');gridSizeRange.type='range';gridSizeRange.min=12;gridSizeRange.max=160;gridSizeRange.step=1;gridSizeRange.id='mzwGridSize';gridSizeRange.style.width='140px';gridSizeRange.setAttribute('aria-label','Karogröße');gridSizeLabel.htmlFor=gridSizeRange.id;
const gridSizeOutput=make('output','','56 px');
function setGridSize(v){page().gridSize=gridSizeValue(v);paintBackground();scheduleSave()}
button(gridSizeControls,'−',()=>setGridSize(gridSizeValue(page().gridSize)-8)).setAttribute('aria-label','Karos verkleinern');
gridSizeControls.append(gridSizeRange,gridSizeOutput);
button(gridSizeControls,'＋',()=>setGridSize(gridSizeValue(page().gridSize)+8)).setAttribute('aria-label','Karos vergrößern');
button(gridSizeControls,'Standard',()=>setGridSize(56)).title='Karogröße auf 56 px zurücksetzen';button(gridSizeControls,'Groß',()=>setGridSize(84));button(gridSizeControls,'Extra groß',()=>setGridSize(112));
gridSizeRange.oninput=()=>setGridSize(gridSizeRange.value);
button(toolbar,'Vorlagen',()=>showTemplates());
button(toolbar,'Speichern',()=>save());
button(toolbar,'Export',()=>download());
const importInput=make('input');importInput.type='file';importInput.accept='.json,application/json';importInput.hidden=true;toolbar.append(importInput);button(toolbar,'Import',()=>importInput.click());
const pages=make('div');pages.id='mzwPages';board.append(pages);
const stage=make('div');stage.id='mzwStage';board.append(stage);
const dock=make('footer');dock.id='mzwDock';board.append(dock);
function dockButton(icon,label,fn){const b=button(dock,'',fn);b.append(make('span','',icon),make('span','',label));b.title=label;b.setAttribute('aria-label',label);return b}
function sep(){dock.append(make('span','mzw-separator'))}
function callDraw(name,arg){const t=window.mzTafelTools;if(!t){status.textContent='Tafelwerkzeuge konnten nicht geladen werden.';return}t[name](arg);refreshDock()}
const drawBtns=new Map();for(const [id,icon,label] of [['select','↖','Auswahl'],['pen','✎','Stift'],['marker','▰','Marker'],['erase','◇','Radierer'],['line','╱','Linie']])drawBtns.set(id,dockButton(icon,label,()=>callDraw('choose',id)));
dockButton('□','Formen / Farben',()=>callDraw('open'));dockButton('↶','Rückgängig',()=>callDraw('undo'));sep();
dockButton('T','Text',()=>addFromLibrary('text'));dockButton('◷','Timer',()=>{window.mzTafelTools?.choose('select');const w=ensureQuickWidget('timer');renderWidgets();save();if(edit)editWidget(w)});dockButton('♧','Sozialform',()=>{window.mzTafelTools?.choose('select');const w=ensureQuickWidget('phase');renderWidgets();save();if(edit)editWidget(w)});dockButton('▥','Bibliothek',()=>showLibrary());dockButton('▧','Bild',()=>addFromLibrary('image'));dockButton('△','Geodreieck',()=>callDraw('geometry','triangle'));sep();
dockButton('▨','Hintergrund',()=>showBackgrounds());dockButton('⚙','Tafel',()=>{window.mzTafelTools?.choose('select');settingsOpen=!settingsOpen;toolbar.hidden=!settingsOpen;pages.hidden=true});dockButton('▣','Speichern',()=>save());dock.append(make('span','mzw-spacer'));sep();
dockButton('‹','Vorherige Seite',()=>navigate(-1));const pageCount=make('span','mzw-page-count');dock.append(pageCount);dockButton('›','Nächste Seite',()=>navigate(1));dockButton('＋','Neue Seite',()=>addBoardPage());dockButton('⋯','Seiten',()=>{pages.classList.toggle('mzw-show-pages');pages.hidden=!pages.classList.contains('mzw-show-pages')});
function refreshDock(){for(const [id,b] of drawBtns)b.setAttribute('aria-pressed',String((window.mzTafelTools?.current()||'select')===id));pageCount.textContent=(book.pages.findIndex(p=>p.id===book.current)+1)+' / '+book.pages.length}
function navigate(delta){const n=book.pages.findIndex(p=>p.id===book.current)+delta;if(n<0||n>=book.pages.length)return;book.current=book.pages[n].id;selected=null;render();save()}
function addBoardPage(){const p=newPage('Tafelseite '+(book.pages.length+1));book.pages.push(p);book.current=p.id;selected=null;render();save()}
function addFromLibrary(type){window.mzTafelTools?.choose('select');if(!edit&&['text','tasks','random','image','canva','genially','web'].includes(type))setEdit(true);add(type)}
const library=make('dialog');library.id='mzwLibrary';D.body.append(library);
const mathTypes=['calc','numberline','beads','place','counters','dice'];
const categories={text:'Gestaltung',tasks:'Klassenmanagement',timer:'Klassenmanagement',phase:'Klassenmanagement',noise:'Klassenmanagement',day:'Klassenmanagement',clock:'Klassenmanagement',random:'Klassenmanagement',date:'Klassenmanagement',traffic:'Klassenmanagement',image:'Gestaltung',canva:'Präsentationen',genially:'Präsentationen',web:'Präsentationen',calc:'Mathematik',numberline:'Mathematik',beads:'Mathematik',place:'Mathematik',counters:'Mathematik',dice:'Mathematik',ruler:'Geometrie',triangle:'Geometrie',angle:'Geometrie'};
const symbols={text:'T',tasks:'☑',timer:'◷',phase:'♧',noise:'◖))',day:'▤',clock:'◴',random:'✦',date:'▦',traffic:'●',image:'▧',canva:'▣',genially:'▣',web:'↗',calc:'▦',numberline:'↔',beads:'●●●',place:'H Z E',counters:'🔴🔵',dice:'⚄',ruler:'▱',triangle:'△',angle:'∠'};
function showLibrary(){window.mzTafelTools?.choose('select');library.replaceChildren(make('h2','','Material- und Werkzeugbibliothek'));const tools=make('div','mzw-lib-tools');library.append(tools);const search=make('input');search.type='search';search.placeholder='Werkzeug suchen …';tools.append(search);const cats=selectBox(tools,[['all','Alle Kategorien'],['fav','Favoriten'],...Array.from(new Set(Object.values(categories))).map(c=>[c,c])],'all',()=>draw(),'Kategorie');button(tools,'Schließen',()=>library.close());const grid=make('div','mzw-lib-grid');library.append(grid);const entries={...catalog,ruler:'Lineal',triangle:'Geodreieck',angle:'Winkel messen'};function draw(){grid.replaceChildren();for(const [id,name] of Object.entries(entries)){if(cats.value==='fav'&&!favorites.includes(id)||cats.value!=='all'&&cats.value!=='fav'&&categories[id]!==cats.value)continue;if(!(name+' '+categories[id]).toLowerCase().includes(search.value.toLowerCase().trim()))continue;const card=make('div','mzw-lib-card');const addBtn=button(card,'',()=>{library.close();if(id==='ruler'||id==='triangle')callDraw('geometry',id);else if(id==='angle')callDraw('choose','angle');else addFromLibrary(id)});addBtn.append(make('span','mzw-lib-icon',symbols[id]||'▧'),make('strong','',name));const f=button(card,favorites.includes(id)?'♥ Favorit':'♡ Favorit',()=>{favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem('mathezeitWidgetFavoritesV1',JSON.stringify(favorites))}catch{}draw()},'mzw-lib-star');card.append(make('small','',categories[id]||''));grid.append(card)}if(!grid.children.length)grid.append(make('p','','Keine passenden Werkzeuge.'))}search.oninput=draw;draw();library.showModal()}
const status=make('span');status.id='mzwStatus';head.insertBefore(status,modeButton);
const quick=make('div');quick.id='mzwPhaseQuick';board.append(quick);
const quickPanel=make('section');quickPanel.id='mzwPhaseQuickPanel';quickPanel.hidden=true;quick.append(quickPanel);
const quickButton=button(quick,'⏱ Timer & Arbeitsphasen',()=>{quickPanel.hidden=!quickPanel.hidden;quickButton.setAttribute('aria-expanded',String(!quickPanel.hidden));if(!quickPanel.hidden)syncQuick()});
quickButton.setAttribute('aria-expanded','false');quickButton.setAttribute('aria-controls','mzwPhaseQuickPanel');
const qr=()=>{const r=make('div','mzw-qrow');quickPanel.append(r);return r};
quickPanel.append(make('strong','','Timer & Arbeitsphasen'));
const tr=qr();tr.append(make('span','','Arbeitszeit:'));const minutes=make('input');minutes.type='number';minutes.min=1;minutes.max=180;minutes.value=5;minutes.setAttribute('aria-label','Arbeitszeit in Minuten');tr.append(minutes,make('span','','Min.'));
const setTimer=()=>{const w=ensureQuickWidget('timer'),n=clamp(Number(minutes.value)||5,1,180);if(!w.data.end&&w.data.minutes!==n){w.data.minutes=n;w.data.left=n*60}return w};
button(tr,'Anzeigen',()=>{setTimer();showQuickWidgets()});
button(tr,'▶ Start',()=>{const w=setTimer();if(!w.data.end){if(!w.data.left)w.data.left=(w.data.minutes||5)*60;w.data.end=Date.now()+w.data.left*1000}showQuickWidgets()},'mzw-primary');
const pr=qr();pr.append(make('span','','Arbeitsphase:'));const quickPhase=selectBox(pr,phaseList.map(x=>[x[0],x[1]]),'single',()=>{},'Arbeitsphase');
button(pr,'Anzeigen',()=>{ensureQuickWidget('phase').data.phase=quickPhase.value;showQuickWidgets()});
const nr=qr();nr.append(make('span','','Lautstärke:'));const quickNoise=selectBox(nr,noiseList,'single',()=>{},'Lautstärkestufe');
button(nr,'Anzeigen',()=>{ensureQuickWidget('noise').data.phase=quickNoise.value;showQuickWidgets()});
button(quickPanel,'Timer + Arbeitsphase anzeigen',()=>{setTimer();ensureQuickWidget('phase').data.phase=quickPhase.value;showQuickWidgets()},'mzw-primary');
quickPanel.append(make('span','mzw-qhint','Vorhandene Widgets werden wiederverwendet. Timer und Arbeitsphase bleiben frei verschiebbar.'));
function syncQuick(){const ws=page().widgets;const t=ws.find(w=>w.type==='timer'),p=ws.find(w=>w.type==='phase'),n=ws.find(w=>w.type==='noise');if(t)minutes.value=t.data.minutes||5;if(p)quickPhase.value=p.data.phase;if(n)quickNoise.value=n.data.phase}
function ensureQuickWidget(type){const p=page();let w=p.widgets.find(w=>w.type===type);if(w)return w;const pos={timer:[3,4,30,34],phase:[36,4,32,45],noise:[70,4,28,40]}[type];w={id:uid(),type,title:catalog[type],x:pos[0],y:pos[1],w:pos[2],h:pos[3],color:'#fffefa',locked:false,data:clone(defaults[type])};p.widgets.push(w);return w}
function showQuickWidgets(){renderWidgets();save();quickPanel.hidden=true;quickButton.setAttribute('aria-expanded','false')}
const editor=make('dialog');editor.id='mzwEditor';D.body.append(editor);
const templateDialog=make('dialog');templateDialog.id='mzwTemplateDialog';D.body.append(templateDialog);
const backgroundDialog=make('dialog');backgroundDialog.id='mzwBackgroundDialog';D.body.append(backgroundDialog);
function showBackgrounds(){
 backgroundDialog.replaceChildren(make('h2','','Tafelhintergrund'),make('p','','Wähle einen Hintergrund. Deine Zeichnungen und Widgets bleiben erhalten.'));
 const choices=make('div','mzw-bg-choices');backgroundDialog.append(choices);
 const presets=[['blank','#ffffff',56,'Weiß'],['blank','#f7f1e6',56,'Creme'],['blank','#dce9cb',56,'Salbeigrün'],['blank','#284b3d',56,'Grüne Tafel'],['grid','#fffefa',28,'Kleine Karos'],['grid','#fffefa',56,'Karos'],['grid','#fffefa',84,'Große Karos'],['grid','#fffefa',112,'Extra große Karos'],['dots','#fffefa',56,'Punktraster'],['lines','#fffefa',56,'Schreiblinien'],['school','#fffefa',56,'Grundschullineatur'],['schoolwide','#fffefa',56,'Große Schreiblineatur']];
 const presetButtons=[];
 function apply(kind,c,size){const p=page();p.grid=kind;p.bg=c;p.gridSize=gridSizeValue(size);paintBackground();scheduleSave();sync()}
 for(const [kind,c,size,label] of presets){const b=button(choices,'',()=>apply(kind,c,size));const swatch=make('span','mzw-bg-preview mzw-'+kind);swatch.style.backgroundColor=c;swatch.style.setProperty('--mzw-grid-size',Math.max(9,Math.round(size/3))+'px');b.append(swatch,make('span','',label));presetButtons.push([b,kind,c,size])}
 const colorRow=make('div','mzw-bg-row');backgroundDialog.append(colorRow);const colorLabel=make('label','','Eigene Hintergrundfarbe: '),colorInput=make('input');colorInput.type='color';colorInput.setAttribute('aria-label','Eigene Hintergrundfarbe');colorLabel.append(colorInput);colorRow.append(colorLabel);colorInput.oninput=()=>{page().bg=colorInput.value;paintBackground();scheduleSave();sync()};
 const sizeRow=make('div','mzw-bg-row');backgroundDialog.append(sizeRow);sizeRow.append(make('strong','','Karo- / Punktgröße:'));const range=make('input');range.type='range';range.min=12;range.max=160;range.step=1;range.setAttribute('aria-label','Karo- oder Punktgröße');const value=make('output');button(sizeRow,'−',()=>{setGridSize(gridSizeValue(page().gridSize)-8);sync()});sizeRow.append(range,value);button(sizeRow,'＋',()=>{setGridSize(gridSizeValue(page().gridSize)+8);sync()});range.oninput=()=>{setGridSize(range.value);sync()};
 const imageRow=make('div','mzw-bg-row');backgroundDialog.append(imageRow);const file=make('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;imageRow.append(file);const msg=make('p');msg.setAttribute('role','status');button(imageRow,'Eigenes Bild hochladen',()=>file.click());const remove=button(imageRow,'Hintergrundbild entfernen',()=>{delete page().bgImage;if(page().grid==='image')page().grid='blank';paintBackground();scheduleSave();sync()});backgroundDialog.append(msg);
 file.onchange=async()=>{const f=file.files?.[0];file.value='';if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>1100000){msg.textContent='Bitte PNG, JPG oder WebP bis 1,1 MB auswählen.';return}const target=page();try{const data=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(f)});if(!validBackgroundImage(data))throw Error();target.bgImage=data;target.grid='image';if(page()===target){paintBackground();sync()}msg.textContent=save()?'Bild gespeichert.':'Browserspeicher voll. Bitte Tafel exportieren.'}catch{msg.textContent='Bild konnte nicht geladen werden.'}};
 function sync(){const p=page();colorInput.value=/^#[0-9a-f]{6}$/i.test(p.bg)?p.bg:'#f7f1e6';range.value=String(gridSizeValue(p.gridSize));value.textContent=range.value+' px';sizeRow.hidden=!['grid','dots'].includes(p.grid);remove.hidden=!p.bgImage;for(const [b,k,c,z] of presetButtons)b.setAttribute('aria-pressed',String(p.grid===k&&p.bg===c&&(k!=='grid'&&k!=='dots'||gridSizeValue(p.gridSize)===z)))}
 button(backgroundDialog,'Fertig',()=>backgroundDialog.close());sync();backgroundDialog.showModal()
}
function paintBackground(){const p=page();const kind=validBackgroundType(p.grid);stage.style.backgroundColor=p.bg||'#f7f1e6';stage.className=kind==='blank'?'':'mzw-'+kind;stage.style.backgroundImage=kind==='image'&&validBackgroundImage(p.bgImage)?'url("'+p.bgImage+'")':'';bg.value=/^#[0-9a-f]{6}$/i.test(p.bg)?p.bg:'#f7f1e6';grid.value=kind;const size=gridSizeValue(p.gridSize);stage.style.setProperty('--mzw-grid-size',size+'px');gridSizeRange.value=String(size);gridSizeOutput.textContent=size+' px';gridSizeControls.hidden=!['grid','dots'].includes(kind)}
function renderPages(){pages.replaceChildren();for(const p of book.pages){const b=button(pages,p.name||'Tafelseite',()=>{book.current=p.id;selected=null;render();scheduleSave()});b.setAttribute('aria-pressed',String(p.id===book.current))}if(edit){button(pages,'＋ Seite',()=>{const name=prompt('Name der neuen Tafelseite','Tafelseite '+(book.pages.length+1));if(name===null)return;const p=newPage(name.trim()||'Tafelseite');book.pages.push(p);book.current=p.id;selected=null;render();save()});button(pages,'Seite umbenennen',()=>{const name=prompt('Name der Tafelseite',page().name);if(name?.trim()){page().name=name.trim().slice(0,100);renderPages();save()}});button(pages,'Seite duplizieren',()=>{const p=clone(page());p.id=uid();p.name+=' – Kopie';for(const w of p.widgets){w.id=uid();if(w.type==='timer')w.data.end=0}book.pages.push(p);book.current=p.id;render();save()});button(pages,'Seite löschen',()=>{if(book.pages.length===1){status.textContent='Mindestens eine Tafelseite bleibt erhalten.';return}if(!confirm('Diese Tafelseite mit allen Widgets löschen?'))return;book.pages=book.pages.filter(p=>p.id!==book.current);book.current=book.pages[0].id;render();save()})}}
function add(type){if(!catalog[type])return;const p=page(),i=p.widgets.length,wide=['canva','genially','web'].includes(type),w={id:uid(),type,title:catalog[type],x:clamp(3+(i%5)*7,0,45),y:clamp(4+(i%5)*6,0,50),w:wide?65:type==='text'||type==='tasks'?45:30,h:wide?67:type==='text'||type==='tasks'?30:42,color:'#fffefa',locked:false,data:clone(defaults[type])};p.widgets.push(w);selected=w.id;renderWidgets();save();if(['canva','genially','web','image','text','tasks','random'].includes(type))editWidget(w)}
function selectWidget(w){selected=w.id;for(const [id,v] of rects)v.classList.toggle('mzw-selected',edit&&id===w.id)}
function layout(w,box){box.style.left=w.x+'%';box.style.top=w.y+'%';box.style.width=w.w+'%';box.style.height=w.h+'%';box.style.backgroundColor=w.color||'#fffefa'}
function bringFront(w,box){const all=page().widgets;const i=all.indexOf(w);if(i>=0&&i!==all.length-1){all.splice(i,1);all.push(w)}all.forEach((v,n)=>{const element=rects.get(v.id);if(element)element.style.zIndex=String(n+1)})}
function drag(target,w,box,resize){target.addEventListener('pointerdown',e=>{if(w.locked||e.button>0||e.target.closest('button'))return;e.preventDefault();selectWidget(w);bringFront(w,box);const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;const start={x:e.clientX,y:e.clientY,wx:w.x,wy:w.y,ww:w.w,wh:w.h};const id=e.pointerId;const cover=make('div');cover.style.cssText='position:fixed;inset:0;z-index:10001;cursor:'+(resize?'nwse-resize':'grabbing')+';touch-action:none';board.append(cover);try{cover.setPointerCapture(id)}catch{}const move=ev=>{if(ev.pointerId!==id)return;ev.preventDefault();const dx=(ev.clientX-start.x)/r.width*100,dy=(ev.clientY-start.y)/r.height*100;if(resize){w.w=clamp(start.ww+dx,Math.min(16,100-w.x),100-w.x);w.h=clamp(start.wh+dy,Math.min(15,100-w.y),100-w.y)}else{w.x=clamp(start.wx+dx,0,100-w.w);w.y=clamp(start.wy+dy,0,100-w.h)}layout(w,box)};const end=ev=>{if(ev.pointerId!==id)return;window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);cover.remove();save()};window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end)})}
function imageFor(id,noise=false){let local='';if(!noise)try{const studio=JSON.parse(localStorage.getItem('mathezeitStudioV1')||'{}'),ref=studio.timerPhaseAssets?.[id];if(typeof ref==='string'){local=ref.startsWith('asset:')?studio.stickerLibrary?.find(a=>a.id===ref.slice(6))?.data:ref}}catch{}return (!noise&&window.mzTimerImages?.get(id))||safeImage(local)||window.mzOriginalPhaseImages?.[!noise&&id==='front'?'silence':id]||''}
function safeImage(u){if(typeof u!=='string')return '';if(/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(u))return u;try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return ''}}
function parseEmbed(raw,type){
 const input=String(raw||'').trim();if(!input)return '';let candidate=input;
 if(/<iframe\b/i.test(input)){const m=input.match(/<iframe\b[^>]*?\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);if(!m)throw Error('Im Einbettungscode fehlt die iframe-Adresse.');candidate=m[1]||m[2]||m[3]}
 else if(input.includes('<'))throw Error('Bitte den Canva-Einbettungscode mit iframe oder einen Ansichtslink einfügen.');
 else if(!/^https?:\/\//i.test(candidate)){const m=candidate.match(/https:\/\/[^\s<>"]+/i);if(m)candidate=m[0];else if(/^(?:www\.)?canva\.com\//i.test(candidate))candidate='https://'+candidate}
 candidate=candidate.trim().replace(/&amp;|&#38;|&#x26;/gi,'&');
 let u;try{u=new URL(candidate)}catch{throw Error('Bitte einen vollständigen HTTPS-Link eingeben.')}if(u.protocol!=='https:'||u.username||u.password)throw Error('Nur sichere HTTPS-Links sind erlaubt.');
 if(type==='canva'){
  if(u.hostname==='canva.link'||u.hostname==='www.canva.link')throw Error('Das ist ein Canva-Kurzlink. Öffne ihn in Safari und kopiere den vollständigen Ansichtslink aus der Adresszeile. Alternativ in Canva Teilen → Mehr → Einbetten wählen.');
  if(!['www.canva.com','canva.com'].includes(u.hostname))throw Error('Bitte einen Canva-Ansichtslink oder den Canva-Einbettungscode verwenden.');
  if(/^\/design\/[^/]+(?:\/[^/]+)?\/edit\/?$/.test(u.pathname))throw Error('Das ist ein Bearbeitungslink. In Canva Teilen → Mehr → Einbetten wählen und den HTML-Code oder Einbettungslink kopieren.');
  if(!/^\/design\/[^/]+(?:\/[^/]+)?\/(?:view|watch)\/?$/.test(u.pathname))throw Error('Dieser Canva-Link ist kein Ansichtslink. Bitte den offiziellen Einbettungscode aus Canva verwenden.');
  u.hostname='www.canva.com';u.pathname=u.pathname.replace(/\/$/,'').replace(/\/watch$/,'/view');u.hash='';
  for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k)||k==='utlId'||k==='embed')u.searchParams.delete(k);
  const rest=u.searchParams.toString();return u.origin+u.pathname+'?embed'+(rest?'&'+rest:'');
 }
 if(type==='genially'){if(!['view.genially.com','view.genial.ly','genially.com','genial.ly','www.genial.ly','www.genially.com'].includes(u.hostname))throw Error('Bitte den öffentlichen Genially-Ansichtslink oder Einbettungscode verwenden.');if(!u.hostname.startsWith('view.'))throw Error('Bitte den Genially-Link zur interaktiven Ansicht verwenden (view.genially.com).')}
 return u.href}
function renderMath(w,b){
 const d=w.data;
 if(w.type==='calc'){
  const output=make('div','mzw-time',String(d.value||'0'));b.append(output);const grid=make('div','mzw-math-grid');b.append(grid);let stored=null,op=null,fresh=false;
  for(const key of ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0',',','⌫','='])button(grid,key,()=>{let v=String(d.value||'0');const n=Number(v.replace(',','.'));function calculate(){if(stored===null||!op)return n;return op==='+'?stored+n:op==='−'?stored-n:op==='×'?stored*n:n===0?NaN:stored/n}
   if(key==='C'){v='0';stored=null;op=null;fresh=false}else if(key==='±'){v=String(-n).replace('.',',')}else if(key==='%'){v=String(n/100).replace('.',',')}else if(key==='⌫'){v=v.slice(0,-1)||'0'}else if(['+','−','×','÷','='].includes(key)){const result=op&&!fresh?calculate():n;v=Number.isFinite(result)?String(Number(result.toPrecision(12))).replace('.',','):'Fehler';stored=Number.isFinite(result)?result:null;op=key==='='?null:key;fresh=true}else{if(fresh||v==='Fehler'){v='0';fresh=false}if(key===','){if(!v.includes(','))v+=','}else v=v==='0'?key:v+key;if(v.length>16)v=v.slice(0,16)}d.value=v;output.textContent=v;scheduleSave()});return true
 }
 if(w.type==='numberline'){
  const n=clamp(Number(d.max)||20,5,1000),step=n<=20?1:n<=100?10:100;const label=make('div','mzw-time',String(d.mark||0));b.append(label);const ns='http://www.w3.org/2000/svg',s=D.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 360 70');s.style.cssText='width:100%;flex:1;min-height:50px';const add=(tag,attrs,txt)=>{const a=D.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(txt!==undefined)a.textContent=txt;s.append(a);return a};add('line',{x1:14,x2:346,y1:30,y2:30,stroke:'#426746','stroke-width':2});for(let i=0;i<=n;i+=step){const x=14+332*i/n;add('line',{x1:x,x2:x,y1:24,y2:36,stroke:'#426746'});if(n<=10||i%(step*2)===0)add('text',{x,y:51,'text-anchor':'middle','font-size':11,fill:'#293b31'},i)}const mark=add('circle',{cx:14+332*clamp(Number(d.mark)||0,0,n)/n,cy:30,r:6,fill:'#b8663b'});const range=make('input');range.type='range';range.min=0;range.max=n;range.value=d.mark||0;range.setAttribute('aria-label','Zahl auf Zahlenstrahl');range.oninput=()=>{d.mark=Number(range.value);label.textContent=d.mark;mark.setAttribute('cx',14+332*d.mark/n);scheduleSave()};b.append(s,range);return true
 }
 if(w.type==='beads'){const rows=make('div','mzw-beads');b.append(rows);if(!Array.isArray(d.rows))d.rows=Array(10).fill(0);for(let r=0;r<10;r++){const row=make('div','mzw-beads-row');rows.append(row);for(let c=1;c<=10;c++){const x=button(row,'',()=>{d.rows[r]=d.rows[r]===c?0:c;renderBody(w,b);scheduleSave()});x.style.background=c<=Number(d.rows[r]||0)?(c<=5?'#bc5547':'#4c81b3'):'#e3e5e0';x.title='Reihe '+(r+1)+', '+c+' Plättchen'}}b.append(make('div','mzw-rule','Summe: '+d.rows.reduce((a,v)=>a+Number(v||0),0)));button(b,'Zurücksetzen',()=>{d.rows=Array(10).fill(0);renderBody(w,b);save()});return true}
 if(w.type==='place'){const row=make('div');row.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center';for(const [k,name] of [['h','H'],['t','Z'],['o','E']]){const cell=make('div');cell.append(make('strong','',name));button(cell,'+',()=>{d[k]=clamp(Number(d[k]||0)+1,0,9);renderBody(w,b);scheduleSave()});cell.append(make('div','mzw-time',String(d[k]||0)));button(cell,'−',()=>{d[k]=clamp(Number(d[k]||0)-1,0,9);renderBody(w,b);scheduleSave()});row.append(cell)}b.append(row,make('div','mzw-rule','Zahl: '+(100*Number(d.h||0)+10*Number(d.t||0)+Number(d.o||0))));return true}
 if(w.type==='counters'){if(!Array.isArray(d.cells))d.cells=Array(20).fill(0);const grid=make('div','mzw-counters');b.append(grid);for(let i=0;i<20;i++){const x=button(grid,'',()=>{d.cells[i]=((d.cells[i]||0)+1)%3;renderBody(w,b);scheduleSave()});x.style.background=['#f3f2eb','#bd5047','#4c81b3'][d.cells[i]||0];x.title='Plättchen wenden'}b.append(make('div','mzw-rule','Rot: '+d.cells.filter(x=>x===1).length+' · Blau: '+d.cells.filter(x=>x===2).length));button(b,'Leeren',()=>{d.cells=Array(20).fill(0);renderBody(w,b);save()});return true}
 if(w.type==='traffic'){const holder=make('div','mzw-traffic');b.append(holder);for(const [id,c] of [['red','#e85a4f'],['yellow','#e6b747'],['green','#62b46b']]){const light=button(holder,'',()=>{d.light=id;renderBody(w,b);save()});light.style.background=c;light.style.opacity=d.light===id?'1':'.25';light.setAttribute('aria-label',({red:'Rot',yellow:'Gelb',green:'Grün'})[id])}return true}
 if(w.type==='date'){b.append(make('div','mzw-phase-name',new Date().toLocaleDateString('de-DE',{weekday:'long'})),make('div','mzw-time',new Date().toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})),make('div','mzw-rule',String(new Date().getFullYear())));return true}
 if(w.type==='dice'){b.append(make('div','mzw-time',['⚀','⚁','⚂','⚃','⚄','⚅'][clamp(Number(d.value)||1,1,6)-1]));button(b,'Würfeln',()=>{d.value=1+Math.floor(Math.random()*6);renderBody(w,b);save()});return true}
 return false
}
function renderBody(w,b){b.replaceChildren();b.className='mzw-widget-body';const d=w.data;
 if(renderMath(w,b))return;
 if(w.type==='text'){b.append(make('div','mzw-words',d.text||''));return}
 if(w.type==='tasks'||w.type==='day'){const lines=String(d.text||'').split('\n').filter(x=>x.trim());const list=make('div');for(const [i,t] of lines.entries()){const label=make('label','mzw-check'),check=make('input');check.type='checkbox';check.checked=(d.done||[]).includes(i);check.onchange=()=>{const set=new Set(d.done||[]);if(check.checked)set.add(i);else set.delete(i);d.done=[...set];scheduleSave()};append(label,check,make('span','',t));list.append(label)}b.append(list);return}
 if(w.type==='timer'){const ring=make('div');ring.dataset.mzwRing=w.id;ring.style.cssText='width:min(42cqw,32cqh);aspect-ratio:1;align-self:center;border-radius:50%;background:conic-gradient(#426746 100%,#e0e7d8 0);display:grid;place-items:center;flex:none';const inner=make('div');inner.style.cssText='width:75%;aspect-ratio:1;background:#fffefa;border-radius:50%;display:grid;place-items:center';ring.append(inner);b.append(ring);const v=make('div','mzw-time');v.dataset.mzwTimer=w.id;b.append(v);const a=make('div','mzw-actions');b.append(a);const toggle=button(a,d.end?'Pause':'Start',()=>{if(d.end){d.left=Math.max(0,Math.ceil((d.end-Date.now())/1000));d.end=0}else{if(!d.left)d.left=Math.max(1,Number(d.minutes)||5)*60;d.end=Date.now()+d.left*1000}toggle.textContent=d.end?'Pause':'Start';tick();save()});toggle.dataset.mzwStart=w.id;button(a,'↺',()=>{d.end=0;d.left=(Number(d.minutes)||5)*60;toggle.textContent='Start';tick();save()});return}
 if(w.type==='phase'||w.type==='noise'){const isNoise=w.type==='noise',arr=isNoise?noiseList:phaseList,p=arr.find(x=>x[0]===d.phase)||arr[0],src=imageFor(p[0],isNoise);if(src){const im=make('img','mzw-art');im.src=src;im.alt=p[1];b.append(im)}b.append(make('div','mzw-phase-name',p[1]));if(!isNoise)b.append(make('div','mzw-rule',p[3]));const a=make('div','mzw-actions');selectBox(a,arr.map(x=>[x[0],x[1]]),p[0],v=>{d.phase=v;renderBody(w,b);save()},'Phase auswählen');b.append(a);return}
 if(w.type==='clock'){const v=make('div','mzw-time');v.dataset.mzwClock='';b.append(v,make('div','mzw-rule','Aktuelle Uhrzeit'));return}
 if(w.type==='random'){const v=make('div','mzw-time',d.result||'?');b.append(v);button(b,'Auslosen',()=>{const names=String(d.text||'').split('\n').map(s=>s.trim()).filter(Boolean);if(!names.length){v.textContent='Bitte Liste bearbeiten';return}d.result=names[Math.floor(Math.random()*names.length)];v.textContent=d.result;save()});return}
 if(w.type==='image'){const src=safeImage(d.url);if(src){const im=make('img','mzw-art');im.src=src;im.alt=d.alt||'Eigenes Bild';b.append(im)}else b.append(make('p','','Bild über „Bearbeiten“ hinzufügen.'));return}
 if(['canva','genially','web'].includes(w.type)){b.classList.add('mzw-embed');let url='';try{url=parseEmbed(d.url,w.type)}catch{}if(!url){b.append(make('p','','Einbettungslink über „Bearbeiten“ hinzufügen.'));return}const frame=make('iframe');frame.src=url;frame.title=w.title;frame.allow='fullscreen; autoplay; clipboard-write';frame.allowFullscreen=true;frame.setAttribute('allowfullscreen','');frame.referrerPolicy='strict-origin-when-cross-origin';if(w.type==='web')frame.sandbox='allow-scripts allow-forms allow-popups allow-presentation';b.append(frame);const links=make('div','mzw-actions');const retry=button(links,'Neu laden',()=>{frame.src=url});retry.title='Einbettung erneut laden';const link=make('a','mzw-external','In neuem Tab öffnen ↗');let external=new URL(url);if(w.type==='canva')external.searchParams.delete('embed');link.href=external.href;link.target='_blank';link.rel='noopener noreferrer';links.append(link);b.append(links);return}
}
function renderWidgets(){rects.clear();stage.replaceChildren();for(const w of page().widgets){if(!catalog[w.type])continue;w.data=w.data||clone(defaults[w.type]);const box=make('article','mzw-widget');rects.set(w.id,box);box.style.zIndex=String(rects.size);box.dataset.mzwLocked=String(!!w.locked);layout(w,box);box.classList.toggle('mzw-selected',edit&&selected===w.id);const h=make('div','mzw-widget-head'),title=make('strong','',(w.locked?'🔒 ':'↕ ')+w.title);h.title='Zum Verschieben hier ziehen';h.append(title);button(h,'Bearbeiten',()=>editWidget(w));button(h,'Kopie',()=>{const c=clone(w);c.id=uid();c.x=clamp(c.x+3,0,100-c.w);c.y=clamp(c.y+3,0,100-c.h);if(c.type==='timer')c.data.end=0;page().widgets.push(c);selected=c.id;renderWidgets();save()});const lock=button(h,w.locked?'🔓':'🔒',()=>{w.locked=!w.locked;box.dataset.mzwLocked=String(w.locked);title.textContent=(w.locked?'🔒 ':'↕ ')+w.title;lock.textContent=w.locked?'🔓':'🔒';save()});lock.title='Position fixieren / lösen';button(h,'×',()=>{if(!confirm('Dieses Widget entfernen?'))return;page().widgets=page().widgets.filter(x=>x.id!==w.id);renderWidgets();save()});const b=make('div','mzw-widget-body');box.append(h,b);renderBody(w,b);const resize=make('div','mzw-resize');resize.title='Größe ändern – hier ziehen';box.append(resize);stage.append(box);drag(h,w,box,false);drag(resize,w,box,true)}tick()}
function render(){paintBackground();renderPages();renderWidgets();refreshDock()}
function setEdit(v){edit=v;board.classList.toggle('mzw-present',!edit);widgetType.hidden=!edit;addWidgetButton.hidden=!edit;if(!edit)settingsOpen=false;toolbar.hidden=!settingsOpen;modeButton.textContent=edit?'Präsentieren':'Bearbeiten';renderPages();for(const [id,b] of rects)b.classList.toggle('mzw-selected',edit&&id===selected)}
function field(p,label,control){const l=make('label');l.append(make('span','',label),control);p.append(l);return control}
function editWidget(w){if(!edit)return;selectWidget(w);editor.replaceChildren(make('h2','',catalog[w.type]+' bearbeiten'));const draft=clone(w.data),title=field(editor,'Name des Widgets',make('input'));title.type='text';title.value=w.title;title.maxLength=100;const color=field(editor,'Hintergrundfarbe',make('input'));color.type='color';color.value=/^#[0-9a-f]{6}$/i.test(w.color)?w.color:'#fffefa';let filePending=null;
 if(['text','tasks','day','random'].includes(w.type)){const t=field(editor,w.type==='random'?'Ein Name oder Begriff pro Zeile':w.type==='text'?'Text':'Eine Aufgabe pro Zeile',make('textarea'));t.value=draft.text||'';t.oninput=()=>draft.text=t.value}
 if(w.type==='numberline'){selectBox(editor,[[10,'Bis 10'],[20,'Bis 20'],[100,'Bis 100'],[1000,'Bis 1000']],String(draft.max||20),v=>{draft.max=Number(v);draft.mark=Math.min(draft.mark||0,draft.max)},'Zahlenraum')}if(w.type==='timer'){const n=field(editor,'Minuten',make('input'));n.type='number';n.min=1;n.max=180;n.value=draft.minutes||5;n.oninput=()=>draft.minutes=clamp(Number(n.value)||1,1,180)}
 if(w.type==='phase'||w.type==='noise'){selectBox(editor,(w.type==='phase'?phaseList:noiseList).map(x=>[x[0],x[1]]),draft.phase,v=>draft.phase=v,'Illustration')}
 if(['canva','genially','web'].includes(w.type)){const info=make('p','',w.type==='canva'?'In Canva: Teilen → Mehr → Einbetten. Dort den Einbettungslink oder den vollständigen HTML-Code kopieren. Ein öffentlicher Ansichtslink (…/view) kann ebenfalls eingefügt werden. Die Präsentation muss für die Einbettung freigegeben sein.': 'Verwende den veröffentlichten Ansichts- oder Einbettungslink (oder iframe-Code). Die Freigabe muss das Einbetten erlauben.');editor.append(info);if(w.type==='canva'){const help=make('a','','Canva-Hilfe zum Einbetten ↗');help.href='https://www.canva.com/help/embed-designs/';help.target='_blank';help.rel='noopener noreferrer';editor.append(help)}const t=field(editor,'Einbettungslink oder iframe-Code',make('textarea'));t.value=draft.url||'';t.oninput=()=>draft.url=t.value}
 if(w.type==='image'){const t=field(editor,'HTTPS-Bildlink',make('input'));t.type='text';t.value=draft.url?.startsWith('data:')?'':draft.url||'';t.oninput=()=>{draft.url=t.value;filePending=null};const f=field(editor,'Eigenes Bild hochladen',make('input'));f.type='file';f.accept='image/png,image/jpeg,image/webp,image/gif';f.onchange=()=>filePending=f.files?.[0]||null;const a=field(editor,'Bildbeschreibung',make('input'));a.value=draft.alt||'';a.oninput=()=>draft.alt=a.value}
 const err=make('p');err.setAttribute('role','status');editor.append(err);const saveBtn=button(editor,'Übernehmen',async()=>{saveBtn.disabled=true;try{if(['canva','genially','web'].includes(w.type))draft.url=parseEmbed(draft.url,w.type);if(w.type==='image'){if(filePending)draft.url=await readImage(filePending);else if(draft.url&&!safeImage(draft.url))throw Error('Bitte einen sicheren Bildlink verwenden.')}if(w.type==='timer'&&draft.minutes!==w.data.minutes){draft.end=0;draft.left=draft.minutes*60}if((w.type==='tasks'||w.type==='day')&&draft.text!==w.data.text)draft.done=[];w.title=title.value.trim()||catalog[w.type];w.color=color.value;w.data=draft;editor.close();renderWidgets();save()}catch(e){err.textContent=e.message||'Änderung konnte nicht übernommen werden.'}finally{saveBtn.disabled=false}},'mzw-primary');button(editor,'Abbrechen',()=>editor.close());editor.showModal()}
 function readImage(file){return new Promise((resolve,reject)=>{if(file.size>15*1024*1024){reject(Error('Bitte ein Bild unter 15 MB auswählen.'));return}const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const factor=Math.min(1,1200/Math.max(im.width,im.height)),c=make('canvas');c.width=Math.max(1,Math.round(im.width*factor));c.height=Math.max(1,Math.round(im.height*factor));c.getContext('2d').drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL('image/webp',.88))}catch(e){reject(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);reject(Error('Bild konnte nicht geöffnet werden.'))};im.src=u})}
 function tick(){const now=Date.now();let ended=false;for(const p of book.pages)for(const w of p.widgets){if(w.type!=='timer'||!w.data)continue;const d=w.data;if(d.end){d.left=Math.max(0,Math.ceil((d.end-now)/1000));if(d.left===0){d.end=0;ended=true}}const box=rects.get(w.id),v=box?.querySelector('[data-mzw-timer]');if(v){const l=Math.max(0,Math.ceil(d.left||0));v.textContent=String(Math.floor(l/60)).padStart(2,'0')+':'+String(l%60).padStart(2,'0');const ring=box.querySelector('[data-mzw-ring]');if(ring){const pct=clamp(l/Math.max(1,(Number(d.minutes)||5)*60)*100,0,100);ring.style.background='conic-gradient(#426746 '+pct+'%,#e0e7d8 '+pct+'%)'}const b=box.querySelector('[data-mzw-start]');if(b)b.textContent=d.end?'Pause':'Start'}}for(const v of stage.querySelectorAll('[data-mzw-clock]'))v.textContent=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if(ended){status.textContent='Zeit ist um!';save()}}
 function showTemplates(){templateDialog.replaceChildren(make('h2','','Tafelvorlagen'));const n=field(templateDialog,'Name der Vorlage',make('input'));n.value=page().name;const list=make('div');templateDialog.append(list);const msg=make('p');templateDialog.append(msg);function store(){try{localStorage.setItem(templatesKey,JSON.stringify(templates));return true}catch{msg.textContent='Vorlagenspeicher voll.';return false}}
 function draw(){list.replaceChildren();for(const t of templates){const row=make('div');row.append(make('strong','',t.name));button(row,'Als neue Seite laden',()=>{const p=clone(t.page);p.id=uid();for(const w of p.widgets){w.id=uid();if(w.type==='timer'){w.data.end=0;w.data.left=(w.data.minutes||5)*60}}book.pages.push(p);book.current=p.id;templateDialog.close();render();save()});button(row,'Löschen',()=>{if(!confirm('Vorlage löschen?'))return;templates=templates.filter(x=>x.id!==t.id);store();draw()});list.append(row)}}
 button(templateDialog,'Aktuelle Seite als Vorlage speichern',()=>{templates.push({id:uid(),name:n.value.trim()||page().name,page:clone(page())});if(store())draw()},'mzw-primary');button(templateDialog,'Schließen',()=>templateDialog.close());draw();templateDialog.showModal()}
 function download(){const blob=new Blob([JSON.stringify({format:'mathezeit-widget-board',version:1,book,templates},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=make('a');a.href=u;a.download='Mathezeit-Unterrichtstafel.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 importInput.onchange=async()=>{const f=importInput.files?.[0];importInput.value='';if(!f)return;try{const data=JSON.parse(await f.text());if(data.format!=='mathezeit-widget-board'||!Array.isArray(data.book?.pages)||!data.book.pages.length||!data.book.pages.every(p=>Array.isArray(p.widgets)))throw Error('Keine gültige Mathezeit-Tafeldatei.');if(!confirm('Importierte Tafelseiten zu deinen vorhandenen Seiten hinzufügen?'))return;for(const p0 of data.book.pages){const p=newPage(String(p0.name||'Importierte Seite').slice(0,100));p.bg=/^#[0-9a-f]{6}$/i.test(p0.bg)?p0.bg:'#f7f1e6';p.grid=validBackgroundType(p0.grid);p.gridSize=gridSizeValue(p0.gridSize);p.bgImage=validBackgroundImage(p0.bgImage);if(p.grid==='image'&&!p.bgImage)p.grid='blank';p.widgets=p0.widgets.filter(w=>catalog[w.type]&&w.data&&typeof w.data==='object').map(w=>{const width=clamp(Number(w.w)||30,10,100),height=clamp(Number(w.h)||40,10,100);const d={...clone(defaults[w.type]),...w.data};if(w.type==='timer')d.end=0;return {id:uid(),type:w.type,title:String(w.title||catalog[w.type]).slice(0,100),x:clamp(Number(w.x)||0,0,100-width),y:clamp(Number(w.y)||0,0,100-height),w:width,h:height,color:/^#[0-9a-f]{6}$/i.test(w.color)?w.color:'#fffefa',locked:!!w.locked,data:d}});book.pages.push(p);book.current=p.id}render();save()}catch(e){status.textContent=e.message||'Import fehlgeschlagen.'}};
 function open(){shown=true;board.hidden=false;setEdit(true);render();clearInterval(timerInterval);timerInterval=setInterval(tick,250)}
 function close(){save();shown=false;quickPanel.hidden=true;quickButton.setAttribute('aria-expanded','false');board.hidden=true;clearInterval(timerInterval);timerInterval=0;stage.replaceChildren();rects.clear()}
 window.mzWidgetBoard={open,close,quickAdd:(type,opts={})=>{if(!shown)open();if(!['timer','phase','noise','both'].includes(type))return;if(type==='timer'||type==='both'){const w=ensureQuickWidget('timer'),n=clamp(Number(opts.minutes)||5,1,180);if(!w.data.end){if(w.data.minutes!==n||!w.data.left){w.data.minutes=n;w.data.left=n*60}if(opts.start)w.data.end=Date.now()+w.data.left*1000}}if(type==='phase'||type==='both')ensureQuickWidget('phase').data.phase=phaseList.some(p=>p[0]===opts.phase)?opts.phase:'single';if(type==='noise')ensureQuickWidget('noise').data.phase=noiseList.some(p=>p[0]===opts.noise)?opts.noise:'single';showQuickWidgets()}};
for(const b of D.querySelectorAll('[data-mzw-open]'))b.onclick=open;
if(D.body.hasAttribute('data-mzw-standalone')){open();D.getElementById('mzwLoading')?.remove();if(D.getElementById('mzwDirectQuick'))quick.hidden=true;}
})();
