// The campus map: roads, buildings, open areas, doors, trees, street lamps and collisions.
// To move a building or a road, edit ROADS or BD here.

/* ---------- roads (traced from the real campus) ---------- */
const RWD={hw:104,main:76,st:60};
// the Legon Hill ring road goes right round Commonwealth Hall and its gardens: a long oval with squared-off ends
const RING={x:85,y:580,rx:305,ry:200,n:24};
const ring=[];for(let i=0;i<RING.n;i++){const a=i/RING.n*Math.PI*2,q=v=>Math.sign(v)*Math.pow(Math.abs(v),1/1.3);ring.push([+(RING.x+RING.rx*q(Math.cos(a))).toFixed(1),+(RING.y+RING.ry*q(Math.sin(a))).toFixed(1)])}
// a road given in the hill's own units (see hill.js): x along the line up the hill, u to the side of it
const hillPt=(x,u)=>[x/K-OX,(HY+u)/K-OY];
const ROADS=[
 {n:'N4 Legon Road',k:'hw',p:[[1355,-430],[1329,-319],[1255,0],[1245,100],[1225,300],[1205,578],[1240,669],[1300,1069],[1330,1304],[1352,1480],[1372,1640]]},
 {n:'J. B. Danquah Avenue',k:'main',p:[ring[0],[530,577],[686,576],[745,576],[838,575],[1020,574],[1105,572],[1205,578]]},
 {n:'Legon Hill',k:'st',p:[...ring,ring[0]]},
 {n:'J.K.M. Hodasi Road',k:'st',p:[ring[21],[418,445],[530,376],[745,376],[838,376],[1020,376]]},
 {n:'Volta Road',k:'st',p:[[530,285],[530,376],[530,577]]},
 {n:'Barimah Road',k:'st',p:[[530,577],[530,862],[530,1082],[480,1160],[330,1260],[240,1300]]},
 {n:"Cruise O'Brien Road",k:'st',p:[[745,376],[745,576]]},
 {n:'Botanical Gardens Road',k:'st',p:[[685,-119],[688,100],[722,180],[780,240],[838,285],[838,376],[838,575],[838,862],[838,971],[838,1082],[870,1200],[930,1330],[945,1359]]},
 {n:'Ebenezer Laing Road',k:'st',p:[[530,285],[686,285],[838,285]]},
 {n:'Annie Jiagge Road',k:'st',p:[[1017,-430],[1017,-319],[1018,130],[1020,376],[1020,574],[1020,700]]},
 {n:'Pentagon link',k:'st',p:[[1018,130],[1245,100]]},
 {n:'Evandy link',k:'st',p:[[1017,-319],[1329,-319]]},
 {n:'Farm road',k:'st',p:[[-20,-119],[685,-119],[790,-119]]},
 {n:'Osu Road',k:'st',p:[[1105,480],[1105,572]]},
 {n:'La Road',k:'st',p:[[1105,572],[1100,700],[1000,840],[838,971]]},
 {n:'Mensah Sarbah Crescent',k:'st',p:[[530,862],[770,862],[838,862]]},
 {n:'Mensah Sarbah Crescent',k:'st',p:[[630,971],[770,971],[838,971]]},
 {n:'Valco Link',k:'st',p:[[630,971],[630,1082]]},
 {n:'Noguchi Link',k:'st',p:[[530,1082],[630,1082],[770,1082],[838,1082]]},
 {n:'Agyei Barimah Crescent',k:'st',p:[[745,576],[752,770],[770,862]]},
 {n:'Jubilee Drive',k:'st',p:[[770,862],[770,971],[770,1082],[765,1270],[810,1330],[945,1359]]},
 {n:'Academic Freedom Road',k:'st',p:[[945,1359],[1100,1320],[1330,1304]]},
 // up to the car park in front of Commonwealth Hall, and round the Great Hall. Quiet: no through traffic
 {n:'Commonwealth Drive',k:'st',quiet:1,p:[ring[6],hillPt(560,600),hillPt(560,460)]},
 {n:'Great Hall Drive',k:'st',quiet:1,p:[ring[11],hillPt(-900,262),hillPt(-1300,262)]},
 {n:'Great Hall Drive',k:'st',quiet:1,p:[ring[13],hillPt(-900,-262),hillPt(-1300,-262)]},
 // Volta Road carries on past Ebenezer Laing Road and bends in front of the New N Block
 {n:'N Block Road',k:'st',p:[[530,285],[530,214],[552,188],[722,180]]},
 // to the gate of the UGBS Graduate Campus and on to the edge of the map. Quiet: no through traffic
 {n:'IPS Road',k:'st',quiet:1,p:[[1309.7,-236],[1560,-236]]},
 // south to the Diaspora halls, then west along their front
 {n:'Jubilee Drive',k:'st',p:[[810,1330],[838,1432]]},
 {n:'Jubilee Link',k:'st',p:[[838,1432],[616,1432],[380,1432]]},
];
const roads=ROADS.map(r=>({n:r.n,k:r.k,quiet:!!r.quiet,w:RWD[r.k],pts:r.p.map(([x,y])=>mp(x,y)),loop:r.n==='Legon Hill'}));
const segs=[];roads.forEach(r=>{for(let i=0;i<r.pts.length-1;i++)segs.push({a:r.pts[i],b:r.pts[i+1],w:r.w,r})});
const SG=200,sgrid=new Map();
segs.forEach(s=>{const e=s.w/2+64,x0=Math.min(s.a.x,s.b.x)-e,x1=Math.max(s.a.x,s.b.x)+e,y0=Math.min(s.a.y,s.b.y)-e,y1=Math.max(s.a.y,s.b.y)+e;
 for(let gx=Math.floor(x0/SG);gx<=Math.floor(x1/SG);gx++)for(let gy=Math.floor(y0/SG);gy<=Math.floor(y1/SG);gy++){const k=gx*1000+gy;if(!sgrid.has(k))sgrid.set(k,[]);sgrid.get(k).push(s)}});
