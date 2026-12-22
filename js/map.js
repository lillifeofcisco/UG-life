// The campus map: roads, buildings, open areas, doors, trees, street lamps and collisions.
// To move a building or a road, edit ROADS or BD here.

/* ---------- from the real campus to the game map ---------- */
// E and N are metres east and north of 5.6516 N, 0.1870 W (just south of Balme Library), read off Google Maps, OpenStreetMap
// and satellite pictures. geo turns them into map px, .674 px to a metre. The game's Balme Library and its quadrangle are
// bigger than the real ones, so the block they stand in (Dubois Road to Cruise O'Brien Road, J. B. Danquah Avenue to J.K.M. Hodasi Road)
// is stretched to fit, and the far north is squeezed a little to stay on the map. North, south, east and west of each other never change.
// dx, dy: map px a building is moved aside where the game's version would not fit beside its neighbour or the road.
const geoLine=(v,L)=>{let i=1;while(i<L.length-1&&v>L[i][0])i++;const[a,p]=L[i-1],[b,q]=L[i];return p+(v-a)/(b-a)*(q-p)};
const GEO_E=[[-1100,-55.4],[-93,623.3],[86,820],[1400,1705.6]],GEO_N=[[-2000,1853],[-105,576],[184,285],[322,192],[1400,-427]];
const geo=(E,N,dx=0,dy=0)=>[+(geoLine(E,GEO_E)+dx).toFixed(1),+(geoLine(N,GEO_N)+dy).toFixed(1)];

