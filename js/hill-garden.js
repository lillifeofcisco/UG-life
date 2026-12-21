// The gardens on Legon Hill: where the fountains, low walls, planters, hedges, benches and trees
// stand. Uses the levels in js/hill.js; drawn in 3D by js/hill-garden3d.js.
//
// Places are given as x (west is up the hill) and u (to the side of the hill's line, south is +),
// heights in the same units as landH.

// trees planted by hand: {x, y, s: crown size, palm, h: 0 to 1}. map.js adds them to the campus trees.
// own: hill-garden3d.js draws it, not the campus tree code. kind: spread, dome, royal or young (a slim palm)
const HTREES=[];
// blocks: {m: what it's made of, x0,x1,u0,u1, y0,y1, c: tint}. Drawn in 3D, and from above on the flat map
const HGB=[];
// everything else that's planted or placed
const HGP={shrubs:[],cones:[],cypress:[],benches:[],poles:[],lamps:[],water:[],jets:[],pots:[],arches:[],lines:[]};
const hgSolid=(x0,x1,u0,u1)=>hillSolids.push({x:x0,y:HY+u0,w:x1-x0,h:u1-u0});
const hgRound=(x,u,r)=>hillSolids.push({cx:x,cy:HY+u,r});
// one block, and the same thing on both sides of the line
function hgBox(m,x0,x1,u0,u1,y0,y1,o){const b=Object.assign({m,x0,x1,u0:Math.min(u0,u1),u1:Math.max(u0,u1),y0,y1},o||{});HGB.push(b);if(b.solid)hgSolid(b.x0,b.x1,b.u0,b.u1);return b}
const hgBoth=f=>{f(1);f(-1)};
// a red stone wall with a white coping. The top of the coping is at y
function hgWall(x0,x1,u0,u1,y0,y,o){hgBox('stone',x0,x1,u0,u1,y0,y-3,o);hgBox('cope',x0-1.3,x1+1.3,Math.min(u0,u1)-1.3,Math.max(u0,u1)+1.3,y-3,y)}
// a raised bed: stone sides, white coping all round, soil or grass inside
function hgBed(x0,x1,u0,u1,y0,y,o){const a=Math.min(u0,u1),b=Math.max(u0,u1),w=5,fill=o&&o.fill||'dry';
 hgBox('stone',x0,x1,a,b,y0,y-3);hgSolid(x0,x1,a,b);
 hgBox('cope',x0-1.3,x1+1.3,a-1.3,a+w,y-3,y);hgBox('cope',x0-1.3,x1+1.3,b-w,b+1.3,y-3,y);hgBox('cope',x0-1.3,x0+w,a+w,b-w,y-3,y);hgBox('cope',x1-w,x1+1.3,a+w,b-w,y-3,y);hgBox(fill,x0+w,x1-w,a+w,b-w,y-3,y-1.4)}
// clipped hedge
const hgHedge=(x0,x1,u0,u1,y0,h,o)=>hgBox('hedge',x0,x1,u0,u1,y0-1,y0+h,Object.assign({solid:1},o||{}));
// shrubs scattered over a patch. k: green, yellow, red (in flower), agave
const hgR=(()=>{let q=4711;return(a,b)=>{q=(q*16807)%2147483647;return a+(q-1)/2147483646*(b-a)}})();
function hgShrubs(k,n,x0,x1,u0,u1,s0,s1,y){for(let i=0;i<n;i++){const x=hgR(x0,x1),u=hgR(u0,u1),s=hgR(s0,s1);HGP.shrubs.push({x,u,y:y===undefined?landH(x,HY+u):y,s,k,a:hgR(0,6.28)})}}
function hgTree(kind,x,u,s,h){const palm=kind==='royal'||kind==='young';HTREES.push({x,y:HY+u,s,palm,h:h===undefined?.5:h,own:1,kind})}