function segDist(px,py,s){const ax=s.a.x,ay=s.a.y,dx=s.b.x-ax,dy=s.b.y-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function nearestRoad(px,py){let best=null,bd=1e9;for(const s of segs){const ax=s.a.x,ay=s.a.y,dx=s.b.x-ax,dy=s.b.y-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);const qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(px-qx,py-qy)-s.w/2;if(d<bd){bd=d;best={x:qx,y:qy,s,d}}}return best}
const onRoad=(x,y,pad=0)=>{if(x<WX||y<0)return false;const L=sgrid.get(Math.floor(x/SG)*1000+Math.floor(y/SG));if(!L)return false;for(const s of L)if(segDist(x,y,s)<s.w/2+pad)return true;return false};
const roadPaths=roads.map(r=>{const p=new Path2D();r.pts.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));return p});

/* ---------- buildings, at their real spots ---------- */
// key, name, short label, centre x, centre y, w, h (map px), colour, type, 3D height
// (the shape of each building is its blueprint, in blueprints.js)
const BD=[
 // the three on Legon Hill stand on the levels laid out in hill.js
 ['registry','University Registry','Registry',-272.5,580,70,95,'#e4ddcb','admin',45],
 ['greatHall','Great Hall','Great Hall',-398.75,580,92.5,100,'#efe6d0','great',55],
 ['commonwealth','Commonwealth Hall','Commonwealth Hall',-53.75,580,282.5,330,'#d98c3f','hall',70],
 ['pharmacy','School of Pharmacy','Pharmacy',490,318,40,24,'#cfd8dc','dept',40],
 ['nursing','School of Nursing and Midwifery','Nursing',452,345,40,24,'#b0c4de','dept',40],
 ['volta','Volta Hall','Volta Hall',480,485,56,70,'#c4674a','hall',65],
 ['cedi','CEDI Conference Hall','CEDI',492,540,36,28,'#d8c070','dept',35],
 ['balme','Balme Library','Balme Library',646,427,172,70,'#e6d9b8','lib',60],
 ['bookshop','University of Ghana Bookshop','Bookshop',690.5,526,19,48,'#5b83c6','dept',30],
 ['econ','Department of Economics','Economics',601.5,526,19,48,'#e0a458','dept',38],
 ['ugcs','UG Computing Systems','UGCS',792,500,44,30,'#9fb8c8','dept',35],
 ['nblock','New N Block','New N Block',617,150,70,34,'#c9b28f','dept',50],
 // the Business School: the older block west of the Balme quadrangle, and the graduate campus over the N4
 ['ugbs','University of Ghana Business School','UG Business School',565,331,47,70,'#dfe3ea','dept',50],
 ['ugbsgrad','UGBS Graduate Campus','UGBS Graduate Campus',1380,-144,110,160,'#e8e6e2','dept',70],
 ['psych','Department of Psychology','Psychology',690,226,40,22,'#a3c4a8','dept',35],
 ['polsci','Department of Political Science','Political Science',715,253,44,16,'#c8a2c8','dept',35],
 ['isser','ISSER','ISSER',877,205,50,30,'#b7a48a','dept',40],
 ['compsci','Department of Computer Science','Computer Science',895,262,46,20,'#8fb0c6','dept',38],
 ['law','School of Law','School of Law',965,292,52,24,'#9c6b4e','dept',42],
 ['maths','Department of Mathematics','Mathematics',965,328,52,22,'#7fa37a','dept',40],
 ['stats','Department of Statistics','Statistics',898,326,48,22,'#b996cf','dept',40],
 ['humanities','College of Humanities','Humanities',1062,326,50,28,'#d4a373','dept',45],
 ['homesci','Department of Home Science','Home Science',880,415,44,24,'#e8c1a0','dept',32],
 ['cia','Legon Centre for International Affairs','Intl Affairs',912,470,48,30,'#a0b4c8','dept',35],
 ['geog','Department of Geography','Geography',962,530,46,28,'#8bbf9f','dept',35],
 ['jqb','JQB (Jones-Quartey Building)','JQB',1065,440,56,48,'#f0b37e','dept',50],
 ['pent','Pent Hostel','Pent Hostel',1080,12,46,120,'#6f97c0','hall',85],
 ['au','African Union Hall','African Union Hall',1150,-20,44,50,'#5d8aa8','hall',80],
 ['evandy','Evandy Hostel','Evandy',1090,-362,46,40,'#e09a3a','hall',70],
 ['bani','Bani Hostel','Bani',1225,-362,46,40,'#c97b63','hall',70],
 ['empire','Empire Hostel','Empire',1062,-120,40,28,'#8e7cc3','hall',55],
 ['hospital','University Hospital','UG Hospital',1330,515,54,54,'#eeeeea','clinic',50],
 ['police','Legon Police Station','Police',1278,618,40,26,'#2e4a7d','police',35],
 ['mall','Legon City Mall','Legon Mall',1340,360,70,50,'#d0d4dc','mall',45],
 ['fuel','Fuel station','Fuel',1300,58,40,22,'#f1c40f','fuel',20],
 ['language','Language Centre','Language Centre',455,625,46,30,'#c7b7a3','dept',35],
 ['legon','Legon Hall','Legon Hall',610,642,118,72,'#b8573f','hall',70],
 ['akuafo','Akuafo Hall','Akuafo Hall',800,662,42,110,'#d4a017','hall',70],
 ['medical','Students Medical Examination Centre','Medical Centre',660,826,44,22,'#f5f5f5','clinic',30],
 ['sarbah','Mensah Sarbah Hall','Mensah Sarbah Hall',690,916,118,66,'#7b9e5b','hall',70],
 ['vikings','Vikings Hostel','Vikings',715,1030,50,28,'#6c8ebf','hall',45],
 ['basic','University Basic School','Basic School',682,1140,56,36,'#e6b85c','school',30],
 ['ecobank','Ecobank Legon','Ecobank',815,1150,28,40,'#1f6aa5','bank',30],
 ['mosque','Legon Mosque','Mosque',852,1290,28,28,'#f7f3e8','mosque',30],
 ['jubilee','Jubilee Hall','Jubilee Hall',737,1346,56,80,'#4a90a4','hall',75],
 ['ish','International Students Hostel','ISH',662,1338,48,64,'#a56cc1','hall',75],
 // the four Diaspora halls, side by side south of Jubilee Hall, with a garden between Sey and Kwapong
 ['limann','Dr Hilla Limann Hall','Limann Hall',800,1515,56,117,'#b5553a','hall',90],
 ['kwapong','Alexander Kwapong Hall','Kwapong Hall',694,1515,56,117,'#b5553a','hall',90],
 ['sey','Elizabeth Frances Sey Hall','Sey Hall',539,1515,56,117,'#b5553a','hall',90],
 ['aka','Jean Nelson Aka Hall','Aka Hall',433,1515,56,117,'#b5553a','hall',90],
 ['guest','University Guest Centre','Guest Centre',450,985,46,30,'#c5e0dc','dept',30],
 ['bush','Bush Canteen','Bush Canteen',1118,778,70,46,'#3f8f5a','canteen',22],
 ['ias','Institute of African Studies','African Studies',1152,640,50,30,'#c56b3a','dept',38],
 ['agric','Faculty of Agriculture','Agriculture',950,690,50,28,'#9bbf6a','dept',35],
];
const B=BD.map(([k,n,s,cx,cy,w,h,c,t,h3])=>({k,n,s,x:mx(cx-w/2),y:my(cy-h/2),w:w*K,h:h*K,c,t,h3:Math.round(h3*1.7)}));
const BK={};B.forEach(b=>BK[b.k]=b);
// each building's blueprint, and what of it you can bump into
B.forEach(b=>{const m=blueprint(b),s=bpSolids(b,m);b.h3=Math.round(m.top);b.walls=s.walls;b.posts=s.extra;
 // z0: the height of the ground at the front door, which the drawing's heights are measured from
 const f=m.frame.at(m.ex,8);b.z0=landH(f[0],f[1])});
