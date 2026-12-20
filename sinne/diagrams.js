/* Original vereinfachte plastische Modelle. Koordinaten und Markierungen sind didaktisch gesetzt. */
const DIAGRAMS={
 eye:{title:'Auge von außen',parts:[['die Pupille',360,195],['die Iris',400,165],['die Wimpern',502,130],['die Augenbraue',345,66],['das Augenlid',218,161],['die Lederhaut',475,206]]},
 'eye-inner':{title:'Auge im Querschnitt',parts:[['die Hornhaut',152,143],['die Pupille',196,181],['die Linse',252,132],['der Glaskörper',382,181],['die Netzhaut',506,247],['der Sehnerv',574,219]]},
 ear:{title:'Ohr von außen',parts:[['die Ohrmuschel',402,93],['das Ohrläppchen',352,298],['der Gehörgang',344,193]]},
 'ear-inner':{title:'Ohr im Querschnitt',parts:[['die Ohrmuschel',145,100],['das Ohrläppchen',148,292],['der Gehörgang',260,185],['das Trommelfell',359,189],['die Gehörknöchelchen',408,146],['die Hörschnecke',522,208]]},
 nose:{title:'Nase von außen',parts:[['der Nasenrücken',358,82],['die Nasenspitze',360,231],['der Nasenflügel',263,238],['das Nasenloch',417,262]]},
 'nose-inner':{title:'Nase im Querschnitt',parts:[['das Nasenloch',163,226],['die Nasenhöhle',326,188],['die Riechzellen',316,113],['der Riechnerv',383,73]]},
 tongue:{title:'Mund und Zunge',parts:[['die Zungenspitze',358,297],['der Zungenrücken',307,215],['die Zungenrinne',360,222],['die Zungenwurzel',359,149],['die Lippe',358,75],['die Zähne',290,113]]},
 skin:{title:'Haut im Querschnitt',parts:[['die Oberhaut',167,106],['die Lederhaut',166,197],['die Unterhaut',163,295],['das Haar',479,45],['die Schweißdrüse',325,253],['der Tastkörper',539,181]]}
};
function plast(ctx,path,colors,x0,y0,x1,y1,shadow=true,stroke){const p=new Path2D(path),g=ctx.createLinearGradient(x0,y0,x1,y1);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));ctx.save();if(shadow){ctx.shadowColor='#44372838';ctx.shadowBlur=14;ctx.shadowOffsetY=8}ctx.fillStyle=g;ctx.fill(p);ctx.restore();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke(p)}}
function ell(ctx,x,y,rx,ry,colors,shadow=false){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);const g=ctx.createRadialGradient(x-rx*.26,y-ry*.37,Math.min(rx,ry)*.06,x,y,Math.max(rx,ry));colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));ctx.save();if(shadow){ctx.shadowColor='#513b2e44';ctx.shadowBlur=10;ctx.shadowOffsetY=6}ctx.fillStyle=g;ctx.fill(p);ctx.restore()}
function line(ctx,p,color,width=5){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(new Path2D(p))}
const flesh=['#ffebcf','#edba91','#ca8a69'];const pink=['#ffd1c2','#e9938d','#bb575d'];
function drawDiagram(canvas,type,opts={}){canvas.width=720;canvas.height=360;const c=canvas.getContext('2d');c.clearRect(0,0,720,360);const plate=c.createRadialGradient(350,150,55,360,195,330);plate.addColorStop(0,'#fffefa');plate.addColorStop(1,'#faf1e2');c.fillStyle=plate;c.fillRect(0,0,720,360);
 if(type==='eye'){
  plast(c,'M102 201 Q137 78 356 88 Q563 84 620 195 Q570 299 359 302 Q150 289 102 201Z',flesh,100,90,600,300,true);
  plast(c,'M164 194 Q247 109 355 117 Q472 110 554 193 Q463 272 357 270 Q242 268 164 194Z',['#fff','#f9f8ef','#ddd9d1'],270,120,400,275,false,'#a57563');
  c.save();c.clip(new Path2D('M164 194 Q247 109 355 117 Q472 110 554 193 Q463 272 357 270 Q242 268 164 194Z'));let col=opts.iris||'#5e9d72';ell(c,360,193,78,78,['#c8d6a9',col,'#314b40']);for(let i=0;i<42;i++){let t=i*2*Math.PI/42;line(c,`M${360+37*Math.cos(t)} ${193+37*Math.sin(t)} L${360+71*Math.cos(t)} ${193+71*Math.sin(t)}`,'#304f393b',1.8)}let pupil=opts.pupil??35;ell(c,360,193,pupil,pupil,['#354453','#081b1f','#060f16']);ell(c,342,171,13,9,['#fff','#e4f6fd66']);ell(c,380,211,4,4,['#fff','#ffffff99']);c.restore();
  plast(c,'M164 194 Q241 90 356 105 Q468 96 554 193 Q470 123 357 127 Q244 128 164 194Z',['#f6c6a9','#c98166','#a36759'],250,90,410,210,false);
  line(c,'M164 194 Q245 115 358 120 Q466 114 554 193','#784637',5);line(c,'M164 194 Q246 270 357 270 Q470 269 554 193','#b37f69',4);
  for(let i=0;i<17;i++){let x=189+i*20,y=190-69*Math.sin(i/16*Math.PI);line(c,`M${x} ${y} Q${x-4} ${y-15} ${x+(i-8)*2.6} ${y-27}`,'#77503d',3)}
  plast(c,'M191 90 Q252 27 351 29 Q444 28 536 85 Q451 54 353 55 Q266 53 191 90Z',['#9e7651','#66472e','#3d2c24'],300,30,340,86,true);
 }else if(type==='eye-inner'){
  // The cornea, iris aperture and lens are drawn separately, so light can be traced through them.
  plast(c,'M485 189 C530 175 590 184 634 204 L625 246 C566 224 532 217 478 229Z',['#ffdfaa','#e5ac65','#c98d5c'],510,175,600,255,true,'#bb9067');line(c,'M502 209 Q575 201 629 225','#f4e3b2',9);
  ell(c,385,181,163,145,['#fffffc','#eee9db','#bdb7ad'],true);ell(c,382,181,150,132,['#f6c29d','#e09073','#bd745c']);ell(c,372,181,138,121,['#ffe3bd','#e7b997','#d49b7d']);
  plast(c,'M234 80 Q143 88 136 180 Q136 260 234 282 L258 245 L258 117Z',['#e8faf6','#bce2de','#92cbd1'],145,95,258,260,false);
  plast(c,'M234 80 Q134 95 131 180 Q134 262 234 282 L229 268 Q150 245 149 180 Q150 111 229 94Z',['#d8f6f7','#8ac4cd','#5794a1'],139,85,230,280,true,'#689da5');
  ell(c,247,181,29,71,['#fafffc','#d2ede6','#83b6b5'],true);
  line(c,'M223 111 Q202 130 200 157 M200 205 Q202 233 223 251','#537f64',12);
  line(c,'M433 57 Q523 87 531 176 Q528 254 454 297','#c45649',8);line(c,'M434 69 Q510 99 519 175 Q513 246 461 280','#f8c176',4);
  if(opts.lightPath)drawLightRays(c);

 }else if(type==='ear'||type==='ear-inner'){
  c.save();if(type==='ear-inner'){c.translate(-100,0);c.scale(.65,1)}
  plast(c,'M340 34 C445 30 493 114 457 184 C437 224 465 248 416 304 C381 344 304 335 283 278 C267 229 263 170 269 119 C274 73 300 40 340 34Z',flesh,285,38,450,330,true,'#ad7658');
  plast(c,'M340 68 C418 47 451 117 420 166 C396 205 395 228 412 247 C392 276 369 268 348 242 C332 219 341 202 363 183 C391 155 407 108 365 97 C329 88 309 122 312 153 C313 190 326 207 311 231 C286 195 284 140 300 103 Q316 76 340 68Z',['#cf8c69','#9b5946','#efbc94'],320,67,402,264,false);
  ell(c,344,193,24,30,['#79483b','#4a2926','#aa654c']);plast(c,'M311 172 Q331 155 344 178 Q333 196 326 223 Q301 212 311 172Z',['#ffd6b0','#d7936d'],312,171,340,222,true);
  ell(c,347,287,38,30,['#ffd3b1','#e4a181','#bb775b']);c.restore();
  if(type==='ear-inner'){
    plast(c,'M177 157 C232 149 291 150 359 168 L365 210 C297 193 237 220 171 211 Q188 183 177 157Z',['#f4c299','#e2996d','#bd795a'],180,145,355,218,true,'#ac795d');
    plast(c,'M347 153 L373 167 L375 213 L350 227Z',['#eff8f6','#8ac4ce','#508b97'],350,150,375,225,true);line(c,'M371 168 L393 134 L409 157 L423 132 L443 161','#8e6e4a',13);line(c,'M371 168 L393 134 L409 157 L423 132 L443 161','#f3d9a8',7);
    ell(c,522,209,71,65,['#eadcf5','#b38acb','#78539b'],true);line(c,'M473 211 C469 153 569 149 576 208 C585 262 485 269 487 213 C488 180 547 178 551 213 C555 240 513 245 514 216','#775193',15);line(c,'M473 210 C470 157 567 156 573 209 C580 255 491 263 492 214 C492 186 543 184 546 213 C549 235 517 240 518 215','#e6c6f0',6);
    line(c,'M563 181 Q600 150 645 141','#d4b775',17);line(c,'M566 179 Q605 153 645 141','#ffdf9a',7);
  }
 }else if(type==='nose'){
  plast(c,'M317 24 Q360 4 403 25 Q425 82 432 139 Q440 184 471 214 Q505 255 461 291 Q437 312 405 282 Q360 310 319 281 Q274 311 246 283 Q215 249 250 212 Q285 185 292 130 Q305 63 317 24Z',flesh,290,32,458,300,true);
  ell(c,360,230,67,61,['#ffe5c7','#f7be96','#c7866d'],true);ell(c,277,242,41,37,['#f5c2a0','#d58e72','#b36c58']);ell(c,443,242,41,37,['#f5c2a0','#d58e72','#b36c58']);ell(c,301,262,24,10,['#9c5e4d','#614037']);ell(c,419,262,24,10,['#9c5e4d','#614037']);ell(c,356,218,23,10,['#ffe5d4','#ffcda03b']);
 }else if(type==='nose-inner'){
  plast(c,'M246 31 Q409 5 546 63 Q589 91 579 174 L586 312 L380 320 L280 281 Q240 261 219 275 L171 271 Q134 260 155 237 L127 230 Q105 216 122 198 L193 118Z',flesh,190,25,570,320,true);
  plast(c,'M258 83 Q380 55 499 105 Q540 134 523 220 Q503 266 473 290 L449 275 Q465 228 437 216 Q340 243 247 218 L164 229 L180 192 Q219 166 232 119Z',['#fcbbb0','#df8285','#a94e65'],244,85,489,275,true);
  plast(c,'M177 228 Q236 191 292 207 Q360 227 433 212 L446 234 Q346 263 245 239 L178 244Z',['#fbe0ad','#eba779','#c17b57'],185,205,435,249,false);
  line(c,'M269 103 Q341 83 397 105','#8cb269',13);for(let i=0;i<10;i++){let x=271+i*13;line(c,`M${x} ${98-7*Math.sin(i/9*Math.PI)} l${i%2?7:-5} 29`,'#689044',3);ell(c,x+3,130,4,5,['#d2e8a4','#769a51'])}line(c,'M310 85 Q351 69 393 70 Q425 58 466 66','#e5bb65',12);line(c,'M310 85 Q351 69 393 70 Q425 58 466 66','#fff1b1',5);ell(c,166,225,17,7,['#925249','#583a37']);
 }else if(type==='tongue'){
  plast(c,'M137 142 Q199 46 360 64 Q514 46 582 142 Q536 278 360 290 Q184 280 137 142Z',['#ffb4a0','#cf756e','#9b444c'],220,60,510,290,true);plast(c,'M170 142 Q290 96 360 104 Q443 96 550 142 Q495 253 360 258 Q224 249 170 142Z',['#78383b','#48212b','#5e2a35'],280,104,400,250,false);
  for(let i=0;i<8;i++){let x=210+i*39,y=122-15*Math.sin(i/7*Math.PI);plast(c,`M${x} ${y} Q${x+16} ${y-8} ${x+34} ${y} L${x+31} ${y+27} Q${x+17} ${y+34} ${x+2} ${y+27}Z`,['#fffefa','#f1e8d2','#cabaa3'],x,y,x+20,y+30,false)}
  plast(c,'M267 158 Q300 139 360 150 Q420 139 453 158 Q495 203 444 275 Q409 329 360 331 Q311 329 276 275 Q225 203 267 158Z',['#e98086','#ffb3af','#ce687a'],275,155,450,330,true,'#c66471');line(c,'M360 154 Q354 211 362 250','#a35c66',4);for(let i=0;i<44;i++){let x=284+(i*59%148),y=175+(i*29%109);if(((x-360)/86)**2+((y-235)/87)**2<.94)ell(c,x,y,2.4,2.1,['#ffd0c7','#e4818c'])}
 }else if(type==='skin'){
  plast(c,'M125 107 L539 83 L615 130 L615 306 L187 337 L125 289Z',['#f8cbad','#d99082','#bb7a6e'],140,88,600,330,true);
  plast(c,'M125 107 L539 83 L615 130 L187 155Z',['#ffe3c3','#f4bca3','#e4a98e'],140,86,600,153,false);plast(c,'M125 107 L187 155 L615 130 L615 158 L187 185 L125 137Z',['#f7d8b8','#dca993','#b77f70'],140,110,600,185,false);
  plast(c,'M125 137 L187 185 L615 158 L615 270 L187 300 L125 252Z',['#ffd0bc','#e8a6a4','#d7878c'],140,140,600,300,false);plast(c,'M125 252 L187 300 L615 270 L615 306 L187 337 L125 289Z',['#f9dea1','#eac577','#d2a55a'],140,250,600,330,false);
  for(let i=0;i<13;i++)ell(c,204+i*30,310-i*2.1,14,12,['#ffedb9','#e6c67e','#c79e5c']);
  line(c,'M432 257 Q462 187 479 43','#a57760',16);line(c,'M432 257 Q462 187 479 43','#654333',8);line(c,'M324 246 Q303 215 326 192 Q342 176 329 144','#b96c83',5);for(let i=0;i<3;i++){c.strokeStyle='#a95d76';c.lineWidth=6;c.beginPath();c.ellipse(324,250-i*10,19-i*2,9,0,0,Math.PI*2);c.stroke()}
  line(c,'M539 181 C515 204 528 250 488 279','#c99545',5);ell(c,539,181,20,13,['#fff09c','#dbab58','#b98235']);line(c,'M530 178 l18 4','#edd18a',2);
 }
 if(opts.mark){const found=DIAGRAMS[type]?.parts.find(p=>p[0]===opts.mark);if(found){c.strokeStyle='#537d4f';c.lineWidth=5;c.beginPath();c.arc(found[1],found[2],16,0,Math.PI*2);c.stroke();ell(c,found[1],found[2],5,5,['#fff','#4f7b50'])}}
}