/* ---------- the foot: fountain, flower beds and the first flight ---------- */
const HFOUNT={x:1500,u:0,r:62};
hgBox('pave',1594,1607,-70,70,-1,1.12,{flat:1}); // closes the gap between the plaza and the kerb where the avenue meets the ring road
{const F=HFOUNT;HGP.water.push({x:F.x,u:0,r:F.r-10,n:8,y:7});HGP.jets.push({x:F.x,u:0,y:8,v:34,n:70,s:3.4});hgRound(F.x,0,F.r+1);
 // flower beds between the fountain and the steps, leaving the middle open
 hgBoth(s=>{hgSolid(1407,1436,s>0?60:-150,s>0?150:-60);hgSolid(1436,1458,s>0?86:-150,s>0?150:-86);
  hgBox('soil',1407,1436,s*60,s*150,0,2.4);hgBox('soil',1436,1458,s*86,s*150,0,2.4);
  for(let i=0;i<46;i++){const u=hgR(64,147),x=hgR(1411,u<90?1431:1453);HGP.shrubs.push({x,u:s*u,y:2,s:hgR(8,13.5),k:hgR(0,1)<.72?'red':'green',a:hgR(0,6)})}});
 // on the road side of the fountain
 hgBox('soil',1522,1574,-168,-112,0,2.4,{solid:1});hgShrubs('red',15,1527,1569,-162,-118,8,13,2);hgShrubs('green',5,1527,1569,-162,-118,8,12,2);
 hgBox('soil',1430,1492,132,170,0,2.4,{solid:1});hgShrubs('red',12,1436,1487,137,165,8,12,2);hgShrubs('green',5,1436,1487,137,165,8,12,2);
 // raised beds each side of the first flight, their fronts in line with the bottom step
 hgBoth(s=>{hgBed(1338,1407,s*150,s*236,-3,34);hgShrubs(s>0?'red':'green',5,1348,1398,s>0?165:-226,s>0?226:-165,9,14,32);hgShrubs('green',5,1348,1398,s>0?165:-226,s>0?226:-165,8,15,32);
  // low walls curving round the plaza, a step lower
  const R1=206,a0=1.09,a1=s>0?1.42:1.86,n=s>0?5:11;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,y=i<n*.45?21:16,p=q=>[F.x-Math.cos(q)*R1,s*Math.sin(q)*R1*1.05];
   HGP.arches.push({arc:1,a:p(a),b:p(b),w:8,y0:-3,y});const m=p((a+b)/2),L=Math.hypot(p(b)[0]-p(a)[0],p(b)[1]-p(a)[1]);for(let k=-1;k<=1;k++){const t=(a+b)/2+(b-a)*k/3;hgRound(...p(t),Math.max(5,L/6))}}});
 // the landing above it has low walls at its ends
 hgBoth(s=>hgWall(1288,1338,s*199,s*206,20,40,{solid:1}));
 for(const[x,u,h]of[[1421,104,.62],[1424,-112,.7],[1557,-150,.95],[1462,152,.85],[1368,-206,.5],[1366,212,.55],[1545,-126,.35]])hgTree('young',x,u,20,h)}

/* ---------- the climb: eight terraces between two flights of stairs ---------- */
for(let i=0;i<8;i++){const X=1285-50*i,h=42+11*i;
 // stone face, a little proud of the terrace, with the coping standing above the grass
 hgBox('stone',X-5,X+2.5,-65,65,h-14,h+1);hgBox('cope',X-5.5,X+3.8,-66.3,66.3,h+1,h+4);hgSolid(X-5,X+3,-65,65);
 hgBoth(s=>{hgBox('stone',X-50,X,s*58.5,s*65,h-14,h+1);hgBox('cope',X-46.2,X-5.5,s*57.5,s*66.3,h+1,h+4);
  hgTree('young',X-13,s*47,20,.2+((i*37+(s>0?11:0))%23)/40);
  // outer walls: a raised bed beside each length of stairs, one step up at a time
  const w=[50,40,54,38,48,42,52,40][(i+(s>0?0:3))%8],y=h+5;hgBed(X-50,X,s*130,s*(130+w),h-34,y);
  const a=s>0?137:-(123+w),b=s>0?123+w:-137;hgShrubs(i%3===1?'red':'green',2,X-42,X-8,a,b,8,13,y-1.5);hgShrubs(i%2?'yellow':'green',2,X-42,X-8,a,b,9,15,y-1.5)});
 // grass on the terrace, thin and dry in the sun
 hgBox('dry',X-50,X-5,-58.5,58.5,h-1,h+.5,{flat:1})}