// the fountain in the quadrangle behind Balme, and all of the library's grounds (balme.js)
const FOUNT={...mp(646,330.5),r:24},BGROUND=balmeGrounds(BK.balme,FOUNT);
// open areas: k, label, centre x, centre y, w, h (map px), kind
const ZD=[
 ['oval','Athletic Oval',612,738,118,62,'track'],
 ['stadium','Legon Sports Stadium',1185,1425,150,96,'stadium'],
 ['pool','Swimming pool',1027.5,1416.25,125,62.5,'pool'],
 ['rugby','Rugby Stadium',985,995,64,40,'field'],
 ['market','Night Market',718,1225,66,46,'market'],
 ['tennis','Tennis Club',272.5,345,50,30,'court'],
 ['court','Basketball court',1100,-262,40,28,'court'],
 ['greenA','',575,916,40,60,'field'],
 ['greenB','',586,1026,34,56,'field'],
 ['nania','',1062,905,50,40,'field'],
 ['bushyard','',1115,830,80,40,'yard'],
 ['quad','Diaspora Quadrangle',616.5,1512,72,104,'garden'],
];
const Z=ZD.map(([k,n,cx,cy,w,h,t])=>({k,n,x:mx(cx-w/2),y:my(cy-h/2),w:w*K,h:h*K,t}));
const ZK={};Z.forEach(z=>ZK[z.k]=z);
// the swimming pool, to the scale of the people (20 units to a metre): 25 m by 12.5 m of water inside a tiled deck.
// Steps lead down into the shallow west end (1.2 m deep); the floor then slopes to 2.7 m under the diving end in the east
const POOL=(()=>{const z=ZK.pool;return{x:z.x,y:z.y,w:z.w,h:z.h,x2:z.x+z.w,y2:z.y+z.h,cx:z.x+z.w/2,cy:z.y+z.h/2,deck:60,top:1.3,water:-2.4,shallow:24,deep:54,slope0:.35,slope1:.62,steps:5,stepD:9,stepH:4.9,stepHalf:40}})();
function inPool(x,y,m){m=m||0;return x>=POOL.x-m&&x<=POOL.x2+m&&y>=POOL.y-m&&y<=POOL.y2+m}
// how deep the water is at a point in the pool, and the height of the tiles under it
function poolDepthAt(x,y){const q=POOL,u=clamp((x-q.x)/q.w,0,1),d=q.shallow+(q.deep-q.shallow)*clamp((u-q.slope0)/(q.slope1-q.slope0),0,1);
 if(Math.abs(y-q.cy)<=q.stepHalf){const i=Math.floor((x-q.x)/q.stepD);if(i<q.steps)return Math.min(d,q.water-(q.top-(Math.max(0,i)+1)*q.stepH))}return d}
