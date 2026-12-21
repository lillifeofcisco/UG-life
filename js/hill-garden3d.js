// The gardens on Legon Hill in 3D: fountains, stone walls and copings, planters, hedges, flowers and
// the big trees. Where everything stands is in js/hill-garden.js. Things made of the same stuff are
// one mesh, and trees, shrubs and palms are instanced, so the whole garden is a few dozen draw calls.

// a pile of faces that share one material, each with its own tint
function gardenBuilder(){const P=[],N=[],U=[],C=[];const tri=(a,b,c,col,n)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
  for(const p of[a,b,c]){P.push(p[0],p[1],p[2]);N.push(nx,ny,nz);C.push(col.r,col.g,col.b);if(ay>=ax&&ay>=az)U.push(p[0],-p[2]);else{const l2=Math.hypot(nx,nz)||1;U.push((p[2]*nx-p[0]*nz)/l2,p[1])}}};
 return{tri,get n(){return P.length},
 // four corners anticlockwise from outside
 face(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)},
 box(x0,x1,z0,z1,y0,y1,col,top){const f=this.face;f([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],top||col);f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);f([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col)},
 // four corners with a tint each
 quadC(v,c){for(const[i,j,k]of[[0,1,2],[0,2,3]]){const s0=C.length;tri(v[i],v[j],v[k],c[i]);[c[i],c[j],c[k]].forEach((q,m)=>{C[s0+m*3]=q.r;C[s0+m*3+1]=q.g;C[s0+m*3+2]=q.b})}},
 // a block standing on any flat outline, given anticlockwise from above (x, z)
 prism(q,y0,y1,col,top){const n=q.length;for(let i=1;i<n-1;i++)tri([q[0][0],y1,q[0][1]],[q[i][0],y1,q[i][1]],[q[i+1][0],y1,q[i+1][1]],top||col);for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];this.face([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],col)}},
 // a ring between two circles (or polygons, with a small n)
 ring(x,z,r0,r1,y0,y1,col,n,off){const p=(r,i)=>{const a=(i+(off||0))/n*Math.PI*2;return[x+Math.cos(a)*r,z-Math.sin(a)*r]};for(let i=0;i<n;i++){const a=p(r0,i),b=p(r1,i),c=p(r1,i+1),d=p(r0,i+1);this.face([a[0],y1,a[1]],[b[0],y1,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],col);this.face([b[0],y0,b[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[b[0],y1,b[1]],col);this.face([d[0],y0,d[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[d[0],y1,d[1]],col)}},
 mesh(mat,k,name,cast){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U.map(v=>v/k),2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const m=new T.Mesh(g,mat);m.name=name;m.castShadow=!!cast;m.receiveShadow=true;scene.add(m);return m}}}

/* ---------- textures ---------- */
// the hall's stone: rough pink and rust pieces of every size, fitted together with pale joints
function gardenStoneTex(){return cvTex(512,512,(g,w,h)=>{const r=rngOf(61),n=13,s=w/n,pt=[];g.fillStyle='#8f6d5e';g.fillRect(0,0,w,h);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)pt.push([(i+.5+(j%2)*.4+(r()-.5)*.7)*s,(j+.5+(r()-.5)*.62)*s,r()]);
 // each piece is the area nearest its own point, so the pieces fit together and the picture repeats
 const im=g.getImageData(0,0,w,h),d=im.data,C=['#b56a52','#c47c62','#a85a45','#cf8d74','#b87460','#9c5343','#c99a84','#ad6650'].map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=1e9,b=1e9,q=0;const cj=Math.floor(y/s),ci=Math.floor(x/s);for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const jj=(cj+v+n)%n,ii=(ci+u+n)%n,p=pt[jj*n+ii];let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);if(dx>w/2)dx=w-dx;if(dy>h/2)dy=h-dy;dy*=1.45;const e=Math.sqrt(dx*dx+dy*dy);if(e<a){b=a;a=e;q=jj*n+ii}else if(e<b)b=e}
  const o=(y*w+x)*4,c=C[Math.floor(pt[q][2]*C.length)],m=clamp((b-a)/3.4,0,1),sh=.92+.12*clamp((b-a)/14,0,1)+(r()-.5)*.13;for(let k=0;k<3;k++)d[o+k]=clamp((c[k]*m+[158,112,94][k]*(1-m))*sh,0,255)}
 g.putImageData(im,0,0);speck(g,w,h,1600,['rgba(70,34,24,.2)','rgba(240,205,180,.18)','rgba(90,70,60,.2)'],4)})}