/* ---------- roads (traced from the real campus) ---------- */
// dual: two carriageways with a planted strip between them. gate: the same, wide enough to go round the gatehouse
const RWD={hw:104,main:76,st:60,dual:100,gate:190},MED={dual:7,gate:30};
// the Legon Hill ring road goes right round Commonwealth Hall and its gardens: a long oval with squared-off ends
const RING={x:85,y:580,rx:305,ry:200,n:24};
const ring=[];for(let i=0;i<RING.n;i++){const a=i/RING.n*Math.PI*2,q=v=>Math.sign(v)*Math.pow(Math.abs(v),1/1.3);ring.push([+(RING.x+RING.rx*q(Math.cos(a))).toFixed(1),+(RING.y+RING.ry*q(Math.sin(a))).toFixed(1)])}
// a road given in the hill's own units (see hill.js): x along the line up the hill, u to the side of it
const hillPt=(x,u)=>[x/K-OX,(HY+u)/K-OY];
// the small turning circle between Legon Hall and Akuafo Hall
const TURN=geo(6,-222);
const ROADS=[
 {n:'N4 Legon Road',k:'hw',p:[geo(1034,1403),geo(983,1215),geo(978,1193),geo(923,914),geo(860,700),geo(806,579),geo(715,229),geo(750,-105),geo(829,-386),geo(906,-740),geo(963,-1029),geo(997,-1204),geo(1049,-1507),geo(1116,-2010)]},
 {n:'J. B. Danquah Avenue',k:'main',p:[ring[0],geo(-370,-105)]},
 {n:'J. B. Danquah Avenue',k:'dual',p:[geo(-370,-105),geo(-231,-105),geo(-93,-105),geo(-3.5,-105),geo(86,-105),geo(225,-105),geo(499,-105),geo(621,-105)]},
 {n:'J. B. Danquah Avenue',k:'gate',p:[geo(621,-105),geo(750,-105)]},
 {n:'Legon Hill',k:'st',p:[...ring,ring[0]]},
 {n:'J.K.M. Hodasi Road',k:'st',p:[ring[21],geo(-404,52),geo(-389,98),geo(-363,136),geo(-327,168),geo(-263,184),geo(-231,184),geo(-93,184),geo(-3.5,184),geo(86,184),geo(225,184),geo(499,184)]},
 {n:'Volta Road',k:'st',p:[geo(-231,322),geo(-231,184),geo(-231,-105)]},
 {n:'Legon Road',k:'st',p:[geo(-231,-105),geo(-231,-378),geo(-231,-542),geo(-231,-871),[480,1160],[400,1268],geo(-531,-1275)]},
 // round Ephraim Amu Circle and out to the West Gate
 {n:'Legon Road',k:'st',p:[geo(-531,-1275),geo(-774,-1200),geo(-917,-1174),geo(-1067,-1125),geo(-1159,-1098),geo(-1330,-1098)]},
 {n:'W. E. B. Du Bois Road',k:'st',p:[geo(-93,184),geo(-93,-105)]},
 {n:"Cruise O'Brien Road",k:'st',p:[geo(86,184),geo(86,-105)]},
 {n:'Botanical Gardens Road',k:'st',p:[geo(-1,876),geo(2,594),geo(62,457),geo(124,322)]},
 {n:'Nsia Road',k:'st',p:[geo(225,322),geo(225,184),geo(225,-105)]},
 {n:'Akuafo Road',k:'st',p:[geo(225,-105),geo(225,-376),geo(225,-542),geo(225,-685),geo(225,-791),geo(330,-1119),geo(367,-1223),geo(388,-1286)]},
 {n:'Ebenezer Laing Road',k:'st',p:[geo(-231,322),geo(-3.5,322),geo(124,322),geo(225,322)]},
 {n:'Annie Jiagge Road',k:'st',p:[geo(491,1403),geo(491,1193),geo(481,962),geo(487,579),geo(498,417),geo(499,184),geo(499,-105)]},
 {n:'E. A. Boateng Road',k:'st',p:[geo(499,-105),geo(498,-270),geo(478,-335),geo(420,-370),geo(225,-376),geo(110,-376),geo(110,-542)]},
 {n:'Pentagon link',k:'st',p:[geo(487,579),geo(806,579)]},
 {n:'Evandy link',k:'st',p:[geo(491,1193),geo(978,1193)]},
 {n:'Farm road',k:'st',p:[[-20,-119],geo(-1,876),geo(150,876)]},
 {n:'Osu Road',k:'st',p:[geo(621,88),geo(621,-105)]},
 {n:'La Road',k:'st',p:[geo(621,-105),geo(616,-303),geo(548,-402),geo(448,-504),geo(321,-627),geo(225,-685)]},
 {n:'Mensah Sarbah Crescent',k:'st',p:[geo(-231,-542),geo(-113,-542),geo(110,-542),geo(225,-542)]},
 {n:'Mensah Sarbah Crescent',k:'st',p:[geo(-84,-702),geo(119,-702),geo(225,-685)]},
 {n:'Valco Link',k:'st',p:[geo(-84,-702),geo(-84,-871)]},
 {n:'La Road',k:'st',p:[geo(-231,-871),geo(-84,-871),geo(119,-871),geo(170,-862),geo(225,-791)]},
 {n:'Jubilee Drive',k:'st',p:[geo(119,-871),geo(128,-1033),geo(198,-1153),geo(265,-1331),geo(290,-1416)]},
 // past the roundabout and the swimming pool to the N4
 {n:'Jubilee Drive',k:'st',p:[geo(265,-1331),geo(388,-1286),geo(437,-1269),geo(553,-1222),geo(670,-1204),geo(997,-1204)]},
 // up to the car park in front of Commonwealth Hall, and round the Great Hall. Quiet: no through traffic
 {n:'Commonwealth Drive',k:'st',quiet:1,p:[ring[6],hillPt(560,600),hillPt(560,460)]},
 {n:'Great Hall Drive',k:'st',quiet:1,p:[ring[11],hillPt(-900,262),hillPt(-1300,262)]},
 {n:'Great Hall Drive',k:'st',quiet:1,p:[ring[13],hillPt(-900,-262),hillPt(-1300,-262)]},
 // Volta Road carries on past Ebenezer Laing Road and bends in front of the New N Block
 {n:'N Block Road',k:'st',p:[geo(-231,322),geo(-231,399),geo(-205,447),geo(62,457)]},
 // to the gate of the UGBS Graduate Campus and on to the edge of the map. Quiet: no through traffic
 {n:'IPS Road',k:'st',quiet:1,p:[geo(923,908),geo(1400,908)]},
 // west along the front of the Diaspora halls
 {n:'Jubilee Link',k:'st',p:[geo(290,-1416),geo(196,-1481),geo(156,-1509),geo(-90,-1647),geo(-151,-1681),geo(-264,-1748)]},
 // the streets between each pair of Diaspora halls, where their front doors are. Quiet: they stop at the last car park
 {n:'Diaspora Street East',k:'st',quiet:1,p:[geo(196,-1481),geo(196,-1735)]},
 {n:'Diaspora Street West',k:'st',quiet:1,p:[geo(-90,-1647),geo(-90,-1905)]},
 // south from the Balme circle to a small turning circle, then west and down the west side of the Athletic Oval
 {n:'Oval Road',k:'dual',p:[geo(-3.5,-105),TURN]},
 {n:'Oval Road',k:'st',p:[TURN,[681,672],[681,716],[640,733],[611,747],geo(-105,-378),geo(-106,-482),geo(-113,-542)]},
 {n:'Oval Link',k:'st',p:[geo(-231,-378),geo(-105,-378)]},
 // from the quadrangle fountain north to Ebenezer Laing Road
 {n:'N Block Avenue',k:'dual',p:[geo(-3.5,190),geo(-3.5,322)]},
 {n:'N Block Avenue',k:'st',p:[geo(-3.5,184),geo(-3.5,190)]},
 // behind Law, Computer Science and ISSER
 {n:'ISSER Road',k:'st',p:[geo(498,417),geo(485,366),geo(409,368),geo(322,368),geo(240,366),geo(225,322)]},
 // the loop inside Pent. Quiet: residents only
 {n:'Pent Loop',k:'st',quiet:1,p:[geo(557,579),geo(609,605),geo(609,692)]},
 // south-east from Jubilee Circle, past the swimming pool. Quiet: we have only seen the first stretch of it
 {n:'Akilagpa Sawyerr Road',k:'st',quiet:1,p:[geo(388,-1286),[1027,1412],[1030,1474],[1062,1508],geo(560,-1560),geo(700,-1690),geo(826,-1775)]},
];
const roads=ROADS.map(r=>({n:r.n,k:r.k,quiet:!!r.quiet,w:RWD[r.k],pts:r.p.map(([x,y])=>mp(x,y)),loop:r.n==='Legon Hill'}));
// Roundabouts. at: map px, the same point the roads meet at. i: the island, r: the line traffic drives, o: the outer kerb (game units).
// Traffic goes round to the right (anticlockwise from above): see trafficRing in vehicles.js
const ROUND=[
 {k:'volta',n:'',at:geo(-231,-105),i:18},{k:'balme',n:'Balme Circle',at:geo(-3.5,-105),i:30,statue:1},{k:'akuafo',n:'',at:geo(225,-105),i:18},{k:'jiagge',n:'',at:geo(499,-105),i:18},
 {k:'abass',n:'Mekki Abass Circle',at:geo(621,-105),i:26},{k:'n4',n:'',at:geo(750,-105),i:46},{k:'turn',n:'',at:TURN,i:18},
 {k:'jubilee',n:'Jubilee Circle',at:geo(388,-1286),i:58,mast:1},{k:'amu',n:'Ephraim Amu Circle',at:geo(-531,-1275),i:96},
].map(o=>({...o,...mp(...o.at),r:o.i+23,o:o.i+46}));
const segs=[];roads.forEach(r=>{for(let i=0;i<r.pts.length-1;i++)segs.push({a:r.pts[i],b:r.pts[i+1],w:r.w,r})});
// the planted strips down the middle of the dual roads, cut wherever another road joins
const MEDIANS=[];
{const joins=(p,s)=>segs.some(q=>q!==s&&q.r!==s.r&&segDist(p.x,p.y,q)<q.w/2-1);
 for(const s of segs){const h=MED[s.r.k];if(!h)continue;const l=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),gap=p=>{const c=ROUND.find(c=>Math.hypot(c.x-p.x,c.y-p.y)<3);return c?c.o+h:joins(p,s)?46:0},a=gap(s.a),b=l-gap(s.b);
  if(b-a>20)MEDIANS.push({a:{x:s.a.x+(s.b.x-s.a.x)*a/l,y:s.a.y+(s.b.y-s.a.y)*a/l},b:{x:s.a.x+(s.b.x-s.a.x)*b/l,y:s.a.y+(s.b.y-s.a.y)*b/l},h,w:2*h})}}