function poolFloorAt(x,y){return POOL.water-poolDepthAt(x,y)}
// what you stand on: the land itself (hill.js) and whatever is laid on it
function surfaceHeightAt(x,y){return landH(x,y)+surfaceTrim(x,y)}
function surfaceTrim(x,y){
 if(inPool(x,y,POOL.deck))return inPool(x,y)?poolFloorAt(x,y):POOL.top;
 const bg=BGROUND.height(x,y);if(bg!==undefined)return bg;
 if(onRoad(x,y))return 1.3;if(onRoad(x,y,9))return .7;
 // the campus footway is paved above whatever it crosses
 if(typeof campusPath!=='undefined'){let d=Infinity;
  for(let i=1;i<campusPath.length;i++)d=Math.min(d,segDist(x,y,{a:campusPath[i-1],b:campusPath[i]}));
  if(d<=15)return .8;if(d<=17)return .63;
 }
 for(const z of Z){
  if(z.t==='track'&&x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h){
   return x>=z.x+18&&x<=z.x+z.w-18&&y>=z.y+18&&y<=z.y+z.h-18?1.7:1.3}
  if(z.t==='stadium'){
   const dx=x-(z.x+z.w/2),dy=y-(z.y+z.h/2),outer=dx*dx/(z.w*z.w/4)+dy*dy/(z.h*z.h/4);
   if(outer<=1){const inner=dx*dx/((z.w/2-26)**2)+dy*dy/((z.h/2-26)**2);return inner<=1?1.7:1.3}
  }
  if(['field','market','yard','court','garden'].includes(z.t)&&x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h)return 1.4;
 }
 return 0
}

