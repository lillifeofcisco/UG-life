// Turns the building blueprints (blueprints.js) into the 3D campus: wall finishes with
// windows, balconies and louvres, tiled and metal roofs, signs, tower clocks and doors.

/* ---------- wall finishes: 4 window bays by 4 storeys per picture ---------- */
// Each finish paints one bay of one storey, 128 x 128. glow marks the glass that lights up at night.
const FACADES={
 // the old halls: a dark timber louvred window in a white wall, with a stone sill
 louvre(g,glow){g.fillStyle='#e5dfd2';g.fillRect(26,18,76,80);g.fillStyle='#4b352a';g.fillRect(30,22,68,72);
  for(const x of[34,66]){g.fillStyle='#2b2f33';g.fillRect(x,27,28,18);g.fillStyle='#38291f';g.fillRect(x,48,28,42);g.fillStyle='#7a5d49';for(let s=0;s<9;s++)g.fillRect(x+1,49+s*4.6,26,2.4);glow(x,27,28,18)}
  g.fillStyle='#d3cbbb';g.fillRect(22,98,84,6);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(22,104,84,3)},
 // an open upper gallery: deep shade behind square white pillars and a pierced parapet
 loggia(g,glow){g.fillStyle='#3a3029';g.fillRect(0,12,128,84);const s=g.createLinearGradient(0,12,0,96);s.addColorStop(0,'rgba(0,0,0,.55)');s.addColorStop(1,'rgba(120,100,82,.35)');g.fillStyle=s;g.fillRect(0,12,128,84);
  g.fillStyle='#5b4434';g.fillRect(46,34,36,62);g.fillStyle='#77604e';g.fillRect(50,38,28,54);glow(50,38,28,30);
  g.fillStyle='#fbf8f0';g.fillRect(0,0,128,12);g.fillRect(0,0,11,128);g.fillRect(117,0,11,128);g.fillStyle='#d9d2c4';g.fillRect(11,12,4,72);
  g.fillStyle='#f4efe4';g.fillRect(0,84,128,44);g.fillStyle='#8b7d6c';for(let x=20;x<112;x+=14)g.fillRect(x,92,7,20);g.fillStyle='#d3cbbb';g.fillRect(0,82,128,4)},
 // a covered walk at ground level: square pillars with rooms in shade behind
 pillars(g,glow){g.fillStyle='#40362e';g.fillRect(0,14,128,114);const s=g.createLinearGradient(0,14,0,128);s.addColorStop(0,'rgba(0,0,0,.5)');s.addColorStop(1,'rgba(150,130,108,.4)');g.fillStyle=s;g.fillRect(0,14,128,114);
  g.fillStyle='#6b5443';g.fillRect(44,42,40,86);g.fillStyle='#8a715d';g.fillRect(48,46,32,30);glow(48,46,32,30);g.fillStyle='#fbf8f0';g.fillRect(0,0,128,14);g.fillRect(0,0,14,128);g.fillRect(114,0,14,128);g.fillStyle='#d5cdbd';g.fillRect(14,14,5,114);g.fillStyle='#8a3b28';g.fillRect(0,114,14,14);g.fillRect(114,114,14,14)},
 // long bands of windows
 ribbon(g,glow){g.fillStyle='#ddd6c8';g.fillRect(0,26,128,62);g.fillStyle='#2f3a41';g.fillRect(0,30,128,54);g.fillStyle='rgba(150,178,190,.3)';for(let s=0;s<6;s++)g.fillRect(0,33+s*9,128,3);
  g.fillStyle='#efe9dc';for(const x of[0,30,62,94,126])g.fillRect(x,30,3,54);g.fillStyle='#cfc7b6';g.fillRect(0,88,128,5);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,93,128,3);for(const x of[4,34,66,98])glow(x,31,26,52)},
 // a strip of small high windows under the eaves
 clere(g,glow){g.fillStyle='#e2dbcd';g.fillRect(8,30,112,66);g.fillStyle='#322a24';g.fillRect(14,36,100,54);g.fillStyle='#4c5a62';g.fillRect(19,41,42,44);g.fillRect(67,41,42,44);glow(19,41,42,44);glow(67,41,42,44);g.fillStyle='#322a24';g.fillRect(19,62,90,3)},
 // New N Block rooms: brown-framed glass over a blue-green lower wall
 classroom(g,glow){g.fillStyle='#2f8f8c';g.fillRect(0,88,128,40);g.fillStyle='#24706e';g.fillRect(0,86,128,3);g.fillStyle='#e8dbbd';g.fillRect(14,18,100,64);g.fillStyle='#5b3a26';g.fillRect(18,22,92,56);
  for(const x of[23,53,83]){g.fillStyle='#51656e';g.fillRect(x,27,23,46);g.fillStyle='rgba(215,230,235,.35)';for(let s=0;s<6;s++)g.fillRect(x,30+s*7.5,23,3);glow(x,27,23,46)}g.fillStyle='rgba(0,0,0,.14)';g.fillRect(14,82,100,3)},
 // hostels: a recessed balcony, then a small window, and so on along the front
 balcony(g,glow,i){if(i%2===0){g.fillStyle='#463c36';g.fillRect(10,10,108,92);const s=g.createLinearGradient(0,10,0,102);s.addColorStop(0,'rgba(0,0,0,.55)');s.addColorStop(1,'rgba(150,132,114,.25)');g.fillStyle=s;g.fillRect(10,10,108,92);
   g.fillStyle='#6f4a33';g.fillRect(26,32,30,70);g.fillStyle='#5d7078';g.fillRect(66,34,38,34);g.fillStyle='rgba(225,235,238,.4)';for(let k=0;k<5;k++)g.fillRect(66,37+k*6.4,38,2.6);glow(66,34,38,34);
   if(i%5===0){g.fillStyle=['#b8453a','#3b6ea5','#d9a53a'][i%3];g.fillRect(74,76,16,16);g.fillRect(92,78,12,13)}
   g.fillStyle='#fdfbf5';g.fillRect(10,76,108,3);g.fillRect(10,102,108,5);g.fillStyle='rgba(253,251,245,.92)';for(let x=13;x<118;x+=9)g.fillRect(x,78,3,24)}
  else{g.fillStyle='#ddd6c8';g.fillRect(32,26,64,58);g.fillStyle='#39434a';g.fillRect(36,30,56,50);g.fillStyle='rgba(205,220,228,.5)';for(let k=0;k<7;k++)g.fillRect(38,33+k*6.6,24,3);for(let k=0;k<7;k++)g.fillRect(66,33+k*6.6,24,3);glow(38,31,52,48);g.fillStyle='#cfc7b6';g.fillRect(28,84,72,5);if(i%3===1){g.fillStyle='#e9ebec';g.fillRect(44,96,34,18);g.fillStyle='#9aa1a6';g.fillRect(48,100,18,10)}}
  g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,122,128,6)},
 // the courtyard side of a hostel: an open corridor with a rail and room doors
 gallery(g,glow,i){g.fillStyle='#5a4e45';g.fillRect(0,12,128,116);const s=g.createLinearGradient(0,12,0,128);s.addColorStop(0,'rgba(0,0,0,.5)');s.addColorStop(1,'rgba(190,172,150,.35)');g.fillStyle=s;g.fillRect(0,12,128,116);
  g.fillStyle='#7d5236';g.fillRect(20,38,30,82);g.fillStyle='#5d7078';g.fillRect(66,42,42,36);glow(66,42,42,36);g.fillStyle='#fbf8f0';g.fillRect(0,0,128,12);g.fillRect(0,0,9,128);g.fillStyle='#fdfbf5';g.fillRect(0,84,128,3);g.fillRect(0,122,128,6);for(let x=14;x<128;x+=10)g.fillRect(x,86,3,38)},
 // JQB: a blank panel with a band of upright fins above it
 fins(g,glow){g.fillStyle='#e9e4d8';g.fillRect(4,72,120,50);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(4,70,120,3);g.fillStyle='#39434a';g.fillRect(6,12,116,56);glow(6,12,116,56);g.fillStyle='#fbf8f0';for(let x=6;x<122;x+=13){g.fillRect(x,10,6,60);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+6,12,3,56);g.fillStyle='#fbf8f0'}g.fillRect(0,6,128,6);g.fillRect(0,66,128,5)},
 // UGBS graduate building: a wide dark window in a white panel, grey bands at the floors and grey piers
 biz(g,glow,i){g.fillStyle='#a9adae';g.fillRect(0,110,128,18);if(i%2===0)g.fillRect(0,0,9,128);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,108,128,2);g.fillStyle='#5b5f61';g.fillRect(24,26,86,48);g.fillStyle='#262a2d';for(const x of[27,55,83])g.fillRect(x,29,24,42);
  g.fillStyle='rgba(150,165,172,.28)';g.beginPath();g.moveTo(27,29);g.lineTo(70,29);g.lineTo(40,71);g.lineTo(27,71);g.fill();glow(27,29,80,42);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(24,74,86,3)},
 // its entrance front: bronze glass in a grid of small panes
 bronze(g,glow,i){const s=g.createLinearGradient(0,0,128,128);s.addColorStop(0,'#5c5146');s.addColorStop(.5,'#3a332d');s.addColorStop(1,'#4c4339');g.fillStyle=s;g.fillRect(0,0,128,128);if(i%3===0){g.fillStyle='rgba(214,190,150,.18)';g.fillRect(4,66,120,40)}glow(6,8,116,112);g.fillStyle='#211d1a';for(const x of[0,30,62,94,124])g.fillRect(x,0,4,128);for(const y of[0,42,84,124])g.fillRect(0,y,128,4)},
 // glazed fronts
 glass(g,glow){const s=g.createLinearGradient(0,0,128,128);s.addColorStop(0,'#86adc0');s.addColorStop(.5,'#3f6478');s.addColorStop(1,'#2b4656');g.fillStyle=s;g.fillRect(0,0,128,128);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(14,0);g.lineTo(54,0);g.lineTo(16,128);g.lineTo(0,128);g.lineTo(0,46);g.fill();glow(6,8,116,112);g.fillStyle='#eef1f2';g.fillRect(0,0,5,128);g.fillRect(62,0,4,128);g.fillRect(0,0,128,5);g.fillRect(0,86,128,3)},
 // a shop front
 shop(g,glow){g.fillStyle='#c0392b';g.fillRect(0,8,128,20);g.fillStyle='#fff';g.fillRect(20,14,88,8);g.fillStyle='#33464f';g.fillRect(8,36,112,72);glow(8,36,112,72);g.fillStyle='#d9a53a';g.fillRect(16,74,20,30);g.fillStyle='#b8453a';g.fillRect(42,80,18,24);g.fillStyle='#4f9a5a';g.fillRect(66,72,16,32);g.fillStyle='#eef1f2';for(const x of[8,62,116])g.fillRect(x,36,4,72)}
};
Object.assign(FACADES,BALME_FACADES);
function facadeTextures(){const out={};
 for(const k in FACADES){const r=rngOf(k.length*97+k.charCodeAt(0)),lit=[];for(let i=0;i<16;i++)lit.push(r()<.45);const E=[];
  const map=cvTex(512,512,(g,w,h)=>{g.fillStyle='#fdfbf5';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=['#f1ece1','#ffffff','#e9e3d6'][i%3];g.fillRect(r()*w,r()*h,2,2)}
   for(let i=0;i<16;i++){const x=(i%4)*128,y=(i>>2)*128;g.save();g.beginPath();g.rect(x,y,128,128);g.clip();g.translate(x,y);FACADES[k](g,(a,b,c,d)=>E.push([lit[i],x+a,y+b,c,d]),i%4+(i>>2)*4);g.restore()}});
  const emi=cvTex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);E.forEach((e,i)=>{if(!e[0])return;g.fillStyle=i%7===3?'#cfe3ff':'#ffd38a';g.fillRect(e[1]/2,e[2]/2,e[3]/2,e[4]/2)})});
  out[k]={map,emi}}
 return out}