function gardenLeafTex(flowers){return cvTex(256,256,(g,w,h)=>{const r=rngOf(flowers?77:33);g.clearRect(0,0,w,h);
 for(let i=0;i<150;i++){const a=r()*6.283,q=Math.sqrt(r())*104,x=128+Math.cos(a)*q,y=128+Math.sin(a)*q,l=15+r()*13,t=i/150,v=Math.floor(120+t*105+r()*30);g.save();g.translate(x,y);g.rotate(a+(r()-.5)*2.4);
  g.fillStyle=flowers?`rgb(${v*.42|0},${v*.55|0},${v*.24|0})`:`rgb(${v*.86|0},${v|0},${v*.62|0})`;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l*.52,l,0);g.quadraticCurveTo(0,l*.52,-l,0);g.fill();g.strokeStyle='rgba(20,40,10,.22)';g.lineWidth=1.6;g.beginPath();g.moveTo(-l,0);g.lineTo(l,0);g.stroke();g.restore()}
 if(flowers)for(let i=0;i<34;i++){const a=r()*6.283,q=Math.sqrt(r())*96,x=128+Math.cos(a)*q,y=128+Math.sin(a)*q;for(let k=0;k<6;k++){g.fillStyle=['#e0482a','#f0683a','#c93420','#ee7f45'][Math.floor(r()*4)];g.beginPath();g.ellipse(x+(r()-.5)*17,y+(r()-.5)*17,6.5,5,r()*3,0,7);g.fill()}}})}
function gardenHedgeTex(){return cvTex(128,128,(g,w,h)=>{const r=rngOf(19);g.fillStyle='#8f9a70';g.fillRect(0,0,w,h);for(let i=0;i<1100;i++){const v=120+r()*130|0;g.fillStyle=`rgb(${v},${v},${v*.72|0})`;g.save();g.translate(r()*w,r()*h);g.rotate(r()*3);g.fillRect(-3,-1.4,6,2.8);g.restore()}})}
// one half of a palm leaf: thin blades hanging off the middle rib
function gardenFrondTex(){return cvTex(256,64,(g,w,h)=>{const r=rngOf(8);g.clearRect(0,0,w,h);for(let i=0;i<31;i++){const x=5+i*7.8,l=h*(.66+.34*Math.sin(Math.min(1,i/21+.18)*Math.PI*.62))*(i>27?.7:1),v=150+r()*85|0;g.strokeStyle=`rgb(${v*.8|0},${v},${v*.55|0})`;g.lineWidth=4.7;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+6,h-l*.55,x+15+r()*6,h-l+1);g.stroke()}g.fillStyle='#c9c795';g.fillRect(0,h-4,w,4)})}

