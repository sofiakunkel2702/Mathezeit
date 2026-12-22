(function(){'use strict';const D=document;
function libraryPreview(id){
 const ns='http://www.w3.org/2000/svg';
 const v=D.createElementNS(ns,'svg');v.setAttribute('viewBox','0 0 180 120');v.setAttribute('aria-hidden','true');
 const illustrations={
 text:'<rect x="25" y="24" width="130" height="72" rx="8" fill="#fff" stroke="currentColor" stroke-width="2"/><text x="90" y="56" text-anchor="middle" font-size="21" font-weight="bold" fill="currentColor">Aa</text><path d="M47 70 H133 M61 80 H119" stroke="#a9b5a2" stroke-width="3" stroke-linecap="round"/>',
 tasks:'<rect x="51" y="13" width="78" height="94" rx="8" fill="white" stroke="currentColor" stroke-width="3"/><rect x="73" y="9" width="34" height="13" rx="5" fill="#d5dfcb" stroke="currentColor" stroke-width="2"/><path d="M61 40 l5 5 9 -10 M61 60 l5 5 9 -10 M61 80 l5 5 9 -10" fill="none" stroke="#5b935b" stroke-width="3" stroke-linecap="round"/><path d="M83 42 H115 M83 62 H115 M83 82 H115" stroke="#a8b5a2" stroke-width="3" stroke-linecap="round"/>',
 timer:'<circle cx="90" cy="61" r="44" fill="#fff" stroke="currentColor" stroke-width="4"/><path d="M90 61 V20 A41 41 0 0 1 131 61 Z" fill="#e1a15e" opacity=".8"/><path d="M90 61 V31 M90 61 L113 72" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="90" cy="61" r="4" fill="currentColor"/><text x="90" y="86" text-anchor="middle" fill="currentColor" font-size="15" font-weight="bold">05:00</text>',
 phase:'<circle cx="66" cy="45" r="19" fill="#d6a77a"/><circle cx="114" cy="45" r="19" fill="#94a98c"/><path d="M35 98 V86 A31 31 0 0 1 97 86 V98 Z" fill="#d9b388"/><path d="M83 98 V86 A31 31 0 0 1 145 86 V98 Z" fill="#94a98c"/><path d="M81 26 Q90 12 99 26" fill="none" stroke="currentColor" stroke-width="3"/>',
 noise:'<rect x="36" y="34" width="22" height="56" rx="6" fill="#d6e1cc"/><rect x="68" y="22" width="22" height="68" rx="6" fill="#9eb28b"/><rect x="100" y="13" width="22" height="77" rx="6" fill="#d8ae73"/><rect x="132" y="5" width="22" height="85" rx="6" fill="#d58e78"/><path d="M24 99 H158" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
 day:'<rect x="36" y="13" width="108" height="94" rx="8" fill="white" stroke="currentColor" stroke-width="2"/><rect x="47" y="24" width="86" height="16" rx="4" fill="#d5dfcb"/><rect x="47" y="46" width="86" height="16" rx="4" fill="#ecdbbc"/><rect x="47" y="68" width="86" height="16" rx="4" fill="#dce4df"/><path d="M54 32 H100 M54 54 H112 M54 76 H95" stroke="currentColor" opacity=".6" stroke-width="2" stroke-linecap="round"/>',
 clock:'<circle cx="90" cy="60" r="46" fill="white" stroke="currentColor" stroke-width="4"/><g fill="currentColor" font-size="13" text-anchor="middle"><text x="90" y="30">12</text><text x="123" y="65">3</text><text x="90" y="98">6</text><text x="56" y="65">9</text></g><path d="M90 60 L90 34 M90 60 L111 73" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="90" cy="60" r="4" fill="currentColor"/>',
 random:'<circle cx="90" cy="61" r="44" fill="#ecdbbc" stroke="currentColor" stroke-width="3"/><path d="M90 61 L90 17 A44 44 0 0 1 134 61 Z" fill="#a1b29a"/><path d="M90 61 H134 A44 44 0 0 1 90 105 Z" fill="#dfc8ce"/><path d="M90 61 V105 A44 44 0 0 1 46 61 Z" fill="#d9a084"/><circle cx="90" cy="61" r="7" fill="white"/><path d="M82 7 H98 L90 26 Z" fill="currentColor"/>',
 date:'<rect x="40" y="23" width="100" height="83" rx="9" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M41 43 H139" stroke="currentColor" stroke-width="3"/><path d="M62 15 V31 M118 15 V31" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><text x="90" y="84" text-anchor="middle" fill="currentColor" font-size="37" font-weight="bold">16</text>',
 traffic:'<rect x="65" y="8" width="50" height="104" rx="14" fill="#39433b"/><circle cx="90" cy="30" r="13" fill="#e77e70"/><circle cx="90" cy="60" r="13" fill="#f1cf6b"/><circle cx="90" cy="90" r="13" fill="#86bf81"/>',
 image:'<rect x="30" y="20" width="120" height="80" rx="7" fill="#dce4df" stroke="currentColor" stroke-width="3"/><circle cx="119" cy="39" r="10" fill="#d7ae6d"/><path d="M32 98 L69 52 L96 81 L112 63 L148 98 Z" fill="#8ca487"/><path d="M32 98 L61 72 L86 98 Z" fill="#bac9a3"/>',
 canva:'<rect x="26" y="20" width="128" height="80" rx="8" fill="#dce4df" stroke="currentColor" stroke-width="2"/><circle cx="90" cy="60" r="30" fill="#75978e"/><text x="90" y="74" text-anchor="middle" fill="white" font-size="39" font-style="italic">C</text>',
 genially:'<rect x="26" y="20" width="128" height="80" rx="8" fill="#e7d7dc" stroke="currentColor" stroke-width="2"/><circle cx="90" cy="60" r="28" fill="#927584"/><path d="M83 44 L106 60 L83 76 Z" fill="white"/><path d="M124 23 V40 M115 32 H133" stroke="#b58a54" stroke-width="3"/>',
 web:'<rect x="25" y="23" width="130" height="78" rx="8" fill="white" stroke="currentColor" stroke-width="3"/><path d="M26 40 H154" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><circle cx="35" cy="32" r="2"/><circle cx="42" cy="32" r="2"/><circle cx="49" cy="32" r="2"/></g><circle cx="90" cy="70" r="22" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="90" cy="70" rx="10" ry="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M68 70 H112 M73 58 H107 M73 82 H107" stroke="currentColor" stroke-width="2"/>',
 calc:'<rect x="54" y="10" width="72" height="100" rx="9" fill="#d5dfcb" stroke="currentColor" stroke-width="3"/><rect x="63" y="19" width="54" height="22" rx="3" fill="white"/><text x="111" y="34" text-anchor="end" fill="currentColor" font-size="14">12</text><g fill="white">'+Array.from({length:12},(_,i)=>'<rect x="'+(63+i%3*19)+'" y="'+(48+Math.floor(i/3)*14)+'" width="15" height="10" rx="2"/>').join('')+'</g>',
 numberline:'<path d="M97 22 l-9 13 h18 Z" fill="#327bc4"/><path d="M18 61 H163 L154 53 M163 61 L154 69" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'+Array.from({length:6},(_,i)=>'<path d="M'+(25+i*24)+' 53 v16" stroke="currentColor" stroke-width="2"/><text x="'+(25+i*24)+'" y="86" text-anchor="middle" fill="currentColor" font-size="12">'+i*2+'</text>').join('')+'<circle cx="97" cy="61" r="6" fill="#d96e62"/>',
 beads:'<rect x="30" y="17" width="120" height="86" rx="6" fill="white" stroke="currentColor" stroke-width="3"/>'+Array.from({length:4},(_,i)=>'<path d="M38 '+(29+i*20)+' H142" stroke="#a5ad9e" stroke-width="2"/>'+Array.from({length:10},(_,j)=>'<circle cx="'+(43+j*10.4)+'" cy="'+(29+i*20)+'" r="4.8" fill="'+(j<5?'#ce655e':'#6793bb')+'"/>').join('')).join(''),
 place:'<rect x="24" y="22" width="44" height="77" rx="4" fill="#e3efdf" stroke="#43834d"/><rect x="68" y="22" width="44" height="77" rx="4" fill="#e1ebfa" stroke="#3a72b5"/><rect x="112" y="22" width="44" height="77" rx="4" fill="#f8e2e3" stroke="#bc4148"/><g font-size="16" text-anchor="middle" font-weight="bold"><text x="46" y="42" fill="#43834d">H</text><text x="90" y="42" fill="#3a72b5">Z</text><text x="134" y="42" fill="#bc4148">E</text></g><circle cx="46" cy="66" r="7" fill="#43834d"/><g fill="#3a72b5"><circle cx="80" cy="66" r="6"/><circle cx="100" cy="66" r="6"/></g><g fill="#bc4148"><circle cx="123" cy="62" r="5"/><circle cx="145" cy="62" r="5"/><circle cx="123" cy="80" r="5"/><circle cx="145" cy="80" r="5"/></g>',
 counters:Array.from({length:10},(_,i)=>'<circle cx="'+(42+i%5*24)+'" cy="'+(45+Math.floor(i/5)*30)+'" r="10" fill="'+(i<6?'#d96c65':'#668eb9')+'"/>').join(''),
 dice:'<rect x="49" y="19" width="82" height="82" rx="13" fill="white" stroke="currentColor" stroke-width="3"/><g fill="currentColor"><circle cx="70" cy="40" r="6"/><circle cx="110" cy="40" r="6"/><circle cx="90" cy="60" r="6"/><circle cx="70" cy="80" r="6"/><circle cx="110" cy="80" r="6"/></g>',
 ruler:'<g transform="rotate(-20 90 60)"><rect x="22" y="42" width="136" height="36" rx="5" fill="#ebd6a0" stroke="currentColor" stroke-width="2"/>'+Array.from({length:13},(_,i)=>'<path d="M'+(29+i*10)+' 42 v'+(i%2===0?17:9)+'" stroke="currentColor" stroke-width="1.5"/>').join('')+'</g>',
 triangle:'<path d="M27 92 H153 L90 23 Z" fill="#d5dfcb" stroke="currentColor" stroke-width="3"/><path d="M51 92 A39 39 0 0 1 129 92" fill="none" stroke="currentColor" stroke-width="2"/><path d="M90 92 V53 M64 66 L90 92 116 66" fill="none" stroke="currentColor" stroke-width="1.5"/>',
 angle:'<path d="M34 94 H145 M34 94 L104 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M69 94 A35 35 0 0 0 59 69" fill="none" stroke="#d59a55" stroke-width="3"/><text x="81" y="74" fill="currentColor" font-size="15">45°</text>'
 };
 v.innerHTML='<rect x="0" y="0" width="180" height="120" fill="currentColor" opacity=".035"/><circle cx="153" cy="12" r="33" fill="currentColor" opacity=".055"/><circle cx="15" cy="109" r="28" fill="currentColor" opacity=".055"/>'+ (illustrations[id]||'<circle cx="90" cy="60" r="30" fill="currentColor" opacity=".5"/>');
 return v;
}
function sourcePreview(entry){
 const ns='http://www.w3.org/2000/svg',v=D.createElementNS(ns,'svg');v.setAttribute('viewBox','0 0 180 120');v.setAttribute('aria-hidden','true');
 const theme=entry.color||(entry.subject==='math'?'#9cae90':entry.subject==='german'?'#ca9c8b':entry.subject==='science'?'#d8b27e':'#c3aea3');
 function shape(tag,attrs){const node=D.createElementNS(ns,tag);for(const [k,val] of Object.entries(attrs))node.setAttribute(k,String(val));v.append(node);return node}
 shape('circle',{cx:155,cy:15,r:32,fill:theme,opacity:.22});shape('circle',{cx:15,cy:110,r:32,fill:theme,opacity:.2});
 if(entry.id==='e:blitzrechnen'||entry.key==='e:blitzrechnen'){
  v.replaceChildren();shape('rect',{x:0,y:0,width:180,height:120,rx:11,fill:'#f2d4be'});
  shape('circle',{cx:155,cy:12,r:32,fill:'#c97860',opacity:.22});shape('circle',{cx:12,cy:115,r:30,fill:'#c97860',opacity:.18});
  shape('rect',{x:24,y:35,width:132,height:67,rx:13,fill:'#fffaf2',stroke:'#c98b70','stroke-width':2});
  shape('path',{d:'M91 7 L72 37 H88 L80 60 L111 25 H94 L105 7 Z',fill:'#e5ad43',stroke:'#713625','stroke-width':2.5,'stroke-linejoin':'round'});
  shape('text',{x:90,y:83,'text-anchor':'middle','font-size':23,'font-weight':700,fill:'#713625'}).textContent='3 + 2 = ?';
  return v;
 }
 if(entry.id==='e:schuettelbox'||entry.key==='e:schuettelbox'){
  shape('path',{d:'M23 45 L90 13 L157 45 V103 Q157 109 151 109 H29 Q23 109 23 103 Z',fill:'#d5dfcb',stroke:'#607b5e','stroke-width':2,'stroke-linejoin':'round'});
  shape('path',{d:'M90 45 V109 M23 45 H157',fill:'none',stroke:'#607b5e','stroke-width':2});
  shape('circle',{cx:90,cy:34,r:13,fill:'#fffaf2'});shape('text',{x:90,y:39,'text-anchor':'middle','font-size':14,'font-weight':700,fill:'#485e46'}).textContent='10';
  for(let i=0;i<6;i++)shape('circle',{cx:37+(i%3)*16,cy:94-Math.floor(i/3)*17,r:6.5,fill:'#56755d'});
  for(let i=0;i<4;i++)shape('circle',{cx:104+(i%3)*16,cy:94-Math.floor(i/3)*17,r:6.5,fill:'#56755d'});
  return v;
 }
 if(entry.kind==='Ordner'){
  v.replaceChildren();v.setAttribute('viewBox','0 0 210 145');v.classList.add('mzw-shared-folderart');
  shape('path',{d:'M9 29Q9 20 18 20H79L94 36H192Q201 36 201 45V127Q201 135 192 135H18Q9 135 9 127Z',fill:'#d5c7aa',stroke:'#b6a486','stroke-width':2});
  shape('rect',{x:22,y:39,width:166,height:84,rx:8,fill:'#fffefa',stroke:'#e1d7c6'});
  shape('path',{d:'M9 53Q9 46 18 46H192Q201 46 201 55L193 128Q192 137 183 137H27Q18 137 17 128Z',fill:theme,stroke:'#a8a38e','stroke-width':1.5});
  shape('rect',{x:62,y:75,width:86,height:42,rx:10,fill:'#fffefa',opacity:.8});
  shape('text',{x:105,y:103,'text-anchor':'middle','font-size':24,'font-weight':'bold',fill:'#426746'},null).textContent=entry.icon;return v;
 }
 else if(entry.subject==='german'){shape('rect',{x:45,y:19,width:90,height:84,rx:9,fill:'#fffaf2',stroke:'currentColor','stroke-width':2});shape('path',{d:'M58 84 H122 M58 94 H109',stroke:theme,'stroke-width':3,'stroke-linecap':'round'});}
 else if(entry.subject==='math'){shape('rect',{x:31,y:24,width:118,height:75,rx:9,fill:'#fffaf2',stroke:'currentColor','stroke-width':3});shape('path',{d:'M43 88 H137',stroke:theme,'stroke-width':3,'stroke-linecap':'round'});}
 else{shape('rect',{x:40,y:20,width:100,height:82,rx:10,fill:'#fffaf2',stroke:'currentColor','stroke-width':2});}
 if(entry.key==='e:schrittweise_rechnen'||entry.id==='e:schrittweise_rechnen'||entry.icon==='🛑'){shape('polygon',{points:'80,35 100,35 115,50 115,70 100,85 80,85 65,70 65,50',fill:'#b83838',stroke:'#903030','stroke-width':2,'stroke-linejoin':'round'});shape('polygon',{points:'81,39 99,39 111,51 111,69 99,81 81,81 69,69 69,51',fill:'none',stroke:'#fffefa','stroke-width':1.5});shape('text',{x:90,y:64,'text-anchor':'middle','font-size':11,'font-weight':800,'font-family':'system-ui',fill:'#fffefa'}).textContent='STOPP';return v;}
 const t=shape('text',{x:90,y:entry.kind==='Ordner'?79:70,'text-anchor':'middle','font-size':entry.icon.length>5?21:32,'font-weight':700,fill:'currentColor','font-family':'system-ui'});t.textContent=entry.icon.slice(0,12);return v;
}

/* Tonrosa Materialbibliothek: lokale, realistisch modellierte 3D-Piktogramme.
   Die drei Bildtafeln werden jeweils nur einmal vom Browser geladen. */
const atlasBase=new URL('./assets/bibliothek-3d/',D.currentScript?.src||D.baseURI);
const atlasNames=['grundlagen','mathe','themen','faecher','sachunterricht'];
const tools3d={text:[2,12],tasks:[0,15],timer:[0,8],phase:[0,14],noise:[2,10],day:[0,9],clock:[0,8],random:[1,3],date:[0,9],traffic:[2,10],image:[0,3],canva:[0,3],genially:[1,14],web:[0,2],calc:[0,0],numberline:[1,4],beads:[1,5],place:[1,7],counters:[1,9],dice:[1,3],ruler:[2,15],triangle:[2,15],angle:[2,15],board:[1,15]};
const exact3d={
 math:[3,0],german:[3,1],science:[4,0],materials:[3,3],ritual:[0,9],mzcat_geometry:[0,7],mzcat_time:[0,8],mzcat_class:[0,14],mzcat_design:[0,3],mzcat_media:[0,3],
 multiply:[1,1],compare:[1,2],cmp_pick:[1,2],cmp_own:[1,15],cmp_compare:[1,2],cmp_missing:[1,2],cmp_numbers:[0,0],losspiel:[1,14],cmp_losspiel:[1,14],
 mx_groups:[1,0],mx_images:[1,9],mx_match:[1,1],mx_swapfolder:[1,9],mx_corefolder:[1,1],mx_neighborfolder:[1,0],mx_rowsfolder:[1,4],mx_stories:[2,13],mx_games:[1,14],
 mx_equal:[1,0],mx_sentence:[2,14],mx_image:[1,9],mx_lay:[1,9],mx_matchplus:[1,1],mx_memory:[1,14],mx_swap:[1,9],mx_array:[1,9],mx_core:[1,1],mx_corewrite:[1,15],mx_neighbor:[1,0],mx_derive:[1,1],mx_sequence:[1,4],mx_member:[1,4],mx_hop:[1,4],mx_story:[2,13],mx_tell:[2,14],mx_flash:[1,8],mx_resultmemory:[1,14],mx_quiz:[0,15],mx_team:[0,15],
 picture:[1,9],plus:[1,1],times:[1,1],own:[1,15],table:[1,1],circle:[1,0],
 rechenfussball:[1,11],zehnerbus:[1,12],zwergen_riesen:[1,6],blitzrechnen:[1,8],schuettelbox:[1,9],zehnersystem:[1,6],stellenwert:[1,7],schrittweise_rechnen:[1,13],verliebte_zahlen:[1,10],rechenstrich:[1,4],math_money:[0,10],math_money_lessons:[0,10],geldreihe:[0,10],'money-gynzy':[0,10],
 de_words:[2,12],de_sentences:[2,14],de_spell:[2,12],de_read:[2,13],de_kind:[2,12],de_article:[2,12],de_plural:[2,12],de_punct:[2,14],de_order:[2,14],de_types:[2,14],de_syllable:[2,12],de_spelling:[1,15],de_abc:[2,12],de_wordflash:[1,8],de_reading:[2,13],de_picture:[2,12],
 su_teeth:[0,11],su_teethquiz:[0,11],su_teethsort:[0,11],su_seasons:[0,12],su_season:[0,12],su_month:[0,9],su_animals:[0,12],su_maps:[0,13],su_geo:[0,13],su_compass:[0,13],su_feelings:[0,14],su_feelingsquiz:[0,14],su_genially:[0,3],genially:[0,3],formen_koerper:[0,7],formenwald:[0,7],
 su_magnetismus:[0,4],su_mag1:[0,4],su_mag2:[2,5],su_mag3:[2,7],su_mag4:[2,5],su_mag5:[2,6],su_mag6:[2,6],su_mag7:[2,5],su_mag8:[0,4],su_mag9:[0,15],
 su_sinne:[0,5],su_sinne_eye:[2,0],su_sinne_ear:[2,1],su_sinne_nose:[2,2],su_sinne_tongue:[2,3],su_sinne_skin:[2,4],sinne_overview:[0,5],sinne_route:[0,15],sinne_words:[2,13],sinne_start:[0,5],sinne_finish:[0,15],
 su_verkehr:[0,6],verkehr_overview:[0,6],verkehr_route:[0,15],verkehr_words:[2,13],verkehr_grade1:[2,8],verkehr_grade2:[2,8],verkehr_grade3:[2,9],verkehr_grade4:[2,9],verkehr_escape:[2,11],verkehr_teacher:[0,15]
};
function icon3d(entry){
 const key=String(entry.id||entry.key||'').replace(/^[a-z]:/,'');
 const folder=String(entry.folder||'');
 const title=String(entry.title||entry.name||'').toLocaleLowerCase('de');
 if(exact3d[key])return exact3d[key];
 if(/^geldstunde_/.test(key))return [0,10];
 const sense=key.match(/^sinne_(eye|ear|nose|tongue|skin)/);if(sense)return {eye:[2,0],ear:[2,1],nose:[2,2],tongue:[2,3],skin:[2,4]}[sense[1]];
 const magnet=key.match(/^magnet([1-9])_/);if(magnet)return exact3d['su_mag'+magnet[1]];
 if(/^(magnet|su_mag)/.test(key)){
  if(/wortspeicher/.test(key+' '+title))return [2,13];
  if(/transparenz|check/.test(key+' '+title))return [0,15];
  return [0,4];
 }
 if(key&&tools3d[key])return tools3d[key];
 const terms=[
 [/geld|euro|cent|münze|kasse|einkauf/,[0,10]],
 [/hufeisen|magnetpol|abstoß|anzieh|magnetis/,[2,6]], [/magnet/,[0,4]],
 [/pupille|auge|sehsinn|sehen|braille/,[2,0]],[/ohr|gehör|hörsinn|geräusch|schall/,[2,1]],[/nase|geruch|riech/,[2,2]],[/zunge|geschmack|schmeck/,[2,3]],[/haut|tast|fühlbox/,[2,4]],[/sinne/,[0,5]],
 [/escape|schloss|mission/,[2,11]],[/fahrrad|radfahr|helm/,[2,9]],[/schulweg|fußgänger|zebrastreifen|verkehrszeichen/,[2,8]],[/verkehr|ampel/,[2,10]],
 [/stellenwert/,[1,7]],[/zehnersystem|dienes|zwergen|riesen/,[1,6]],[/rechenrahmen|perlen/,[1,5]],[/zahlenstrahl|rechenstrich|reihen hüpfen/,[1,4]],[/würfel|zufall/,[1,3]],[/blitz/,[1,8]],[/verliebte zahlen/,[1,10]],[/fußball/,[1,11]],[/zehnerbus/,[1,12]],[/schrittweise|zehnerstopp/,[1,13]],[/memory|lose|losspiel/,[1,14]],[/gruppen|punktefeld|plättchen|schüttelbox/,[1,9]],[/größer|kleiner|gleich|vergleich/,[1,2]],[/einmaleins|malaufgabe|mal und plus/,[1,1]],[/geometrie|flächen|körper|formen/,[0,7]],[/winkel|lineal|dreieck/,[2,15]],
 [/zahn|zähne/,[0,11]],[/jahreszeit|natur|tiere|lebensraum/,[0,12]],[/kartenwissen|kompass|himmelsrichtung|deutschland/,[0,13]],[/gefühl|zusammenleben|sozialform/,[0,14]],
 [/timer|uhr|zeit/,[0,8]],[/monat|datum|kalender|tagesplan/,[0,9]],[/satz|satzzeichen|silben/,[2,14]],[/lesen|geschichte|wortspeicher/,[2,13]],[/wort|buchstabe|alphabet|rechtschreib|abc/,[2,12]],[/arbeitsauftrag|lernziel|reihentransparenz|quiz|überprüf/,[0,15]]
 ];
 for(const [re,art] of terms)if(re.test(title))return art;
 if(exact3d[folder])return exact3d[folder];
 if(entry.kind==='Ordner')return [0,3];
 const category=String(entry.category||entry.subject||'');
 if(/mathe|math/i.test(category))return [3,0];
 if(/deutsch|german/i.test(category))return [3,1];
 if(/sachunterricht|science/i.test(category))return [4,0];
 if(/geometrie/i.test(category))return [0,7];
 return [0,3];
}

/* Fachlich exakte Mengensymbole: echte Rasternetz-Geometrie statt KI-generierter
   Zahlenmengen, mit 3D-Schattierung und exakt definierten Einheiten. */
function precisePicture(type){
 const c=D.createElement('canvas');c.width=600;c.height=340;c.className='mzw-3d-precise';c.setAttribute('aria-hidden','true');
 Object.assign(c.style,{display:'block',width:'100%',height:'100%',maxHeight:'100%',objectFit:'contain'});
 const g=c.getContext('2d');if(!g)return null;
 const colors={top:'#e7b879',light:'#f9dfad',side:'#b97843',front:'#d99d5c',line:'#916038'};
 const path=(p,fill,stroke,width=1)=>{g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke()}};
 const line=(a,b,color,width=2)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke()};
 const label=(txt,x,y,size=26,color='#43362e')=>{g.font='700 '+size+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(txt,x,y)};
 const oval=(x,y,w,h,alpha=.16)=>{g.save();g.filter='blur(8px)';g.fillStyle='rgba(69,45,38,'+alpha+')';g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();g.restore()};
 const gradient=(x,y,h,a,b)=>{const z=g.createLinearGradient(x,y,x,y+h);z.addColorStop(0,a);z.addColorStop(1,b);return z};
 const rounded=(x,y,w,h,r,fill,stroke)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}};
 function block(ox,oy,w,d,s=13,py=7,pz=22,showShadow=true){
  const pt=(x,y,z=0)=>[ox+(x-y)*s,oy+(x+y)*py-z*pz];
  if(showShadow)oval(ox+(w-d)*s/2,oy+(w+d)*py/2+12,(w+d)*s*.48,(w+d)*py*.38+6);
  path([pt(0,d),pt(w,d),pt(w,d,1),pt(0,d,1)],colors.front,colors.line,1.3);
  path([pt(w,0),pt(w,d),pt(w,d,1),pt(w,0,1)],colors.side,colors.line,1.3);
  path([pt(0,0,1),pt(w,0,1),pt(w,d,1),pt(0,d,1)],gradient(ox,oy-pz,(w+d)*py+1,colors.light,colors.top),colors.line,1.6);
  // w × d tatsächliche Einheitsquadrate; die Seiten zeigen genau dieselben Würfeleinheiten.
  for(let i=1;i<w;i++){line(pt(i,0,1),pt(i,d,1),colors.line,1.25);line(pt(i,d),pt(i,d,1),colors.line,1.3)}
  for(let j=1;j<d;j++){line(pt(0,j,1),pt(w,j,1),colors.line,1.25);line(pt(w,j),pt(w,j,1),colors.line,1.3)}
 }
 function chip(x,y,r,red){oval(x+2,y+7,r*.92,r*.29,.17);const grd=g.createRadialGradient(x-r*.36,y-r*.40,r*.1,x,y,r);grd.addColorStop(0,red?'#f59d91':'#a7d6ef');grd.addColorStop(.85,red?'#d46557':'#4388b6');grd.addColorStop(1,red?'#a8453d':'#275e85');g.fillStyle=grd;g.beginPath();g.ellipse(x,y,r,r*.79,0,0,Math.PI*2);g.fill();g.strokeStyle=red?'#9b453c':'#2e6d91';g.lineWidth=1.5;g.stroke();}
 if(type==='base-ten'||type==='place'){
  if(type==='base-ten'){
   block(154,75,10,10,12,6.6,20);block(335,102,10,1,13,7.2,22);block(420,232,1,1,26,13,38);
   label('100',154,247,26);label('10',405,212,26);label('1',420,291,26);
  }else{
   // Stellenwerttafel arbeitet mit gleich großen Plättchen, nicht mit Dienes-Material.
   // Das Beispiel zeigt exakt 2 Hunderter, 3 Zehner und 4 Einer (234).
   const areas=[['H',100,2,'#e3efdf','#43834d','#a9ce9d'],['Z',300,3,'#e1ebfa','#3a72b5','#a0c9f0'],['E',500,4,'#f8e2e3','#bc4148','#f39b9f']];
   for(const [name,x,count,tone,ink,light] of areas){
    rounded(x-91,28,182,284,16,tone,ink);label(name,x,61,34,ink);line([x-79,88],[x+79,88],ink,2);
    for(let i=0;i<count;i++){
     const px=x-35+(i%2)*70,py=137+Math.floor(i/2)*68,r=27;oval(px+2,py+10,r*.95,r*.35,.14);
     g.fillStyle=ink;g.beginPath();g.ellipse(px,py+3,r,r*.79,0,0,Math.PI*2);g.fill();
     const grd=g.createRadialGradient(px-r*.38,py-r*.4,r*.10,px,py,r);grd.addColorStop(0,light);grd.addColorStop(.82,ink);grd.addColorStop(1,ink);
     g.fillStyle=grd;g.beginPath();g.ellipse(px,py,r,r*.79,0,0,Math.PI*2);g.fill();g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
    }
    line([x-79,255],[x+79,255],ink,2);label(String(count),x,282,30,ink);
   }
  }
 }else if(type==='ten-frame'){
  rounded(47,45,506,250,22,gradient(47,45,250,'#fffdf7','#e8d8c2'),'#ad987c');
  for(let row=0;row<2;row++)for(let col=0;col<5;col++){const x=57+col*100,y=55+row*120;rounded(x,y,86,103,10,'#fff9ef','#b6a48c');chip(x+43,y+51,30,row*5+col<6);}
 }else if(type==='groups'){
  for(let group=0;group<2;group++){const x=30+group*280;rounded(x,85,270,173,35,gradient(x,85,173,'#fffdf5','#e7e0cc'),'#b9b19d');for(let i=0;i<3;i++)chip(x+57+78*i,172,31,group===0);}
 }else if(type==='abacus'){
  oval(300,293,225,20);
  rounded(62,41,476,258,23,gradient(62,41,258,'#e1ba86','#ae7c4a'),'#976d43');rounded(85,65,430,210,11,'#fff9ef','#b88e5d');
  for(let row=0;row<2;row++){const y=126+row*95;line([98,y],[502,y],'#8a8b8b',5);for(let n=0;n<10;n++){const x=118+n*40;chip(x,y,17,n<5)}}
 }else if(type==='number-line'){
  line([52,186],[551,186],'#525f56',5);path([[551,186],[534,174],[534,198]],'#525f56');
  for(let i=0;i<=10;i++){let x=57+i*46;line([x,175],[x,198],'#525f56',3);label(String(i),x,221,24)}
  g.beginPath();g.moveTo(149,173);g.quadraticCurveTo(218,64,287,173);g.lineWidth=7;g.strokeStyle='#b0646b';g.lineCap='round';g.stroke();path([[287,175],[270,167],[281,154]],'#b0646b');label('+3',218,103,31,'#964d57');
 }else if(type==='dice'){
  oval(300,276,147,22);
  path([[159,98],[205,55],[440,55],[393,98]],'#faf1dc','#b9ac92',2);path([[393,98],[440,55],[440,250],[393,272]],'#c8ac83','#b9ac92',2);
  rounded(159,98,234,174,25,gradient(159,98,174,'#fffaf0','#e9d8b8'),'#b9ac92');
  for(const [x,y] of [[205,132],[345,132],[276,185],[205,237],[345,237]]){g.fillStyle='#484740';g.beginPath();g.arc(x,y,13,0,2*Math.PI);g.fill()}
  for(const [x,y] of [[224,77],[300,77],[377,77]]){g.fillStyle='#484740';g.beginPath();g.ellipse(x,y,11,5,0,0,2*Math.PI);g.fill()}
  g.fillStyle='#484740';g.beginPath();g.ellipse(417,168,7,13,0,0,2*Math.PI);g.fill();
 }else if(type==='calendar'){
  oval(300,289,194,20);rounded(100,45,400,246,20,'#fffaf0','#aa9985');rounded(100,45,400,60,18,'#b8c5a1','#9cae89');
  for(let i=0;i<7;i++){const x=105+i*55.5;label(['Mo','Di','Mi','Do','Fr','Sa','So'][i],x+27.75,122,20);for(let r=0;r<4;r++){rounded(x,141+r*33,54,31,3,'#ffffff','#d3c9b9');label(String(r*7+i+1),x+27,157+r*33,19)}}
  for(const x of [154,446]){line([x,35],[x,67],'#727775',12);line([x,35],[x,67],'#c9cecb',6)}
 }else if(type==='money'){
  function coin(x,y,r,outer,inner,caption){oval(x+4,y+12,r*.95,r*.34);g.beginPath();g.ellipse(x,y,r,r*.79,0,0,Math.PI*2);g.fillStyle=gradient(x,y-r,2*r,outer,'#a08762');g.fill();g.strokeStyle='#918068';g.lineWidth=2;g.stroke();if(inner){g.beginPath();g.ellipse(x,y,r*.72,r*.57,0,0,Math.PI*2);g.fillStyle=gradient(x,y-r,r*2,inner,inner==='#dfbf71'?'#b8994d':'#acb0b0');g.fill();g.strokeStyle='#988872';g.stroke();}label(caption,x,y,Math.round(r*.44),'#4d4438')}
  coin(185,126,82,'#d7dcde','#dfbf71','2 €');coin(382,139,74,'#dfbf71','#d7dcde','1 €');coin(251,249,61,'#d9b865',null,'50 ct');coin(423,246,48,'#c17e55',null,'5 ct');
 }else if(type==='clock'){
  oval(300,290,119,15);
  g.beginPath();g.arc(300,163,125,0,Math.PI*2);g.fillStyle=gradient(175,38,250,'#c1d9a9','#76956e');g.fill();g.strokeStyle='#6c8c65';g.lineWidth=3;g.stroke();
  g.beginPath();g.arc(300,163,109,0,Math.PI*2);g.fillStyle='#fffaf1';g.fill();
  for(let i=1;i<=12;i++){const a=i*Math.PI/6;label(String(i),300+86*Math.sin(a),163-86*Math.cos(a),23,'#455346')}
  for(let i=0;i<60;i++){const a=i*Math.PI/30,r=i%5===0?99:102;line([300+r*Math.sin(a),163-r*Math.cos(a)],[300+106*Math.sin(a),163-106*Math.cos(a)],'#718073',i%5===0?2:1)}
  const h=(10+10/60)*Math.PI/6,m=10*Math.PI/30;
  line([300,163],[300+53*Math.sin(h),163-53*Math.cos(h)],'#4c5c53',8);line([300,163],[300+73*Math.sin(m),163-73*Math.cos(m)],'#4c5c53',5);g.beginPath();g.arc(300,163,6,0,Math.PI*2);g.fillStyle='#b56e70';g.fill();
 }
 return c;
}
function exactForArt(art){
 if(art[0]===1){const modes={0:'groups',3:'dice',4:'number-line',5:'abacus',6:'base-ten',7:'place',9:'ten-frame'};return modes[art[1]]||null;}
 if(art[0]===0){if(art[1]===8)return 'clock';if(art[1]===9)return 'calendar';if(art[1]===10)return 'money';}return null;
}

