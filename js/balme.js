// Balme Library and the garden in front of it, drawn from cisco's video walk-through of the real place.
// Four long wings run front to back, joined by a cross wing, with open courts between them. You go in
// through the arch, cross the front court and reach the library door under the clock tower.
// Everything is drawn in the same way as the other blueprints: x along the front (0 is the middle),
// z is 0 at the front wall, minus towards the back, plus towards the fountain.

const BALME={
 lift:7.2,                         // how far the library floor stands above the grass
 door:-96,                         // the front of the tower block, where the library door is
 arch:15,                          // half the width of the entrance arch
 wing:[76,120],outer:[206,262],    // inner and outer wings, measured from the middle
 terrace:{x:116,z:44},             // the raised terrace in front of the arch
 steps:{x:46,n:3,d:7},             // steps from the terrace down to the forecourt
 side:302,                         // the way into the two end courts
 square:96,ring:62                 // the fountain square (half its side) and its ring of pools
};
const B_RED='#c4281f',B_OCHRE='#cdab58',B_BROWN='#8a4a2a',B_SLAB='#c3bcb0',B_GRASS='#5f8f41';

/* ---------- wall finishes only Balme uses (see FACADES in buildings3d.js) ---------- */
const BALME_FACADES={
 // the rooms behind the galleries: a pale wall and one dark window with a grille
 bwin(g,glow){g.fillStyle='#e9e4da';g.fillRect(0,0,128,128);g.fillStyle='#241d19';g.fillRect(40,34,48,58);g.fillStyle='#7d8a8e';g.fillRect(45,39,17,22);g.fillRect(66,39,17,22);g.fillRect(45,65,17,22);g.fillRect(66,65,17,22);glow(45,39,38,48);g.fillStyle='#cfc7b8';g.fillRect(36,92,56,4)},
 // tall slatted windows with a rust panel in the middle, one after another
 bslat(g,glow){for(const x of[18,82]){g.fillStyle='#ded7ca';g.fillRect(x-4,12,36,98);g.fillStyle='#35302c';g.fillRect(x,16,28,90);glow(x,16,28,32);g.fillStyle='#fbf8f0';for(let y=0;y<9;y++)g.fillRect(x,22+y*10,28,3);g.fillStyle='#b4582c';g.fillRect(x,50,28,20)}},
 // a blank white wall with a row of small panes high up
 bhigh(g,glow){g.fillStyle='#d9d3c7';g.fillRect(6,12,116,30);g.fillStyle='#1f2a33';g.fillRect(10,15,50,24);g.fillRect(67,15,50,24);g.fillStyle='#8fa6b4';g.fillRect(12,25,46,6);g.fillRect(69,25,46,6);glow(10,15,50,24);glow(67,15,50,24)},
 // the wide green glass at the ends of the tall wings
 bgreen(g,glow){g.fillStyle='#b98a3c';g.fillRect(8,20,112,76);g.fillStyle='#3f6b5c';g.fillRect(13,25,47,66);g.fillRect(67,25,48,66);g.fillStyle='rgba(200,230,215,.28)';g.fillRect(13,25,47,18);g.fillRect(67,25,48,18);glow(13,25,102,66)},
 // sun screens: thin rust-brown slats over dark glass
 bsun(g,glow){g.fillStyle='#2c2420';g.fillRect(4,6,120,116);glow(4,6,120,116);g.fillStyle='#a9643a';for(let y=0;y<12;y++)g.fillRect(4,9+y*9.6,120,4);g.fillStyle='#fbf8f0';for(const x of[0,40,82,122])g.fillRect(x,0,6,128)}
};