/* ---------- plants ---------- */
// leaves as small flat sprays set over a set of rough balls. Each ball is [x,y,z,rx,ry,rz]; the light
// falls on the sprays as if the crown were solid, darker underneath and yellow-green on top
function leafGeo(balls,per,size,seed,o){o=o||{};const r=rngOf(seed),P=[],N=[],U=[],C=[],top=LIN(o.top||'#ffffff'),bot=LIN(o.bot||'#4d5a40'),c=new T.Color();let y0=1e9,y1=-1e9;for(const b of balls){y0=Math.min(y0,b[1]-b[4]);y1=Math.max(y1,b[1]+b[4])}
 for(const b of balls)for(let i=0;i<per;i++){const v=1-2*(i+.5)/per,a=i*2.39996+r()*.6,q=Math.sqrt(1-v*v),n=[Math.cos(a)*q,v,Math.sin(a)*q],p=[b[0]+n[0]*b[3]*.94,b[1]+n[1]*b[4]*.94,b[2]+n[2]*b[5]*.94];
  // skip sprays buried in the next ball
  if(balls.some(e=>e!==b&&((p[0]-e[0])/e[3])**2+((p[1]-e[1])/e[4])**2+((p[2]-e[2])/e[5])**2<.62))continue;
  const s=size*(.75+r()*.5),e1=new T.Vector3(r()-.5,r()-.5,r()-.5),nn=new T.Vector3(n[0]+(r()-.5)*.9,n[1]+(r()-.5)*.9+.12,n[2]+(r()-.5)*.9).normalize();e1.cross(nn).normalize();const e2=new T.Vector3().crossVectors(nn,e1),k=clamp((p[1]-y0)/(y1-y0),0,1);c.copy(bot).lerp(top,clamp(k*.75+n[1]*.35+(r()-.5)*.25,0,1));
  const V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[p[0]+(e1.x*x+e2.x*y)*s,p[1]+(e1.y*x+e2.y*y)*s,p[2]+(e1.z*x+e2.z*y)*s]);for(const j of[0,1,2,0,2,3]){P.push(...V[j]);N.push(n[0]*.8,n[1]*.8+.35,n[2]*.8);U.push(j===1||j===2?1:0,j>1?1:0);C.push(c.r,c.g,c.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
// the dark middle of a crown, which keeps it solid from far away
const coreGeo=(balls,col,k,g)=>merge(balls.map((b,i)=>part(g||G3.ico,i%3?col:shade2(col,-.12),b[0],b[1],b[2],i,i*2,0,b[3]*k,b[4]*k,b[5]*k)));
function shade2(hex,a){const c=new T.Color(hex);c.multiplyScalar(1+a);return'#'+c.getHexString()}
// a tapering limb from one point to another
function limbGeo(col,a,b,r0,r1,n){const A=new T.Vector3(...a),B2=new T.Vector3(...b),d=B2.clone().sub(A),g=new T.CylinderGeometry(r1,r0,d.length(),n||7,1,true).toNonIndexed();g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())));const m=A.add(B2).multiplyScalar(.5);g.translate(m.x,m.y,m.z);const c=LIN(col),k=new Float32Array(g.attributes.position.count*3);for(let i=0;i<k.length;i+=3){k[i]=c.r;k[i+1]=c.g;k[i+2]=c.b}g.setAttribute('color',new T.BufferAttribute(k,3));return g}
// put many copies of some shapes down: list of [x,y,z, sx,sy,sz, turn, tint]
// Sorted into strips across the hill, so only the strips you can see are drawn. Low plants are left out from far away.
const GSMALL=[];
function plantAll(list,shapes,name){const by={};for(const p of list){const k=Math.floor(p[0]/700);(by[k]=by[k]||[]).push(p)}for(const k in by)plantSome(by[k],shapes,name)}
function gardenLod(x,z){for(const m of GSMALL)m.visible=Math.hypot(m.userData.c.x-x,m.userData.c.z-z)<m.userData.c.radius+1100}
function plantSome(list,shapes,name){const d=new T.Object3D(),c=new T.Color(),bb=new T.Box3();
 // one sphere round all the copies, so the lot is skipped when it's behind you
 for(const p of list)bb.expandByPoint(new T.Vector3(p[0],p[1],p[2]));const all=bb.getBoundingSphere(new T.Sphere());all.radius+=Math.max(...list.map(p=>Math.max(p[3],p[4])*2))+60;
 for(const s of shapes){const g=s.g.clone(),m=new T.InstancedMesh(g,s.m,list.length);
  list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.set(p[3],p[4],p[5]);d.rotation.set(0,p[6],0);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(s.tint)m.setColorAt(i,c.set(p[7]||'#ffffff').convertSRGBToLinear())});
  m.castShadow=s.cast!==false;m.receiveShadow=true;g.boundingSphere=all;m.frustumCulled=true;m.name='garden-'+name;if(s.m.map&&s.m.alphaTest){m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:s.m.map,alphaTest:.5,side:T.DoubleSide})}m.userData.c={x:all.center.x,z:all.center.z,radius:all.radius};if(/shrub|flower/.test(name))GSMALL.push(m);scene.add(m)}}