hgBoth(s=>hgSolid(885,1285,s>0?58.5:-65,s>0?65:-58.5));

/* ---------- the upper landing ---------- */
hgBoth(s=>{
 // the ends of the landing, with a way out onto the lawns
 hgWall(826,846,s*206,s*213,96,130,{solid:1});hgWall(878,885,s*(s>0?176:172),s*213,96,130,{solid:1});
 // planters between the middle flight and the side ones: a stone block, a lower one in front, and a clipped bush in a white tub
 hgBox('cope',822,827,s*48.7,s*93.3,143,146.5);hgBox('cope',765,822,s*48.7,s*54,143,146.5);hgBox('cope',765,822,s*88,s*93.3,143,146.5);hgBox('pave',766,822,s*54,s*88,142,143.6,{flat:1});
 hgSolid(767,828,s>0?49.5:-92.5,s>0?92.5:-49.5);
 hgBox('stone',825,827.5,s*49.4,s*92.6,116,143);
 hgBed(827,846,s*50,s*92,116,131,{fill:'soil'});hgShrubs('green',5,831,842,s>0?56:-86,s>0?86:-56,4,6.5,130);
 HGP.pots.push({x:795,u:s*71,y:143.6,w:27,h:11});HGP.cones.push({x:795,u:s*71,y:154,r:12.5,h:33});
 // walls of the banks beside the side flights
 hgWall(822,828,s*130,s*210,113,148,{solid:1});hgWall(767,822,s*130.5,s*136,113,148,{solid:1});
 hgShrubs('green',4,775,815,s>0?146:-200,s>0?200:-146,9,15);hgShrubs('yellow',3,775,815,s>0?146:-200,s>0?200:-146,8,13);
 hgBox('dry',767,821,s*137,s*209,142,143.6,{flat:1})});

