// Legon Hill: the height of the land, and the terraces, stairs and courts that climb it from the
// fountain at the end of J. B. Danquah Avenue, through Commonwealth Hall, up to the Great Hall.
// Laid out from drone footage of the hall and its outline on the satellite view.
//
// Everything is in game units. The whole hill is built on one straight line that runs west from
// the avenue: x gets smaller as you climb, and u is how far you are to the side of the line
// (u = y - HY, so u is positive to the south, on your left as you climb).

const HY=4040;
/* ---------- the natural hill ---------- */
// height of the land along the line, from the bottom of the garden to far behind the Great Hall
const HPROF=[[-4600,0],[-3400,150],[-2200,312],[-1730,322],[-1500,313],[-1230,297],[-850,286],[-730,281],[-400,269],[-20,253],[236,239],[452,224],[500,212.1],[652,174.6],[765,146.7],[885,117],[1285,34],[1405,5],[1560,0]];
const HSIDE=[880,1900]; // full height this far to each side of the line, back to flat ground at the second figure
function landNat(x,y){if(x>=1560)return 0;const u=Math.abs(y-HY);if(u>=HSIDE[1]||x<=HPROF[0][0])return 0;
 let i=1;while(HPROF[i][0]<x)i++;const a=HPROF[i-1],b=HPROF[i],h=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 if(u<=HSIDE[0])return h;const t=(HSIDE[1]-u)/(HSIDE[1]-HSIDE[0]);return h*t*t*(3-2*t)}

/* ---------- terraces, courts and stairs ---------- */
// x0..x1 and u0..u1: the plot. h: its height, or [height at the x0 (or u0) end, height at the other end].
// t: grass, pave, asph or step. n: how many steps. along 'u': the stairs climb sideways, not up the line.
// bank: how far the land around it is graded to meet it; without one the edge is a stone wall.
const HZ=[];
{const z=(k,x0,x1,u0,u1,h,t,o)=>HZ.push(Object.assign({k,x0,x1,u0,u1,h,t},o||{})),both=(k,x0,x1,u0,u1,h,t,o)=>{z(k+'L',x0,x1,u0,u1,h,t,o);z(k+'R',x0,x1,-u1,-u0,o&&o.along?[h[1],h[0]]:h,t,o)};
 // the foot: fountain plaza, the first wide flight and its landing
 z('plaza',1405,1597,-175,175,1,'pave',{bank:24});
 z('flight1',1335,1405,-150,150,[31,1],'step',{n:9});z('land1',1285,1335,-200,200,31,'pave',{bank:40});
 // the long climb: eight grass terraces up the middle, a flight of stairs with landings on each side
 for(let i=0;i<8;i++){const x=1285-50*i,h=31+11*i;z('terrace'+i,x-50,x,-62,62,h+11,'grass');both('climb'+i,x-28,x,62,130,[h+11,h],'step',{n:4});both('rest'+i,x-50,x-28,62,130,h+11,'pave')}
 z('land2',825,885,-210,210,119,'pave',{bank:40});
 z('flight2',765,825,-50,50,[143,119],'step',{n:8});both('flight3',765,825,92,130,[143,119],'step',{n:8});
 both('planter',765,825,50,92,143,'pave');both('bank2',765,825,130,210,143,'grass',{bank:40});
 // the garden under the stone wall, and the stairs that climb each side of it
 both('wallstair',652,690,170,330,[143,215],'step',{n:22,along:'u'});both('walltop',652,700,330,385,215,'pave',{bank:70});
 z('niches',652,666,-105,105,215,'pave');
 z('garden',652,765,-330,330,143,'grass',{bank:40});
 // the road and car park in front of the gate
 z('forecourt',500,652,-430,430,215,'asph',{bank:120});
 z('gatesteps',452,500,-75,75,[233,215],'step',{n:6});both('hedge',452,500,75,175,224,'grass');both('front',452,500,175,300,215,'pave',{bank:40});
 // Commonwealth Hall: three courts, each higher than the last
 z('court1',236,452,-300,300,233,'grass',{bank:50});
 z('courtstep1',208,236,-40,40,[245,233],'step',{n:4});z('court2',60,236,-300,300,245,'grass',{bank:50});
 both('spine',60,140,300,490,245,'grass',{bank:50});
 z('courtstep2',-52,-20,-60,60,[261,245],'step',{n:5});z('square1',-20,60,-300,300,245,'pave');
 both('wing',-270,60,300,660,261,'grass',{bank:60});
 z('square2',-400,-20,-300,300,261,'grass',{bank:50});
 z('courtstep3',-432,-400,-60,60,[277,261],'step',{n:5});z('court3',-720,-400,-300,300,277,'grass',{bank:50});
 // the Great Hall at the top
 z('greatcourt',-1230,-850,-200,200,290,'grass',{bank:50});
 z('greatstep1',-1262,-1230,-45,45,[305,290],'step',{n:5});z('greatgate',-1500,-1230,-215,215,305,'pave',{bank:50});
 z('greatstep2',-1532,-1500,-55,55,[321,305],'step',{n:5});z('greattop',-1730,-1500,-215,215,321,'pave',{bank:50});
 // the tennis courts are cut level into the north side
 z('tennis',1040,1300,-1030,-850,52,'grass',{bank:120})}
