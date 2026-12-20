/* Eigene schematische Vektorgrafiken auf Canvas; Verkehrszeichen vereinfacht, aber mit typischen Formen/Farben. */
function art(key, label=''){
 const e=document.createElement('canvas');e.width=300;e.height=200;e.setAttribute('role','img');e.setAttribute('aria-label',label||({left:'Pfeil nach links',right:'Pfeil nach rechts',redman:'Rotes stehendes Ampelmännchen',greenman:'Grünes gehendes Ampelmännchen',map:'Beispielkarte eines Schulwegs'}[key]||'Verkehrsbild'));
 const c=e.getContext('2d'), ink='#283b32', gray='#65736c', red='#c93637',blue='#1764b4',green='#36814a',white='#fffefa';
 const rr=(x,y,w,h,r,col,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};
 const disk=(x,y,r,col,stroke,lw=3)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const line=(pts,col=ink,w=5)=>{c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const poly=(pts,col,stroke,lw=3)=>{c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke()}};
 const text=(s,x,y,sz=22,col=ink)=>{c.font='bold '+sz+'px Arial,sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)};
 const person=(x,y,s,col=ink,walk=true)=>{disk(x,y-s*1.1,s*.21,col);line([[x,y-s*.8],[x,y+s*.02]],col,s*.22);line([[x,y-s*.65],[x-s*.45,y-(walk?.10:.08)*s]],col,s*.14);line([[x,y-s*.65],[x+s*.43,y-(walk?.48:.03)*s]],col,s*.14);line([[x,y+s*.02],[x-s*(walk?.5:.2),y+s*.82]],col,s*.17);line([[x,y+s*.02],[x+s*(walk?.48:.2),y+s*.82]],col,s*.17)};
 const arrow=(x,y,len,col=ink,dir=1)=>{line([[x-len*.5*dir,y],[x+len*.5*dir,y]],col,len*.15);poly([[x+len*.5*dir,y-len*.26],[x+len*.82*dir,y],[x+len*.5*dir,y+len*.26]],col)};
 const bike=(x=150,y=104,s=1,col=green)=>{let r=35*s;const A=[x-59*s,y+25*s],B=[x+62*s,y+25*s],D=[x-7*s,y+25*s],E=[x-27*s,y-30*s],F=[x+39*s,y-34*s];for(const p of [A,B]){disk(...p,r,white,ink,4*s);disk(...p,3*s,ink);for(let i=0;i<8;i++){let a=i*Math.PI/4;line([p,[p[0]+Math.cos(a)*r*.9,p[1]+Math.sin(a)*r*.9]],'#a6b1a7',1.2*s)}}line([A,E,D,A],col,5*s);line([D,F,E],col,5*s);line([F,B],col,5*s);line([[F[0],F[1]],[F[0]-7*s,F[1]-16*s],[F[0]+12*s,F[1]-16*s]],ink,4*s);line([[E[0]-12*s,E[1]-8*s],[E[0]+12*s,E[1]-8*s]],ink,6*s);disk(...D,9*s,white,ink,3*s);line([D,[D[0]+10*s,D[1]+12*s]],ink,3*s);line([[D[0]+5*s,D[1]+12*s],[D[0]+16*s,D[1]+12*s]],ink,3*s)};
 const car=(x,y,col='#d97153',angle=0)=>{c.save();c.translate(x,y);c.rotate(angle);rr(-29,-14,58,28,8,col,ink);rr(-12,-10,28,20,5,'#c7e4eb');rr(-25,-15,12,4,2,ink);rr(15,-15,11,4,2,ink);rr(-25,11,12,4,2,ink);rr(15,11,11,4,2,ink);rr(24,-9,4,6,1,'#ffec9e');rr(24,3,4,6,1,'#ffec9e');c.restore()};
 const ground=()=>{rr(13,11,274,178,23,'#e2edda');rr(18,23,264,17,5,'#cfcbb9');rr(18,160,264,17,5,'#cfcbb9');rr(18,43,264,114,4,gray);c.setLineDash([14,12]);line([[23,100],[277,100]],'#f7eac5',3);c.setLineDash([])};
 const zebra=()=>{for(let y=48;y<=144;y+=14)rr(114,y,72,8,1,white)};
 const pole=()=>{rr(145,140,10,42,3,'#9baba2');rr(115,180,70,6,3,'#c8d0bc')};
 const triangle=(x=150,y=89,flip=false,inside)=>{const a=flip?[[x-65,y-56],[x+65,y-56],[x,y+62]]:[[x,y-62],[x-65,y+57],[x+65,y+57]];poly(a,red,white,3);const b=flip?[[x-43,y-40],[x+43,y-40],[x,y+39]]:[[x,y-41],[x-45,y+43],[x+45,y+43]];poly(b,white);if(inside)inside()};
 const scene=()=>{ground();zebra();car(53,76,'#ce8662');car(235,127,'#5e9db5',Math.PI);person(147,171,13,ink,false)};
 switch(key){
 case 'left': case 'right':arrow(150,101,124,'#426746',key==='left'?-1:1);break;
 case 'road':ground();car(78,75);car(223,127,'#5e9db5',Math.PI);break;
 case 'street':case 'zebra':scene();break;
 case 'walkway':ground();rr(18,158,264,31,3,'#e2d4b8');person(118,175,10);person(171,175,10);break;
 case 'curb':ground();rr(18,153,264,10,2,'#ead2a0');person(150,177,11,ink,false);break;
 case 'cars':ground();car(100,75);car(208,126,'#5e9db5',Math.PI);break;
 case 'cross':rr(13,11,274,178,20,'#dce9cb');rr(15,69,270,62,4,gray);rr(121,13,61,174,4,gray);c.setLineDash([9,7]);line([[21,100],[119,100]],white,2);line([[184,100],[279,100]],white,2);line([[151,17],[151,68]],white,2);line([[151,132],[151,182]],white,2);c.setLineDash([]);car(66,84,'#de9270');car(166,165,'#75a6b6',-Math.PI/2);break;
 case 'pedlight':case 'redman':case 'greenman':pole();rr(108,11,84,145,13,'#273b32');disk(150,51,29,key==='greenman'?'#41574a':'#d43c3b');disk(150,119,29,key==='redman'?'#405749':'#3eae62');person(150,54,18,key==='greenman'?'#879b85':white,false);person(150,122,18,key==='redman'?'#879b85':white,true);break;
 case 'light':pole();rr(111,4,78,157,12,ink);disk(150,33,20,'#d34943');disk(150,83,20,'#eab445');disk(150,132,20,'#56a26b');break;
 case 'stop':pole();{let pts=Array.from({length:8},(_,i)=>[150+66*Math.cos((i+.5)*Math.PI/4),73+66*Math.sin((i+.5)*Math.PI/4)]);poly(pts,red,white,6);text('STOP',150,74,26,white)}break;
 case 'yield':pole();triangle(150,79,true);break;
 case 'danger':pole();triangle(150,80,false,()=>{text('!',150,85,63,ink)});break;
 case 'bikepath':pole();disk(150,75,64,blue,white,4);{const a=[119,91],b=[181,91],d=[144,91],f=[169,58],z=[135,60];disk(...a,18,blue,white,3);disk(...b,18,blue,white,3);line([a,z,d,a],white,4);line([d,f,z],white,4);line([f,b],white,4);line([[166,58],[164,50],[175,50]],white,3);line([[129,55],[141,55]],white,4)}break;
 case 'noentry':pole();disk(150,75,64,red,white,4);rr(101,65,98,20,2,white);break;
 case 'oneway':pole();rr(59,48,182,54,3,blue,white);arrow(139,75,105,white,1);text('Einbahnstraße',140,75,12,ink);break;
 case 'crosssign':pole();rr(87,13,126,126,3,blue,white);poly([[150,22],[96,127],[204,127]],white);for(let i=0;i<5;i++)poly([[110+i*16,116],[116+i*16,116],[121+i*16,125],[112+i*16,125]],ink);person(150,78,26,ink);break;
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
 case 'map':rr(13,11,274,178,20,'#dce9cb');rr(22,79,256,39,5,gray);rr(112,19,38,163,5,gray);rr(22,22,63,39,6,'#e3c39f',ink);rr(215,138,63,39,6,'#e9c995',ink);for(let y=81;y<118;y+=8)rr(173,y,39,4,1,white);line([[54,65],[54,70],[172,70],[187,70],[187,125],[247,125],[247,138]],'#347849',6);disk(54,65,6,green);disk(247,138,6,green);text('Start',54,41,12);text('Schule',246,157,12);break;
 default:scene()
 }
 return e
}