/* ---------- the garden under the stone wall ---------- */
{const G=143,edge=(x0,x1,u0,u1)=>hgBox('terra',x0,x1,u0,u1,G-1,G+2.6);
 // paving: along the top of the stairs, up both sides to the wall, and in front of the niches
 hgBox('pave',741,765,-215,215,G-1,G+.5,{flat:1});hgBox('pave',668,692,-112,112,G-1,G+.5,{flat:1});
 hgBoth(s=>{hgBox('pave',692,741,s*84,s*104,G-1,G+.5,{flat:1});hgBox('pave',655,741,s*132,s*166,G-1,G+.5,{flat:1});hgBox('pave',692,700,s*166,s*330,G-1,G+.5,{flat:1})});
 // the long shallow basin
 hgBox('terra',704,707,-78,78,G-1,G+5);hgBox('terra',723,726,-78,78,G-1,G+5);hgBoth(s=>hgBox('terra',707,723,s*75,s*78,G-1,G+5));hgSolid(704,726,-78,78);HGP.water.push({x0:707,x1:723,u0:-75,u1:75,y:G+3});
 // clipped hedges in a pattern each side of the middle
 hgBoth(s=>{hgHedge(732,737,s*16,s*60,G,6.5);hgHedge(732,737,s*66,s*80,G,6.5);hgHedge(699,702,s*8,s*78,G,6);
  hgHedge(698,703,s*108,s*128,G,6.5);hgHedge(731,736,s*108,s*128,G,6.5);hgHedge(703,731,s*108,s*112,G,6.5);hgHedge(703,731,s*124,s*128,G,6.5);hgShrubs('red',5,709,726,s>0?114:-122,s>0?122:-114,4.5,6.5,G);hgSolid(700,734,s>0?109:-127,s>0?127:-109);
  edge(727.5,729,s*8,s*82);edge(696.5,698,s*8,s*82);hgShrubs('yellow',5,728,731,s>0?10:-80,s>0?80:-10,3,4.2,G);
  // the round beds at each end of the garden, with white benches round them
  const cx=731,cu=s*244;HGP.arches.push({ring:1,x:cx,u:cu,r:30,w:3.4,y0:G-1,y:G+3,m:'terra'},{ring:1,x:cx,u:cu,r:24,w:5,y0:G-1,y:G+7,m:'hedge'},{ring:1,x:cx,u:cu,r:11,w:4,y0:G-1,y:G+8,m:'hedge'},{ring:1,x:cx,u:cu,r:42,w:11,y0:G-1,y:G+.55,m:'pave'});hgRound(cx,cu,30);
  HGP.shrubs.push({x:cx,u:cu,y:G,s:9,k:'red',a:1});for(let k=0;k<7;k++)HGP.shrubs.push({x:cx+Math.cos(k*.9)*17,u:cu+Math.sin(k*.9)*17,y:G,s:4.6,k:k%2?'red':'yellow',a:k});
  for(const[x,u,a]of[[708,300,-2.35],[731,308,-1.57],[754,300,-.79]]){HGP.benches.push({x,u:s*u,y:G,a:a*s});hgRound(x,s*u,7)}
  // the curved wall that holds the bank at the far side
  for(let i=0;i<5;i++){const t=[0,.2,.4,.6,.8,1],p=q=>[700+66*q,s*(333+14*Math.sin(q*2.4))],y=G+[52,44,36,30,24][i];HGP.arches.push({arc:1,a:p(t[i]),b:p(t[i+1]),w:7,y0:G-8,y});const c=p(t[i]+.1);hgRound(...c,7);hgRound(...p(t[i]),6)}
  hgShrubs('green',5,712,750,s>0?318:-326,s>0?326:-318,6,10,G);hgShrubs('yellow',3,712,750,s>0?318:-326,s>0?326:-318,6,9,G);
  hgHedge(694,698,s*180,s*216,G,8);HGP.cones.push({x:724,u:s*186,y:G,r:13,h:36});hgRound(724,s*186,8)});
 HGP.lamps.push({x:733,u:0,y:G,h:34});hgRound(733,0,3);
}

