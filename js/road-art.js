// What stands on the roads: roundabout islands, the planted strip down the middle of the avenue, the Main Gate
// and its garden, and the West Gate. Their places are set in map.js (ROUND, MEDIANS, MAINGATE, WESTGATE).

const ISLE_H=2.6; // how high a kerbed island stands (surfaceTrim in map.js uses the same height)
// points every `step` along a planted strip, clear of its ends
function medianSpots(m,step,pad){const l=Math.hypot(m.b.x-m.a.x,m.b.y-m.a.y),o=[];for(let t=pad;t<=l-pad;t+=step)o.push({x:m.a.x+(m.b.x-m.a.x)*t/l,y:m.a.y+(m.b.y-m.a.y)*t/l});return o}
// hedges, shrubs and palms on the islands: k, x, y, size
const ROADPLANTS=(()=>{const o=[],r=rngOf(1948);
 for(const m of MEDIANS){if(m.h>10)continue;medianSpots(m,34,14).forEach((p,i)=>o.push(i%4===2?{k:'palm',...p,s:30+r()*10}:{k:'bush',...p,s:4+r()*1.6}))}
 for(const c of ROUND){const n=Math.round(c.i/3.2);for(let i=0;i<n;i++){const a=i/n*6.2832;o.push({k:'bush',x:c.x+Math.cos(a)*(c.i-5),y:c.y+Math.sin(a)*(c.i-5),s:3.2+r()})}
  if(c.k==='amu')for(let i=0;i<9;i++){const a=i*2.4,q=18+i*6.4;o.push({k:'tree',x:c.x+Math.cos(a)*q,y:c.y+Math.sin(a)*q,s:13+r()*5})}
  else if(!c.statue&&!c.mast&&c.k!=='n4')o.push({k:'palm',x:c.x,y:c.y,s:44})}
 const g=MAINGATE,q=g.pool;for(let x=q.x0+4;x<q.x1;x+=22)for(const s of[-1,1])o.push({k:Math.round((x-q.x0)/22)%2?'palm':'cypress',x,y:g.z+s*19,s:34});
 return o})();
// the round basins on Jubilee Circle
const BASINS=ROUND.filter(c=>c.mast).flatMap(c=>[-1,1].map(s=>({x:c.x+s*28,y:c.y,r:13})));