const HZK={};HZ.forEach(z=>{HZK[z.k]=z;z.y0=HY+z.u0;z.y1=HY+z.u1});
// height on one plot: flat, or an even slope for stairs (what your body follows)
function zoneH(z,x,y){if(typeof z.h==='number')return z.h;const t=z.along?(y-z.y0)/(z.y1-z.y0):(x-z.x0)/(z.x1-z.x0);return z.h[0]+(z.h[1]-z.h[0])*clamp(t,0,1)}
// the tread under a foot
function zoneStep(z,x,y){const h=zoneH(z,x,y);if(!z.n||typeof z.h==='number')return h;const lo=Math.min(...z.h),r=Math.abs(z.h[1]-z.h[0])/z.n;return lo+(Math.min(z.n-1,Math.floor((h-lo)/r+1e-6))+1)*r}
const HBOX={x0:-1900,x1:1640,y0:HY-1200,y1:HY+760};
function hillZone(x,y){if(x<-1730||x>1597||y<HY-1030||y>HY+660)return null;for(const z of HZ)if(x>=z.x0&&x<=z.x1&&y>=z.y0&&y<=z.y1)return z;return null}
// the open hillside, graded to meet the terraces that have a bank
function landOpen(x,y){const n=landNat(x,y);if(x<HBOX.x0||x>HBOX.x1||y<HBOX.y0||y>HBOX.y1)return n;let sw=0,sh=0,mw=0;
 for(const z of HZ){if(!z.bank)continue;const dx=Math.max(z.x0-x,0,x-z.x1),dy=Math.max(z.y0-y,0,y-z.y1);if(dx>=z.bank||dy>=z.bank)continue;const d=Math.hypot(dx,dy);if(d>=z.bank)continue;
  const t=1-d/z.bank,w=t*t*(3-2*t),q=w/(d+.5);sw+=q;sh+=q*zoneH(z,clamp(x,z.x0,z.x1),clamp(y,z.y0,z.y1));if(w>mw)mw=w}
 return sw?n+(sh/sw-n)*mw:n}
// the height of the ground anywhere on campus: 0 away from the hill
function landH(x,y){const z=hillZone(x,y);return z?zoneH(z,x,y):landOpen(x,y)}
// could the ground between two points be on the hill at all?
function landNear(a,b){return Math.min(a.x,b.x)<1660&&Math.max(a.y,b.y)>HY-HSIDE[1]-60&&Math.min(a.y,b.y)<HY+HSIDE[1]+60}
function landStepH(x,y){const z=hillZone(x,y);return z?zoneStep(z,x,y):landOpen(x,y)}