// a palm: ringed trunk, smooth green shaft under the leaves, and long arching leaves with hanging blades
function palmGeos(o){const w=[],n=o.n,P=[],N=[],U=[],C=[],r=rngOf(o.seed);const seg=o.trunk;for(let i=0;i<seg.length-1;i++)w.push(limbGeo(i%2?o.bark:shade2(o.bark,-.05),[0,seg[i][0],0],[0,seg[i+1][0],0],seg[i][1],seg[i+1][1],9));
 if(o.shaft)w.push(limbGeo('#7d9a4a',[0,1,0],[0,1+o.shaft,0],seg[seg.length-1][1]*1.25,seg[seg.length-1][1]*.7,9));const y=1+(o.shaft||0);
 for(let k=0;k<n;k++){const a=k*2.39996,ring=k/n,lift=o.up-(o.up+o.down)*ring+(r()-.5)*.12,L=o.len*(.86+r()*.25),S=7,pts=[];let ang=lift,px=0,py=0;for(let i=0;i<=S;i++){pts.push([px,py,ang]);ang-=o.bend/S*(1+i*.16);px+=Math.cos(ang)*L/S;py+=Math.sin(ang)*L/S}
  const ca=Math.cos(a),sa=Math.sin(a),c=LIN(ring>.72?'#a3a556':ring<.25?'#cfe08a':'#a9c977'),dk=.72+.28*(1-ring);
  for(let i=0;i<S;i++)for(const sd of[-1,1]){const hw=t=>o.wide*(.45+.75*Math.sin(Math.min(1,t+.12)*Math.PI*.8)),q=(j,out)=>{const[p,h,an]=pts[j],t=j/S,ww=out?hw(t):0,dr=ww*(.42+.35*ring);return[p*ca-sd*ww*sa,y+(h-dr)/o.ys,p*sa+sd*ww*ca]};const A=q(i,0),B2=q(i+1,0),D=q(i+1,1),E=q(i,1),uv=[[i/S,0],[(i+1)/S,0],[(i+1)/S,1],[i/S,1]],V=[A,B2,D,E];
   for(const j of[0,1,2,0,2,3]){P.push(...V[j]);N.push(ca*.35,.9,sa*.35);U.push(uv[j][0],uv[j][1]);C.push(c.r*dk,c.g*dk,c.b*dk)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return[merge(w),g]}

function buildGardenPlants(){const leafT=gardenLeafTex(0),flowerT=gardenLeafTex(1),frondT=gardenFrondTex(),cut=(t,a)=>swayMat(new T.MeshLambertMaterial({map:t,vertexColors:true,alphaTest:.45,side:T.DoubleSide}),a),solid=new T.MeshLambertMaterial({vertexColors:true}),leafM=cut(leafT,.22),bushM=cut(leafT,.1),flowM=cut(flowerT,.1);
 // spreading trees: a low fork and a wide, uneven crown. One unit is the crown's radius
 const spread=seed=>{const r=rngOf(seed),b=[],bark='#5d4a3c',w=[limbGeo(bark,[0,-.12,0],[.02,.42,0],.15,.105,9)];for(let i=0;i<6;i++){const a=i*1.047+r()*.5,q=.5+r()*.16,y=.98+r()*.2;b.push([Math.cos(a)*q,y,Math.sin(a)*q,.36+r()*.1,.27+r()*.08,.36+r()*.1]);w.push(limbGeo(bark,[.02,.38,0],[Math.cos(a)*q*.85,y-.1,Math.sin(a)*q*.85],.065,.025,5))}
  for(let i=0;i<4;i++){const a=i*1.571+r(),q=.24+r()*.14;b.push([Math.cos(a)*q,1.3+r()*.14,Math.sin(a)*q,.35+r()*.08,.27+r()*.07,.35+r()*.08])}b.push([0,1.12,0,.45,.33,.45]);return{b,w:merge(w)}};
 const T0=HTREES.filter(t=>t.kind==='spread'),greens=['#b3bd4c','#86a946','#c4b94c','#6d9443','#9fb84a','#c2b265','#7f9f4e'];
 for(let v=0;v<3;v++){const q=spread(21+v*7),L=T0.filter((t,i)=>i%3===v).map((t,i)=>[t.x,landH(t.x,t.y)-2,t.y,t.s,t.s*(1.12+t.h*.3),t.s,t.h*20,t.s>74?'#6c8f48':greens[(i*3+v)%7]]);
  plantAll(L,[{g:q.w,m:solid},{g:coreGeo(q.b,'#34491f',.8),m:solid},{g:leafGeo(q.b,38,.17,5+v,{top:'#fff6c4',bot:'#6d7a5c'}),m:leafM,tint:1}],'spread')}
 // round-headed mango trees
 {const b=[[0,1.02,0,.72,.52,.72],[.4,.92,.1,.52,.42,.52],[-.36,.94,.22,.52,.42,.54],[-.05,.92,-.42,.54,.42,.5],[.1,1.28,.05,.5,.36,.5]],w=merge([limbGeo('#59483a',[0,-.1,0],[0,.66,0],.13,.09,8)]);
  plantAll(HTREES.filter(t=>t.kind==='dome').map(t=>[t.x,landH(t.x,t.y)-1,t.y,t.s,t.s*1.02,t.s,t.x,'#7fa045']),[{g:w,m:solid},{g:coreGeo(b,'#2f4a20',.84),m:solid},{g:leafGeo(b,70,.15,44,{top:'#e6ecab',bot:'#5f7050'}),m:leafM,tint:1}],'dome')}
 // palms: tall royal palms with thick smooth trunks, and slim young ones beside the stairs
 {const palmM=swayMat(new T.MeshLambertMaterial({map:frondT,vertexColors:true,alphaTest:.4,side:T.DoubleSide}),.0),put=(k,h0,h1,o)=>{const[w,f]=palmGeos(o),L=HTREES.filter(t=>t.kind===k).map(t=>[t.x,landH(t.x,t.y)-1,t.y,1,h0+(h1-h0)*t.h,1,t.x*.7+t.h*9,'#ffffff']);
   plantAll(L,[{g:w,m:solid}],k);// the crown keeps its shape however tall the trunk
   plantAll(L.map(p=>[p[0],p[1]+p[4]-o.ys,p[2],1,o.ys,1,p[6],p[7]]),[{g:f,m:palmM}],k)};
  put('royal',104,152,{seed:5,n:22,len:54,wide:10,up:1.3,down:.5,bend:1.45,bark:'#c9bfae',shaft:.13,ys:100,trunk:[[0,6.4],[.06,4.9],[.3,4.6],[.55,5.2],[.8,4.4],[1,3.5]]});
  put('young',46,112,{seed:9,n:15,len:38,wide:8.5,up:1.38,down:.3,bend:1.45,bark:'#d6cfc2',shaft:.12,ys:70,trunk:[[0,2.9],[.08,2.1],[.4,1.8],[.75,1.7],[1,1.5]]})}
 // shrubs, clipped bushes and cypresses
 {const b=[[0,.55,0,.62,.5,.62],[.42,.42,.2,.44,.4,.44],[-.36,.44,.28,.46,.4,.44],[-.02,.42,-.44,.46,.38,.44]],core=coreGeo(b,'#3c4f26',.84,new T.IcosahedronGeometry(1,0)),gl=leafGeo(b,17,.3,3,{top:'#f3f0b8',bot:'#6d7a58'}),gf=leafGeo(b,17,.31,4,{top:'#ffffff',bot:'#b4b8a4'}),L=k=>HGP.shrubs.filter(s=>k.includes(s.k)).map(s=>[s.x,s.y-1,HY+s.u,s.s,s.s*(.95+(s.a%1)*.35),s.s,s.a,s.k==='yellow'?'#cfc94e':s.a%1<.4?'#7da04a':s.a%1<.75?'#93b352':'#6a9148']);
  plantAll(L(['green','yellow']),[{g:core,m:solid},{g:gl,m:bushM,tint:1}],'shrub');plantAll(L(['red']),[{g:core,m:solid},{g:gf,m:flowM}],'flower');
  const ag=[];for(let i=0;i<16;i++){const a=i*2.4,t=.35+i/16*.95;ag.push(limbGeo(i%2?'#8fa58c':'#a3b59a',[0,.05,0],[Math.cos(a)*Math.cos(t),.1+Math.sin(t),Math.sin(a)*Math.cos(t)],.085,.008,4))}plantAll(L(['agave']),[{g:merge(ag),m:solid}],'agave');
  const cb=[],cone=[];for(let i=0;i<6;i++){const t=i/6,q=.92*(1-t*.82);cb.push([0,.1+t*.86,0,q,.14,q])}const cg=new T.CylinderGeometry(.12,.92,1,9,1).toNonIndexed();cone.push(part(cg,'#2c4a22',0,.5,0));const cl=leafGeo(cb,26,.2,12,{top:'#dfe8a2',bot:'#7d8a62'});
  // the sprays are squashed upright, so they fit the bush's own height
  plantAll(HGP.cones.concat(HGP.cypress).map(q=>[q.x,q.y-.5,HY+q.u,q.r,q.h,q.r,q.x*1.7+q.u,q.h>50?'#6b9048':'#73a04a']),[{g:merge(cone),m:solid},{g:cl,m:bushM,tint:1}],'cone')}}

/* ---------- water ---------- */
let gardenWaterU=null;
function buildGardenWater(){const P=[],E=[],add=(q,y)=>{for(let i=1;i<q.length-1;i++)for(const j of[0,i,i+1]){P.push(q[j][0],y,q[j][1]);E.push(j?0:1)}};
 for(const w of HGP.water){if(w.r){const q=[];for(let i=0;i<w.n;i++){const a=-(i+.5)/w.n*Math.PI*2;q.push([w.x+Math.cos(a)*w.r/Math.cos(Math.PI/w.n)*.99,HY+w.u+Math.sin(a)*w.r/Math.cos(Math.PI/w.n)*.99])}add(q,w.y)}else add([[w.x0,HY+w.u1],[w.x1,HY+w.u1],[w.x1,HY+w.u0],[w.x0,HY+w.u0]],w.y)}
 for(const u of HNICHE)add([[675,HY+u+11],[682,HY+u+9],[682,HY+u-9],[675,HY+u-11]],152);
 const U=gardenWaterU={uT:{value:0},uDay:{value:1},uCam:{value:new T.Vector3()},uFog:{value:new T.Color()},uFogR:{value:new T.Vector2(300,2300)},uSlope:{value:waterM?waterM.material.uniforms.uSlope.value:slopeTex()},top:skyU.top,hor:skyU.hor,sunCol:skyU.sunCol,sunDir:skyU.sunDir},g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,fog:false,vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uCam,uFog,top,hor,sunCol,sunDir;uniform vec2 uFogR;uniform float uT,uDay;uniform sampler2D uSlope;varying vec3 vP;
void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 w=vP.xz,a=texture2D(uSlope,w/70.+uT*vec2(.02,.013)).rg-.502,b=texture2D(uSlope,w/27.+uT*vec2(-.035,.03)).rg-.502;
 // rings spreading from the jet in the middle of the fountain
 vec2 c=w-vec2(${HFOUNT.x.toFixed(1)},${HY.toFixed(1)});float r=length(c),k=r<70.?sin(r*.9-uT*7.)*.1*exp(-r*.045):0.;vec2 s=(a*.22+b*.16)/(1.+d*.0012)+c/max(r,1.)*k;
 vec3 N=normalize(vec3(-s.x,1.,-s.y)),R=reflect(-V,N);R.y=abs(R.y);float F=.03+.97*pow(1.-max(dot(N,V),0.),4.);
 vec3 sky=mix(hor,top,pow(R.y,.5)),deep=mix(vec3(.05,.42,.42),vec3(.16,.66,.6),clamp(.45+(a.x+b.y)*1.8,0.,1.))*(.1+.9*uDay),q=mix(deep,sky,clamp(F,0.,.75));
 float gl=max(dot(R,normalize(sunDir)),0.);q+=sunCol*(pow(gl,380.)*1.6+pow(gl,40.)*.22)*uDay;q+=vec3(.5,.6,.58)*uDay*smoothstep(9.,2.,r)*.7;
 gl_FragColor=vec4(mix(q,uFog,clamp((d-uFogR.x)/(uFogR.y-uFogR.x),0.,1.)),1.);}`}));
 m.name='garden-water';m.onBeforeRender=()=>{U.uT.value=tNow;U.uCam.value.copy(cam.position);U.uFog.value.copy(scene.fog.color);U.uFogR.value.set(scene.fog.near,scene.fog.far);U.uDay.value=clamp(1-darkness()/.66,0,1)};scene.add(m);
 // the jets and the trickles into the niches: drops that rise and fall on their own clock
 const O=[],W=[],r=rngOf(3);for(const j of HGP.jets)for(let i=0;i<j.n;i++){const a=r()*6.283,q=r()*j.s;O.push(j.x,j.y,HY+j.u);W.push(Math.cos(a)*q,j.v*(.8+r()*.2),Math.sin(a)*q,r())}for(const u of HNICHE)for(let i=0;i<22;i++){O.push(672.5,167,HY+u+(r()-.5)*1.4);W.push(5+r()*1.5,3,0,r())}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(O,3));pg.setAttribute('aV',new T.Float32BufferAttribute(W,4));const pm=new T.Points(pg,new T.ShaderMaterial({uniforms:{uT:U.uT,uDay:U.uDay},transparent:true,depthWrite:false,vertexShader:'attribute vec4 aV;uniform float uT;varying float vA;void main(){float L=aV.y>10.?2.*aV.y/40.:.95,t=fract(uT/L+aV.w)*L;vec3 p=position+vec3(aV.x,aV.y,aV.z)*t;p.y-=20.*t*t;vA=1.-.4*t/L;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(900./-q.z,1.,7.);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float uDay;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float a=smoothstep(.5,.15,length(c));gl_FragColor=vec4(vec3(.86,.97,.97)*(.5+.5*uDay),a*vA*.75);}'}));pm.frustumCulled=false;pm.name='garden-drops';scene.add(pm)}

/* ---------- everything together ---------- */
function buildHillGarden3D(){const B0={stone:gardenBuilder(),cope:gardenBuilder(),pave:gardenBuilder(),dry:gardenBuilder(),hedge:gardenBuilder(),plain:gardenBuilder()},W1=LIN('#ffffff'),COL={cope:LIN('#e9ddd0'),terra:LIN('#c0694c'),soil:LIN('#6b5238'),hedge:LIN('#74882f'),hedgeTop:LIN('#c3b83c'),dry:new T.Color(1.22,.68,.42),pave:LIN('#ead9c6')};
 for(const b of HGB){const z0=HY+b.u0,z1=HY+b.u1;
  if(b.m==='stone')B0.stone.box(b.x0,b.x1,z0,z1,b.y0,b.y1,W1);
  else if(b.m==='cope')B0.cope.box(b.x0,b.x1,z0,z1,b.y0,b.y1,b.c?LIN(b.c):COL.cope);
  else if(b.m==='terra')B0.cope.box(b.x0,b.x1,z0,z1,b.y0,b.y1,COL.terra);
  else if(b.m==='pave')B0.pave.box(b.x0,b.x1,z0,z1,b.y0,b.y1,COL.pave);
  else if(b.m==='dry')B0.dry.box(b.x0,b.x1,z0,z1,b.y0,b.y1,COL.dry);
  else if(b.m==='soil')B0.plain.box(b.x0,b.x1,z0,z1,b.y0,b.y1,COL.soil);
  else B0.hedge.box(b.x0,b.x1,z0,z1,b.y0,b.y1,COL.hedge,COL.hedgeTop)}
 // the octagon of the fountain, and the pipe its jet comes from
 {const F=HFOUNT,k=1/Math.cos(Math.PI/8);B0.cope.ring(F.x,HY,(F.r-11)*k,F.r*k,0,10.5,COL.terra,8,.5);B0.cope.ring(F.x,HY,(F.r-1)*k,(F.r+3)*k,0,3.4,LIN('#a9593f'),8,.5);B0.plain.box(F.x-.6,F.x+.6,HY-.6,HY+.6,2,22,LIN('#4d5552'));B0.plain.ring(F.x,HY,0,4,2,7.8,LIN('#8a4a36'),8)}
 // curved walls, round beds and the arches
 const stoneFace=(sh,x0,x1,u,y,cut,tint)=>{const g=new T.ExtrudeGeometry(sh,{depth:x1-x0,bevelEnabled:false,curveSegments:14}),p=g.attributes.position;for(let i=0;i<p.count;i+=3){const q=k=>[x0+p.getZ(i+k),y+p.getY(i+k),HY+u-p.getX(i+k)];cut.tri(q(0),q(1),q(2),tint||(cut===B0.cope?COL.ring:W1))}};
 COL.ring=LIN('#c98c70');
 const arch=(w,h)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI,false);s.lineTo(-w/2,0);return s};
 for(const a of HGP.arches){
  if(a.arc){const[ax,au]=a.a,[bx,bu]=a.b,l=Math.hypot(bx-ax,bu-au),nx=-(bu-au)/l,nu=(bx-ax)/l,ex=(bx-ax)/l*.8,eu=(bu-au)/l*.8,q=w=>{const c=[[ax-ex+nx*w,HY+au-eu+nu*w],[bx+ex+nx*w,HY+bu+eu+nu*w],[bx+ex-nx*w,HY+bu+eu-nu*w],[ax-ex-nx*w,HY+au-eu-nu*w]];return c};B0.stone.prism(q(a.w/2),a.y0,a.y-3,W1);B0.cope.prism(q(a.w/2+1.3),a.y-3,a.y,COL.cope)}
  else if(a.ring){const c=a.m==='hedge'?B0.hedge:a.m==='pave'?B0.pave:B0.cope;c.ring(a.x,HY+a.u,a.r-a.w,a.r,a.y0,a.y,a.m==='hedge'?LIN('#9aa038'):COL[a.m],28)}
  else if(a.small){const s=arch(a.w+4,a.h+2);s.holes.push(arch(a.w,a.h));stoneFace(s,a.x-.4,a.x+1.6,a.u,a.y0-1,B0.cope);const d=arch(a.w,a.h);stoneFace(d,a.x-.5,a.x+.2,a.u,a.y0-1,B0.stone,LIN('#8d7268'))}
  else if(a.niche){// a raised band of pale stone round the arch, and in it a spout over a half-round basin
   const s=arch(39,51);s.holes.push(arch(32,47.5));stoneFace(s,673,675.6,a.u,147,B0.cope);
   B0.stone.box(666,682.5,HY+a.u-12,HY+a.u+12,140,150,W1);const c=B0.cope;c.box(674,683.5,HY+a.u-13,HY+a.u-10.5,150,153,COL.cope);c.box(674,683.5,HY+a.u+10.5,HY+a.u+13,150,153,COL.cope);c.box(681.5,683.5,HY+a.u-10.5,HY+a.u+10.5,150,153,COL.cope);c.box(666,671.5,HY+a.u-5,HY+a.u+5,150,171,COL.ring);c.box(666,672.5,HY+a.u-3,HY+a.u+3,164,168,COL.cope);c.box(666,671,HY+a.u-7,HY+a.u+7,171,173.5,COL.cope)}}
 // the forward face of the tall wall, with the three arched openings cut through it
 {const s=new T.Shape();s.moveTo(-96,0);s.lineTo(96,0);s.lineTo(96,66);s.lineTo(-96,66);s.lineTo(-96,0);for(const u of HNICHE){const h=new T.Path(),x=-u;h.moveTo(x-16,7);h.lineTo(x+16,7);h.lineTo(x+16,38);h.absarc(x,38,16,0,Math.PI,false);h.lineTo(x-16,7);s.holes.push(h)}stoneFace(s,666.4,673.6,0,140,B0.stone);
  for(const u of HNICHE)B0.stone.face([666.6,146,HY+u+16.5],[666.6,146,HY+u-16.5],[666.6,195,HY+u-16.5],[666.6,195,HY+u+16.5],LIN('#b9a097'))}
 // tubs, benches, lamp posts, flagpoles and the parking bays
 const wh=LIN('#efe9df'),pl=B0.plain,bx=(x,z,y0,y1,w,d,c)=>pl.box(x-w/2,x+w/2,z-d/2,z+d/2,y0,y1,c);
 for(const p of HGP.pots){const z=HY+p.u,w=p.w;bx(p.x,z,p.y,p.y+p.h-2,w*.88,w*.88,wh);bx(p.x,z,p.y+p.h-2.4,p.y+p.h,w,w,wh);bx(p.x,z,p.y+p.h,p.y+p.h+.3,w*.8,w*.8,COL.soil)}
 for(const l of HGP.lines)pl.box(l[0],l[2],HY+l[1]-.8,HY+l[1]+.8,214.5,215.6,LIN('#f1efe9'));
 const parts=[],put=(g,c,x,y,z,sx,sy,sz,ry)=>parts.push(part(g,c,x,y,z,0,ry||0,0,sx,sy,sz));
 for(const b of HGP.benches){const c=Math.cos(b.a),s=Math.sin(b.a),z=HY+b.u,at=(f,y,sd,sx,sy,sz)=>put(G3.box,'#f4f1ea',b.x+c*f-s*sd,b.y+y,z+s*f+c*sd,sx,sy,sz,-b.a);for(let i=0;i<3;i++)at(-2.6+i*2.6,9,0,2.1,.9,20);for(let i=0;i<3;i++)at(3.9+i*.4,12+i*2.9,0,.8,2.1,20);for(const e of[-8.4,8.4]){at(-2.8,4.4,e,1.2,8.8,1.2);at(3.6,9.6,e,1.2,19,1.2);at(.4,13.2,e,7.4,.9,1.2)}}
 for(const l of HGP.lamps){const z=HY+l.u;put(G3.cyl6,'#2f3335',l.x,l.y+2,z,2.4,4,2.4);put(G3.cyl6,'#2f3335',l.x,l.y+l.h/2,z,.8,l.h,.8);put(G3.box,'#2f3335',l.x,l.y+l.h,z,5,1,5);const b=new T.Mesh(G3.box,bulbMat);b.scale.set(3.6,6,3.6);b.position.set(l.x,l.y+l.h+3.5,z);scene.add(b);put(G3.box,'#2f3335',l.x,l.y+l.h+7,z,5.4,1.2,5.4)}
 for(const f of HGP.poles){const z=HY+f.u;put(G3.cyl6,'#e9e7e1',f.x,f.y+f.h/2,z,.85,f.h,.85);put(G3.cyl6,'#b9b2a4',f.x,f.y+2,z,2.2,4,2.2);put(G3.ico,'#d9b04a',f.x,f.y+f.h+1,z,1.5,1.5,1.5)}
 // lawns either side of the climb are thin and brown under the big trees, green at the edges
 {const{xs,ys,nx,ny,cell,at}=HGRID,g=gardenBuilder(),ts=HTREES.filter(t=>t.kind==='spread'),dry=new T.Color(1.3,.6,.42),shd=new T.Color(.86,.46,.32),q=new T.Color(),col=(x,y)=>{const u=Math.abs(y-HY),e=clamp(Math.min((u-150)/60,(690-u)/120,(x-716)/70,(1520-x)/60),0,1),n=clamp(.62+.5*Math.sin(x*.021+y*.013)+.4*Math.sin(x*.009-y*.031),0,1),z=ts.some(t=>Math.hypot(t.x-x,t.y-y)<t.s*.9);return q.set('#ffffff').lerp(z?shd:dry,e*n).clone()};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(cell[j*nx+i]||xs[i]<700||xs[i+1]>1540||Math.abs(ys[j]-HY)>720)continue;const p=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]];if(p.some(([a,b])=>onRoad(xs[a],ys[b],16)))continue;const V=p.map(([a,b])=>[xs[a],at(null,a,b)+.35,ys[b]]),K=p.map(([a,b])=>col(xs[a],ys[b]));g.quadC(V,K)}
  if(g.n){const t=TX.grass.clone();t.needsUpdate=true;t.repeat.set(1,1);g.mesh(lam('#ffffff',{map:t,vertexColors:true}),110,'garden-lawn')}}
 // the walls hill3d.js draws between levels take the same stone, so old and new meet without a seam
 const SM=redStoneMat();SM.map=gardenStoneTex();SM.needsUpdate=true;
 const own=t=>{const q=t.clone();q.needsUpdate=true;q.repeat.set(1,1);return q},vc=o=>new T.MeshLambertMaterial(Object.assign({vertexColors:true},o||{}));
 B0.stone.mesh(vc({map:SM.map}),46,'garden-stone',1);B0.cope.mesh(vc({map:cvTex(128,128,(g,w,h)=>{g.fillStyle='#f3f0ec';g.fillRect(0,0,w,h);speck(g,w,h,900,['#ebe6df','#fbf9f6','#e0d9d0'],2)})}),40,'garden-coping',1);
 B0.pave.mesh(vc({map:own(TX.pave)}),60,'garden-paving');B0.dry.mesh(vc({map:own(TX.grass)}),110,'garden-grass');B0.hedge.mesh(vc({map:gardenHedgeTex()}),26,'garden-hedge',1);B0.plain.mesh(vc(),1,'garden-plain',1);
 const pm=new T.Mesh(merge(parts),vc());pm.castShadow=pm.receiveShadow=true;pm.name='garden-things';scene.add(pm);
 buildGardenPlants();buildGardenWater()}
