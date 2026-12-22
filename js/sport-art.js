// The sports places and the Night Market: the stadium's bowl, the Oval's grandstand, floodlights, the diving tower
// and canopy at the pool, and the rows of shops. Their places are set in map.js (BOWL, MASTS, OVALSTAND, poolSide, stalls).

const STRIPS=['#b3262b','#f2f0ea','#8f8276'],TRACK_BLUE='#2f74c0';
// the ring of seats in n slices, leaving out the ways in at the two ends
function bowlSlices(n){const c=BOWL,o=[],at=(t,in_)=>({x:c.x+Math.cos(t)*(c.rx-in_),y:c.y+Math.sin(t)*(c.ry-in_)});
 for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,m=at((a+b)/2,c.deep/2);if(Math.abs(m.x-c.x)<c.gap)continue;o.push({i,a:at(a,0),b:at(b,0),c:at(b,c.deep),d:at(a,c.deep),open:[a,b].map(t=>Math.abs(at(t,c.deep/2).x-c.x)<c.gap+6)})}return o}
// the courts side by side on one hard pad: x, y, width, length
function hardCourts(z){const c=Math.max(1,Math.round(z.w/76)),r=Math.max(1,Math.round(z.h/130)),w=z.w/c,h=z.h/r,o=[];for(let i=0;i<c;i++)for(let j=0;j<r;j++)o.push([z.x+i*w,z.y+j*h,w,h]);return o}