function atlasPicture([atlas,tile],fallback){
 const precise=exactForArt([atlas,tile]);if(precise){const art=precisePicture(precise);if(art)return art;}

 const wrap=D.createElement('span');wrap.className='mzw-3d-art';wrap.setAttribute('aria-hidden','true');
 Object.assign(wrap.style,{display:'grid',width:'100%',height:'100%',minWidth:'0',minHeight:'0',placeItems:'center',overflow:'hidden'});
 const frame=D.createElement('span');frame.className='mzw-3d-tile';
 Object.assign(frame.style,{display:'block',position:'relative',height:'100%',width:'auto',aspectRatio:'1 / 1',maxWidth:'100%',overflow:'hidden',mixBlendMode:'multiply'});
 const grid=atlas===4?1:atlas===3?2:4;const img=D.createElement('img');img.alt='';img.draggable=false;img.decoding='async';img.loading='lazy';
 Object.assign(img.style,{position:'absolute',display:'block',width:(100*grid)+'%',height:(100*grid)+'%',maxWidth:'none',maxHeight:'none',left:(-100*(tile%grid))+'%',top:(-100*Math.floor(tile/grid))+'%',objectFit:'fill',pointerEvents:'none'});
 if(atlas===0&&tile===0){frame.style.aspectRatio='1.56 / 1';frame.style.width='auto';frame.style.height='100%';img.style.height='625%';img.style.top='0';}
 img.onerror=()=>{try{wrap.replaceWith(fallback());}catch{wrap.remove();}};
 img.src=new URL(atlasNames[atlas]+'.webp',atlasBase).href;
 frame.append(img);wrap.append(frame);return wrap;
}
function libraryPreview3D(id){return atlasPicture(tools3d[id]||[0,15],()=>libraryPreview(id));}
function sourcePreview3D(entry){return atlasPicture(icon3d(entry),()=>sourcePreview({...entry,icon:String(entry.icon||'▣')}));}


