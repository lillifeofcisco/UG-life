// How people find their way up and down Legon Hill, where walls and stairs mean you can't walk straight.
//
// The hill is cut into a grid of 16-unit squares, made the first time somebody needs it. For each
// place people head for, the walking distance is spread outwards from it, square by square, only as
// far as somebody has asked, and kept. Finding the way is then just stepping to a nearer square.
// Away from the hill nothing here is used and people walk straight, as everywhere on campus.

const HP={x0:-1760,y0:HY-864,s:16,nx:212,ny:108,n:212*108,made:-1}; // x -1760 to 1632, y HY-864 to HY+864
HP.x1=HP.x0+HP.nx*HP.s;HP.y1=HP.y0+HP.ny*HP.s;
const HFOOT={x:1590,y:3995}; // the way out at the foot, where the campus footway leaves the plaza
const onHill=(x,y)=>x>=HP.x0&&x<HP.x1&&y>=HP.y0&&y<HP.y1;
const hCell=(x,y)=>Math.floor((y-HP.y0)/HP.s)*HP.nx+Math.floor((x-HP.x0)/HP.s),hX=c=>HP.x0+(c%HP.nx+.5)*HP.s,hY=c=>HP.y0+((c/HP.nx|0)+.5)*HP.s;
// where vehicles stand on the forecourt: the two rows of bays either side of the steps, and the van by the wall
const HBAYS=[[485,HY+80,570,HY+225],[485,HY-225,570,HY-80],[585,HY-130,645,HY-10]];
const HSTEEP=8.5; // the most the ground may rise from one square to the next: the steepest stairs climb 8

/* ---------- the grid ---------- */
// cost: 0 where you can't walk, 2 on the paving, stairs and lawns, 3 in the woods or beside a wall, 6 on a road, 12 among parked cars. h: height. reach: joined to the foot
function hillGrid(){if(HP.made===solids.length)return HP;const{nx,ny,n}=HP,cost=new Uint8Array(n),h=new Float32Array(n).fill(NaN),reach=new Uint8Array(n);
 // away from the terraces the land is the natural slope, which is much quicker to look up
 const cut=new Uint8Array(n),mark=(z,b,v)=>{const i0=Math.max(0,Math.floor((z.x0-b-HP.x0)/HP.s)),i1=Math.min(nx-1,Math.floor((z.x1+b-HP.x0)/HP.s)),j1=Math.min(ny-1,Math.floor((z.y1+b-HP.y0)/HP.s));
  for(let j=Math.max(0,Math.floor((z.y0-b-HP.y0)/HP.s));j<=j1;j++)if(i1>=i0)cut.fill(v,j*nx+i0,j*nx+i1+1)};
 for(const z of HZ)mark(z,z.bank||0,1);for(const z of HZ)mark(z,0,2);
 for(let c=0;c<n;c++){const x=hX(c),y=hY(c);if(free(x,y,7)){cost[c]=onRoad(x,y,-4)?6:cut[c]===2?2:3;h[c]=cut[c]?landH(x,y):landNat(x,y)}}
 for(let c=0;c<n;c++)if(cost[c]===2){const i=c%nx;if(i&&!cost[c-1]||i<nx-1&&!cost[c+1]||c>=nx&&!cost[c-nx]||c<n-nx&&!cost[c+nx])cost[c]=3}
 for(const[x0,y0,x1,y1]of HBAYS)for(let y=y0+8;y<y1;y+=HP.s)for(let x=x0+8;x<x1;x+=HP.s){const c=hCell(x,y);if(cost[c])cost[c]=12}
 Object.assign(HP,{cost,h,reach,made:solids.length,fields:new Map()});
 let c0=-1,bd=1e9;for(let c=0;c<n;c++)if(cost[c]){const d=Math.hypot(hX(c)-HFOOT.x,hY(c)-HFOOT.y);if(d<bd){bd=d;c0=c}}
 const q=[c0];reach[c0]=1;while(q.length){const c=q.pop();hillNext(c,e=>{if(!reach[e]){reach[e]=1;q.push(e)}})}
 HP.goals=[HFOOT,...['commonwealth','greatHall','registry'].map(k=>P[k]).filter(p=>p&&onHill(p.x,p.y))].map(p=>({x:p.x,y:p.y,c:hillSnap(p.x,p.y)})).filter(g=>g.c>=0);
 return HP}
// the squares you can step to from square c
function hillNext(c,f){const{nx,ny,cost,h}=HP,i=c%nx,j=c/nx|0,ok=(e,m)=>cost[e]&&!(Math.abs(h[e]-h[c])>HSTEEP*m),l=i>0,r=i<nx-1,u=j>0,d=j<ny-1;
 const L=l&&ok(c-1,1),Q=r&&ok(c+1,1),U=u&&ok(c-nx,1),D=d&&ok(c+nx,1);if(L)f(c-1,5);if(Q)f(c+1,5);if(U)f(c-nx,5);if(D)f(c+nx,5);
 // corner to corner only when both sides are open
 if(L&&U&&ok(c-nx-1,1.4))f(c-nx-1,7);if(Q&&U&&ok(c-nx+1,1.4))f(c-nx+1,7);if(L&&D&&ok(c+nx-1,1.4))f(c+nx-1,7);if(Q&&D&&ok(c+nx+1,1.4))f(c+nx+1,7)}