/* ---------- helpers ---------- */
// moves everything drawn so far up, so the building stands on its base
function bpLift(m,dy){const seen=new Set();for(const f of m.F)for(const q of f.p)if(!seen.has(q)){seen.add(q);q[1]+=dy}for(const e of m.X)e.y+=dy;m.top+=dy;m.lift=dy}
// a block with a round-headed tunnel through it from front to back
function bpArchway(m,col,x0,x1,zf,zb,h,r,ah){const sp=ah-r,K=12,L=[];for(let k=0;k<=K;k++){const e=Math.PI*(1-k/K);L.push([Math.cos(e)*r,sp+Math.sin(e)*r])}
 for(const s of[1,-1]){const z=s>0?zf:zb,F=p=>m.face('plain',col,s>0?p:p.reverse());
  F([[x0,0,z],[-r,0,z],[-r,h,z],[x0,h,z]]);F([[r,0,z],[x1,0,z],[x1,h,z],[r,h,z]]);
  for(let k=0;k<K;k++)F([[L[k][0],L[k][1],z],[L[k+1][0],L[k+1][1],z],[L[k+1][0],h,z],[L[k][0],h,z]])}
 m.face('plain',col,[[x1,0,zf],[x1,0,zb],[x1,h,zb],[x1,h,zf]]);m.face('plain',col,[[x0,0,zb],[x0,0,zf],[x0,h,zf],[x0,h,zb]]);
 m.face('plain','#ece6da',[[-r,0,zf],[-r,0,zb],[-r,sp,zb],[-r,sp,zf]]);m.face('plain','#ece6da',[[r,0,zb],[r,0,zf],[r,sp,zf],[r,sp,zb]]);
 for(let k=0;k<K;k++){const a=L[k],b=L[k+1];m.face('plain','#ddd5c6',[[a[0],a[1],zf],[a[0],a[1],zb],[b[0],b[1],zb],[b[0],b[1],zf]])}}
// a run of building with square ways through its ground floor. ax 'z': the ways lead left to right; 'x': front to back
function bpPierced(m,st,x0,x1,zf,zb,sh,n,ax,gaps,col){col=col||WHITE;const S=Array.isArray(st)?st:[st],up=S.length>1?S.slice(1):S,H=sh-3;
 const run=(a,b,c,d,cut)=>{const alongZ=a===c;if(!cut)return m.wall(S,col,a,b,c,d,0,sh,n);
  const s0=alongZ?b:a,s1=alongZ?d:c,dir=Math.sign(s1-s0),L=gaps.map(g=>[...g].sort((p,q)=>(p-q)*dir)).sort((p,q)=>(p[0]-q[0])*dir);let at=s0;
  const w=(p,q,y,hh,k,nn)=>Math.abs(q-p)>.1&&(alongZ?m.wall(k,col,a,p,a,q,y,hh,nn):m.wall(k,col,p,b,q,b,y,hh,nn));
  for(const g of L){w(at,g[0],0,sh,S[0],1);w(g[0],g[1],H,sh-H,'plain',1);at=g[1]}w(at,s1,0,sh,S[0],1);if(n>1)w(s0,s1,sh,sh,up,n-1)};
 run(x0,zf,x1,zf,ax==='x');run(x1,zf,x1,zb,ax==='z');run(x1,zb,x0,zb,ax==='x');run(x0,zb,x0,zf,ax==='z');
 for(const g of gaps){const a=Math.min(...g),b=Math.max(...g);
  if(ax==='z'){m.face('plain',col,[[x0,0,a],[x1,0,a],[x1,H,a],[x0,H,a]]);m.face('plain',col,[[x1,0,b],[x0,0,b],[x0,H,b],[x1,H,b]]);m.face('plain','#d9d2c4',[[x0,H,a],[x1,H,a],[x1,H,b],[x0,H,b]])}
  else{m.face('plain',col,[[a,0,zf],[a,0,zb],[a,H,zb],[a,H,zf]]);m.face('plain',col,[[b,0,zb],[b,0,zf],[b,H,zf],[b,H,zb]]);m.face('plain','#d9d2c4',[[a,H,zb],[b,H,zb],[b,H,zf],[a,H,zf]])}}}
// real open galleries in front of a wall: floors, solid white parapets and square columns.
// ax 'x': the wall runs along x at z=p; ax 'z': it runs along z at x=p. dir is the way it faces
function bpGallery(m,ax,p,dir,a0,a1,d,sh,n,o){o=o||{};const bx=(u0,u1,y0,y1,d0,d1,col)=>{const q=p+dir*d0,r=p+dir*d1,lo=Math.min(q,r),hi=Math.max(q,r);ax==='x'?m.box(col||WHITE,u0,u1,y0,y1,lo,hi):m.box(col||WHITE,lo,hi,y0,y1,u0,u1)};
 const from=o.from||0,nb=Math.max(1,Math.round((a1-a0)/(o.bay||22))),y0=from*sh;
 for(let i=Math.max(1,from);i<n;i++){bx(a0,a1,i*sh-3,i*sh,0,d);bx(a0,a1,i*sh,i*sh+11,d-1.6,d)}
 bx(a0,a1,n*sh-5,n*sh,d-4,d);
 for(let i=0;i<=nb;i++){const u=a0+2+(a1-a0-4)*i/nb,cut=(o.gaps||[]).some(g=>u>Math.min(...g)-2&&u<Math.max(...g)+2);bx(u-2,u+2,cut?sh:y0,n*sh,d-4,d)}}