/* ---------- the tall stone wall, its niches and the side stairs ---------- */
const HNICHE=[-55,0,55];
{const T0=215;
 // pilasters at the ends of the part that stands forward, and a coping along the top
 hgBoth(s=>{hgBox('stone',666,677,s*96,s*108,140,T0+13);hgBox('cope',665,678.5,s*94.7,s*109.3,T0+13,T0+16);
  hgBox('stone',652,666,s*102,s*108,140,T0+9);hgBox('cope',652,666,s*100.7,s*109.3,T0+9,T0+12);
  // the wall each side of it, stepping up as it meets the stairs
  hgBox('stone',650,655.5,s*108,s*172,140,T0+9);hgBox('cope',648.7,656.8,s*109,s*172,T0+9,T0+12);
  [[172,214],[214,252],[252,290],[290,328]].forEach(([a,b],i)=>{const y=T0+[9,12,9,14][i];hgBox('stone',648,652.6,s*a,s*b,T0-30,y);hgBox('cope',646.7,653.9,s*a,s*b,y,y+3)});
  hgSolid(648,656,s>0?104:-172,s>0?172:-104);hgSolid(647,653.5,s>0?172:-328,s>0?328:-172);hgBox('stone',645,656,s*322,s*332,T0-5,T0+20);hgBox('cope',643.7,657.3,s*320.7,s*333.3,T0+20,T0+23);
  // the open side of the stairs: a wall in five steps
  for(let i=0;i<5;i++){const a=172+i*31.6,b=a+31.6,y=143+72*(b-170)/160+6;hgBox('stone',688,694,s*a,s*b,138,y);hgBox('cope',686.7,695.3,s*(a-.6),s*(b+.6),y,y+3)}
  hgSolid(688,694,s>0?172:-330,s>0?330:-172);hgBox('stone',686,697,s*166,s*175,138,166);hgBox('cope',684.7,698.3,s*164.7,s*176.3,166,169);hgSolid(686,697,s>0?166:-175,s>0?175:-166);
  // round the head of the stairs, and the steep planted bank below it
  hgWall(690,702,s*328,s*335,190,T0+13,{solid:1});hgWall(696,702,s*335,s*385,190,T0+13,{solid:1});hgSolid(702,742,s>0?344:-428,s>0?428:-344);hgHedge(656,701,s*386,s*392,214,9);hgSolid(656,702,s>0?386:-436,s>0?436:-386);hgSolid(650,656,s>0?428:-436,s>0?436:-428)});
 hgBox('stone',667,673.5,-96,96,204,T0+9);hgBox('cope',665.7,675.5,-95,95,T0+9,T0+12);hgSolid(664,677,-108,108);
 for(const u of HNICHE)HGP.arches.push({niche:1,u});hgSolid(666,680,-70,70);
 // white square planters along the top
 for(const u of[-84,-52,-18,18,52,84]){HGP.pots.push({x:670,u,y:T0+12,w:12,h:9});HGP.shrubs.push({x:670,u,y:T0+20,s:5.5,k:u%4?'green':'yellow',a:u})}
 // and along the forecourt behind the parapet
 hgBoth(s=>{for(const u of[140,205,270]){HGP.pots.push({x:638,u:s*u,y:T0,w:13,h:10});HGP.shrubs.push({x:638,u:s*u,y:T0+9,s:7,k:'yellow',a:u});hgSolid(631,645,s*u-7,s*u+7)}})}

/* ---------- the car park and the steps to the gate ---------- */
for(let u=-240;u<=240;u+=26.6667)if(Math.abs(u)>24)HGP.lines.push([503,u,549]);
hgBoth(s=>{
 // plinths beside the steps
 hgBox('stone',478,506,s*75,s*88,212,229);hgBox('cope',476.7,507.3,s*73.7,s*89.3,229,232,{c:'#c9a48c'});hgBox('stone',450,478,s*75,s*88,212,240);hgBox('cope',448.7,479,s*73.7,s*89.3,240,243,{c:'#c9a48c'});hgSolid(450,506,s>0?75:-88,s>0?88:-75);
 // hedges in tiers, clipped flat, their tops yellow with new leaves
 hgBox('stone',498,502,s*88,s*176,212,226);hgHedge(488,499,s*88,s*176,224,9);hgHedge(471,480,s*89,s*174,224,18);hgHedge(453,461,s*89,s*172,224,26);
 hgBox('soil',461,488,s*88,s*174,223,224.8,{flat:1});hgShrubs('green',5,482,486,s>0?92:-172,s>0?172:-92,5,8,224);hgShrubs('red',4,463,469,s>0?92:-172,s>0?172:-92,6,9,226);
 // the doors at the ends of the wings are left clear; beds beyond them
 hgHedge(488,498,s*246,s*298,215,9);hgBox('soil',455,488,s*246,s*298,214,215.8,{flat:1,solid:1});
 hgShrubs('green',4,460,484,s>0?250:-294,s>0?294:-250,9,14,215);hgShrubs('red',3,460,484,s>0?250:-294,s>0?294:-250,8,12,215);
 hgTree('young',474,s*116,18,.25);hgTree('young',470,s*272,18,.3)});
for(const u of[96,112,-98,-134])HGP.poles.push({x:466,u,y:224,h:104});