// doors: P is where you stand in front of each building's entrance (m.stand is how far back from the front of the plot it is), dx,dy points away from the wall
const P={};
B.forEach(b=>{const m=blueprint(b),f=m.frame,q=f.at(m.ex,(m.stand||0)+16);P[b.k]={x:q[0],y:q[1],n:b.n,dx:f.dx,dy:f.dy}});
P.market={...mp(758,1225),n:'Night Market'};
P.stadium={...mp(1185,1425),n:'Legon Sports Stadium'};
P.gate={...mp(1150,573),n:'Main Gate'};
P.oval={...mp(612,738),n:'Athletic Oval'};
const S={gate:{...mp(1100,582),n:'Main Gate stop'},bush:{...mp(1092,690),n:'Bush Canteen stop'},market:{...mp(776,1190),n:'Night Market stop'},balme:{...mp(660,584),n:'Balme stop'}};
const shelters=[[1100,596],[1080,690],[790,1190],[660,598]].map(([x,y])=>({x:mx(x)-20,y:my(y)-7,w:40,h:14}));

const solids=[];
B.forEach(b=>solids.push(...b.walls,...b.posts));solids.push(...hillSolids);
const stalls=[];const FOOD=['Waakye','Kelewele','Indomie','Banku','Sobolo','Fried rice','Kenkey','Chofi','Bofrot','Hausa koko'];
{const z=ZK.market;for(let r=0;r<2;r++)for(let c=0;c<3;c++){const s={x:z.x+10+c*40,y:z.y+10+r*44,w:30,h:22,n:FOOD[(r*3+c)%FOOD.length],c:['#e74c3c','#f39c12','#27ae60','#2980b9','#8e44ad'][(r+c)%5]};stalls.push(s);solids.push(s)}
 const y=ZK.bushyard;for(let c=0;c<4;c++){const s={x:y.x+8+c*38,y:y.y+30,w:28,h:20,n:FOOD[(c+6)%FOOD.length],c:['#e67e22','#16a085','#c0392b','#2980b9'][c]};stalls.push(s);solids.push(s)}}
const stands=[];{const z=ZK.stadium;stands.push({x:z.x+z.w*.18,y:z.y-4,w:z.w*.64,h:22},{x:z.x+z.w*.18,y:z.y+z.h-18,w:z.w*.64,h:22});stands.forEach(s=>solids.push(s))}
// the main gate: a long white building over the road, with a wide middle opening for cars,
// two narrow side openings for people, and a wing on each side (built from a photo of the real gate)
const GATE=(()=>{const c=mp(1160,573);let rw=60,bd=1e9;for(const s of segs){const d=segDist(c.x,c.y,s);if(d<bd){bd=d;rw=s.w}}
 const half=92,inner=Math.min(half-24,rw/2+22),D=36,WL=88;return{x:c.x,z:c.y,half,inner,D,WL,rw}})();