/* ---------- build every building ---------- */
function buildBuildings3D(){
 const buf={},fac=facadeTextures(),mats={},vc={vertexColors:true};
 const own=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rx||1,ry||rx||1);return c};
 mats.plain=lam('#ffffff',vc);mats.tile=lam('#ffffff',{map:own(TX.roofTile),vertexColors:true});mats.flat=lam('#ffffff',{map:own(TX.roofFlat),vertexColors:true});
 mats.lattice=lam('#ffffff',{map:own(TX.lattice),vertexColors:true});
 mats.metal=lam('#ffffff',{vertexColors:true,map:cvTex(128,128,(g,w,h)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x,0,2,h);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x+2,0,2,h)}})});
 mats.stone=lam('#ffffff',{vertexColors:true,map:cvTex(256,256,(g,w,h)=>{const r=rngOf(41);g.fillStyle='#b9b0a2';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<6;x++){const q=x*48+(y%2)*22,t=200+r()*55|0;g.fillStyle=`rgb(${t},${t-6},${t-18})`;g.fillRect(q+2,y*32+2,44-r()*8,28)}})});
 for(const k in fac){const m=lam('#ffffff',{map:fac[k].map,vertexColors:true,emissive:new T.Color(0xffc870),emissiveMap:fac[k].emi,emissiveIntensity:0});winMats.push(m);mats[k]=m}
 const cols=new Map(),colOf=c=>{let v=cols.get(c);if(!v){v=LIN(c);cols.set(c,v)}return v};
 const a=new T.Vector3(),b2=new T.Vector3(),nn=new T.Vector3(),signs=[];
 let base=0;const add=(f,fr)=>{const mat=mats[f.m]?f.m:'plain',q=buf[mat]||(buf[mat]={p:[],n:[],u:[],c:[]}),P=f.p.map(v=>{const w=fr.at(v[0],v[2]);return[w[0],v[1]+base,w[1]]}),c=colOf(f.c);
  a.set(P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]);b2.set(P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]);nn.crossVectors(a,b2).normalize();
  for(let i=1;i<P.length-1;i++)for(const j of[0,i,i+1]){q.p.push(...P[j]);q.n.push(nn.x,nn.y,nn.z);q.c.push(c.r,c.g,c.b);const u=f.uv?f.uv[j]:[0,0],k=FACADES[mat]?.25:1;q.u.push(u[0]*k,u[1]*k)}};
 for(const b of B){const m=blueprint(b),fr=m.frame,z0=base=b.z0;for(const f of m.F)add(f,fr);
  // doors nobody can open yet are part of the wall; the rest are hung in view3d-life.js so they can swing
  if(!m.nodoor&&!DOORS[b.k]){const d=makeModel(fr.W,fr.D);d.box(m.doorCol,m.ex-10,m.ex+10,0,m.dh,m.dz,m.dz+.8);d.box('#2b2522',m.ex-.4,m.ex+.4,0,m.dh,m.dz+.7,m.dz+1);for(const s of[-1,1])d.box('#d4b15a',m.ex+s*2.4-.6,m.ex+s*2.4+.6,15,17,m.dz+.8,m.dz+1.6);for(const f of d.F)add(f,fr)}
  for(const e of m.X){const w=fr.at(e.x,e.z);
   if(e.t==='sign')signs.push({e,fr,z0});
   else if(e.t==='clock'){const g=new T.Group();g.position.set(w[0],e.y+z0,w[1]);g.rotation.y=fr.rot+e.a;
    const f=new T.Mesh(new T.CylinderGeometry(e.r,e.r,.8,24),new T.MeshBasicMaterial({color:LIN('#fbf7ea')}));f.rotation.x=Math.PI/2;g.add(f);
    for(const[l,k,z]of[[e.r*.82,'m',.9],[e.r*.56,'h',.7]]){const pv=new T.Group();pv.position.z=z;const h=new T.Mesh(G3.box,new T.MeshBasicMaterial({color:0x111111}));h.scale.set(.9,l,.5);h.position.y=l/2;pv.add(h);g.add(pv);clockHands.push({pv,k,ax:'z',sg:-1})}scene.add(g)}
   else if(e.t==='cross'){const g=new T.Group();for(const[x,y]of[[14,4],[4,14]]){const c=new T.Mesh(G3.box,new T.MeshBasicMaterial({color:LIN('#d63031')}));c.scale.set(x,y,4);g.add(c)}g.position.set(w[0],e.y+z0,w[1]);g.userData.spin=1;scene.add(g);V3a.push(g)}}
  const s=textSprite(b.s,b.w>150?1:.8),q=m.frame.at(0,m.labelZ||-Math.min(m.frame.D/2,14));s.position.set(q[0],z0+(m.labelY||m.top)+18,q[1]);scene.add(s);labelS.push(s)}
 for(const f of BGROUND.m.F)add(f,BGROUND.fr); // the steps, car parks and garden in front of Balme
 for(const k in buf){const q=buf[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));
  const o=new T.Mesh(g,mats[k]);o.castShadow=o.receiveShadow=true;o.name='buildings-'+k;scene.add(o)}
 // all the lettering on one picture, two signs to a row
 {const N=Math.ceil(signs.length/2),RH=64,c=document.createElement('canvas');c.width=2048;c.height=Math.max(64,T.MathUtils.ceilPowerOfTwo(N*RH));const g=c.getContext('2d'),p=[],n=[],u=[];
  signs.forEach(({e,fr,z0},i)=>{const x=(i%2)*1024,y=(i>>1)*RH,s=Math.min(1024/e.w,RH/e.h),pw=e.w*s,ph=e.h*s;if(e.bg){g.fillStyle=e.bg;g.fillRect(x,y,pw,ph)}
   g.fillStyle=e.fg;g.textAlign='center';g.textBaseline='middle';g.font=`900 ${ph*.8}px Nunito,Arial,sans-serif`;g.fillText(e.s,x+pw/2,y+ph*.54,pw*.96);
   const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const w=fr.at(e.x+a*e.w/2,e.z);return{v:[w[0],z0+e.y+b*e.h/2,w[1]],t:[(x+(a+1)/2*pw)/c.width,1-(y+(1-b)/2*ph)/c.height]}});
   for(const j of[0,1,2,0,2,3]){p.push(...q[j].v);u.push(...q[j].t);n.push(fr.dx,0,fr.dy)}});
  const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;try{tx.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy())}catch(e){}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  const s=new T.Mesh(o,new T.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.12,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));s.name='building-signs';scene.add(s)}
}