function cardKind(e){
 const key=String(e.id||e.key||'').replace(/^[a-z]:/,'');
 const title=String(e.title||e.name||'').toLocaleLowerCase('de');
 if(e.kind==='Ordner'||String(e.id||e.key||'').startsWith('f:')){
  if(/^su_mag[1-9]$/.test(key))return {type:'unit',label:'Einheitenmappe',action:'Mappe öffnen'};
  if(['su_magnetismus','su_sinne','su_verkehr','math_money_lessons'].includes(key))return {type:'unit',label:'Reihenmappe',action:'Mappe öffnen'};
  return {type:'folder',label:'Mappe',action:'Mappe öffnen'};
 }
 if(e.kind==='Werkzeug'||e.kind==='Lernwerkzeug')return {type:'tool',label:e.kind,action:'Öffnen'};
 if(['geldreihe','magnet_overview','sinne_overview','verkehr_overview'].includes(key))return {type:'unit',label:'Unterrichtsreihe',action:'Reihe öffnen'};
 if(/^geldstunde_\d+$|^magnet[1-8]_lab$|^sinne_(start|finish|eye-|ear-|nose-|tongue-|skin-)|^verkehr_grade[1-4]$/.test(key))return {type:'unit',label:'Unterrichtseinheit',action:'Einheit öffnen'};
 if(/^(magnet|sinne|verkehr)_(route|words|teacher)$/.test(key))return {type:'material',label:key.endsWith('_words')?'Wortspeicher':key.endsWith('_route')?'Reihentransparenz':'Unterrichtsplanung',action:'Öffnen'};
 if(e.kind==='Übung'||String(e.id||e.key||'').startsWith('e:'))return {type:'exercise',label:'Übung',action:'Übung starten'};
 if(title.includes('unterrichtsreihe'))return {type:'unit',label:'Unterrichtsreihe',action:'Reihe öffnen'};
 if(title.includes('unterrichtseinheit')||title.includes('unterrichtsstunde'))return {type:'unit',label:'Unterrichtseinheit',action:'Einheit öffnen'};
 return {type:'material',label:e.kind||'Material',action:'Öffnen'};
}