// a little lantern on a roof ridge
function bpLantern(m,x,z,y,w,h){const a=w/2;m.block('plain',WHITE,x-a,x+a,z+a,z-a,y-6,h+6,1);m.box('#3a2c24',x-a*.7,x+a*.7,y+h*.3,y+h*.85,z-a-.3,z+a+.3);m.box('#3a2c24',x-a-.3,x+a+.3,y+h*.3,y+h*.85,z-a*.7,z+a*.7);m.hip(x-a,x+a,z+a,z-a,y+h,w*.42,4)}

/* ---------- the library ---------- */
function drawBalme(m){const{W,D}=m,h=W/2,q=BALME,sh=37,sp0=-112,sp1=-168,s4=34,[wa,wb]=q.wing,[oa,ob]=q.outer,g=9;
 const way=[[-88,-64],[-238,-214]];                       // ways through the inner wings into the side courts
 const red=(x0,x1,zf,zb)=>m.band(x0,x1,zf,zb,0,6,.6,B_RED);
 m.block('plain',B_OCHRE,-h,h,0,-D,-q.lift,q.lift,1);
 m.lawn(-h+8,h-8,-20,-D+12,B_GRASS);

 // the entrance: a broad white front with one round arch, a window and a green shutter each side
 bpArchway(m,WHITE,-48,48,0,-34,60,q.arch,48);m.gable(-48,48,0,-34,60,13,'x',5,WHITE);
 for(const s of[-1,1]){const at=(a,b)=>s<0?[-b,-a]:[a,b],bx=(c,a,b,y0,y1,z0,z1)=>{const[u,v]=at(a,b);m.box(c,u,v,y0,y1,z0,z1)};
  bx(WHITE,27,38,15,37,0,2.4);bx('#5d2219',28.4,36.6,17,35.6,2.4,2.8);bx('#cfd8da',29.4,32,18.4,34.2,2.8,3);bx('#cfd8da',33,35.6,18.4,34.2,2.8,3);for(const y of[23,28.6])bx('#5d2219',29,36,y,y+1,2.9,3.2);
  bx('#b5762f',19,25.6,16.6,32,1,1.8);bx('#3f6f63',19.8,22,17.6,31,1.8,2.1);bx('#3f6f63',22.7,24.8,17.6,31,1.8,2.1);
  bx(B_RED,17,48,0,6,0,.7);
  // stepped ochre planters beside the way in
  bx(B_OCHRE,22,40,0,12,4,17);bx('#8f8a80',21,41,12,13.2,3,18);bx(B_OCHRE,40,64,0,7.4,6,17);bx('#8f8a80',40,65,7.4,8.4,5,18);
  m.SOL.push({x0:at(22,64)[0],x1:at(22,64)[1],z0:0,z1:17});
  // the short low fronts that join the arch to the wings
  const[a,b]=at(48,wa);m.block('bhigh',WHITE,a,b,-8,-32,0,42,1);m.band(a,b,-8,-32,0,10,.6,B_OCHRE);m.gable(a,b,-8,-32,42,12,'x',5,WHITE)}

 for(const s of[-1,1]){const at=(a,b)=>s<0?[-b,-a]:[a,b];
  // inner wing: two storeys, open galleries on both sides
  {const[a,b]=at(wa+g,wb-g);bpPierced(m,['bwin','bwin'],a,b,-4,-D+4,sh,2,'z',way);const[A,Z]=at(wa,wb);red(a,b,-4,-60);red(a,b,-92,-210);red(a,b,-242,-D+4);
   for(const[z0,z1]of[[-34,-102],[-178,-D+20]])for(const e of[-1,1])bpGallery(m,'z',e<0?a:b,e,z1,z0,g,sh,2,{gaps:way});
   for(const[z0,z1]of[[-4,-34],[-D+20,-D+4]])for(const e of[0,1])m.block('bwin',WHITE,e?b:A,e?Z:a,z0,z1,0,sh,2,{f:'plain',b:'plain'});
   m.gable(A,Z,-4,-D+4,sh*2,21,'z',5,WHITE);const c=(A+Z)/2;for(const z of[-4,-D+4])m.box(B_BROWN,c-4,c+4,sh*2+2,sh*2+13,z-.5,z+.5);
   bpLantern(m,c,(sp0+sp1)/2,sh*2+21,15,11)}
  // outer wing: four storeys, galleries and wide green glass on the court side
  {const[a,b]=at(oa,ob),e=s<0?1:-1,p=s<0?b:a;m.block(['bwin','bwin'],WHITE,a,b,-4,-D+4,0,s4,4);red(a,b,-4,-D+4);
   for(const[z0,z1,y0,y1]of[[-62,-102,-44,-62],[-178,-218,-218,-236]]){bpGallery(m,'z',p,e,z1,z0,11,s4,4);const[u,v]=e>0?[p,p+11]:[p-11,p];m.block(['bwin','bgreen'],WHITE,u,v,y0,y1,0,s4,4,null,18)}
   const[A,Z]=e>0?[a,b+11]:[a-11,b];m.gable(A,Z,-4,-D+4,s4*4,23,'z',5,WHITE);for(const z of[-4,-D+4])m.box(B_BROWN,(A+Z)/2-4,(A+Z)/2+4,s4*4+3,s4*4+14,z-.5,z+.5);
   m.face('plain',WHITE,e>0?[[p,s4*4,-4],[p+11,s4*4,-4],[p+11,s4*4-9,-4],[p,s4*4-9,-4]].reverse():[[p-11,s4*4-9,-4],[p,s4*4-9,-4],[p,s4*4,-4],[p-11,s4*4,-4]]);
   bpLantern(m,(A+Z)/2,(sp0+sp1)/2,s4*4+23,15,11)}
  // the cross wing between them: slatted reading rooms below, a gallery above
  {const[a,b]=at(wb-g,oa);m.block('bslat',WHITE,a,b,sp0+g,sp1-g,0,sh,1);red(a,b,sp0+g,sp1-g);m.block('bwin',WHITE,a,b,sp0,sp1,sh,sh,1);
   m.box(WHITE,a,b,sh-2,sh,sp1-g,sp0+g);bpGallery(m,'x',sp0,1,a,b,g,sh,2,{from:1});bpGallery(m,'x',sp1,-1,a,b,g,sh,2,{from:1});m.gable(a,b,sp0+g,sp1-g,sh*2,21,'x',4,WHITE)}
  // beside the tower block, with a way through to the back court
  {const[a,b]=at(44,wa+g),w=at(50,73);bpPierced(m,['bwin','bwin'],a,b,sp0+6,sp1-6,sh,2,'x',[w]);m.gable(a,b,sp0+6,sp1-6,sh*2,21,'x',5,WHITE)}
  // the end of the cross wing, and low galleries round the end court with a tiled corner pavilion at each corner
  {const[a,b]=at(ob,h);m.block('bwin',WHITE,a,b,sp0,sp1,0,sh,2);red(a,b,sp0,sp1);m.gable(a,b,sp0,sp1,sh*2,21,'x',4,WHITE);const gate=at(q.side-13,q.side+13);
   for(const[z0,z1]of[[-6,-18],[-D+18,-D+6]]){bpPierced(m,'bhigh',a,b,z0,z1,42,1,'x',[gate]);m.flat(a,b,z0,z1,42,3,WHITE)}
   const[u,v]=at(h-12,h);for(const[z0,z1]of[[-18,sp0],[sp1,-D+18]]){m.block('bhigh',WHITE,u,v,z0,z1,0,42,1);m.flat(u,v,z0,z1,42,3,WHITE);red(u,v,z0,z1)}
   const[A,Z]=at(h-26,h);for(const z of[-3,-D+29]){m.block('plain',WHITE,A,Z,z,z-26,0,50,1);red(A,Z,z,z-26);m.hip(A,Z,z,z-26,50,12,4);const c=(A+Z)/2;m.box(B_BROWN,c-5,c+5,20,38,z-26.4,z+.4);m.box(B_BROWN,A-.4,Z+.4,20,38,z-18,z-8)}}
  // front and back of the side court: a white flat-roofed gallery in front, a tiled one behind
  {const[a,b]=at(wb,oa);m.block('bhigh',WHITE,a,b,-18,-42,0,44,1);m.flat(a,b,-18,-42,44,7,WHITE);red(a,b,-18,-42);m.box('#d8d1c4',a+2,b-2,14,30,-42.6,-42,'lattice');
   m.block('bwin',WHITE,a,b,-D+24,-D+4,0,40,1);red(a,b,-D+24,-D+4);m.gable(a,b,-D+24,-D+4,40,10,'x',4,WHITE)}}
 // behind the back court, with a way out
 bpPierced(m,'bwin',-wa,wa,-D+24,-D+4,40,1,'x',[[-13,13]]);m.gable(-wa,wa,-D+24,-D+4,40,10,'x',4,WHITE);

 // the tower block: white and tall, a row of sun screens under a wide flared roof, then two smaller roofs and the clock
 {const t=44,z0=q.door,z1=-196,c=(z0+z1)/2,H=150;m.block('plain',WHITE,-t,t,z0,z1,0,H,1);red(-t,t,z0,z1);
  m.block('bsun',WHITE,-t+6,t-6,z0+.5,z1-.5,H-24,16,1,null,13);m.block('bsun',WHITE,-t-.5,t+.5,z0-8,z1+8,H-24,16,1,null,13);
  for(const z of[z0+.6,z1-.6])m.wall('bsun',WHITE,z>c?-17:17,z,z>c?17:-17,z,52,29,2,17);for(const s of[-1,1])for(const x of[30])m.box('#3a2c24',s*x-4,s*x+4,62,78,z1-.4,z0+.4);
  m.hip(-t,t,z0,z1,H,24,13);m.block('plain',WHITE,-19,19,c+19,c-19,H+10,24,1);m.block('bsun',WHITE,-19.4,19.4,c+19.4,c-19.4,H+21,10,1,null,13);m.hip(-19,19,c+19,c-19,H+34,12,8);
  const y=H+42;m.block('plain',WHITE,-9.5,9.5,c+9.5,c-9.5,y,32,1);m.box(WHITE,-11.5,11.5,y+4,y+11,c-11.5,c+11.5);m.box('#3a2c24',-3,3,y+4,y+10,c-11.8,c+11.8);for(let i=0;i<4;i++){const a=i*Math.PI/2;m.clock(Math.sin(a)*10.1,y+21.5,c+Math.cos(a)*10.1,7,a)}
  m.hip(-9.5,9.5,c+9.5,c-9.5,y+32,8,3.5);m.block('plain',WHITE,-2.6,2.6,c+2.6,c-2.6,y+37,8,1);m.cone('#8f3c26',0,c,4.4,y+45,8,4,null,.5);m.box('#4a4340',-.5,.5,y+52,y+82,c-.5,c+.5);
  // the library door, under a blue awning, with ochre-framed glass either side
  m.entry(0,{bare:1,h:37});m.doorIn=z0;m.box('#dcd3c1',-12.6,-10.2,0,36.6,z0,z0+1.6);m.box('#dcd3c1',10.2,12.6,0,36.6,z0,z0+1.6);m.box('#dcd3c1',-12.6,12.6,34.4,36.6,z0,z0+1.6);m.slope('plain','#2743c9',[[-17,38,z0+13],[17,38,z0+13],[17,46,z0+.6],[-17,46,z0+.6]]);m.box('#2743c9',-17,17,35.6,38,z0+12.6,z0+13);
  for(const s of[-1,1]){m.box('#b98a3c',s*28-8,s*28+8,8,38,z0,z0+.8);m.box('#46594f',s*28-6.6,s*28-.5,9.4,36.6,z0+.8,z0+1);m.box('#46594f',s*28+.5,s*28+6.6,9.4,36.6,z0+.8,z0+1)}}

 // the courts: paving, lawns with white kerbs, and flower beds
 m.path(-15,15,0,q.door,B_SLAB);m.path(-wa,wa,-34,-44,B_SLAB);m.path(-wa,wa,q.door+12,q.door,B_SLAB);m.path(-wa-g,wa+g,-88,-64,B_SLAB);
 for(const s of[-1,1]){const at=(a,b)=>s<0?[-b,-a]:[a,b];m.path(...at(50,73),q.door,-214,B_SLAB);const[a,b]=at(wb-2,oa-11);
  m.path(...at(wa,wb),-64,-88,B_SLAB);m.path(...at(wa,wb),-214,-238,B_SLAB);
  for(const[z0,z1]of[[-42,-103],[-177,-D+24]]){const c=(z0+z1)/2;m.box(WHITE,a,b,.3,.8,c-.6,c+.6);m.box(WHITE,(a+b)/2-.6,(a+b)/2+.6,.3,.8,z1,z0)}
  m.path(...at(q.side-13,q.side+13),-2,-20,B_SLAB);m.path(...at(q.side-13,q.side+13),-D+20,-D+2,B_SLAB);
  // steps down to the grass from the end courts
  const[u,v]=at(q.side-13,q.side+13);for(const e of[0,1])for(let i=0;i<2;i++){const y=q.lift*(2-i)/3-q.lift;e?m.box(B_SLAB,u,v,-q.lift,y,-D-7*(i+1),-D-7*i):m.box(B_SLAB,u,v,-q.lift,y,7*i,7*(i+1))}}
 for(let i=0;i<2;i++)m.box(B_SLAB,-13,13,-q.lift,q.lift*(2-i)/3-q.lift,-D-7*(i+1),-D-7*i);
 m.path(-wa,wa,-214,-238,B_SLAB);m.path(-13,13,-238,-D+2,B_SLAB);
 bpLift(m,q.lift);

 // what you bump into: the walls, but not the courts or the ways between them
 const S=m.solid=[[-44,44,q.door,-196],[-wa,-13,-D+24,-D+4],[13,wa,-D+24,-D+4]];
 for(const s of[-1,1]){const add=(a,b,z0,z1)=>S.push(s<0?[-b,-a,z0,z1]:[a,b,z0,z1]);
  add(q.arch,48,0,-34);add(48,wa,-8,-32);
  add(wa,wb,-4,way[0][1]);add(wa,wb,way[0][0],way[1][1]);add(wa,wb,way[1][0],-D+4);
  add(44,50,sp0+6,sp1-6);add(73,wa,sp0+6,sp1-6);add(wb,oa,sp0+g,sp1-g);
  add(oa-11,ob,-4,-D+4);add(wb,oa-11,-18,-42);add(wb,oa-11,-D+24,-D+4);
  add(ob,h,sp0,sp1);add(h-12,h,-3,sp0);add(h-12,h,sp1,-D+3);
  for(const[z0,z1]of[[-6,-18],[-D+18,-D+6]]){add(ob,q.side-13,z0,z1);add(q.side+13,h,z0,z1)}
  for(const z of[-3,-D+29])add(h-26,h,z,z-26)}}

