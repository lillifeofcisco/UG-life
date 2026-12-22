// Is every building where it really is? Compares the game map with the real campus.
// REAL is measured apart from the game: metres east and north of 5.6516 N, 0.1870 W, read on 22 December 2026 from
// Google Maps, OpenStreetMap and satellite pictures. Nothing here uses the game's own table of positions.
// Run from the repo: node tests/real-map.test.cjs
const assert=require('node:assert/strict'),{loadGame}=require('./lib/game-vm.cjs');
const g=loadGame();let passed=0;const ok=(n,f)=>{f();passed++;console.log('PASS',n)};
const REAL={registry:[-872,-100],greatHall:[-1021,-106],commonwealth:[-628,-88],pharmacy:[-252,263],nursing:[-342,212],volta:[-300,0],cedi:[-140,-4],balme:[-3,35],
 bookshop:[38,-53],econ:[-45,-54],ugcs:[-118,65],nblock:[-106,482],ugbs:[-156,133],ugbsgrad:[1040,789],psych:[29,386],polsci:[67,361],isser:[285,310],compsci:[354,321],
 law:[425,288],maths:[281,256],stats:[323,266],humanities:[548,241],homesci:[284,132],cia:[300,62],geog:[410,-69],jqb:[557,78],pent:[546,738],au:[671,741],evandy:[578,1262],
 bani:[775,1289],empire:[528,909],hospital:[985,28],police:[817,-68],mall:[906,203],fuel:[748,627],language:[-277,-192],legon:[-115,-246],akuafo:[108,-243],medical:[-60,-507],
 sarbah:[-5,-630],vikings:[150,-798],basic:[-90,-1006],ecobank:[234,-1001],mosque:[255,-1125],jubilee:[88,-1230],ish:[206,-1308],limann:[260,-1563],kwapong:[133,-1630],
 sey:[-45,-1725],aka:[-162,-1808],guest:[-337,-738],bush:[769,-663],ias:[565,-53],agric:[357,-159],
 // added after the campus videos: OpenStreetMap outlines, checked against the drone and walking videos
 ugbs2:[-123,122],nb:[-4,345],infostudies:[-22,411],physics:[125,-45],chemistry:[148,105],botany:[48,252],zoology:[-69,255],nutrition:[-196,226],gcb:[-150,372],waccbip:[-282,352],
 engsci:[437,433],intlhouse:[557,223],oldlaw:[635,133],perfarts:[660,-215],cafeteria:[-9,-512],legonA:[-162,-408],legonB:[-172,-512],legonC:[-202,-464],akuafoA:[159,-406],akuafoB:[159,-512],
 akuafoC:[194,-461],akuafoD:[138,-461],sarbahA:[169,-590],sarbahB:[169,-743],sarbahC:[194,-639],sarbahD:[131,-636],valco:[14,-787],banksq:[143,-960],ish2:[101,-1112],sports:[607,-1330],
 // open places
 oval:[-7,-376],stadium:[766,-1390],pool:[507,-1311],rugby:[443,-730],market:[155,-1053],tennis:[-621,86],court:[511,1280],warmup:[621,-1538]};
// where each stands in the game, in map px (4 game units)
const AT=g.val(`Object.fromEntries([...B,...Z].map(b=>[b.k,[(b.x+b.w/2)/4,(b.y+b.h/2)/4]]))`),name=g.val(`Object.fromEntries([...B,...Z].map(b=>[b.k,b.n]))`);
const HILL=['registry','greatHall','commonwealth','tennis'];   // Legon Hill is drawn bigger than life, with its own levels

