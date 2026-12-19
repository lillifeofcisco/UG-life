// Shared campus cover art and scenery.
const campusPath=[[1481,4319],[1490,4294],[1545,4185],[1576,4090],[1586,4020],[1626,3980],[1750,3977],[2200,3967],[2440,3965],[2510,3956],[2550,3944],[2610,3944],[2680,3963],[2824,3962],[3060,3960],[3432,3958],[3760,3955],[4030,3952],[4198,3952],[4210,3860],[4210,3540],[4212,3480]].map(([x,y])=>({x,y}));
campusPath[0].s=0;
for(let i=1;i<campusPath.length;i++)campusPath[i].s=campusPath[i-1].s+dist(campusPath[i],campusPath[i-1]);
const campusPathLength=campusPath[campusPath.length-1].s;
function campusPathAt(s,side=0){
 s=clamp(s,0,campusPathLength);let i=1;while(i<campusPath.length-1&&s>campusPath[i].s)i++;
 const a=campusPath[i-1],b=campusPath[i],l=b.s-a.s,dx=(b.x-a.x)/l,dy=(b.y-a.y)/l;
 return{x:a.x+(s-a.s)*dx-side*dy,y:a.y+(s-a.s)*dy+side*dx,a:Math.atan2(dy,dx)}
}
const campusSigns=[
 [49,-35,'COMMONWEALTH HALL','JQB   ↑'],[270,-29,'LEGON HILL','J. B. Danquah Ave   →'],
 [560,-30,'VOLTA HALL','Volta Road   ←'],[1003,-34,'ECONOMICS','JQB   ↑'],
 [1360,-34,'BALME LIBRARY','Library   ←     JQB   ↑'],[1580,-31,'UNIVERSITY BOOKSHOP','Print & copy   ←'],
 [2000,-31,'BOTANICAL GARDENS RD','JQB   ↑'],[2460,-31,'GEOGRAPHY','Annie Jiagge Rd   ↑'],
 [2770,-31,'JONES-QUARTEY','Cross, then turn left'],[3150,27,'JQB','Lecture halls   ↑']
];
const campusCrossings=[[2200,3967],[3060,3960],[3432,3958],[4160,3952]];
function paintCover(){
 if(mode!=='title')return;
 const c=$('cover'),g=c.getContext('2d'),rand=rngOf(739),w=innerWidth,h=innerHeight,sc=Math.min(2,devicePixelRatio||1);
 c.width=w*sc;c.height=h*sc;g.scale(sc,sc);
 const z=Math.max(w/1500,h/900);
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#699eab');bg.addColorStop(.38,'#f4ceb1');bg.addColorStop(.62,'#ffd285');bg.addColorStop(1,'#28574a');
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 if(w<h){g.translate(w*.5-1050*w/820,h*.22-356*w/820);g.scale(w/820,w/820)}
 else{g.translate(w*.735-1080*z,h*.57-510*z);g.scale(z,z)}
 function oval(x,y,rx,ry,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,7);g.fill()}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function poly(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
 const glow=g.createRadialGradient(1105,313,0,1105,313,370);glow.addColorStop(0,'#ffdc82');glow.addColorStop(1,'#ffd79200');oval(1105,313,371,371,glow);oval(1105,313,115,115,'#fff0b4');
 for(let i=0;i<32;i++){const x=rand()*1600,y=140+rand()*270;oval(x,y,35+rand()*150,rand()*6,'#fff5d43f')}
 for(let j=0;j<3;j++)for(let i=0;i<180;i++){const x=i*10-60;oval(x,493+25*j+Math.sin(x/173)*32,30,38+rand()*35,['#929776','#698468','#536e51'][j])}
 function roof(x,y,b,h){poly('#713732',x-12,y,x+b+10,y,x+b-22,y-h,x+24,y-h);poly('#bf5a3e',x-12,y-5,x+b-22,y-5,x+b-44,y-h,x+24,y-h);box(x-10,y, b+19,4,'#633829')}
 function block(x,y,w,h,n){
  box(x,y,w,h,'#fce5bb');box(x+w-37,y,37,h,'#bd7953');
  for(let j=0;j<n;j++){
   const top=y+j*h/n;box(x+4,top+3,w-43,h/n-11,'#6d5850');
   for(let k=x+13;k<x+w-60;k+=27){box(k,top+9,13,h/n-17,'#243e3e');box(k-10,top,6,h/n,'#ffe8bf')}
   box(x,top,w-37,5,'#ffefc8'); box(x+1,top+h/n-10,w-38,5,'#dfaf76')
  }roof(x,y,w,30)
 }
 block(684,469,706,114,3);block(816,439,352,140,3);
 box(943,303,108,258,'#fff0c7');box(1023,303,28,250,'#bc7651');
 for(let k=0;k<3;k++){box(952+k*24,325,14,78,'#563f36');box(955+k*24,329,5,74,'#233e3e');box(952+k*24,431,14,48,'#624637')}
 for(const y of [310,409,421,488]){box(937,y,119,7,'#fce5b7');box(937,y+7,119,4,'#a55f40')}
 roof(939,302,113,41);box(987,223,5,42,'#754c32');oval(990,221,4,4,'#805331');
 box(903,487,161,96,'#f2c18a');roof(901,488,165,29);for(let j=0;j<5;j++){box(913+j*31,495,21,83,'#423936');box(910+j*31,495,5,83,'#ffedc5')}
 box(-300,576,2300,700,'#8c9b53');poly('#e4bb88',940,575,1043,575,1800,1020,304,1030);
 poly('#f7d091',945,575,982,575,650,1020,310,1020);
 for(let i=0;i<140;i++){let x=rand()*1600,y=574+rand()*350;if(Math.abs(1000-x)>(y-560)*1.68+32)oval(x,y,rand()*45,rand()*3,'#516f43')}
 function palm(x,y,H,col){
  g.save();g.translate(x,y);g.scale(H/265,H/265);
  poly(col,-9,0,9,0,12,-127,3,-265,-5,-265,0,-130);
  g.translate(0,-262);
  for(let i=-5;i<=5;i++){
   g.save();g.scale(i<0?-1:1,1);g.rotate((Math.abs(i)-2.5)*.37);const l=86+rand()*72;
   g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.46,-85,l,22);
   for(let k=20;k>=0;k--){const t=k/20;g.lineTo(t*l,-152*t*(1-t)+22*t+rand()*11);g.lineTo(t*l-5,-150*t*(1-t)+22*t+13+rand()*14)}
   g.fill();g.restore()
  }g.restore()
 }
 for(const [x,y,l]of [[749,578,238],[1190,579,210],[1144,582,167],[840,588,189],[696,618,275],[1300,608,355]])palm(x,y,l,'#375c44');
 for(let i=0;i<145;i++){const side=i%2?-1:1,x=990+side*(110+rand()*700),y=577+rand()*32;oval(x,y,25,9+rand()*24,['#335738','#547c41','#789248'][i%3])}
 function student(x,y,h,shirt,bag,hair){
  g.save();g.translate(x,y);g.scale(h/120,h/120);
  oval(-17,3,37,4,'#87593c73',-.13);poly('#213642',-13,-57,13,-57,18,-4,9,-4,0,-43,-10,-5,-20,-5);oval(-15,-4,7,4,'#fff1d7');oval(14,-4,7,4,'#fff1d7');
  poly('#6b3e2e',-18,-84,-25,-46,-20,-44,-10,-77,14,-76,22,-44,27,-47,18,-86);
  box(-5,-103,10,15,'#573528');oval(0,-106,11,13,'#553429');oval(-1,-111,12,10,'#202627');if(hair)oval(0,-122,10,10,'#202627');
  poly(shirt,-7,-96,7,-96,19,-89,24,-73,15,-71,14,-50,-14,-50,-15,-72,-23,-73,-19,-88);
  g.fillStyle=bag;g.beginPath();g.roundRect(-12,-90,25,33,6);g.fill();box(-9,-73,19,11,'#ffffff29');box(-6,-85,12,3,'#f6d58a');g.restore()
 }
 for(const q of [[965,604,53,'#f3e5bc','#795631'],[1015,607,54,'#7b3930','#273a32',1],[1049,627,70,'#e6bb4b','#48443d'],[921,638,75,'#ced8cd','#86432b'],[1180,730,153,'#c45330','#172e36',1],[1088,769,185,'#fff0ce','#2d5357']])student(...q);
 palm(1490,866,640,'#163d34');palm(572,794,575,'#18493b');
 for(let i=0;i<10;i++){const x=1040+rand()*170,y=120+rand()*72;poly('#4a5044',x-10,y,x,y+3,x+9,y-3,x,y+6)}
 for(let i=0;i<38000;i++)box(rand()*1700,rand()*1000,1.4,1.4,rand()>.5?'#ffffff17':'#24110013')
}
addEventListener('resize',paintCover);
function buildCampusScenery3D(){
 const paving=geoBuilder(),edge=geoBuilder(),paint=geoBuilder(),r=rngOf(180),parts=[];
 const box=(x,y,z,w,h,d,c,ry=0)=>parts.push(part(G3.box,c,x,y,z,0,ry,0,w,h,d));
 const sphere=(x,y,z,w,h,d,c)=>parts.push(part(G3.ico,c,x,y,z,0,r()*6,0,w,h,d));
 const cyl=(x,y,z,w,h,c)=>parts.push(part(G3.cyl,c,x,y,z,0,0,0,w,h,w));
 const mat=lam('#f0d9b4',{map:TX.pave});
 for(let i=1;i<campusPath.length;i++){
  const a=campusPath[i-1],b=campusPath[i];edge.quad(a,b,34,.63);paving.quad(a,b,30,.8);
  edge.disc(a,17,.64);paving.disc(a,15,.81)
 }
 for(const [x,y]of campusCrossings)for(let j=-3;j<=3;j++)paint.quad({x:x+j*9,y:y-15},{x:x+j*9,y:y+15},5,1.92);
 scene.add(edge.mesh('#ab744a'),paving.mesh(mat,52),paint.mesh('#ffefce'));
 function plaque(x,y,z,w,h,rot,title,sub,bg='#123e3f'){
  const tex=cvTex(1024,256,(g,W,H)=>{
   g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle='#ffcb58';g.fillRect(0,0,18,H);
   g.textAlign='center';g.textBaseline='middle';g.font='900 77px Arial,sans-serif';g.fillStyle='#fff8dd';g.fillText(title,W/2,sub?84:132,945);
   if(sub){g.font='600 57px Arial,sans-serif';g.fillStyle='#ffdb8e';g.fillText(sub,W/2,176,940)}
  });
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.rotation.y=rot;m.position.set(x,y,z);scene.add(m)
 }
 for(const [s,l,title,sub] of campusSigns){
  const q=campusPathAt(s,l),rot=-Math.PI/2-q.a+(l<0?.64:-.64);
  cyl(q.x,11.75,q.y,1.15,23.5,'#576360');box(q.x,30,q.y,40,11,1.2,'#1d403b',rot);
  plaque(q.x+Math.sin(rot)*.7,30,q.y+Math.cos(rot)*.7,40,11,rot,title,sub)
 }
 // The long shaded arcade and a deep entrance canopy give JQB a visible destination.
 const b=BK.jqb;for(let i=0;i<8;i++){
  const z=b.y+9+i*25;if(Math.abs(z-P.jqb.y)<21)continue;
  box(b.x-12,37,z,4,74,4,'#eee0bf');box(b.x-13,5,z,6,10,6,'#99543e')
 }
 for(const h of [35,68,83])box(b.x-8,h,P.jqb.y,24,3,b.h+6,'#fbebca');
 box(b.x-15,38,P.jqb.y,38,4,73,'#a4583a');
 plaque(b.x-35,42,P.jqb.y,70,14,-Math.PI/2,'JONES-QUARTEY BUILDING','J Q B   •   LECTURE HALLS');
 plaque(b.x+98,46,b.y+b.h+2,130,23,0,'JONES-QUARTEY BUILDING','UNIVERSITY OF GHANA');
 plaque(BK.commonwealth.x+142,52,BK.commonwealth.y+BK.commonwealth.h+2,180,22,0,'COMMONWEALTH HALL','UNIVERSITY OF GHANA','#873b30');
 // Colonnades, shade trees and a planted verge along the avenue.
 for(const k of ['econ','bookshop','geog']){
  const q=BK[k],z=q.y+q.h;box(q.x+q.w/2,36,z+6,q.w+6,3,18,'#f3deae');
  plaque(q.x+q.w/2,42,z+16,q.w*.82,14,0,q.s.toUpperCase(),'');
  for(let i=10;i<q.w;i+=30)box(q.x+i,18,z+10,2.7,36,2.7,'#efe1ba');
 }
 for(let s=170;s<3100;s+=78+r()*49){
  const q=campusPathAt(s,-50-r()*14);if(!free(q.x,q.y,18)||onRoad(q.x,q.y,24)||Math.abs(s-1025)<75)continue;
  const h=59+r()*20;cyl(q.x,h/2,q.y,3.5,h,'#775035');
  for(let j=0;j<7;j++)sphere(q.x+Math.sin(j*2.4)*21,h+6+r()*14,q.y+Math.cos(j*2.4)*19,20+r()*12,10+r()*10,21+r()*14,['#527636','#3c632e','#769441','#405f32'][j%4]);
  for(let j=0;j<7;j++)sphere(q.x+r()*38-19,3,q.y+r()*14-7,6,4+r()*4,6,'#687f3f')
 }
 for(let s=390;s<2850;s+=35){
  const q=campusPathAt(s,19);if(onRoad(q.x,q.y,3))continue;
  box(q.x,1,q.y,33,1.4,2.5,'#aa8562',-q.a)
 }
 const a=campusPathAt(1025,-27);
 box(a.x,7,a.y,38,14,12,'#b96535');box(a.x,15,a.y,41,2,14,'#f1c58e');
 for(const side of [-1,1])cyl(a.x+side*18,20,a.y-5,.85,40,'#6c4a2e');
 for(let j=-4;j<=4;j++)box(a.x+5*j,40,a.y-4,5.1,2.5,30,j%2?'#e49f27':'#fff1c8');
 plaque(a.x,35,a.y+11.2,43,8,0,'KOKO   •   BOFROT','','#954128');
 cyl(a.x-10,20,a.y,5,8,'#adbbc1');cyl(a.x-10,24.5,a.y,5.6,1,'#53575e');
 for(let j=0;j<9;j++)sphere(a.x+3+(j%3)*4,17+Math.floor(j/6)*2,a.y+Math.floor(j/3)*3-3,2.3,2.25,2.2,j%2?'#b45d26':'#da8a33');
 // A notice board outside the bookshop with timetables and tutorial notices.
 const nt=campusPathAt(1669,-30);
 box(nt.x,22,nt.y,46,25,2,'#634634');box(nt.x,22,nt.y+1.1,43,22,.5,'#b68853');
 for(let j=0;j<5;j++){
  box(nt.x-16+8*j,22+r()*5,nt.y+1.6,7,10,.2,['#fdf3dc','#f8cf57','#dce2db','#d0eff1','#eed1c0'][j]);
  for(let t=0;t<4;t++)box(nt.x-16+8*j,22-t,nt.y+1.85,5,.34,.2,'#544e42')
 }
 for(const d of [-19,19])cyl(nt.x+d,6,nt.y,1,12,'#523b31');
 plaque(nt.x,37,nt.y+1,46,7,0,'STUDENT NOTICES','');
 const mesh=new T.Mesh(merge(parts),new T.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
}
function campusDetails2D(){
 ctx.save();ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();for(const p of campusPath)ctx.lineTo(p.x,p.y);
 ctx.strokeStyle='#a47b55';ctx.lineWidth=34;ctx.stroke();ctx.strokeStyle='#d9bb89';ctx.lineWidth=30;ctx.stroke();
 for(const [x,y]of campusCrossings){
  ctx.fillStyle='#43484c';ctx.fillRect(x-30,y-18,60,36);ctx.fillStyle='#f3e5c7';
  for(let i=-3;i<=3;i++)ctx.fillRect(x+i*9-2,y-14,5,28)
 }
 const a=campusPathAt(1025,-30);for(let i=-4;i<=4;i++){ctx.fillStyle=i%2?'#e49f27':'#fff1c8';ctx.fillRect(a.x+i*5-2.5,a.y-12,5,24)}
 for(const [s,l,n] of campusSigns){const p=campusPathAt(s,l);if(Math.abs(p.x-cx)<vw/zoom&&Math.abs(p.y-cy)<vh/zoom)label(n,p.x,p.y,11)}
 ctx.restore()
}