function buildSportArt3D(){const parts=[],roof=[],sof=[],WH='#f4f1ea';
 const box=(x,y,z,w,h,d,c,ry,rx,rz)=>parts.push(part(G3.box,c,x,y,z,rx||0,ry||0,rz||0,w,h,d)),cyl=(x,y,z,r,h,c)=>parts.push(part(G3.cyl,c,x,y,z,0,0,0,r,h,r));
 // --- the stadium ---
 {const c=BOWL,q=quadBuilder(),top=52,low=7;
  for(const s of bowlSlices(96)){const P=(p,y)=>[p.x,y,p.y],mix=(p,r,t)=>({x:p.x+(r.x-p.x)*t,y:p.y+(r.y-p.y)*t});
   q.face(P(s.b,8),P(s.a,8),P(s.a,top+8),P(s.b,top+8),STRIPS[s.i%3]);q.face(P(s.b,0),P(s.a,0),P(s.a,8),P(s.b,8),'#4a4c50');   // striped outside on a dark base
   q.face(P(s.a,top+8),P(s.a,top),P(s.b,top),P(s.b,top+8),'#d9d6cd');q.face(P(s.d,0),P(s.c,0),P(s.c,low),P(s.d,low),'#dcd8cd');
   for(let k=0;k<6;k++){const t=k/6,u=(k+1)/6,y=top+(low-top)*u+4,a=mix(s.a,s.d,t),b=mix(s.b,s.c,t),e=mix(s.a,s.d,u),f=mix(s.b,s.c,u);q.face(P(e,y),P(f,y),P(b,y),P(a,y),k%3===2?'#2a9a56':'#2f8a4c');q.face(P(e,y-8),P(f,y-8),P(f,y),P(e,y),'#e6e2d8')}
   s.open.forEach((o,i)=>{if(!o)return;const a=i?s.b:s.a,d=i?s.c:s.d;q.face(P(d,0),P(a,0),P(a,top+8),P(d,low),'#efece4')})}
  const m=q.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=true;scene.add(m);
  // the main stand: three white levels with silver louvres outside, red seats and a deep roof held out over them
  const g=c.stand,Z0=g.y+g.h/2,x0=g.x,x1=g.x+g.w;box(x0+18,34,Z0,36,68,g.h,WH);for(let k=0;k<3;k++)box(x0-.6,14+k*21,Z0,1.6,11,g.h-10,'#33424d');for(let k=0;k<11;k++)box(x0-2,46+k*3,Z0,2,1.4,g.h+4,'#cfd5d8');
  for(let k=0;k<5;k++)box(x0+40+k*7.5,(48-k*9)/2,Z0,7.5,48-k*9,g.h,k%2?'#b52a2e':'#c8353a');
  box(x0+44,86,Z0,96,3,g.h+20,WH,0,0,.07);for(let k=0;k<7;k++)box(x0+10,75,g.y+8+k*(g.h-16)/6,3,24,3,'#c9ced1');
  const sg=cvTex(1024,96,(a,w,h)=>{a.fillStyle='#17437f';a.fillRect(0,0,w,h);a.fillStyle='#fff';a.textAlign='center';a.textBaseline='middle';a.font='900 58px Nunito,Arial,sans-serif';a.fillText('UNIVERSITY OF GHANA STADIUM',w/2,h/2+3,980)}),p=new T.Mesh(new T.PlaneGeometry(150,14),new T.MeshLambertMaterial({map:sg}));p.rotation.y=-Math.PI/2;p.position.set(x0-3.4,72,Z0);scene.add(p);
  for(const k of[-1,0,1]){cyl(x0-14,40,Z0+k*14,.7,80,'#e4e4e0');box(x0-14,73,Z0+k*14+7,.6,9,13,['#ce1126','#f4f1ea','#1f2f6b'][k+1])}
  // goals
  for(const s of[-1,1]){const z=c.y+s*(c.ry-c.deep-c.track-22);box(c.x,16,z,34,1.4,1.4,'#fff');for(const o of[-17,17])box(c.x+o,8.5,z,1.4,16,1.4,'#fff')}}
 // --- floodlights ---
 for(const p of MASTS){const tall=p.h>120;cyl(p.x,p.h/2,p.y,tall?2:1.4,p.h,'#c3c8cb');const cx=tall?BOWL.x:ZK.oval.x+ZK.oval.w/2,cy=tall?BOWL.y:ZK.oval.y+ZK.oval.h/2,a=Math.atan2(cx-p.x,cy-p.y),w=tall?34:18;box(p.x,p.h,p.y,w,tall?18:9,2,'#5a5f63',a);box(p.x+Math.sin(a)*1.4,p.h,p.y+Math.cos(a)*1.4,w-3,tall?15:7,1,'#f6f2da',a)}
 // --- the Oval's grandstand: concrete steps under a folded zigzag roof ---
 {const g=OVALSTAND,X=g.x+g.w/2;for(let k=0;k<4;k++)box(X,5+k*3.5,g.y+3.5+k*7,g.w,10+k*7,7,k%2?'#e7e3d9':'#d9d4c8');box(X,24,g.y+g.h-1,g.w,48,2,WH);const n=8,w=g.w/n;
  for(let i=0;i<n;i++)for(const s of[-1,1])box(g.x+(i+.5)*w+s*w/4,54,g.y+g.h/2-4,w*.6,1.8,g.h+16,WH,0,0,-s*.75);for(let i=0;i<=4;i++)box(g.x+3+i*(g.w-6)/4,25,g.y+g.h-3,3,50,3,'#cfcabd')}
 // --- at the pool ---
 {const t=poolSide.tower,x=t.x+t.w/2,z=t.y+t.h/2;box(x+4,48,z,14,96,20,'#c2603a');for(let k=0;k<5;k++){const y=20+k*18;box(x-6,y,z,26,2,20,WH);for(const s of[-1,1])box(x-6,y+6,z+s*9.6,26,1,.8,'#dfe3e5')}box(x+4,98,z,18,3,24,WH);
  const c=poolSide.paddle;cyl(c.x,2.6,c.y,c.r,5.2,'#c9542f');cyl(c.x,2.9,c.y,c.r-3,5.2,'#58bfe0');
  const g=poolSide.canopy;for(let i=0;i<6;i++){const X=g.x+i*g.w/5;cyl(X,17,g.y,1.1,34,'#f4f4f2')}box(g.x+g.w/2,34,g.y+4,g.w+12,2,g.h+8,'#2a6fc0',0,.12);box(g.x+g.w/2,8,g.y+3,g.w-8,2,7,'#8a5a36')}
 // --- the Night Market: two rows of shops with red metal roofs, lights strung over the lane between them ---
 {const L=stalls.filter(s=>s.shop);for(const s of L){const x=s.x+s.w/2,z=s.y+s.h/2,f=z+s.face*s.h/2;box(x,15,z,s.w-.6,30,s.h,'#f1ece0');box(x,12,f+s.face*.4,s.w-8,22,.9,'#39434a');box(x-9,12,f+s.face*.9,14,22,.8,'#9ba3a8');box(x,26,f+s.face*.7,s.w-4,6,1.2,s.c);box(x+11,4,f+s.face*5,16,8,6,'#7b5a3a');for(let k=0;k<3;k++)parts.push(part(G3.sph,['#e67e22','#f1c40f','#c0392b'][k],x+6+k*5,9.4,f+s.face*5,0,0,0,2.4,1.8,2.4))}
  for(const f of[1,-1]){const R=L.filter(s=>s.face===f),x0=R[0].x,x1=R[R.length-1].x+R[R.length-1].w,z=R[0].y+R[0].h/2;box((x0+x1)/2,35,z+f*5,x1-x0+10,2,R[0].h+20,'#b93a30',0,f*.2)}
  const z=ZK.market;for(let i=0;i<3;i++){const x=z.x+46+i*44,y=z.y+z.h/2+4;for(const o of[-7,7])box(x+o,6,y,5,12,5,'#c8352d');box(x,9,y,9,1.6,9,'#f1ece0')}}
 const mesh=new T.Mesh(merge(parts),new T.MeshLambertMaterial({vertexColors:true}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}

/* ---------- the same from above ---------- */
function drawSport2D(g){const c=BOWL;
 for(const s of bowlSlices(48)){const path=(a,b,d,e)=>{g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(d.x,d.y);g.lineTo(e.x,e.y);g.closePath();g.fill()};g.fillStyle=s.i%2?'#2f8a4c':'#2a7d45';path(s.a,s.b,s.c,s.d);g.strokeStyle=STRIPS[s.i%3];g.lineWidth=8;g.lineCap='butt';g.beginPath();g.moveTo(s.a.x,s.a.y);g.lineTo(s.b.x,s.b.y);g.stroke()}
 const r=(o,k)=>{g.fillStyle=k;g.fillRect(o.x,o.y,o.w,o.h)};r(c.stand,'#b52a2e');r({x:c.stand.x-6,y:c.stand.y-8,w:c.stand.w-10,h:c.stand.h+16},'#f4f1ea');
 r(OVALSTAND,'#e7e3d9');g.strokeStyle='#b9b3a5';g.lineWidth=2;for(let i=1;i<8;i++){const x=OVALSTAND.x+i*20;g.beginPath();g.moveTo(x,OVALSTAND.y);g.lineTo(x,OVALSTAND.y+OVALSTAND.h);g.stroke()}
 r(poolSide.tower,'#c2603a');r(poolSide.canopy,'#2a6fc0');const p=poolSide.paddle;for(const[q,k]of[[p.r,'#c9542f'],[p.r-3,'#58bfe0']]){g.fillStyle=k;g.beginPath();g.arc(p.x,p.y,q,0,7);g.fill()}
 for(const m of MASTS){g.fillStyle='#5a5f63';g.fillRect(m.x-6,m.y-3,12,6)}}