/* ---------- the forecourt, car parks and fountain garden ---------- */
// b is Balme's place on the map and F the fountain. Returns a drawing like the buildings' own,
// with the trees, benches, lamps and flags that stand in it
function balmeGrounds(b,F){const fr=bpFrame(b,'s'),m=makeModel(b.w,b.h),q=BALME,L=q.lift,T=q.terrace,fz=F.y-(b.y+b.h),fx=F.x-(b.x+b.w/2),Q=q.square,h=b.w/2,O=B_OCHRE,CAP='#8f8a80';
 const G={m,fr,fz,trees:[],conifers:[],benches:[],globes:[],flags:[],shrubs:[],beds:[],pools:[]};m.frame=fr;
 const slab=(x0,x1,z0,z1,y,c)=>m.face('plain',c||B_SLAB,[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]]);
 const solid=(x0,x1,z0,z1)=>m.SOL.push({x0,x1,z0,z1});
 // the terrace, level with the library floor, inside a low ochre wall
 slab(-T.x,T.x,0,T.z,L);
 for(const s of[-1,1]){const at=(a,c)=>s<0?[-c,-a]:[a,c];let[a,c]=at(q.steps.x,T.x);
  m.box(O,a,c,0,L+7,T.z-5,T.z,'stone');m.box(CAP,a-.6,c+.6,L+7,L+8.2,T.z-5.6,T.z+.6);solid(a,c,T.z-5,T.z);
  [a,c]=at(T.x-4,T.x);m.box(O,a,c,0,L+7,0,T.z,'stone');m.box(CAP,a-.6,c+.6,L+7,L+8.2,0,T.z);solid(a,c,0,T.z);
  // cheek walls and a planted box beside the steps
  const e=T.z+q.steps.n*q.steps.d+2;[a,c]=at(q.steps.x,q.steps.x+4);m.box(O,a,c,0,L+3,T.z,e,'stone');solid(a,c,T.z,e);
  [a,c]=at(q.steps.x+4,q.steps.x+34);m.box(O,a,c,0,9,T.z,T.z+18,'stone');m.box('#4b3a2a',a+2,c-2,9,9.4,T.z+2,T.z+16);solid(a,c,T.z,T.z+18);for(let i=0;i<4;i++)G.shrubs.push([a+5+i*6.7,9,T.z+9,5,i%2?'#a03a7c':'#c65a9a'])}
 for(let i=0;i<q.steps.n;i++)m.box(i%2?'#d8bb6c':O,-q.steps.x,q.steps.x,0,L*(q.steps.n-i)/(q.steps.n+1),T.z+i*q.steps.d,T.z+(i+1)*q.steps.d,'stone');
 const post=(x,z,c1,c2,y)=>{m.box(c1,x-1.5,x+1.5,y||0,11,z-1.5,z+1.5);m.box(c2,x-1.6,x+1.6,8,10,z-1.6,z+1.6);m.SOL.push({cx:x,cz:z,r:1.5})};
 for(const x of[-42,-21,0,21,42])post(x,T.z+q.steps.n*q.steps.d+4,'#f4f1ea','#d9d3c7');   // these keep cars off the steps

 // the paved forecourt, with lawns, flags and notice boards at the sides
 const zq=fz-Q;slab(-62,62,T.z,zq,.8);
 for(let z=T.z+34;z<zq;z+=12)m.box('#a79f92',-62,62,.8,.9,z,z+.7);
 for(const s of[-1,1]){const at=(a,c)=>s<0?[-c,-a]:[a,c];G.flags.push([s*56,T.z+44]);m.SOL.push({cx:s*56,cz:T.z+44,r:1.6});
  const[a,c]=at(70,106),z=T.z+46;for(const x of[a+2,c-2]){m.box(WHITE,x-1.6,x+1.6,0,30,z-1.6,z+1.6)}m.box(WHITE,a-3,c+3,29,32,z-7,z+7);m.box('#b8392d',a-4,c+4,32,33.6,z-8,z+8);m.box('#2c3a33',a+3,c-3,10,26,z-1,z+1);m.box(WHITE,(a+c)/2-.5,(a+c)/2+.5,10,26,z-1.2,z+1.2);solid(a,c,z-1.6,z+1.6);
  G.trees.push([s*92,T.z+22,25,.8]);
  // car parks in front of the wings, on the grass level
  const[u,v]=at(T.x+8,h-6);slab(u,v,20,92,.6,'#55585c');for(let x=u+22;x<v-8;x+=30)m.box('#eceae4',x,x+1.2,.6,.75,22,54);
  for(const x of s>0?[h-60,h-12]:[])for(const z of[58,88]){m.box('#e8e8e8',x-1,x+1,0,34,z-1,z+1);m.SOL.push({cx:x,cz:z,r:1.6})}if(s>0){m.box('#1f3fc4',h-66,h-6,34,36,54,92)}}

 // the garden: a square edged in red round the fountain, four curved pools, flower beds and dark conifers
 const Z=z=>fz+z,X=x=>fx+x;slab(X(-Q),X(Q),zq,Z(Q),.8);
 for(const e of[Q-1.4,Q-22]){const t=1.4,r=(x0,x1,z0,z1)=>m.box(B_RED,X(x0),X(x1),.8,e>Q-5?2:1,Z(z0),Z(z1));
  if(e>Q-5){for(const s of[-1,1])for(const u of[-1,1]){r(u<0?-e-t:24,u<0?-24:e+t,s*e-t/2,s*e+t/2);r(s*e-t/2,s*e+t/2,u<0?-e:18,u<0?-18:e)}}
  else for(const s of[-1,1]){r(-e,e,s*e-t/2,s*e+t/2);r(s*e-t/2,s*e+t/2,-e,e)}}
 const R=q.ring,on=(a,r)=>[X(Math.sin(a)*r),Z(Math.cos(a)*r)];
 for(let k=0;k<4;k++){const c=k*Math.PI/2,A=.35,N=6,r0=R-9,r1=R+9;
  for(let i=0;i<N;i++){const a=c-A+2*A*i/N,e=c-A+2*A*(i+1)/N,P=(t,r,y)=>{const p=on(t,r);return[p[0],y,p[1]]};
   for(const[ra,rb]of[[r0,r0+2],[r1-2,r1]]){m.face('plain','#f2f2ee',[P(a,ra,8),P(a,rb,8),P(e,rb,8),P(e,ra,8)]);m.face('plain','#e8e8e2',[P(a,rb,.8),P(e,rb,.8),P(e,rb,8),P(a,rb,8)]);m.face('plain','#e8e8e2',[P(e,ra,.8),P(a,ra,.8),P(a,ra,8),P(e,ra,8)])}
   m.face('plain','#5fb4d8',[P(a,r0+2,5.4),P(a,r1-2,5.4),P(e,r1-2,5.4),P(e,r0+2,5.4)])}
  for(const s of[-1,1]){const t=c+s*A,p=(r,y,o)=>{const v=on(t+s*(o||0),r);return[v[0],y,v[1]]},f=[p(r0,.8),p(r1,.8),p(r1,8),p(r0,8)];m.face('plain','#f2f2ee',s>0?f:[...f].reverse());const f2=[p(r0,.8),p(r1,.8),p(r1,8),p(r0,8)];m.face('plain','#f2f2ee',s>0?f2.reverse():f2);
   const o=on(c+s*.5,R);m.cyl(B_RED,o[0],o[1],7,0,3.4,8);G.beds.push([o[0],o[1]]);m.SOL.push({cx:o[0],cz:o[1],r:7});G.conifers.push([o[0],o[1],24,5])}
  const mid=on(c,R);m.box('#d8d8d2',mid[0]-3,mid[0]+3,.8,7,mid[1]-3,mid[1]+3);G.pools.push(mid);
  for(const a of[-.27,-.09,.09,.27]){const o=on(c+a,R);m.SOL.push({cx:o[0],cz:o[1],r:9.4})}}
 // paths out of the square: on to the avenue, and a little way to each side
 slab(X(-24),X(24),Z(Q),Z(Q)+74,.7);for(const s of[-1,1]){const e=s*Q+s*18;slab(Math.min(X(s*Q),X(e)),Math.max(X(s*Q),X(e)),Z(-18),Z(18),.7);
  m.box(B_RED,X(s*24)-.7,X(s*24)+.7,.7,1.8,Z(Q),Z(Q)+70);
  for(let i=0;i<7;i++){const z=-84+i*21;if(Math.abs(z)<20)continue;G.conifers.push([X(s*118),Z(z),46,9]);m.SOL.push({cx:X(s*118),cz:Z(z),r:4})}
  for(const z of[-1,1]){G.globes.push([X(s*82),Z(z*82)]);m.SOL.push({cx:X(s*82),cz:Z(z*82),r:2});G.benches.push([X(s*85),Z(z*42),s>0?Math.PI:0,0])}
  for(const z of[-30,30])post(X(s*(Q+8)),Z(z),'#2438b8','#f4f1ea')}
 // the front court: white benches under two shade trees
 for(const s of[-1,1]){G.trees.push([s*48,-54,24,.75]);G.beds.push([s*26,-52,L],[s*66,-91,L]);G.benches.push([s*20,-60,s>0?Math.PI:0,L,1],[s*38,-86,Math.PI/2,L,1]);
  G.trees.push([s*157,-86,20,.7,1],[s*24,-226+20,22,.6]);G.trees.push([s*302,-62,18,.5])}
 // the shape of the ground, from map coordinates. undefined means it is ordinary grass
 const cx=b.x+b.w/2,z0=b.y+b.h,D=b.h;
 G.height=(mx2,my2)=>{const x=mx2-cx,z=my2-z0,a=Math.abs(x);
  if(a<=h&&z<=0&&z>=-D)return L;if(z>0&&z<=T.z&&a<=T.x)return L;
  if(a<=q.steps.x&&z>T.z&&z<=T.z+q.steps.n*q.steps.d)return L*(q.steps.n-Math.floor(Math.min(q.steps.n-1,(z-T.z)/q.steps.d)))/(q.steps.n+1);
  const out=z>0?z:z<-D?-D-z:-1;if(out>0&&out<=14&&(Math.abs(a-q.side)<=13||z<0&&a<=13))return L*(out<=7?2:1)/3;
  if(z>T.z&&z<=zq&&a<=62||Math.abs(x-fx)<=Q&&Math.abs(z-fz)<=Q)return .8;
  if(Math.abs(x-fx)<=24&&z>fz&&z<=fz+Q+74||Math.abs(x-fx)<=Q+18&&Math.abs(z-fz)<=18)return .7;
  if(z>=20&&z<=92&&a>=T.x+8&&a<=h-6)return .6};
 // the whole site, kept clear of wild trees and bushes
 G.rects=[{x:cx-h,y:z0,w:b.w,h:98},{x:cx+fx-126,y:z0+90,w:252,h:fz+Q-114},{x:cx+fx-98,y:z0+fz+Q-24,w:196,h:98}];
 G.has=(x,y)=>G.rects.some(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h);
 G.at=(x,z)=>fr.at(x,z);
 G.solids=m.SOL.map(s=>{if(s.r){const p=fr.at(s.cx,s.cz);return{cx:p[0],cy:p[1],r:s.r}}const p=fr.at(s.x0,s.z0),r=fr.at(s.x1,s.z1);return{x:p[0],y:p[1],w:r[0]-p[0],h:r[1]-p[1]}});
 return G}