// the nearest square to a point that is joined to the foot, on the same side of any wall if there is one, or -1
function hillSnap(x,y){const g=hillGrid();x=clamp(x,HP.x0,HP.x1-1);y=clamp(y,HP.y0,HP.y1-1);const c=hCell(x,y);if(g.reach[c])return c;
 const i=c%HP.nx,j=c/HP.nx|0,z=landH(x,y);let best=-1,bd=1e9;
 for(let b=Math.max(0,j-5);b<=Math.min(HP.ny-1,j+5);b++)for(let a=Math.max(0,i-5);a<=Math.min(HP.nx-1,i+5);a++){const e=b*HP.nx+a;if(!g.reach[e])continue;
  const ex=hX(e),ey=hY(e),d=Math.hypot(ex-x,ey-y)+Math.abs(g.h[e]-z)*4;if(d<bd&&(d<12||free((x+ex)/2,(y+ey)/2,3))||d+200<bd){bd=d;best=e}}
 return best}

/* ---------- distances ---------- */
// walking distance to square g, worked out only as far as square c. Kept for the last few places asked for
function hillField(g,c){const F=hillGrid().fields;let f=F.get(g);
 if(f)F.delete(g);else{f={d:new Int32Array(HP.n).fill(1e9),q:Array.from({length:64},()=>[]),k:0,left:1};f.d[g]=0;f.q[0].push(g);
  if(F.size>=16)for(const k of F.keys())if(!HP.goals.some(p=>p.c===k)){F.delete(k);break}}
 F.set(g,f);const d=f.d,cost=HP.cost;
 while(f.left&&d[c]>f.k){const q=f.q[f.k&63];for(const a of q)if(d[a]===f.k)hillNext(a,(e,w)=>{const t=f.k+(w*cost[e]>>1);if(t<d[e]){d[e]=t;f.q[t&63].push(e);f.left++}});
  f.left-=q.length;q.length=0;f.k++}
 return d}
// how far it is to walk between two points on the hill, about, in game units (Infinity if there is no way)
function hillDist(x,y,tx,ty){const a=hillSnap(x,y),b=hillSnap(tx,ty);if(a<0||b<0)return Infinity;const d=hillField(b,a)[a];return d>=1e9?Infinity:d*HP.s/5}
// can somebody stand here and get off the hill? Always true away from it
const hillOpen=(x,y)=>!onHill(x,y)||!!hillGrid().reach[hCell(x,y)];
// can you walk straight from one point to the other? (not up a steep bank, and not along the middle of a road)
function hillClear(x,y,tx,ty){const g=hillGrid(),l=Math.hypot(tx-x,ty-y),n=Math.max(1,Math.ceil(l/8));let last=-1,road=0;
 for(let i=0;i<=n;i++){const a=x+(tx-x)*i/n,b=y+(ty-y)*i/n;if(!onHill(a,b)){if(last>=0)return true;continue}const c=hCell(a,b);
  if(c!==last){if(last>=0&&Math.abs(g.h[c]-g.h[last])>HSTEEP*1.4)return false;last=c}
  if(g.cost[c]>=6&&(road+=g.cost[c]/6)>12)return false;if(i&&i<n&&!free(a,b,6))return false}
 return true}

/* ---------- the way ---------- */
// the next point to walk to on the way from x,y to tx,ty, or null when walking straight there is fine
function hillStep(x,y,tx,ty){const a=onHill(x,y),b=onHill(tx,ty);if(!a&&!b)return null;if(hillClear(x,y,tx,ty))return null;
 if(!a){if(x>=HP.x1)return Math.hypot(x-HFOOT.x,y-HFOOT.y)>12?HFOOT:null;const c=hillSnap(x,y);return c<0?null:{x:hX(c),y:hY(c)}}
 const c=hillSnap(x,y);if(c<0)return null;
 let goal;if(!b&&tx>=HP.x1)goal=HP.goals[0].c;
 else{const q=HP.goals.find(q=>Math.hypot(q.x-tx,q.y-ty)<180&&hillClear(q.x,q.y,tx,ty));goal=q?q.c:hillSnap(tx,ty)}
 if(goal<0)return null;const d=hillField(goal,c);if(d[c]>=1e9)return null;
 if(!HP.reach[hCell(x,y)])return{x:hX(c),y:hY(c)}; // squeezed against a wall: step clear of it first
 const way=[];let e=c;while(e!==goal&&way.length<16){let m=e;hillNext(e,q=>{if(d[q]<d[m])m=q});if(m===e)break;way.push(e=m)}
 if(!way.length)return{x:hX(goal),y:hY(goal)};
 // cut the corners: the furthest of the next squares you can walk straight to
 for(const k of[15,10,6,3,1]){const q=way[k];if(q!==undefined&&hillClear(x,y,hX(q),hY(q)))return{x:hX(q),y:hY(q)}}
 return{x:hX(way[0]),y:hY(way[0])}}
// the same for a person who is walking: looked up again only a few times a second
function hillWay(p,tx,ty,dt){if(!onHill(p.x,p.y)&&!onHill(tx,ty)){p.way=null;return null}const w=p.way;
 if(w&&(w.t-=dt)>0&&Math.hypot(w.tx-tx,w.ty-ty)<24&&(!w.to||Math.hypot(w.to.x-p.x,w.to.y-p.y)>7))return w.to;
 return(p.way={to:hillStep(p.x,p.y,tx,ty),tx,ty,t:R(.2,.35)}).to}