// Light ends at the retina; only the neural signal travels along the nerve.
function drawLightRays(c){
 const amber='#bd790c',gold='#ffdc68',blue='#397e9e';
 const rays=['M30 133 L141 133 L192 166 L264 164 L518 175','M30 175 L143 175 L219 175 L264 175 L518 175','M30 217 L141 217 L192 191 L264 186 L518 175'];
 c.save();
 for(const path of rays){line(c,path,amber,5.5);line(c,path,gold,2.8)}
 for(const y of [133,175,217]){line(c,`M77 ${y-6} L89 ${y} L77 ${y+6}`,amber,3)}
 const focus=new Path2D();focus.ellipse(518,175,7,7,0,0,Math.PI*2);c.fillStyle='#ffdc68';c.fill(focus);c.lineWidth=2;c.strokeStyle=amber;c.stroke(focus);
 c.setLineDash([6,7]);line(c,'M519 184 Q523 198 529 206 Q580 201 665 235',blue,4);c.setLineDash([]);line(c,'M652 222 L667 235 L648 239',blue,4);
 c.font='bold 18px sans-serif';c.fillStyle=amber;c.fillText('Licht',30,117);
 c.fillStyle=blue;c.font='bold 16px sans-serif';c.fillText('Signale',578,267);c.font='15px sans-serif';c.fillText('zum Gehirn',578,286);c.restore();
}

