/* Gemeinsam gestaltete 3D-Clay-Bildwelt. Objekte aus eigener Bildtafel,
   Verkehrssituationen und Regelzeichen als fachlich eindeutige Relief-Dioramen. */
const clayTiles={bike:[0,0],helmet:[1,0],bus:[2,0],school:[3,0],vest:[0,1],bell:[1,1],brake:[2,1],frontlight:[3,1],backlight:[0,2],reflect:[1,2],football:[2,2],car:[3,2],lorry:[0,3],eye:[1,3],right:[2,3],left:[2,3],cone:[3,3]};
const sceneTiles={road:[0,0],walkway:[1,0],curb:[2,0],zebra:[0,1],cross:[0,2],obstacle:[1,2],street:[0,0]};
const sceneLabels={road:'Fahrbahn mit Autos',walkway:'Gehweg mit Kindern',curb:'Bordstein zwischen Gehweg und Fahrbahn',zebra:'Zebrastreifen',cross:'Straßenkreuzung',obstacle:'Parkende Autos am Straßenrand',street:'Straße mit Gehwegen'};
const clayLabels={bike:'Fahrrad',helmet:'Fahrradhelm',bus:'Bus',school:'Schule',vest:'Warnweste mit reflektierenden Streifen',bell:'Fahrradklingel',brake:'Bremshebel am Lenker',frontlight:'Weißer Fahrradscheinwerfer',backlight:'Rotes Fahrradrücklicht',reflect:'Gelber Rückstrahler',football:'Fußball',car:'Auto',lorry:'Lastwagen',eye:'Auge',right:'Pfeil nach rechts',left:'Pfeil nach links',cone:'Verkehrskegel'};
function clayArt(key,label=''){
 const e=document.createElement('div'), pic=document.createElement('span');
 e.className='clay-art'; e.setAttribute('role','img');e.setAttribute('aria-label',label||sceneLabels[key]||clayLabels[key]||'Verkehrsbild');
 const scene=!!sceneTiles[key], tile=scene?sceneTiles[key]:clayTiles[key], n=scene?2:3;
 pic.className='clay-sprite'+(scene?' scene-sprite':'')+(key==='left'?' mirrored':'');pic.style.backgroundPosition=(tile[0]*100/n)+'% '+(tile[1]*100/n)+'%';pic.setAttribute('aria-hidden','true');
 e.append(pic);return e;
}
function art(key, label='',precise=false){
 if(clayTiles[key]||(!precise&&sceneTiles[key]))return clayArt(key,label);
 const e=document.createElement('canvas');e.className='clay-diagram';e.width=600;e.height=400;e.setAttribute('role','img');e.setAttribute('aria-label',label||({left:'Pfeil nach links',right:'Pfeil nach rechts',redman:'Rotes stehendes Ampelmännchen',greenman:'Grünes gehendes Ampelmännchen',map:'Beispielkarte eines Schulwegs'}[key]||'Verkehrsbild'));
 const c=e.getContext('2d');c.scale(2,2);const ink='#283b32', gray='#65736c', red='#c93637',blue='#1764b4',green='#36814a',white='#fffefa';
 // Rounded clay pieces are lit from the upper left; high-contrast road markings
 // and official sign faces retain their original colors.
 const tone=(hex,n)=>{if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;let v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return '#'+v.map(x=>Math.max(0,Math.min(255,Math.round(n>0?x+(255-x)*n:x*(1+n)))).toString(16).padStart(2,'0')).join('')};
 const fill=(col,x,y,w,h,flat=false)=>{if(flat||!/^#[0-9a-f]{6}$/i.test(col))return col;const g=c.createLinearGradient(x,y,x+w*.7,y+h);g.addColorStop(0,tone(col,.18));g.addColorStop(.48,col);g.addColorStop(1,tone(col,-.16));return g};
 const rr=(x,y,w,h,r,col,stroke,flat=false)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill(col,x,y,w,h,flat);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};
 const disk=(x,y,r,col,stroke,lw=3,flat=false)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill(col,x-r,y-r,r*2,r*2,flat);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const cast=(fn,blur=4,y=4)=>{c.save();c.shadowColor='#263f3850';c.shadowBlur=blur;c.shadowOffsetY=y;fn();c.restore()};
 const line=(pts,col=ink,w=5)=>{c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const poly=(pts,col,stroke,lw=3,flat=false)=>{c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.closePath();const xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);c.fillStyle=fill(col,Math.min(...xx),Math.min(...yy),Math.max(...xx)-Math.min(...xx),Math.max(...yy)-Math.min(...yy),flat);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke()}};
 const text=(s,x,y,sz=22,col=ink)=>{c.font='bold '+sz+'px Arial,sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)};
 const person=(x,y,s,col=ink,walk=true)=>{disk(x,y-s*1.1,s*.21,col);line([[x,y-s*.8],[x,y+s*.02]],col,s*.22);line([[x,y-s*.65],[x-s*.45,y-(walk?.10:.08)*s]],col,s*.14);line([[x,y-s*.65],[x+s*.43,y-(walk?.48:.03)*s]],col,s*.14);line([[x,y+s*.02],[x-s*(walk?.5:.2),y+s*.82]],col,s*.17);line([[x,y+s*.02],[x+s*(walk?.48:.2),y+s*.82]],col,s*.17)};
 const arrow=(x,y,len,col=ink,dir=1)=>{line([[x-len*.5*dir,y],[x+len*.5*dir,y]],col,len*.15);poly([[x+len*.5*dir,y-len*.26],[x+len*.82*dir,y],[x+len*.5*dir,y+len*.26]],col)};
 const bike=(x=150,y=104,s=1,col=green)=>{let r=35*s;const A=[x-59*s,y+25*s],B=[x+62*s,y+25*s],D=[x-7*s,y+25*s],E=[x-27*s,y-30*s],F=[x+39*s,y-34*s];for(const p of [A,B]){disk(...p,r,white,ink,4*s);disk(...p,3*s,ink);for(let i=0;i<8;i++){let a=i*Math.PI/4;line([p,[p[0]+Math.cos(a)*r*.9,p[1]+Math.sin(a)*r*.9]],'#a6b1a7',1.2*s)}}line([A,E,D,A],col,5*s);line([D,F,E],col,5*s);line([F,B],col,5*s);line([[F[0],F[1]],[F[0]-7*s,F[1]-16*s],[F[0]+12*s,F[1]-16*s]],ink,4*s);line([[E[0]-12*s,E[1]-8*s],[E[0]+12*s,E[1]-8*s]],ink,6*s);disk(...D,9*s,white,ink,3*s);line([D,[D[0]+10*s,D[1]+12*s]],ink,3*s);line([[D[0]+5*s,D[1]+12*s],[D[0]+16*s,D[1]+12*s]],ink,3*s)};
 const car=(x,y,col='#d97153',angle=0)=>{c.save();c.translate(x,y);c.rotate(angle);cast(()=>rr(-29,-14,58,28,8,'#46554e'),3,3);rr(-29,-16,58,28,8,col,tone(col,-.30));rr(-12,-12,28,20,5,'#c7e4eb');rr(-25,-11,11,17,5,tone(col,.12));rr(-25,-15,12,4,2,ink);rr(15,-15,11,4,2,ink);rr(-25,11,12,4,2,ink);rr(15,11,11,4,2,ink);rr(24,-9,4,6,1,'#ffec9e');rr(24,3,4,6,1,'#ffec9e');c.restore()};
 const ground=()=>{cast(()=>rr(13,15,274,178,23,'#829879'),6,3);rr(13,8,274,178,23,'#d7e5c6');rr(18,22,264,18,5,'#d1c7b1');rr(18,160,264,17,5,'#d1c7b1');rr(18,42,264,114,4,gray);c.setLineDash([14,12]);line([[23,100],[277,100]],'#f7eac5',3);c.setLineDash([])};
 const zebra=()=>{for(let y=48;y<=144;y+=14)rr(114,y,72,8,1,white)};
 const pole=()=>{cast(()=>rr(110,176,80,11,5,'#b3c2a4'),4,3);rr(145,133,10,47,3,'#8e9b92');rr(147,133,3,44,2,'#d5e0d8')};
 const triangle=(x=150,y=89,flip=false,inside)=>{const a=flip?[[x-65,y-56],[x+65,y-56],[x,y+62]]:[[x,y-62],[x-65,y+57],[x+65,y+57]];cast(()=>poly(a,'#9c3430',white,3,true),4,5);poly(a,red,white,3,true);const b=flip?[[x-43,y-40],[x+43,y-40],[x,y+39]]:[[x,y-41],[x-45,y+43],[x+45,y+43]];poly(b,white,null,0,true);if(inside)inside()};
 const scene=()=>{ground();zebra();car(53,76,'#ce8662');car(235,127,'#5e9db5',Math.PI);person(147,171,13,ink,false)};
 switch(key){
 case 'wait':{cast(()=>disk(150,99,69,'#d4c6a9'),5,5);disk(150,95,67,'#d4c6a9', '#b4a387',3);disk(150,95,54,'#fff6df');for(let i=0;i<12;i++){let a=i*Math.PI/6;line([[150+Math.cos(a)*43,95+Math.sin(a)*43],[150+Math.cos(a)*48,95+Math.sin(a)*48]],ink,2)}line([[150,95],[150,62]],green,5);line([[150,95],[175,108]],ink,5);disk(150,95,5,'#b98552');break}
 case 'walk':case 'run':case 'help':{
   const figure=(x,y,s,run=false,shirt='#7c9b73')=>{
    c.save();c.translate(x,y);c.scale(s,s);cast(()=>rr(-29,55,58,8,4,'#adbd9f'),3,3);
    const leg1=run?[[-3,18],[15,34],[32,30]]:[[-6,18],[-13,39],[-17,54]],leg2=run?[[5,18],[-10,39],[-32,44]]:[[6,18],[17,39],[25,52]];
    line(leg1,'#676b75',12);line(leg2,'#676b75',12);for(const l of [leg1,leg2])rr(l[2][0]-9,l[2][1]-5,20,10,5,'#434a47');
    cast(()=>rr(-18,-31,36,53,14,shirt),3,3);line([[-14,-19],[-31,-2],[-39,4]],'#d59c78',9);line([[15,-18],[31,-9],[38,-19]],'#d59c78',9);
    disk(0,-49,21,'#e5ad87');rr(-20,-72,40,16,8,'#76533e');disk(-7,-51,2,ink);disk(8,-51,2,ink);c.restore();
   };
   if(key==='help'){figure(110,109,1.05,false,'#6d8b72');figure(198,126,.66,false,'#d39b66');rr(187,21,62,28,12,'#fcf2d6');text('?',218,36,21,green)}else figure(150,106,1.23,key==='run');break}
 case 'darkcoat':{cast(()=>poly([[103,44],[121,32],[179,32],[197,44],[240,102],[212,122],[190,90],[196,171],[104,171],[110,90],[88,122],[60,102]],'#404a57'),6,4);poly([[103,44],[121,32],[179,32],[197,44],[240,102],[212,122],[190,90],[196,171],[104,171],[110,90],[88,122],[60,102]],'#46505f');line([[150,36],[150,169]],'#818c99',3);break}
 case 'left': case 'right':arrow(150,101,124,'#426746',key==='left'?-1:1);break;
 case 'road':ground();car(78,75);car(223,127,'#5e9db5',Math.PI);break;
 case 'street':case 'zebra':scene();break;
 case 'walkway':ground();rr(18,158,264,31,3,'#e2d4b8');person(118,175,10);person(171,175,10);break;
 case 'curb':ground();rr(18,153,264,10,2,'#ead2a0');person(150,177,11,ink,false);break;
 case 'cars':ground();car(100,75);car(208,126,'#5e9db5',Math.PI);break;
 case 'cross':cast(()=>rr(13,15,274,178,20,'#8ca27b'),5,3);rr(13,8,274,178,20,'#dce9cb');rr(15,69,270,62,4,gray);rr(121,13,61,174,4,gray);c.setLineDash([9,7]);line([[21,100],[119,100]],white,2);line([[184,100],[279,100]],white,2);line([[151,17],[151,68]],white,2);line([[151,132],[151,182]],white,2);c.setLineDash([]);car(66,84,'#de9270');car(166,165,'#75a6b6',-Math.PI/2);break;
 case 'pedlight':case 'redman':case 'greenman':pole();cast(()=>rr(108,11,84,145,13,'#273b32'),5,4);rr(112,12,76,138,11,'#33483e');disk(150,51,29,key==='greenman'?'#41574a':'#d43c3b');disk(150,119,29,key==='redman'?'#405749':'#3eae62');person(150,54,18,key==='greenman'?'#879b85':white,false);person(150,122,18,key==='redman'?'#879b85':white,true);break;
 case 'light':pole();cast(()=>rr(111,4,78,157,12,ink),5,4);rr(115,5,70,150,10,'#33483e');disk(150,33,20,'#d34943');disk(150,83,20,'#eab445');disk(150,132,20,'#56a26b');break;
 case 'stop':pole();{let pts=Array.from({length:8},(_,i)=>[150+66*Math.cos((i+.5)*Math.PI/4),73+66*Math.sin((i+.5)*Math.PI/4)]);cast(()=>poly(pts,'#9c3430',white,6,true),4,5);poly(pts,red,white,6,true);text('STOP',150,74,26,white)}break;
 case 'yield':pole();triangle(150,79,true);break;
 case 'danger':pole();triangle(150,80,false,()=>{text('!',150,85,63,ink)});break;
 case 'bikepath':pole();cast(()=>disk(150,75,64,'#174d83',white,4,true),4,5);disk(150,75,64,blue,white,4,true);{const a=[119,91],b=[181,91],d=[144,91],f=[169,58],z=[135,60];disk(...a,18,blue,white,3);disk(...b,18,blue,white,3);line([a,z,d,a],white,4);line([d,f,z],white,4);line([f,b],white,4);line([[166,58],[164,50],[175,50]],white,3);line([[129,55],[141,55]],white,4)}break;
 case 'noentry':pole();cast(()=>disk(150,75,64,'#a43731',white,4,true),4,5);disk(150,75,64,red,white,4,true);rr(101,65,98,20,2,white,null,true);break;
 case 'oneway':pole();cast(()=>rr(59,48,182,54,3,blue,white,true),4,5);arrow(139,75,105,white,1);text('Einbahnstraße',140,75,12,ink);break;
 case 'crosssign':pole();cast(()=>rr(87,13,126,126,3,blue,white,true),4,5);poly([[150,22],[96,127],[204,127]],white);for(let i=0;i<5;i++)poly([[110+i*16,116],[116+i*16,116],[121+i*16,125],[112+i*16,125]],ink);person(150,78,26,ink);break;
 case 'sign':pole();triangle(150,80,false,()=>text('!',150,86,59));break;
 case 'eye':poly([[35,100],[87,58],[150,42],[213,58],[265,100],[213,141],[150,155],[87,141]],white,ink,4);disk(150,100,42,'#789b78',ink);disk(150,100,18,ink);disk(162,87,7,white);break;
 case 'reflect':case 'night':rr(10,11,280,178,22,'#384a55');poly([[112,39],[188,39],[226,163],[74,163]],'#f3db48',ink);poly([[110,45],[135,45],[126,78],[104,78]],'#384a55');poly([[165,45],[190,45],[196,78],[174,78]],'#384a55');rr(94,103,112,14,2,'#fffefa');rr(85,139,130,13,2,'#fffefa');for(let x of [51,247]){line([[x,43],[x,70]],'#ffd477',4);line([[x-12,56],[x+12,56]],'#ffd477',4)}break;
 case 'bus':rr(33,50,235,105,15,'#edc764',ink);rr(49,62,170,47,5,'#c9e6ec');for(let x of [96,145,194])line([[x,64],[x,108]],ink,3);rr(221,62,36,82,5,'#b7d8e0',ink);line([[239,63],[239,142]],ink,3);disk(79,152,20,ink);disk(224,152,20,ink);disk(79,152,9,'#929b96');disk(224,152,9,'#929b96');break;
 case 'bike':bike();break;
 case 'bell':rr(82,145,137,14,5,'#5e7964');disk(151,96,55,'#c6d6c6',ink,4);rr(146,34,10,18,4,ink);line([[97,102],[82,122],[100,131]],ink,7);for(let i=0;i<2;i++)line([[217+i*16,56],[226+i*15,65],[229+i*15,78]],'#a47a2c',4);break;
 case 'brake':line([[63,63],[193,63],[225,81]],ink,13);line([[189,67],[183,109],[151,135]],'#a9b5b0',9);line([[155,134],[105,153]],ink,4);rr(55,51,63,25,11,'#54726c');break;
 case 'frontlight':case 'backlight':{const front=key==='frontlight';rr(25,49,133,103,17,ink);rr(129,56,24,90,8,front?'#fff5b4':'#dc3839');poly([[155,71],[281,28],[281,172],[155,132]],front?'#f8e6a1':'#edb0a7');rr(132,70,16,63,4,front?white:'#ef4747');break}
 case 'helmet':poly([[66,127],[55,99],[66,67],[95,43],[133,35],[176,38],[211,58],[234,87],[239,123],[206,137],[170,119],[90,127]],'#72a17a',ink,4);line([[94,125],[116,163],[194,133]],ink,5);for(let x of [105,143,180])line([[x,68],[x+20,91]],'#47735b',9);break;
 case 'hand':person(144,102,45,ink,false);line([[144,72],[226,72]],ink,9);arrow(245,72,26,green,1);break;
 case 'shoulder':person(150,103,39,ink);c.beginPath();c.arc(147,49,55,Math.PI*.9,Math.PI*2.08);c.strokeStyle=green;c.lineWidth=7;c.stroke();poly([[201,61],[216,30],[181,43]],green);break;
 case 'obstacle':ground();car(139,77,'#8a918c');car(238,127,'#b86858',Math.PI);car(50,76,'#609398');rr(102,43,79,6,2,'#ebc669');break;
 case 'ball':ground();disk(155,76,15,'#edb843',ink,2);line([[148,64],[163,86]],white,2);person(155,173,11);break;
 case 'driveway':ground();rr(108,17,86,43,3,'#d8c6a9');car(152,54,'#cb825b',Math.PI/2);person(211,34,8);break;
 case 'truck':ground();rr(98,58,127,36,4,'#e0b56d',ink);rr(222,58,43,36,5,'#d68d67',ink);rr(237,62,18,27,3,'#c6e2e8');break;
 case 'distance':ground();car(70,75,'#80a2b3');car(229,75,'#cd855f');arrow(147,75,46,white,1);arrow(153,89,46,white,-1);break;
 case 'school':rr(49,75,202,105,4,'#d8c4a0',ink);poly([[36,76],[150,18],[264,76]],'#a96b58',ink);for(let x of [70,200])for(let y of [92,130])rr(x,y,30,25,3,'#d1e6e9',ink);rr(129,124,42,56,4,'#758f77');text('SCHULE',150,92,17);break;
 case 'map':cast(()=>rr(13,15,274,178,20,'#8ca27b'),5,3);rr(13,8,274,178,20,'#dce9cb');rr(22,79,256,39,5,gray);rr(112,19,38,163,5,gray);rr(22,22,63,39,6,'#e3c39f',ink);rr(215,138,63,39,6,'#e9c995',ink);for(let y=81;y<118;y+=8)rr(173,y,39,4,1,white);line([[54,65],[54,70],[172,70],[187,70],[187,125],[247,125],[247,138]],'#347849',6);disk(54,65,6,green);disk(247,138,6,green);text('Start',54,41,12);text('Schule',246,157,12);break;
 default:scene()
 }
 return e
}