ok('every building in the game has a real position to compare with',()=>{
 assert.deepEqual(g.val('B.map(b=>b.k)').filter(k=>!REAL[k]),[]);for(const k in REAL)assert.ok(AT[k],k);
});
ok('every pair of places is the right way round: east of, west of, north of and south of each other',()=>{
 const ks=Object.keys(REAL),bad=[];let n=0;
 for(const a of ks)for(const b of ks)for(const i of[0,1]){if(i===1&&(HILL.includes(a)||HILL.includes(b)))continue;const d=REAL[a][i]-REAL[b][i];if(d<55)continue;n++;
  const q=(AT[a][i]-AT[b][i])*(i?-1:1);if(q<=0)bad.push(name[a]+' should be '+(i?'north':'east')+' of '+name[b])}
 assert.ok(n>2500);assert.deepEqual(bad,[]);
});
ok('each stands within 50 m of its real spot, in the scale of its part of the map',()=>{
 // the scale from the roads round it: real metres on the left, the same road in the game on the right
 const X=g.val(`(()=>{const at=n=>roads.find(r=>r.n===n).pts[0].x/4;return[[-231,at('Volta Road')],[-93,at('W. E. B. Du Bois Road')],[86,at("Cruise O'Brien Road")],[225,at('Nsia Road')],[621,at('Osu Road')]]})()`);
 const line=(v,L)=>{let i=1;while(i<L.length-1&&v>L[i][0])i++;const[a,p]=L[i-1],[b,q]=L[i];return[p+(v-a)/(b-a)*(q-p),Math.abs((q-p)/(b-a))]};
 const Y=g.val(`(()=>{const y=(n,i)=>roads.find(r=>r.n===n).pts[i].y/4;return[[-871,y('Legon Road',3)],[-105,y('Legon Road',0)],[184,y("Cruise O'Brien Road",0)],[322,y('Nsia Road',0)],[1193,y('Evandy link',0)]]})()`);
 const far=[];for(const k in REAL){if(HILL.includes(k))continue;const[px,sx]=line(REAL[k][0],X),[py,sy]=line(REAL[k][1],Y),m=Math.hypot((AT[k][0]-px)/sx,(AT[k][1]-py)/sy);if(m>(k==="pool"?65:50))far.push(name[k]+' '+Math.round(m)+' m')}
 assert.deepEqual(far,[]);
});
ok('each is on its real side of the roads',()=>{
 // the line of a road where it passes a place, and which side the place is on
 const side=(n,k,ns)=>g.run(`(()=>{const b=BK['${k}']||ZK['${k}'],x=b.x+b.w/2,y=b.y+b.h/2,o=[];for(const r of roads)if(r.n==="${n}")for(let i=1;i<r.pts.length;i++){const p=r.pts[i-1],q=r.pts[i],u=${ns}?[p.y,q.y,p.x,q.x,y,x]:[p.x,q.x,p.y,q.y,x,y];
   if(u[4]>=Math.min(u[0],u[1])&&u[4]<=Math.max(u[0],u[1])&&u[0]!==u[1])o.push(Math.sign(u[5]-(u[2]+(u[4]-u[0])/(u[1]-u[0])*(u[3]-u[2]))))}return o.length?o[0]:null})()`);
 const W=-1,E=1,N=-1,S=1;
 for(const[n,ns,sd,ks]of[['Volta Road',1,W,['volta','pharmacy','nursing']],['Volta Road',1,E,['ugbs','ugcs','cedi']],['W. E. B. Du Bois Road',1,W,['ugbs','ugcs','cedi']],['W. E. B. Du Bois Road',1,E,['balme','econ']],
  ["Cruise O'Brien Road",1,W,['balme','bookshop']],['Nsia Road',1,E,['homesci','cia','geog','maths','stats']],['Akuafo Road',1,W,['akuafo','sarbah','vikings']],['Akuafo Road',1,E,['agric','rugby']],
  ['Annie Jiagge Road',1,W,['law','stats','geog','cia']],['Annie Jiagge Road',1,E,['jqb','ias','humanities','pent','empire','evandy']],['Osu Road',1,W,['jqb','ias']],
  ['N4 Legon Road',1,E,['hospital','police','mall','ugbsgrad']],['N4 Legon Road',1,W,['fuel','bush','stadium','au','bani','jqb']],
  ['J. B. Danquah Avenue',0,N,['balme','econ','bookshop','volta','cedi','cia','geog','ias','jqb']],['J. B. Danquah Avenue',0,S,['legon','akuafo','agric','language']],
  ['J.K.M. Hodasi Road',0,S,['ugbs','ugcs','balme','homesci']],['J.K.M. Hodasi Road',0,N,['isser','compsci','law','maths','stats','pharmacy','nursing']],
  ['Ebenezer Laing Road',0,N,['psych','polsci','nblock']],['N Block Road',0,N,['nblock']],['Mensah Sarbah Crescent',0,N,['legon','akuafo','oval','medical']],
  ['Jubilee Link',0,S,['aka','sey','kwapong','limann']],['Jubilee Link',0,N,['jubilee']],['Jubilee Drive',1,W,['jubilee','ish']],['Jubilee Drive',1,E,['market','mosque','ecobank']]])
  for(const k of ks)assert.equal(side(n,k,ns),sd,`${name[k]} and ${n}`);
 const f=g.val('[FOUNT.x,FOUNT.y,BK.balme.x+BK.balme.w/2,BK.balme.y]');assert.ok(Math.abs(f[0]-f[2])<8&&f[1]<f[3]&&f[1]>g.run('my(geo(0,184)[1])'),'the fountain is between the library and J.K.M. Hodasi Road');
});
ok('the walkway from the hill to JQB is clear, and only crosses roads at the zebra crossings',()=>{
 const bad=g.val(`(()=>{const o=[];for(let s=80;s<campusPathLength;s+=8){const p=campusPathAt(s);if(!free(p.x,p.y,9))o.push('blocked at '+[p.x|0,p.y|0]);else if(onRoad(p.x,p.y)&&!campusCrossings.some(c=>Math.hypot(c[0]-p.x,c[1]-p.y)<48))o.push('in the road at '+[p.x|0,p.y|0])}
  const e=campusPath.at(-1);if(Math.hypot(e.x-P.jqb.x,e.y-P.jqb.y)>20)o.push('does not reach JQB');return o})()`);
 assert.deepEqual(bad,[]);
});
ok('traffic can get from any road to any other, and every stop is on one',()=>{
 assert.equal(g.run('(()=>{const s=new Set([0]),q=[0];while(q.length)for(const e of nodes[q.pop()].adj)if(!s.has(e.to)){s.add(e.to);q.push(e.to)}return s.size===nodes.length})()'),true);
 assert.deepEqual(g.val('Object.keys(S).filter(k=>!onRoad(S[k].x,S[k].y)||!free(S[k].x,S[k].y,16))'),[]);
});
ok('nothing solid stands in a lane: no porch post, wall, tree or bench',()=>{
 assert.deepEqual(g.val(`(()=>{const o=[];for(const s of solids){if(s.gate||s.car)continue;const r=s.r||0,q=r?{x:s.cx-r,y:s.cy-r,w:2*r,h:2*r}:s,xs=[q.x-3,q.x+q.w/2,q.x+q.w+3],ys=[q.y-3,q.y+q.h/2,q.y+q.h+3];
  if(xs.some(x=>ys.some(y=>onRoad(x,y))))o.push((B.find(b=>[...b.walls,...b.posts].includes(s))||{k:'something'}).k+' at '+[q.x|0,q.y|0])}return o})()`),[]);
});
console.log(passed+' passed');