const pillars=[-GATE.half,-GATE.inner,GATE.inner,GATE.half].map(o=>({x:GATE.x-GATE.D/2,y:GATE.z+o-5,w:GATE.D,h:10,gate:1}));pillars.forEach(p=>solids.push(p));
const gateWings=[-1,1].map(s=>({x:GATE.x-GATE.D/2,y:s<0?GATE.z-GATE.half-GATE.WL:GATE.z+GATE.half+5,w:GATE.D,h:GATE.WL-5,gate:1}));gateWings.forEach(w=>solids.push(w));
// the pool itself keeps everyone out except a swimmer (see collide), and the furniture on its deck
const poolSide=(()=>{const q=POOL,L={blocks:[],chair:{x:q.cx-60,y:q.y-34,r:8},loungers:[],table:[]};
 for(let i=0;i<6;i++)L.blocks.push({x:q.x2+5,y:q.y+(i+.5)*q.h/6-6,w:15,h:12});
 for(let i=0;i<7;i++)L.loungers.push({x:q.x+70+i*58+(i>3?26:0),y:q.y2+24,w:14,h:34});
 return L})();
solids.push({x:POOL.x,y:POOL.y,w:POOL.w,h:POOL.h,pool:1},...poolSide.blocks,...poolSide.loungers,{cx:poolSide.chair.x,cy:poolSide.chair.y,r:poolSide.chair.r});
solids.push({cx:FOUNT.x,cy:FOUNT.y,r:FOUNT.r},...BGROUND.solids);

const keep=[...Object.values(P),...Object.values(S)];
const trees=[];
// fan palms in front of the gate, as in the photo
for(const s of[-1,1])for(const o of[GATE.half+26,GATE.half+70]){const x=GATE.x+52,y=GATE.z+s*o;if(!onRoad(x,y,14))trees.push({cx:x,cy:y,r:10,s:18,palm:true,h:.55+(o>GATE.half+40?.2:0)})}
for(const t of HTREES)trees.push({cx:t.x,cy:t.y,r:t.palm?5:8,s:t.s,palm:!!t.palm,h:t.h,hill:1,own:t.own});
for(const[x,z,s,h,palm]of BGROUND.trees){const q=BGROUND.at(x,z);trees.push({cx:q[0],cy:q[1],r:5,s,palm:!!palm,h,tall:palm?0:16})}
for(const b of B){const m=blueprint(b);for(const[x,z,s,h]of m.trees||[]){const q=m.frame.at(x,z);trees.push({cx:q[0],cy:q[1],r:5,s,palm:false,h,tall:0})}}
{const avoid=[...B,...Z,...BGROUND.rects,...shelters,...stands,{x:POOL.x-POOL.deck,y:POOL.y-POOL.deck,w:POOL.w+2*POOL.deck,h:POOL.h+2*POOL.deck},{x:GATE.x-GATE.D/2-30,y:GATE.z-GATE.half-GATE.WL-30,w:GATE.D+60,h:2*(GATE.half+GATE.WL)+60},...HZ.map(z=>({x:z.x0,y:z.y0,w:z.x1-z.x0,h:z.y1-z.y0}))];
 for(let i=0;i<40000&&trees.length<1500+HTREES.length;i++){const x=R(30,W-30),y=R(30,H-30),s=R(16,26);
  if(avoid.some(a=>x>=a.x-s-14&&x<=a.x+a.w+s+14&&y>=a.y-s-14&&y<=a.y+a.h+s+14))continue;
  if(onRoad(x,y,s+14))continue;
  if(keep.some(p=>Math.hypot(p.x-x,p.y-y)<80))continue;
  if(Math.hypot(x-FOUNT.x,y-FOUNT.y)<60)continue;
  if(trees.some(t=>Math.hypot(t.cx-x,t.cy-y)<s+t.s+10))continue;
  trees.push({cx:x,cy:y,r:10,s,palm:rnd()<.3,h:rnd()});}
 // the wooded sides of Legon Hill: bigger trees, close together, thinning out at the edges
 for(let i=0,n=0;i<30000&&n<620;i++){const x=R(WX+30,20),y=R(1500,6700),s=R(20,36);
  if(rnd()>1-Math.max(0,Math.abs(y-HY)-1500)/1300)continue;
  if(avoid.some(a=>x>=a.x-s-14&&x<=a.x+a.w+s+14&&y>=a.y-s-14&&y<=a.y+a.h+s+14))continue;
  if(onRoad(x,y,s+16))continue;
  if(trees.some(t=>Math.hypot(t.cx-x,t.cy-y)<(s+t.s)*.8+8))continue;
  trees.push({cx:x,cy:y,r:10,s,palm:rnd()<.06,h:rnd()});n++}}