function buildRoadArt3D(){const parts=[],roof=[],sof=[],H0=ISLE_H,WH='#f4f0e6';
 const box=(x,y,z,w,h,d,c,ry)=>parts.push(part(G3.box,c,x,y,z,0,ry||0,0,w,h,d)),cyl=(x,y,z,r,h,c)=>parts.push(part(G3.cyl,c,x,y,z,0,0,0,r,h,r)),ball=(x,y,z,a,b,c)=>parts.push(part(G3.ico,c,x,y,z,0,x%6,0,a,b,a));
 // islands
 for(const m of MEDIANS){const l=Math.hypot(m.b.x-m.a.x,m.b.y-m.a.y),x=(m.a.x+m.b.x)/2,z=(m.a.y+m.b.y)/2,ry=-Math.atan2(m.b.y-m.a.y,m.b.x-m.a.x);box(x,H0/2,z,l,H0,2*m.h,'#d9d6cc',ry);box(x,H0/2+.2,z,l-4,H0,2*m.h-4,'#6f9a4c',ry)}
 const disc=(c,r,h,col)=>parts.push(part(new T.CylinderGeometry(1,1,1,36),col,c.x,h/2,c.y,0,0,0,r,h,r));
 for(const c of ROUND){disc(c,c.i,H0,'#e4e1d8');disc(c,c.i-2.4,H0+.2,'#6f9a4c');
  if(c.k==='jubilee'){const n=Math.round(c.i/4)*2;for(let i=0;i<n;i++)if(i%2){const a=(i+.5)/n*6.2832;box(c.x+Math.cos(a)*c.i,1.4,c.y+Math.sin(a)*c.i,1,2.6,6.2832*c.i/n,'#c23a2f',-a)}}
  // the white statue in front of Balme: a group of standing figures on a square base
  if(c.statue){box(c.x,H0+1.5,c.y,22,3,22,'#d8d5cb');box(c.x,H0+9,c.y,14,14,14,'#eeebe2');box(c.x,H0+16.6,c.y,17,1.6,17,'#d8d5cb');
   for(const[a,b,h]of[[-3.4,1.6,16],[3.4,1.6,16],[0,-2.8,19]]){cyl(c.x+a,H0+17+h*.38,c.y+b,2,h*.76,'#f7f5ee');ball(c.x+a,H0+17+h*.86,c.y+b,1.9,2.3,'#f7f5ee');box(c.x+a,H0+17+h*.66,c.y+b,6.4,1.8,1.9,'#f7f5ee',a)}}
  if(c.mast){cyl(c.x,75,c.y,1.8,150,'#d9dcdc');box(c.x,149,c.y,16,3,16,'#4a4d50')}
  // the bridge over the N4: a white parapet round the open middle
  if(c.k==='n4')for(let i=0;i<24;i++){const a=(i+.5)/24*6.2832;box(c.x+Math.cos(a)*(c.i-12),H0+4,c.y+Math.sin(a)*(c.i-12),2,8,6.2832*(c.i-12)/24,'#e6e3da',-a)}}
 for(const b of BASINS){disc(b,b.r,8,'#ece9e0');disc(b,b.r-2,8.3,'#4fb3e0');cyl(b.x,12,b.y,1,10,'#f7f5ee')}
 for(const p of ROADPLANTS){const x=p.x,z=p.y;
  if(p.k==='bush')ball(x,H0+p.s*.6,z,p.s*1.2,p.s*.8,['#4e8f3a','#3d7f34','#7f9a3f'][Math.round(x)%3]);
  else if(p.k==='cypress')parts.push(part(new T.ConeGeometry(1,1,8),'#2f5e35',x,H0+p.s*.5,z,0,0,0,4.4,p.s,4.4));
  else if(p.k==='tree'){cyl(x,H0+12,z,2,24,'#6d4c2f');ball(x,H0+30,z,p.s,p.s*.8,'#3f7a36')}
  else{const h=p.s;cyl(x,H0+h/2,z,1.3,h,'#8b7a62');for(let i=0;i<7;i++){const a=i/7*6.2832;parts.push(part(G3.box,i%2?'#3f8a3c':'#2f7d32',x+Math.cos(a)*7,H0+h-.6,z+Math.sin(a)*7,0,-a,0,15,.8,3.4))}ball(x,H0+h+.6,z,3,2,'#3f8a3c')}}
 // the Main Gate: a white gatehouse on its island, open between columns in the middle, round windows, tiled roof
 {const g=MAINGATE,X=g.x,Z0=g.z;for(const s of[-1,1]){box(X,20+H0,Z0+s*19,g.D,40,14,WH);box(X,3+H0,Z0+s*19,g.D+1,6,15,'#8a3b28');
   for(const f of[-1,1]){parts.push(part(G3.cyl,'#d8d2c4',X+f*(g.D/2+.3),27+H0,Z0+s*19,0,0,Math.PI/2,5.2,.8,5.2));parts.push(part(G3.cyl,'#2a2522',X+f*(g.D/2+.8),27+H0,Z0+s*19,0,0,Math.PI/2,4,.8,4))}}
  for(const f of[-1,1])for(const q of[-6,6])box(X+f*(g.D/2-2.5),20+H0,Z0+q,3.6,40,3.6,WH);
  box(X,38+H0,Z0,g.D,5,24,WH);box(X,41.5+H0,Z0,g.D+3,3,55,WH);hipInto(roof,X,43+H0,Z0,g.D+16,68,20,1,sof);
  // the garden: a long pool with a white rim, low hedges, and the black name stone facing the N4
  const q=g.pool,l=q.x1-q.x0,cx=(q.x0+q.x1)/2;box(cx,H0+1.6,Z0,l,3.2,18,'#ece9e0');box(cx,H0+2,Z0,l-4,3.2,14,'#3f8fa8');for(const s of[-1,1])box(cx,H0+3,Z0+s*26,l,6,3,'#4a7d3a');
  box(q.x1+7,H0+8,Z0,3,16,46,'#1b1c1f');box(q.x1+7,H0+16.6,Z0,6,1.6,49,'#b5553a');
  // low ranges round their courts, across the road on both sides
  for(const r of g.ranges){const x=r.x+r.w/2,z=r.y+r.h/2;box(x,14,z,r.w,28,r.h,WH);box(x,2.5,z,r.w+1,5,r.h+1,'#8a3b28');const e=z<Z0?1:-1;for(let i=0;i<6;i++)box(r.x+12+i*(r.w-24)/5,16,z+e*(r.h/2+.2),9,12,.8,'#2f2a27');hipInto(roof,x,28,z,r.w+14,r.h+14,15,1,sof)}
  const sg=cvTex(1024,256,(c,w,h)=>{c.fillStyle='#1b1c1f';c.fillRect(0,0,w,h);c.fillStyle='#e9d9a4';c.textAlign='center';c.textBaseline='middle';c.font='900 96px Georgia,serif';c.fillText('UNIVERSITY',w/2,82,960);c.fillText('OF GHANA',w/2,184,960)}),m=new T.Mesh(new T.PlaneGeometry(44,12),new T.MeshLambertMaterial({map:sg}));m.rotation.y=Math.PI/2;m.position.set(q.x1+8.7,H0+9,Z0);scene.add(m);
  const t=textSprite('MAIN GATE',.9);t.position.set(X,92,Z0);scene.add(t);labelS.push(t)}
 // the West Gate: a flat white canopy with a tiled edge, two lanes and a booth between them and the wall
 {const g=WESTGATE;for(const s of[-1,1]){for(const f of[-1,1])box(g.x+f*16,22,g.z+s*46,7,44,7,WH);box(g.x,12,g.z+s*70,20,24,24,WH);box(g.x,25,g.z+s*70,24,2,28,'#b5553a');box(g.x,9,g.z+s*122,5,18,80,'#e6dccb')}
  box(g.x,46,g.z,g.D,5,2*g.half,WH);hipInto(roof,g.x,48.5,g.z,g.D+10,2*g.half+10,9,0,sof);box(g.x-8,8,g.z-38,2,2,24,'#e9c43a');
  const t=textSprite('WEST GATE',.9);t.position.set(g.x,86,g.z);scene.add(t);labelS.push(t)}
 const mesh=new T.Mesh(merge(parts),new T.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 const t=TX.roofTile.clone();t.needsUpdate=true;t.repeat.set(1,1);scene.add(roofMesh(roof,lam('#ffffff',{map:t})),roofMesh(sof,lam('#5a4030'),1));
}
// the same from above, for the flat view and the minimap
function drawRoadArt2D(g){const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 for(const c of ROUND)dot(c.x,c.y,c.o,'#3b3d43');
 g.lineCap='butt';for(const m of MEDIANS)for(const[w,c]of[[2*m.h,'#d9d6cc'],[2*m.h-4,'#6f9a4c']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(m.a.x,m.a.y);g.lineTo(m.b.x,m.b.y);g.stroke()}
 for(const c of ROUND){dot(c.x,c.y,c.i,'#e4e1d8');dot(c.x,c.y,c.i-2.4,'#6f9a4c');if(c.statue){g.fillStyle='#f4f2ea';g.fillRect(c.x-9,c.y-9,18,18)}if(c.mast)dot(c.x,c.y,4,'#d9dcdc');if(c.k==='n4')dot(c.x,c.y,c.i-12,'#55585c')}
 for(const b of BASINS){dot(b.x,b.y,b.r,'#ece9e0');dot(b.x,b.y,b.r-2,'#4fb3e0')}
 for(const p of ROADPLANTS)dot(p.x,p.y,p.k==='bush'?p.s:p.k==='tree'?p.s:p.k==='palm'?9:5,p.k==='bush'?'#4e8f3a':'#2f7d32');
 const G2=MAINGATE,q=G2.pool;g.fillStyle='#3f8fa8';g.fillRect(q.x0,G2.z-8,q.x1-q.x0,16);g.fillStyle='#1b1c1f';g.fillRect(q.x1+5,G2.z-23,4,46);
 g.fillStyle='#b5553a';g.fillRect(G2.x-G2.D/2-6,G2.z-32,G2.D+12,64);for(const r of G2.ranges)g.fillRect(r.x-6,r.y-6,r.w+12,r.h+12);
 const w=WESTGATE;g.fillStyle='#e6dccb';for(const s of[-1,1])g.fillRect(w.x-3,w.z+s*122-40,6,80);g.fillStyle='#b5553a';g.fillRect(w.x-w.D/2,w.z-w.half,w.D,2*w.half)}