// on a planted strip or the island of a roundabout: kerbed ground with road all round it
const onIsland=(x,y)=>ROUND.some(c=>Math.hypot(c.x-x,c.y-y)<c.i)||MEDIANS.some(m=>segDist(x,y,m)<m.h);
const SG=200,sgrid=new Map();
[...segs,...ROUND.map(c=>({a:c,b:c,w:2*c.o}))].forEach(s=>{const e=s.w/2+64,x0=Math.min(s.a.x,s.b.x)-e,x1=Math.max(s.a.x,s.b.x)+e,y0=Math.min(s.a.y,s.b.y)-e,y1=Math.max(s.a.y,s.b.y)+e;
 for(let gx=Math.floor(x0/SG);gx<=Math.floor(x1/SG);gx++)for(let gy=Math.floor(y0/SG);gy<=Math.floor(y1/SG);gy++){const k=gx*1000+gy;if(!sgrid.has(k))sgrid.set(k,[]);sgrid.get(k).push(s)}});
function segDist(px,py,s){const ax=s.a.x,ay=s.a.y,dx=s.b.x-ax,dy=s.b.y-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
function nearestRoad(px,py){let best=null,bd=1e9;for(const s of segs){const ax=s.a.x,ay=s.a.y,dx=s.b.x-ax,dy=s.b.y-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);const qx=ax+dx*t,qy=ay+dy*t,d=Math.hypot(px-qx,py-qy)-s.w/2;if(d<bd){bd=d;best={x:qx,y:qy,s,d}}}return best}
const onRoad=(x,y,pad=0)=>{if(x<WX||y<0)return false;const L=sgrid.get(Math.floor(x/SG)*1000+Math.floor(y/SG));if(!L)return false;for(const s of L)if(segDist(x,y,s)<s.w/2+pad)return pad>0||!onIsland(x,y);return false};
const roadPaths=roads.map(r=>{const p=new Path2D();r.pts.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));return p});