/* ---------- inside the hall: the courts climbing to the pavilion ---------- */
// two strips of paving with planting between them, x0 to x1
// (plain paving where the walk runs under a lodge)
function hgWalk(x0,x1,y,split){if(!split){hgBox('pave',x0,x1,-34,34,y-1,y+.45,{flat:1});return}
 hgBoth(s=>hgBox('pave',x0,x1,s*10,s*34,y-1,y+.45,{flat:1}));hgBox('soil',x0,x1,-10,10,y-1,y+.9,{flat:1});hgBox('terra',x0,x1,-10.8,-9.4,y-1,y+2);hgBox('terra',x0,x1,9.4,10.8,y-1,y+2);
 const n=Math.max(1,Math.round((x1-x0)/46));for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;HGP.cones.push({x,u:0,y,r:6.5,h:19});hgRound(x,0,6);for(const d of[-15,15])HGP.shrubs.push({x:x+d,u:0,y,s:5.4,k:(i+(d>0))%3?'yellow':'red',a:x+d})}}
hgBox('pave',362,452,-76,76,232,233.45,{flat:1});hgWalk(236,362,233,0);hgWalk(136,208,245,1);hgWalk(60,136,245,0);hgWalk(-176,-60,261,1);hgWalk(-256,-176,261,0);hgWalk(-364,-256,261,1);hgWalk(-400,-364,261,0);hgWalk(-620,-432,277,0);
// the crossing of the two middle courts
hgBox('pave',-20,60,-34,34,244,245.45,{flat:1});hgBox('pave',-108,-60,-150,150,260,261.4,{flat:1});
// stone walls where one court stands above the next
{const step=(x,lo,hi,u0,u1,ni)=>hgBoth(s=>{hgBox('stone',x-4,x+2.5,s*u0,s*u1,lo-3,hi+4);hgBox('cope',x-5.3,x+3.8,s*(u0-1.3),s*u1,hi+4,hi+7);hgSolid(x-4,x+3,s>0?u0:-u1,s>0?u1:-u0);
  if(ni)for(let u=u0+16;u<u1-10;u+=24)HGP.arches.push({small:1,x:x+2.6,u:s*u,y0:lo+1,w:12,h:14})});
 step(236,233,245,40,86);step(-20,245,261,60,182);step(-400,261,277,60,182,1);
 // cheeks beside the flights, where they cut into the court above
 hgBoth(s=>{for(const[a,b,u,lo,hi]of[[208,232,40,233,245],[-52,-24,60,245,261],[-432,-404,60,261,277]]){hgBox('stone',a,b,s*(u-.4),s*(u+5),lo,hi+4);hgBox('cope',a-1.3,b,s*(u-1.6),s*(u+6.3),hi+4,hi+7);hgSolid(a,b,s>0?u:-u-5,s>0?u+5:-u)}});
 // bushes by the foot of each flight
 hgBoth(s=>{for(const[x,u,y]of[[246,50,233],[-10,72,245],[-390,72,261],[-390,46,261],[-446,46,277]]){HGP.cones.push({x,u:s*u,y,r:8.5,h:23});hgRound(x,s*u,7)}})}
hgBoth(s=>{// round-headed mango trees beside the walk
 for(const[x,u,z]of[[294,128,27],[168,118,35],[-148,120,36],[-325,119,55],[-560,122,46]])hgTree('dome',x,s*u,z,.5);
 hgShrubs('green',4,144,196,s>0?150:-176,s>0?176:-150,8,13);hgShrubs('yellow',4,-380,-262,s>0?44:-54,s>0?54:-44,5,8);hgShrubs('red',3,274,316,s>0?150:-174,s>0?174:-150,7,11)});