/* ---------- the edges ---------- */
// The hill as a grid that follows every terrace edge. view3d draws it; here it gives the stone
// walls between levels, and what stops you walking off them.
const HGRID=(()=>{const uniq=a=>[...new Set(a)].sort((p,q)=>p-q),fill=(a,s)=>{const o=[];for(let i=0;i<a.length-1;i++){const n=Math.max(1,Math.round((a[i+1]-a[i])/s));for(let j=0;j<n;j++)o.push(a[i]+(a[i+1]-a[i])*j/n)}o.push(a[a.length-1]);return o};
 const xs=fill(uniq([HBOX.x0,HBOX.x1,...HZ.flatMap(z=>[z.x0,z.x1])]),34),ys=fill(uniq([HBOX.y0,HBOX.y1,...HZ.flatMap(z=>[z.y0,z.y1])]),34);
 const nx=xs.length-1,ny=ys.length-1,cell=new Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)cell[j*nx+i]=hillZone((xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2);
 const open=new Map(),at=(z,i,j)=>{if(z)return zoneH(z,xs[i],ys[j]);const k=j*(nx+1)+i;let v=open.get(k);if(v===undefined)open.set(k,v=landOpen(xs[i],ys[j]));return v};
 return{xs,ys,nx,ny,cell,at}})();
// every place where one side of an edge is higher: {x0,y0,x1,y1, a0,a1: heights on the low side, b0,b1: on the high side, dx,dy: points to the low side}
const HCLIFFS=[];
{const g=HGRID,{xs,ys,nx,ny}=g,add=(p,q,x0,y0,x1,y1,p0,p1,q0,q1,dx,dy)=>{if(p===q)return;const d=(p0+p1-q0-q1)/2;if(Math.abs(p0-q0)<.4&&Math.abs(p1-q1)<.4)return;
   if(d>0)HCLIFFS.push({x0,y0,x1,y1,a0:q0,a1:q1,b0:p0,b1:p1,dx,dy,lo:q,hi:p});else HCLIFFS.push({x0,y0,x1,y1,a0:p0,a1:p1,b0:q0,b1:q1,dx:-dx,dy:-dy,lo:p,hi:q})};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=g.cell[j*nx+i];
  if(i<nx-1){const d=g.cell[j*nx+i+1];if(c!==d)add(c,d,xs[i+1],ys[j],xs[i+1],ys[j+1],g.at(c,i+1,j),g.at(c,i+1,j+1),g.at(d,i+1,j),g.at(d,i+1,j+1),1,0)}
  if(j<ny-1){const d=g.cell[(j+1)*nx+i];if(c!==d)add(c,d,xs[i],ys[j+1],xs[i+1],ys[j+1],g.at(c,i,j+1),g.at(c,i+1,j+1),g.at(d,i,j+1),g.at(d,i+1,j+1),0,1)}}}
// too high to step up or down: a wall you can't cross. Neighbouring pieces are joined
const hillSolids=[];
{const m=new Map();for(const c of HCLIFFS){if(Math.max(c.b0-c.a0,c.b1-c.a1)<7.5)continue;const v=c.x0===c.x1,k=(v?'v'+c.x0:'h'+c.y0);if(!m.has(k))m.set(k,[]);m.get(k).push(v?[c.y0,c.y1]:[c.x0,c.x1])}
 for(const[k,L]of m){const at=+k.slice(1),v=k[0]==='v';L.sort((a,b)=>a[0]-b[0]);let r=null;const out=q=>hillSolids.push(v?{x:at-2.5,y:q[0],w:5,h:q[1]-q[0],edge:1}:{x:q[0],y:at-2.5,w:q[1]-q[0],h:5,edge:1});
  for(const q of L){if(r&&q[0]<=r[1]+.01)r[1]=Math.max(r[1],q[1]);else{if(r)out(r);r=[...q]}}if(r)out(r)}
 // cars can't use the stairs
 for(const z of HZ)if(z.t==='step')hillSolids.push({x:z.x0+2,y:z.y0+2,w:z.x1-z.x0-4,h:z.y1-z.y0-4,car:1})}