window.mzLibraryDesign={libraryPreview:libraryPreview3D,sourcePreview:sourcePreview3D,cardKind,groups:[["all","Alle Inhalte","▦"],["fav","Favoriten","♥"],["shelf","Materialregal","▤"],["Mathematik","Mathematik","🔢"],["Deutsch","Deutsch","Aa"],["Sachunterricht","Sachunterricht","🌿"],["Meine Materialien","Meine Materialien","▣"],["Rituale","Rituale","✦"],["Geometrie","Geometrie","△"],["Zeit & Datum","Zeit & Datum","◷"],["Klassenmanagement","Klassenführung","👥"],["Gestaltung","Gestaltung","🎨"],["Präsentationen","Präsentationen","▣"]],tools:[["text","Text / Überschrift","Eigene Texte und Überschriften","Gestaltung"],["tasks","Arbeitsauftrag","Aufgaben für die Klasse anzeigen","Klassenmanagement"],["timer","Timer","Arbeitszeit sichtbar machen","Zeit & Datum"],["phase","Sozialform","Sozialformen und Arbeitsphasen","Klassenmanagement"],["noise","Lautstärke","Passende Lautstärke anzeigen","Klassenmanagement"],["day","Tagesplan","Den Schultag strukturieren","Klassenmanagement"],["clock","Uhr","Analoge Uhr anzeigen","Zeit & Datum"],["random","Zufallsauswahl","Namen oder Begriffe auslosen","Klassenmanagement"],["image","Bild / Sticker","Eigene Bilder und Sticker einfügen","Gestaltung"],["canva","Canva-Präsentation","Canva-Material einbetten","Präsentationen"],["genially","Genially-Präsentation","Interaktive Präsentation einbetten","Präsentationen"],["web","Webseite","Eine Webseite einbinden","Präsentationen"],["calc","Taschenrechner","Rechnen mit dem Taschenrechner","Mathematik"],["numberline","Zahlenstrahl","Zahlenstrahl mit Pfeilen, Ausschnitten und zwei Übungsmodi","Mathematik"],["beads","Rechenrahmen","Zahlen mit Perlen darstellen","Mathematik"],["place","Stellenwerttafel","Zahlen legen, Stellenwerte erkennen, bündeln und entbündeln","Mathematik"],["counters","Wendeplättchen","Mit roten und blauen Plättchen rechnen","Mathematik"],["traffic","Lautstärke-Ampel","Lautstärke mit einer Ampel anzeigen","Klassenmanagement"],["date","Datum","Das aktuelle Datum anzeigen","Zeit & Datum"],["dice","Würfel","Digital würfeln","Mathematik"],["ruler","Lineal","Strecken zeichnen und messen","Geometrie"],["triangle","Geodreieck","Geraden und Winkel zeichnen","Geometrie"],["angle","Winkel messen","Winkel in Grad bestimmen","Geometrie"]],tones:{"Mathematik":"math","Deutsch":"german","Sachunterricht":"science","Meine Materialien":"media","Rituale":"ritual","Geometrie":"math","Zeit & Datum":"ritual","Klassenmanagement":"ritual","Gestaltung":"design","Präsentationen":"media"}};
})();