/* ---------- buildings, at their real spots ---------- */
// key, name, short label, centre x, centre y, w, h (map px), colour, type, 3D height
// (the shape of each building is its blueprint, in blueprints.js)
const BD=[
 // the three on Legon Hill stand on the levels laid out in hill.js
 ['registry','University Registry','Registry',-272.5,580,70,95,'#e4ddcb','admin',45],
 ['greatHall','Great Hall','Great Hall',-398.75,580,92.5,100,'#efe6d0','great',55],
 ['commonwealth','Commonwealth Hall','Commonwealth Hall',-53.75,580,282.5,330,'#d98c3f','hall',70],
 ['pharmacy','School of Pharmacy','Pharmacy',...geo(-252,263,-23,0),40,24,'#cfd8dc','dept',40],
 ['nursing','School of Nursing and Midwifery','Nursing',...geo(-342,212,-7,0),40,24,'#b0c4de','dept',40],
 ['volta','Volta Hall','Volta Hall',...geo(-300,0),56,70,'#c4674a','hall',65],
 ['cedi','CEDI Conference Hall','CEDI',...geo(-140,-4),36,28,'#d8c070','dept',35],
 ['balme','Balme Library','Balme Library',...geo(-3.5,35,0,-8),172,70,'#e6d9b8','lib',60],
 ['bookshop','University of Ghana Bookshop','Bookshop',...geo(38,-53,-.8,0),19,48,'#5b83c6','dept',30],
 ['econ','Department of Economics','Economics',...geo(-45,-54,.7,-1),19,48,'#e0a458','dept',38],
 ['ugcs','UG Computing Systems','UGCS',...geo(-118,65,-22,0),44,30,'#9fb8c8','dept',35],
 ['nblock','New N Block','New N Block',...geo(-106,482,0,-14),70,34,'#c9b28f','dept',50],
 // the Business School: the older block west of the Balme quadrangle, and the graduate campus over the N4
 ['ugbs','University of Ghana Business School','UG Business School',...geo(-156,133),47,70,'#dfe3ea','dept',50],
 ['ugbsgrad','UGBS Graduate Campus','UGBS Graduate Campus',...geo(1040,789,1,27),110,160,'#e8e6e2','dept',70],
 ['psych','Department of Psychology','Psychology',...geo(29,386,-15,0),40,22,'#a3c4a8','dept',35],
 ['polsci','Department of Political Science','Political Science',...geo(67,361,-10,-3),44,16,'#c8a2c8','dept',35],
 ['isser','ISSER','ISSER',...geo(285,310),50,30,'#b7a48a','dept',40],
 ['compsci','Department of Computer Science','Computer Science',...geo(354,321,5,-2),46,20,'#8fb0c6','dept',38],
 ['law','School of Law','School of Law',...geo(425,288,9,-3),52,24,'#9c6b4e','dept',42],
 ['maths','Department of Mathematics','Mathematics',...geo(281,256,2,0),52,22,'#7fa37a','dept',40],
 ['stats','Department of Statistics','Statistics',...geo(323,266,27,17),48,22,'#b996cf','dept',40],
 ['humanities','College of Humanities','Humanities',...geo(548,241,6,0),50,28,'#d4a373','dept',45],
 ['homesci','Department of Home Science','Home Science',...geo(284,132),44,24,'#e8c1a0','dept',32],
 ['cia','Legon Centre for International Affairs','Intl Affairs',...geo(300,62),48,30,'#a0b4c8','dept',35],
 ['geog','Department of Geography','Geography',...geo(410,-69,0,-8),46,28,'#8bbf9f','dept',35],
 ['jqb','JQB (Jones-Quartey Building)','JQB',...geo(557,78,5,0),56,48,'#f0b37e','dept',50],
 ['pent','Pent Hostel','Pent Hostel',...geo(546,738),46,120,'#6f97c0','hall',85],
 ['au','African Union Hall','African Union Hall',...geo(671,741),44,50,'#5d8aa8','hall',80],
 ['evandy','Evandy Hostel','Evandy',...geo(578,1262,23,0),46,40,'#e09a3a','hall',70],
 ['bani','Bani Hostel','Bani',...geo(775,1289),46,40,'#c97b63','hall',70],
 ['empire','Empire Hostel','Empire',...geo(528,909,8,0),40,28,'#8e7cc3','hall',55],
 ['hospital','University Hospital','UG Hospital',...geo(985,28),54,54,'#eeeeea','clinic',50],
 ['police','Legon Police Station','Police',...geo(817,-68),40,26,'#2e4a7d','police',35],
 ['mall','Legon City Mall','Legon Mall',...geo(906,203),70,50,'#d0d4dc','mall',45],
 ['fuel','Fuel station','Fuel',...geo(748,627,-4,0),40,22,'#f1c40f','fuel',20],
 ['language','Language Centre','Language Centre',...geo(-277,-192,-5,0),46,30,'#c7b7a3','dept',35],
 ['legon','Legon Hall','Legon Hall',...geo(-115,-246),118,72,'#b8573f','hall',70],
 ['akuafo','Akuafo Hall','Akuafo Hall',...geo(108,-243),42,110,'#d4a017','hall',70],
 ['medical','Students Medical Examination Centre','Medical Centre',...geo(-60,-507,0,-1),44,22,'#f5f5f5','clinic',30],
 ['sarbah','Mensah Sarbah Hall','Mensah Sarbah Hall',...geo(-5,-630),118,66,'#7b9e5b','hall',70],
 ['vikings','Vikings Hostel','Vikings',...geo(150,-798,-6,0),50,28,'#6c8ebf','hall',45],
 ['basic','University Basic School','Basic School',...geo(-90,-1006),56,36,'#e6b85c','school',30],
 ['ecobank','Ecobank Legon','Ecobank',...geo(234,-1001,0,-18),28,40,'#1f6aa5','bank',30],
 ['mosque','Legon Mosque','Mosque',...geo(255,-1125,0,2),28,28,'#f7f3e8','mosque',30],
 ['jubilee','Jubilee Hall','Jubilee Hall',...geo(88,-1230),56,80,'#4a90a4','hall',75],
 ['ish','International Students Hostel','ISH',...geo(206,-1308,-13,0),48,64,'#a56cc1','hall',75],
 // the four Diaspora halls, side by side south of Jubilee Hall, with a garden between Sey and Kwapong
 ['limann','Dr Hilla Limann Hall','Limann Hall',...geo(260,-1563,0,12),56,117,'#b5553a','hall',90],
 ['kwapong','Alexander Kwapong Hall','Kwapong Hall',...geo(133,-1630,0,14),56,117,'#b5553a','hall',90],
 ['sey','Elizabeth Frances Sey Hall','Sey Hall',...geo(-45,-1725,0,14),56,117,'#b5553a','hall',90],
 ['aka','Jean Nelson Aka Hall','Aka Hall',...geo(-162,-1808,0,12),56,117,'#b5553a','hall',90],
 ['guest','University Guest Centre','Guest Centre',...geo(-337,-738),46,30,'#c5e0dc','dept',30],
 ['bush','Bush Canteen','Bush Canteen',...geo(769,-663),70,46,'#3f8f5a','canteen',22],
 ['ias','Institute of African Studies','African Studies',...geo(565,-53,2,0),50,30,'#c56b3a','dept',38],
 ['agric','Faculty of Agriculture','Agriculture',...geo(357,-159),50,28,'#9bbf6a','dept',35],
];
const B=BD.map(([k,n,s,cx,cy,w,h,c,t,h3])=>({k,n,s,x:mx(cx-w/2),y:my(cy-h/2),w:w*K,h:h*K,c,t,h3:Math.round(h3*1.7)}));
const BK={};B.forEach(b=>BK[b.k]=b);
// each building's blueprint, and what of it you can bump into
B.forEach(b=>{const m=blueprint(b),s=bpSolids(b,m);b.h3=Math.round(m.top);b.walls=s.walls;b.posts=s.extra;
 // z0: the height of the ground at the front door, which the drawing's heights are measured from
 const f=m.frame.at(m.ex,8);b.z0=landH(f[0],f[1])});