trees.forEach(t=>solids.push(t));

const G=200,grid=new Map();
solids.forEach((s,i)=>{s.id=i;s.q=0;const b=s.r?{x:s.cx-s.r,y:s.cy-s.r,w:2*s.r,h:2*s.r}:s;
 for(let gx=Math.floor(b.x/G);gx<=Math.floor((b.x+b.w)/G);gx++)for(let gy=Math.floor(b.y/G);gy<=Math.floor((b.y+b.h)/G);gy++){const k=gx*1000+gy;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s)}});
let qs=0;
function collide(o,r,test){let hit=0;qs++;const ox=o.x,oy=o.y;
 for(let gx=Math.floor((o.x-r)/G);gx<=Math.floor((o.x+r)/G);gx++)for(let gy=Math.floor((o.y-r)/G);gy<=Math.floor((o.y+r)/G);gy++){
  const L=grid.get(gx*1000+gy);if(!L)continue;
  for(const s of L){if(s.q===qs||s.pool&&o.wet||s.car&&!o.car)continue;s.q=qs;
   if(s.r){const dx=o.x-s.cx,dy=o.y-s.cy,d=Math.hypot(dx,dy),m=r+s.r;if(d<m){hit++;if(d>.001){o.x+=dx/d*(m-d);o.y+=dy/d*(m-d)}else o.x+=m}}
   else{const px=clamp(o.x,s.x,s.x+s.w),py=clamp(o.y,s.y,s.y+s.h),dx=o.x-px,dy=o.y-py,d=Math.hypot(dx,dy);
    if(d<r){hit++;if(d>.001){o.x+=dx/d*(r-d);o.y+=dy/d*(r-d)}else{const l=o.x-s.x,ri=s.x+s.w-o.x,t=o.y-s.y,bo=s.y+s.h-o.y,m=Math.min(l,ri,t,bo);
     if(m===l)o.x=s.x-r;else if(m===ri)o.x=s.x+s.w+r;else if(m===t)o.y=s.y-r;else o.y=s.y+s.h+r}}}}}
 if(o.x<WX+r){o.x=WX+r;hit++}if(o.x>W-r){o.x=W-r;hit++}if(o.y<r){o.y=r;hit++}if(o.y>H-r){o.y=H-r;hit++}
 if(test){o.x=ox;o.y=oy}
 return hit}
const free=(x,y,r)=>!collide({x,y},r,true);

const lamps=[];
segs.forEach((s,i)=>{const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l=Math.hypot(dx,dy);if(l<1)return;const n=Math.floor(l/260);
 for(let j=1;j<=n;j++){const t=j/(n+1),sd=(j+i)%2?1:-1,off=s.w/2+12,x=s.a.x+dx*t-dy/l*off*sd,y=s.a.y+dy*t+dx/l*off*sd;if(!onRoad(x,y,4)&&free(x,y,6)&&!(Math.abs(x-GATE.x)<GATE.D/2+16&&Math.abs(y-GATE.z)<GATE.half+GATE.WL+16))lamps.push({x,y})}});
const marketLights=[];{const z=ZK.market;for(let x=z.x+10;x<z.x+z.w;x+=30)marketLights.push({x,y:z.y+z.h/2});const y=ZK.bushyard;for(let x=y.x+10;x<y.x+y.w;x+=30)marketLights.push({x,y:y.y+y.h/2})}