// Vocabulary cards are independent models/details, never a full diagram with a dot.
function drawWordPart(canvas,type,word){
 canvas.width=720;canvas.height=360;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(350,150,55,360,195,330);g.addColorStop(0,'#fffefa');g.addColorStop(1,'#faf1e2');c.fillStyle=g;c.fillRect(0,0,720,360);
 const shape=(d,colors=flesh)=>plast(c,d,colors,250,65,455,305,true);
 const oval=(x,y,rx,ry,col,shadow=true)=>ell(c,x,y,rx,ry,col,shadow);
 const teal=['#ecfcfa','#bce2df','#71aeb6'],white=['#fff','#eae9dd','#bfbcb1'],nerve=['#ffe9b2','#dab06e','#aa7849'],rose=['#ffd3c6','#ed9895','#bc5969'];
 function iris(x,r,p){oval(x,180,r,r,['#c8d6a9','#66996d','#36594c']);for(let i=0;i<36;i++){let t=i*Math.PI/18;line(c,`M${x+(p+6)*Math.cos(t)} ${180+(p+6)*Math.sin(t)} L${x+(r-6)*Math.cos(t)} ${180+(r-6)*Math.sin(t)}`,'#36594c66',2)}oval(x,180,p,p,['#303d43','#10212a','#061014'],false)}
 function tonguePart(){shape('M267 80 Q360 49 453 80 Q500 138 445 248 Q410 307 360 313 Q310 307 275 248 Q220 138 267 80Z',rose);line(c,'M360 90 Q346 158 360 230','#a85b67',4);for(let i=0;i<48;i++){let x=280+(i*59%160),y=100+(i*29%160);if(((x-360)/88)**2+((y-176)/98)**2<.95)oval(x,y,3,2,['#ffcec2','#d98084'],false)}}
 word=word.replace(' (Regenbogenhaut)','');
 if(type==='eye'||type==='eye-inner'){
  switch(word){
   case 'die Hornhaut':shape('M435 63 Q260 72 253 180 Q260 288 435 297 L429 273 Q292 250 286 180 Q292 110 429 87Z',teal);line(c,'M414 78 Q272 110 270 180','#f3ffff',4);break;
   case 'die Linse':shape('M360 55 Q432 91 432 180 Q432 269 360 305 Q288 269 288 180 Q288 91 360 55Z',teal);line(c,'M352 79 Q304 131 305 174','#ffffffb0',5);break;
   case 'die Netzhaut':shape('M267 64 Q466 53 478 181 Q470 309 267 296 L274 275 Q443 282 454 181 Q443 79 274 85Z',['#ffd6ae','#ed9374','#be5c52']);line(c,'M286 78 Q458 81 466 181 Q459 277 286 283','#ffe0a2',5);break;
   case 'der Sehnerv':shape('M220 125 Q343 107 494 166 L479 238 Q345 180 215 198Z',nerve);for(let i=0;i<5;i++)line(c,`M227 ${137+i*11} Q348 ${126+i*11} 485 ${177+i*11}`,'#fff0c7',3);oval(220,162,20,36,['#eed9a3','#bc8f5a'],false);break;
   case 'der Glaskörper':oval(360,180,131,121,['#fffef3','#f5e1c4','#d8b399']);oval(326,134,40,22,['#ffffffcc','#ffffff00'],false);break;
   case 'die Iris':iris(360,122,47);break;
   case 'die Pupille':iris(360,113,80);break;
   case 'die Pupillenreaktion':iris(207,104,68);iris(513,104,28);break;
   case 'die Augenbraue':shape('M190 209 Q265 103 360 106 Q461 106 533 203 Q450 158 360 155 Q255 156 190 209Z',['#b08a62','#7c5235','#493022']);for(let i=0;i<25;i++){let x=216+i*12,y=181-52*Math.sin(i/24*Math.PI);line(c,`M${x} ${y+11} q13 -23 23 -19`,'#60422e',2.5)}break;
   case 'die Wimpern':line(c,'M210 235 Q360 153 510 235','#a66c58',12);for(let i=0;i<13;i++){let x=218+i*24,y=230-41*Math.sin(i/12*Math.PI);line(c,`M${x} ${y} Q${x+(i-6)*3} ${y-49} ${x+(i-6)*7} ${y-72}`,'#63402d',5)}break;
   case 'das Augenlid':shape('M180 211 Q266 82 360 90 Q459 82 540 211 Q460 157 360 160 Q260 157 180 211Z',flesh);line(c,'M197 204 Q357 117 523 204','#a36b59',5);break;
   case 'die Lederhaut':shape('M292 59 Q490 54 493 180 Q490 306 292 301 L300 277 Q469 280 469 180 Q469 80 300 83Z',white);break;
   default:drawDiagram(canvas,type);
  }return;
 }
 if(type==='ear'||type==='ear-inner'){
  switch(word){
   case 'die Ohrmuschel':drawDiagram(canvas,'ear');break;
   case 'das Ohrläppchen':oval(360,185,101,91,flesh);break;
   case 'der Gehörgang':shape('M205 119 Q364 96 507 132 L507 228 Q361 198 205 219Z',flesh);oval(205,169,32,49,['#9b6150','#5b3632','#c18a72'],false);oval(507,180,23,48,['#e2a982','#945840'],false);break;
   case 'das Trommelfell':oval(360,180,102,126,teal);line(c,'M319 94 Q297 173 322 251','#f8ffffb0',5);break;
   case 'die Gehörknöchelchen':line(c,'M233 128 L257 190 L289 219 M346 120 L351 196 L379 218','#9c7d56',21);line(c,'M233 128 L257 190 L289 219 M346 120 L351 196 L379 218','#f1dbaf',14);oval(229,115,23,22,nerve);oval(345,111,25,24,nerve);line(c,'M455 192 L477 135 L499 192 L455 192','#b69a68',15);line(c,'M455 192 L477 135 L499 192 L455 192','#f0d7a2',8);break;
   case 'die Hörschnecke':oval(360,180,133,117,['#eadcf5','#b38acb','#78539b']);line(c,'M267 183 C257 76 466 80 466 184 C466 284 286 278 288 183 C290 119 422 124 422 184 C422 237 333 236 334 184','#775193',24);line(c,'M267 183 C257 76 466 80 466 184 C466 284 286 278 288 183 C290 119 422 124 422 184 C422 237 333 236 334 184','#e6c6f0',10);break;
   default:drawDiagram(canvas,type);
  }return;
 }
 if(type==='nose'||type==='nose-inner'){
  switch(word){
   case 'der Nasenrücken':shape('M300 55 Q360 22 420 55 Q420 158 450 250 Q360 218 270 250 Q300 158 300 55Z');break;
   case 'die Nasenspitze':oval(360,180,124,96,flesh);oval(329,145,35,16,['#ffeddb','#ffffff00'],false);break;
   case 'der Nasenflügel':shape('M262 233 Q250 136 341 111 Q411 91 474 175 Q421 157 385 206 Q354 268 295 255Z');break;
   case 'das Nasenloch':oval(360,180,124,72,flesh);oval(360,180,93,43,['#936052','#54312c','#392526'],false);break;
   case 'die Nasenhöhle':shape('M237 87 Q395 42 478 141 Q524 203 479 273 L427 252 Q449 215 410 203 Q320 234 242 197 L175 224 L186 180 Q225 154 237 87Z',rose);line(c,'M206 188 Q325 160 443 188','#a65363',10);break;
   case 'die Riechzellen':for(let i=0;i<6;i++){let x=235+i*48;oval(x,180,14,55,['#e2edb7','#9db66c','#69904c']);for(let j=-1;j<=1;j++)line(c,`M${x} 131 l${j*9} -24`,'#568049',3);line(c,`M${x} 230 q-12 22 12 38`,'#779b60',4)}break;
   case 'der Riechnerv':for(let i=0;i<5;i++){line(c,`M228 ${100+i*36} Q339 ${122+i*22} 385 180 Q450 122 502 180`,'#ae8548',8);line(c,`M228 ${100+i*36} Q339 ${122+i*22} 385 180 Q450 122 502 180`,'#ffe3a2',4)}break;
   default:drawDiagram(canvas,type);
  }return;
 }
 if(type==='tongue'){
  switch(word){
   case 'die Zunge':tonguePart();break;
   case 'die Zungenspitze':shape('M248 90 Q360 120 472 90 Q463 263 360 290 Q257 263 248 90Z',rose);line(c,'M360 123 Q350 159 360 184','#aa5e6b',4);break;
   case 'die Zungenrinne':shape('M245 61 Q361 85 475 61 L475 292 Q360 320 245 292Z',rose);line(c,'M360 82 Q337 169 360 277','#9e5363',13);line(c,'M355 88 Q336 169 356 270','#b86874',4);break;
   case 'der Zungenrücken':oval(360,180,142,110,rose);for(let i=0;i<60;i++){let x=233+i*37%254,y=90+i*23%180;if(((x-360)/133)**2+((y-180)/105)**2<.94)oval(x,y,4,3,['#ffdbd2','#c96e79'],false)}break;
   case 'die Zungenwurzel':shape('M248 259 Q201 165 274 95 Q352 42 440 92 Q521 160 472 259 Q360 228 248 259Z',rose);for(let i=0;i<9;i++)oval(275+i*21,120+Math.abs(i-4)*12,12,10,['#ffd0bf','#c66b75'],false);break;
   case 'die Geschmacksknospen':for(let i=0;i<3;i++){let x=250+i*110;shape(`M${x} 82 Q${x-88} 162 ${x-44} 247 Q${x} 277 ${x+44} 247 Q${x+88} 162 ${x} 82Z`,rose);for(let j=-2;j<=2;j++)line(c,`M${x} 94 Q${x+j*22} 165 ${x+j*16} 235`,'#ffe1c1',5);line(c,`M${x} 252 v24`,'#c89b56',7)}break;
   default:drawDiagram(canvas,type);
  }return;
 }
 if(type==='skin'){
  const slab=colors=>{shape('M164 121 L493 91 L556 137 L556 231 L228 263 L164 217Z',colors);plast(c,'M164 121 L493 91 L556 137 L228 167Z',colors.slice().reverse(),170,90,540,160,false)};
  switch(word){
   case 'die Oberhaut':shape('M164 152 L493 122 L556 165 L556 194 L228 228 L164 185Z',flesh);plast(c,'M164 152 L493 122 L556 165 L228 197Z',['#ffe3c3','#f5bc9b'],170,120,540,197,false);break;
   case 'die Lederhaut':slab(rose);break;
   case 'die Unterhaut':slab(['#fff1c1','#e9c578','#cba35b']);for(let i=0;i<11;i++)oval(245+i*27,231-i*2.7,14,12,['#fff0b6','#dbb86a'],false);break;
   case 'das Haar':line(c,'M317 280 Q336 163 406 51','#61402c',17);line(c,'M315 277 Q334 163 404 51','#986c52',5);oval(315,279,13,22,['#b68b6f','#704c36']);break;
   case 'die Schweißdrüse':line(c,'M350 237 Q299 178 354 140 Q380 115 363 60','#b66c80',9);for(let i=0;i<5;i++){c.strokeStyle='#ad5c76';c.lineWidth=9;c.beginPath();c.ellipse(350,238-i*13,57-i*6,20,0,0,Math.PI*2);c.stroke()}break;
   case 'der Tastkörper':oval(360,170,75,100,['#fff0b1','#dbab58','#b98235']);for(let i=0;i<5;i++){c.strokeStyle='#b78438';c.lineWidth=3;c.beginPath();c.ellipse(360,170,64-i*10,86-i*13,0,0,Math.PI*2);c.stroke()}line(c,'M360 270 Q359 298 390 315','#c89b56',8);break;
   default:drawDiagram(canvas,type);
  }return;
 }
 drawDiagram(canvas,type);
}