/* ---------- the Great Hall's court ---------- */
{const Y=290;hgBox('pave',-1230,-850,-24,24,Y-1,Y+.45,{flat:1});hgBoth(s=>{
  hgBox('pave',-1218,-862,s*108,s*125,Y-1,Y+.45,{flat:1});for(const x of[-880,-990,-1100,-1206])hgBox('pave',x-9,x+9,s*24,s*108,Y-1,Y+.45,{flat:1});
  // a long pool on each side, in a stone surround
  const a=-1088,b=-1002,p=s*56,q=s*98;hgBox('terra',a-4,b+4,p-s*4,p,Y-1,Y+5);hgBox('terra',a-4,b+4,q,q+s*4,Y-1,Y+5);hgBox('terra',a-4,a,p,q,Y-1,Y+5);hgBox('terra',b,b+4,p,q,Y-1,Y+5);
  HGP.water.push({x0:a,x1:b,u0:Math.min(p,q),u1:Math.max(p,q),y:Y+3});HGP.jets.push({x:-1045,u:s*77,y:Y+3,v:24,n:26,s:2.6});hgSolid(a-4,b+4,s>0?52:-102,s>0?102:-52);
  for(const x of[-1216,-1170,-1124]){HGP.cypress.push({x,u:s*38,y:Y,r:9,h:78+((x*7)%11)});hgRound(x,s*38,6)}
  for(const x of[-1146,-1204])hgTree('young',x,s*160,20,.6);
  hgShrubs('green',7,-1216,-1132,s>0?134:-192,s>0?192:-134,8,14);hgShrubs('yellow',5,-985,-895,s>0?40:-98,s>0?98:-40,5,8)})}

/* ---------- trees ---------- */
// big spreading trees on the lawns each side of the climb. The stairs stay in view between them
for(const[x,u,s,h]of[
 // south side: close together, in yellow-green leaf
 [1352,318,60,.3],[1246,268,58,.55],[1140,286,62,.2],[1032,262,56,.45],[930,280,60,.7],[826,312,54,.9],[1310,470,64,.6],[1190,430,66,.35],[1060,436,62,.75],[930,450,64,.25],[800,460,58,.5],[1420,420,52,.8],[1130,590,60,.4],[980,600,58,.65],[860,610,56,.3],
 // north side: more open, with one very big tree
 [1330,-338,54,.15],[1168,-300,50,.85],[1010,-318,78,.1],[872,-292,52,.92],[1250,-500,62,.35],[1096,-480,58,.6],[930,-500,64,.2],[1424,-460,56,.7],[800,-430,58,.45],[760,-590,70,.1],[1236,-600,54,.5],[640,-560,74,.08],[1010,-640,58,.8]])hgTree('spread',x,u,s,h);
// the woods that close in behind and beside the halls, inside the ring road
for(const[x,u,s,h]of[
 [419,-706,53,.30],[417,567,52,.55],[389,-531,60,.00],[370,-378,54,.65],[365,375,54,.05],[361,653,61,.75],[324,-666,68,.65],[305,555,56,.10],[299,-449,67,.90],
 [219,-680,62,.40],[208,380,63,.60],[202,677,47,.60],[131,-440,50,.20],[112,520,64,.05],[104,-553,61,.90],[24,-705,65,.45],[7,553,57,.90],[-105,-684,51,.30],
 [-115,625,60,.25],[-225,-594,55,.65],[-300,450,52,.35],[-384,-578,58,.05],[-421,541,59,.05],[-445,-452,59,.75],[-490,374,56,.35],[-508,500,52,.90],[-588,448,58,.85],
 [-613,-660,61,.55],[-691,601,62,.60],[-753,517,61,.30],[-757,-626,54,.75],[-842,722,70,.75],[-843,433,59,.65],[-860,-487,62,.90],[-939,439,51,.40],[-958,-670,47,.60],
 [-985,-590,48,.40],[-1005,649,68,.75],[-1025,-396,57,.40],[-1051,515,52,.15],[-1100,-607,66,.40],[-1124,593,64,.60],[-1180,-332,51,.10]])hgTree('spread',x,u,s,h);
