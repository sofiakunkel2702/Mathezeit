/* Original vereinfachte plastische Modelle. Koordinaten und Markierungen sind didaktisch gesetzt. */
const DIAGRAMS={
 eye:{title:'Auge von außen',parts:[['die Pupille',360,195],['die Iris',400,165],['die Wimpern',502,130],['die Augenbraue',345,66],['das Augenlid',218,161],['die Lederhaut',475,206]]},
 'eye-inner':{title:'Auge im Querschnitt',parts:[['die Hornhaut',162,180],['die Linse',225,180],['der Glaskörper',380,180],['die Netzhaut',488,245],['der Sehnerv',570,215]]},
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
  plast(c,'M485 189 C530 175 590 184 634 204 L625 246 C566 224 532 217 478 229Z',['#ffdfaa','#e5ac65','#c98d5c'],510,175,600,255,true,'#bb9067');line(c,'M502 209 Q575 201 629 225','#f4e3b2',9);
  ell(c,385,181,163,145,['#fffffc','#eee9db','#bdb7ad'],true);ell(c,382,181,150,132,['#f6c29d','#e09073','#bd745c']);ell(c,370,181,138,121,['#ffe3bd','#e7b997','#d49b7d']);
  plast(c,'M220 80 Q126 116 141 190 Q135 245 220 278 Q185 234 183 180 Q184 125 220 80Z',['#c6ebf0','#7cbcc5','#508a99'],145,100,230,260,true,'#6c9ea4');ell(c,223,181,29,75,['#f8fffb','#c7e4dc','#75aca8']);
  line(c,'M225 114 L215 144 M215 216 L225 248','#598a69',11);line(c,'M433 57 Q523 87 531 176 Q528 254 454 297','#c45649',8);line(c,'M434 69 Q510 99 519 175 Q513 246 461 280','#f8c176',4);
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