// the fountain in the quadrangle behind Balme, and all of the library's grounds (balme.js)
const FOUNT={...mp(...geo(-3.5,146,0,7.2)),r:24},BGROUND=balmeGrounds(BK.balme,FOUNT);
// open areas: k, label, centre x, centre y, w, h (map px), kind
const ZD=[
 ['oval','Athletic Oval',...geo(-7,-376,8,0),62,112,'track'],
 ['stadium','Legon Sports Stadium',...geo(766,-1390),150,96,'stadium'],
 ['pool','Swimming pool',...geo(507,-1311,16,37),125,62.5,'pool'],
 ['rugby','Rugby Stadium',...geo(443,-730),64,40,'field'],
 ['market','Night Market',...geo(155,-1053,32,0),46,46,'market'],
 ['tennis','Tennis Club',267,345,50,30,'court'],
 ['court','Basketball court',...geo(511,1280,22,-3),40,28,'court'],
 ['greenA','',...geo(-180,-575,13,19),40,60,'field'],
 ['greenB','',...geo(-160,-780),34,56,'field'],
 ['nania','',...geo(532,-625),50,40,'field'],
 ['bushyard','',...geo(769,-700,0,27),80,40,'yard'],
 ['quad','Diaspora Quadrangle',...geo(50,-1660,0,14),72,104,'garden'],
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
 const bg=BGROUND.height(x,y);if(bg!==undefined&&(bg<0||bg>=.8))return bg;
 if(bg===undefined&&onRoad(x,y))return 1.3;
 // the campus footway is paved above whatever it crosses
 if(typeof campusPath!=='undefined'){let d=Infinity;
  for(let i=1;i<campusPath.length;i++)d=Math.min(d,segDist(x,y,{a:campusPath[i-1],b:campusPath[i]}));
  if(d<=15)return .8;if(d<=17)return .63;
 }
 if(bg!==undefined)return bg;
 if(onRoad(x,y,9))return onIsland(x,y)?2.6:.7;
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
P.market={x:ZK.market.x-22,y:ZK.market.y+ZK.market.h/2,n:'Night Market'};
P.stadium={...mp(...geo(766,-1390)),n:'Legon Sports Stadium'};
P.gate={...mp(1206,605),n:'Main Gate'};
P.oval={...mp(...geo(-7,-376,8,0)),n:'Athletic Oval'};
const S={gate:{...mp(1132,583),n:'Main Gate stop'},bush:{...mp(1352,952),n:'Bush Canteen stop'},market:{...mp(860.5,1215),n:'Night Market stop'},balme:{...mp(762,583),n:'Balme stop'}};
const shelters=[[1132,597],[1340,952],[834,1212],[762,597]].map(([x,y])=>({x:mx(x)-20,y:my(y)-7,w:40,h:14}));

const solids=[];
B.forEach(b=>solids.push(...b.walls,...b.posts));solids.push(...hillSolids);
const stalls=[];const FOOD=['Waakye','Kelewele','Indomie','Banku','Sobolo','Fried rice','Kenkey','Chofi','Bofrot','Hausa koko'];
{const z=ZK.market;for(let r=0;r<2;r++)for(let c=0;c<3;c++){const s={x:z.x+10+c*40,y:z.y+10+r*44,w:30,h:22,n:FOOD[(r*3+c)%FOOD.length],c:['#e74c3c','#f39c12','#27ae60','#2980b9','#8e44ad'][(r+c)%5]};stalls.push(s);solids.push(s)}
 const y=ZK.bushyard;for(let c=0;c<4;c++){const s={x:y.x+8+c*38,y:y.y+30,w:28,h:20,n:FOOD[(c+6)%FOOD.length],c:['#e67e22','#16a085','#c0392b','#2980b9'][c]};stalls.push(s);solids.push(s)}}
const stands=[];{const z=ZK.stadium;stands.push({x:z.x+z.w*.18,y:z.y-4,w:z.w*.64,h:22},{x:z.x+z.w*.18,y:z.y+z.h-18,w:z.w*.64,h:22});stands.forEach(s=>solids.push(s))}
// the South Gate on Jubilee Drive, by the stadium: a long white building over the road, with a wide middle opening for cars,
// two narrow side openings for people, and a wing on each side
const GATE=(()=>{const c=mp(...geo(700,-1204));let rw=60,bd=1e9;for(const s of segs){const d=segDist(c.x,c.y,s);if(d<bd){bd=d;rw=s.w}}
 const half=92,inner=Math.min(half-24,rw/2+22),D=36,WL=88;return{x:c.x,z:c.y,half,inner,D,WL,rw}})();
// the Main Gate on the avenue: the gatehouse stands on an island and traffic passes both sides of it. East of it is
// the garden with its long pool, up to the N4; low tiled ranges stand across the road on each side
const MAINGATE=(()=>{const m=MEDIANS.find(m=>m.h===MED.gate),x=m.a.x+30,z=m.a.y;return{x,z,D:34,half:26,x1:m.b.x,pool:{x0:x+44,x1:m.b.x-16,h:9},ranges:[-1,1].map(s=>({x:x-24,y:s<0?z-196:z+160,w:112,h:36}))}})();
solids.push({x:MAINGATE.x-17,y:MAINGATE.z-26,w:34,h:52,gate:1},{x:MAINGATE.pool.x0,y:MAINGATE.z-9,w:MAINGATE.pool.x1-MAINGATE.pool.x0,h:18,gate:1},...MAINGATE.ranges);
// the West Gate: a white canopy on columns over the two lanes, at the far end of Legon Road
const WESTGATE=(()=>{const c=mp(...geo(-1235,-1098));return{x:c.x,z:c.y,D:44,half:58}})();
for(const s of[-1,1])for(const f of[-1,1])solids.push({cx:WESTGATE.x+f*16,cy:WESTGATE.z+s*46,r:4});
// islands: a kerb no car gets over. People can walk on to them
for(const c of ROUND)solids.push({cx:c.x,cy:c.y,r:c.i,car:1});
for(const c of ROUND)if(c.statue)solids.push({x:c.x-9,y:c.y-9,w:18,h:18});else if(c.mast)solids.push({cx:c.x,cy:c.y,r:4});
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
{const avoid=[...B,...Z,...BGROUND.rects,...shelters,...stands,{x:POOL.x-POOL.deck,y:POOL.y-POOL.deck,w:POOL.w+2*POOL.deck,h:POOL.h+2*POOL.deck},...MAINGATE.ranges,{x:GATE.x-GATE.D/2-30,y:GATE.z-GATE.half-GATE.WL-30,w:GATE.D+60,h:2*(GATE.half+GATE.WL)+60},...HZ.map(z=>({x:z.x0,y:z.y0,w:z.x1-z.x0,h:z.y1-z.y0}))];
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
 for(let j=1;j<=n;j++){const t=j/(n+1),sd=(j+i)%2?1:-1,off=s.w/2+12,x=s.a.x+dx*t-dy/l*off*sd,y=s.a.y+dy*t+dx/l*off*sd;if(!onRoad(x,y,4)&&!onIsland(x,y)&&free(x,y,6)&&!(Math.abs(x-GATE.x)<GATE.D/2+16&&Math.abs(y-GATE.z)<GATE.half+GATE.WL+16))lamps.push({x,y})}});
const marketLights=[];{const z=ZK.market;for(let x=z.x+10;x<z.x+z.w;x+=30)marketLights.push({x,y:z.y+z.h/2});const y=ZK.bushyard;for(let x=y.x+10;x<y.x+y.w;x+=30)marketLights.push({x,y:y.y+y.h/2})}