// royal palms at the ends of the forecourt and in front of the wings
for(const[x,u,h]of[[716,352,.7],[704,420,.85],[668,452,.5],[644,410,.95],[742,408,.35],[716,-352,.6],[700,-408,.9],[664,-446,.55],[640,-404,.8],[744,-420,.4],[474,-330,.75],[474,330,.65],[706,192,.55],[706,-192,.72]])hgTree('royal',x,u,24,h);
// shrubs on the banks
hgBoth(s=>{hgShrubs('green',14,890,1270,s>0?196:-240,s>0?240:-196,8,17);hgShrubs('red',6,900,1270,s>0?190:-225,s>0?225:-190,8,14);hgShrubs('yellow',8,830,1270,s>0?200:-260,s>0?260:-200,9,16);
 hgShrubs('green',9,704,800,s>0?356:-400,s>0?400:-356,8,14);hgShrubs('yellow',5,620,690,s>0?436:-456,s>0?456:-436,8,12);hgShrubs('agave',4,1340,1400,s>0?250:-290,s>0?290:-250,9,14)});

/* ---------- the flat map ---------- */
const HG2={stone:'#a2583f',cope:'#efe6d8',terra:'#b8603f',soil:'#7a6a42',dry:'#9aa55a',pave:'#d6cab6',hedge:'#8fa437'};
function drawHillGarden2D(g){const rect=(c,x0,x1,u0,u1)=>{g.fillStyle=c;g.fillRect(x0,HY+u0,x1-x0,u1-u0)},disc=(c,x,u,r,n)=>{g.fillStyle=c;g.beginPath();if(n)for(let i=0;i<n;i++)g.lineTo(x+Math.cos((i+.5)/n*6.2832)*r,HY+u+Math.sin((i+.5)/n*6.2832)*r);else g.arc(x,HY+u,r,0,7);g.fill()};
 // flat things first, then what stands on them
 for(const b of HGB)if(b.flat)rect(HG2[b.m],b.x0,b.x1,b.u0,b.u1);for(const b of HGB)if(!b.flat)rect(HG2[b.m],b.x0,b.x1,b.u0,b.u1);
 for(const a of HGP.arches){g.lineCap='butt';if(a.arc){for(const[c,w]of[['#a2583f',a.w],['#efe6d8',a.w-2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a.a[0],HY+a.a[1]);g.lineTo(a.b[0],HY+a.b[1]);g.stroke()}}
  else if(a.ring){g.strokeStyle=HG2[a.m];g.lineWidth=a.w;g.beginPath();g.arc(a.x,HY+a.u,a.r-a.w/2,0,7);g.stroke()}}
 g.fillStyle='#f4f1ea';for(const[x0,u,x1]of HGP.lines)g.fillRect(x0,HY+u-.9,x1-x0,1.8);
 disc('#b8603f',HFOUNT.x,0,HFOUNT.r+3,8);for(const w of HGP.water)if(w.r)disc('#35b3a8',w.x,w.u,w.r,w.n);else rect('#35b3a8',w.x0,w.x1,w.u0,w.u1);disc('#e6fbf8',HFOUNT.x,0,5);
 for(const p of HGP.pots)rect('#f2eee6',p.x-p.w/2,p.x+p.w/2,p.u-p.w/2,p.u+p.w/2);
 for(const q of HGP.shrubs)disc({red:'#c4502c',yellow:'#a5ad3c',green:'#4c7a35',agave:'#8aa58a'}[q.k],q.x,q.u,q.s*.8);
 for(const q of HGP.cones)disc('#2f6b33',q.x,q.u,q.r);for(const q of HGP.cypress)disc('#275a2d',q.x,q.u,q.r);
 g.fillStyle='#f7f5ef';for(const b of HGP.benches){g.save();g.translate(b.x,HY+b.u);g.rotate(-b.a);g.fillRect(-3,-9,6,18);g.restore()}}
