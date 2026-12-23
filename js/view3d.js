// The first-person 3D view, built with three.js: sky, lighting, buildings, trees,
// vehicles and people in 3D. What each graphics setting draws is in lighter3d.js.

/* ---------- first-person 3D view (three.js) ---------- */
let T=null,R3=null,scene=null,cam=null,hemi=null,sunL=null,torch=null,hood=null,hoodMat=null,hoodParts=null,skyCol=null,bulbMat=null,v3='none',wantFP=false;
const winMats=[],labelS=[],vMesh=new Map(),pMesh=new Map(),noteMeshes=[];let misBeams=[],tgtBeam=null,tgtCone=null,lastHoodCol='';
const c3=$('c3');
function toggleView(){setView(VIEWS[(VIEWS.indexOf(view)+1)%VIEWS.length])}
function setView(v){view=v;const b=$('viewB');if(b)b.textContent=VNAME[v];look.yaw=0;look.pitch=0;
 if(v3!=='ready'){c3.style.display='none';ctx.setTransform(1,0,0,1,0,0);if(v3!=='fail')load3D();return}
 c3.style.display='block';if(v==='tp'&&!player.veh)cam3.yaw=player.a;resize3D()}
let gfx=(()=>{try{return window.localStorage.getItem('legonlife_gfx')||(typeof touchUI!=='undefined'&&touchUI?'medium':'high')}catch(e){return 'high'}})();
let skyMesh=null,skyU=null,stars=null,clouds=[],lampPts=null,lampPools=null,headPts=null,tailPts=null,bushes=null,pedMat=null,vMats=null,TX=null,G3=null,fpsLast=0,fpsT=0,fpsGaps=[],fpsDone=(()=>{try{return !!window.localStorage.getItem('legonlife_gfx')}catch(e){return false}})();
let treeCrowns=null;const V3a=[],C3={},envMats=[];
const LIN=c=>new T.Color(c).convertSRGBToLinear();
// the clock faces on Balme's tower and the Great Hall: hands follow the game clock
const clockHands=[];
function clockAngles(min){const m=((min%1440)+1440)%1440;return{h:(m%720)/720*Math.PI*2,m:(m%60)/60*Math.PI*2}}
function tickClocks(){if(!clockHands.length)return;const a=clockAngles(gameMin);for(const c of clockHands)c.pv.rotation[c.ax]=c.sg*a[c.k]}
function lam(c,o){return new T.MeshLambertMaterial(Object.assign({color:LIN(c)},o||{}))}
function std(c,r,mt,o){const m=new T.MeshStandardMaterial(Object.assign({color:LIN(c),roughness:r==null?.8:r,metalness:mt||0},o||{}));envMats.push(m);return m}
function cvTex(w,h,draw,lin){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(!lin)t.encoding=T.sRGBEncoding;
 try{t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy())}catch(e){}return t}
function speck(g,w,h,n,cols,sz){for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];const s=sz*(.5+Math.random());g.fillRect(Math.random()*w,Math.random()*h,s,s)}}
function textSprite(t,size){const c=document.createElement('canvas'),g=c.getContext('2d'),f=40;g.font=`900 ${f}px Nunito,sans-serif`;const w=Math.ceil(g.measureText(t).width)+36;c.width=w;c.height=64;
 g.fillStyle='rgba(14,18,26,.72)';g.fillRect(0,0,w,64);g.fillStyle='#fcd116';g.fillRect(0,60,w,4);g.font=`900 ${f}px Nunito,sans-serif`;g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,33);
 const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false,transparent:true,fog:false}));const k=(size||1)*.45;s.scale.set(w*k,64*k,1);return s}
function geoBuilder(){const pos=[];return{pos,
 // a strip from a to b, lying y above the ground. On the hill it's laid in short pieces so it follows the slope
 quad(a,b,w,y,off){const L0=Math.hypot(b.x-a.x,b.y-a.y),n=landNear(a,b)?Math.max(1,Math.ceil(L0/18)):0,m=n&&w>20?4:1;
  if(n){const ux=(b.x-a.x)/L0,uy=(b.y-a.y)/L0,p=(t,s)=>{const x=a.x+ux*t-uy*s,z=a.y+uy*t+ux*s;return[x,landH(x,z)+y,z]};
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){const t0=L0*i/n,t1=L0*(i+1)/n,s0=(off||0)-w/2+w*j/m,s1=s0+w/m,A=p(t0,s1),B1=p(t1,s1),C=p(t1,s0),D=p(t0,s0);pos.push(...A,...B1,...C,...A,...C,...D)}return}
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,ux=-dy/l,uy=dx/l,nx=ux*w/2,ny=uy*w/2,ox=ux*(off||0),oy=uy*(off||0);
  pos.push(a.x+ox+nx,y,a.y+oy+ny,b.x+ox+nx,y,b.y+oy+ny,b.x+ox-nx,y,b.y+oy-ny, a.x+ox+nx,y,a.y+oy+ny,b.x+ox-nx,y,b.y+oy-ny,a.x+ox-nx,y,a.y+oy-ny)},
 disc(c,r,y,n){n=n||14;const Y=y,hill=landNear(c,c);if(hill){for(let k=0;k<3;k++)for(let i=0;i<18;i++){const p=(a,q)=>{const x=c.x+Math.cos(a)*q,z=c.y+Math.sin(a)*q;return[x,landH(x,z)+Y,z]},a0=i/18*6.2832,a1=(i+1)/18*6.2832,q0=r*k/3,q1=r*(k+1)/3,A=p(a0,q0),B1=p(a1,q0),C=p(a1,q1),D=p(a0,q1);pos.push(...A,...B1,...C,...A,...C,...D)}return}
  for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;pos.push(c.x,y,c.y,c.x+Math.cos(a1)*r,y,c.y+Math.sin(a1)*r,c.x+Math.cos(a0)*r,y,c.y+Math.sin(a0)*r)}},
 mesh(mat,s){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));const nr=new Float32Array(this.pos.length),uv=new Float32Array(this.pos.length/3*2);
  for(let i=0,j=0;i<this.pos.length;i+=3,j+=2){nr[i+1]=1;uv[j]=this.pos[i]/(s||80);uv[j+1]=this.pos[i+2]/(s||80)}
  g.setAttribute('normal',new T.BufferAttribute(nr,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));const m=new T.Mesh(g,typeof mat==='object'?mat:lam(mat));m.receiveShadow=true;return m}}}
// merge small parts that share one material, coloured per vertex, into one mesh
function part(geo,col,x,y,z,rx,ry,rz,sx,sy,sz){let g=geo.clone();if(sx!=null)g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);if(g.index)g=g.toNonIndexed();
 const c=LIN(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function merge(list){let n=0;for(const g of list)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 for(const g of list){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);o+=g.attributes.position.count}
 const m=new T.BufferGeometry();m.setAttribute('position',new T.BufferAttribute(P,3));m.setAttribute('normal',new T.BufferAttribute(N,3));m.setAttribute('color',new T.BufferAttribute(C,3));m.computeBoundingSphere();return m}
function wallBox(w,h,d,tw,th){const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv,fw=[d,d,w,w,w,w],fh=[h,h,d,d,h,h];
 for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*fw[f]/tw,uv.getY(k)*fh[f]/th)}return g}
function makeTextures(){const X={};
 X.grass=cvTex(256,256,(g,w,h)=>{g.fillStyle='#769157';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=`rgba(${60+Math.random()*40|0},${110+Math.random()*50|0},40,.22)`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,20+Math.random()*40,0,7);g.fill()}
  speck(g,w,h,5000,['#657e46','#859956','#656d3a','#a7a256','#9fa45e'],2)});
 X.asph=cvTex(256,256,(g,w,h)=>{g.fillStyle='#525354';g.fillRect(0,0,w,h);speck(g,w,h,9000,['#3a3c41','#55575d','#2f3135','#606268'],1.6);
  g.strokeStyle='rgba(18,18,20,.55)';g.lineWidth=1;for(let i=0;i<5;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(Math.random()-.5)*30;y+=(Math.random()-.5)*30;g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<6;i++){g.fillStyle='rgba(25,25,28,.22)';g.beginPath();g.arc(Math.random()*w,Math.random()*h,8+Math.random()*20,0,7);g.fill()}});
 X.pave=cvTex(128,128,(g,w,h)=>{g.fillStyle='#c4bcac';g.fillRect(0,0,w,h);speck(g,w,h,1500,['#b5ad9d','#d2cbbd','#a89f8f'],1.5);g.strokeStyle='#958d7e';g.lineWidth=2;
  for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}});
 X.dirt=cvTex(256,256,(g,w,h)=>{g.fillStyle='#a8835e';g.fillRect(0,0,w,h);speck(g,w,h,6000,['#96714d','#b8946c','#8a6644','#c4a07a'],2)});
 X.pitch=cvTex(128,128,(g,w,h)=>{g.fillStyle='#4f9a3c';g.fillRect(0,0,w,h);g.fillStyle='#5aa846';g.fillRect(0,0,w/2,h);speck(g,w,h,1200,['#448a33','#63b04e'],1.5)});
 X.track=cvTex(128,128,(g,w,h)=>{g.fillStyle='#b5523b';g.fillRect(0,0,w,h);speck(g,w,h,1500,['#a4472f','#c2634b'],1.5)});
 X.roofTile=cvTex(128,128,(g,w,h)=>{g.fillStyle='#8f3c26';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<8;c++){const x=c*16+(r%2)*8,y=r*16;g.fillStyle=`hsl(14,55%,${36+Math.random()*12}%)`;g.fillRect(x,y,15,13);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+12,15,3)}});
 X.roofFlat=cvTex(128,128,(g,w,h)=>{g.fillStyle='#8d8b86';g.fillRect(0,0,w,h);speck(g,w,h,2500,['#7d7b76','#9e9c96','#6f6d69'],2);g.fillStyle='rgba(60,50,40,.18)';for(let i=0;i<4;i++){g.beginPath();g.arc(Math.random()*w,Math.random()*h,8+Math.random()*16,0,7);g.fill()}});
 X.glow=cvTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.25,'rgba(255,210,130,.7)');r.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 X.redGlow=cvTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,90,70,1)');r.addColorStop(.3,'rgba(255,40,30,.6)');r.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 X.cloud=cvTex(256,128,(g,w,h)=>{for(let i=0;i<22;i++){const x=40+Math.random()*176,y=50+Math.random()*40,r=18+Math.random()*30;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
 X.star=cvTex(16,16,(g,w,h)=>{const r=g.createRadialGradient(8,8,0,8,8,8);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
 // main gate: the dark pierced screen band, and a wing wall with dark windows over a red-brown plinth
 X.lattice=cvTex(128,64,(g,w,h)=>{g.fillStyle='#f4f0e6';g.fillRect(0,0,w,h);g.fillStyle='#2f2722';g.fillRect(0,8,w,h-16);g.strokeStyle='#e9e3d6';g.lineWidth=3;
  for(let c=0;c<=8;c++){g.beginPath();g.moveTo(c*16,8);g.lineTo(c*16,h-8);g.stroke()}g.beginPath();g.moveTo(0,32);g.lineTo(w,32);g.stroke();
  g.lineWidth=2;for(let c=0;c<8;c++)for(let r=0;r<2;r++){const x=c*16+8,y=8+r*24+12;g.beginPath();g.moveTo(x,y-8);g.lineTo(x+6,y);g.lineTo(x,y+8);g.lineTo(x-6,y);g.closePath();g.stroke()}});
 X.gateWall=cvTex(256,128,(g,w,h)=>{g.fillStyle='#f4f0e6';g.fillRect(0,0,w,h);speck(g,w,h,1500,['#e8e3d8','#fbf9f3'],1.5);g.fillStyle='#8a3b28';g.fillRect(0,h-19,w,19);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,h-21,w,3);
  for(const x of[36,156]){g.fillStyle='#d9d2c4';g.fillRect(x-4,28,72,62);g.fillStyle='#2a2522';g.fillRect(x,32,64,54);g.fillStyle='rgba(160,180,195,.35)';for(let s=0;s<7;s++)g.fillRect(x,36+s*7.5,64,2);g.fillStyle='#d9d2c4';g.fillRect(x+30,32,4,54)}});
 return X}
// a hipped tile roof with a flared skirt at the eaves, in the style of the old Legon buildings
function hipInto(out,cx,y0,cz,a,b,h,fl,sof){const sw=a<b;if(sw){const t=a;a=b;b=t}const A=a/2,Bz=b/2,e=fl?Math.min(a,b)*.12:0,hs=fl?h*.2:0,rl=A-Bz;
 const P=(x,y,z)=>sw?[cx+z,y0+y,cz+x]:[cx+x,y0+y,cz+z];
 const O=[[-A,-Bz],[A,-Bz],[A,Bz],[-A,Bz]].map(q=>P(q[0],0,q[1])),M=[[-A+e,-Bz+e],[A-e,-Bz+e],[A-e,Bz-e],[-A+e,Bz-e]].map(q=>P(q[0],hs,q[1])),r1=P(-rl,h,0),r2=P(rl,h,0),c=[cx,y0,cz];
 const tri=(p,q,r)=>{const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const dx=(p[0]+q[0]+r[0])/3-c[0],dy=(p[1]+q[1]+r[1])/3-c[1]+.01,dz=(p[2]+q[2]+r[2])/3-c[2];if(nx*dx+ny*dy+nz*dz<0){const t=q;q=r;r=t}out.push(...p,...q,...r)};
 const quad=(p,q,r,s2)=>{tri(p,q,r);tri(p,r,s2)};
 if(fl)for(let i=0;i<4;i++){const j=(i+1)%4;quad(O[i],O[j],M[j],M[i])}
 quad(M[0],M[1],r2,r1);quad(M[2],M[3],r1,r2);tri(M[1],M[2],r2);tri(M[3],M[0],r1);
 if(sof)sof.push(...O[0],...O[2],...O[1],...O[0],...O[3],...O[2])}
function roofMesh(arr,mat,flat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();
 const n=g.attributes.normal.array,uv=new Float32Array(arr.length/3*2);
 for(let i=0;i<arr.length;i+=9){const nx=Math.abs(n[i]),nz=Math.abs(n[i+2]);for(let k=0;k<3;k++){const o=i+k*3,j=o/3*2;if(flat||nz>=nx){uv[j]=arr[o]/24;uv[j+1]=(arr[o+2]*(n[i+2]<0?-1:1)+arr[o+1]*.6)/24}else{uv[j]=arr[o+2]/24;uv[j+1]=(arr[o]*(n[i]<0?-1:1)+arr[o+1]*.6)/24}}}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m}
function gfxLabel(){const b=document.getElementById('gfxB');if(b)b.textContent='Graphics: '+(gfx==='high'?'High':gfx==='medium'?'Medium':'Low')}
gfxLabel();
function setGfx(q){gfx=q;try{window.localStorage.setItem('legonlife_gfx',q)}catch(e){}gfxLabel();
 if(!R3)return;const hi=q!=='low';shadowSetup();if(bushes)bushes.visible=hi;for(const c of clouds)c.visible=hi;scene.fog.far=gfxOf().fog;
 scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}});resize3D()}
function load3D(){if(v3==='loading')return;if(window.THREE){T=window.THREE;ready3D();return}v3='fail';toast("Using the flat map because the local 3D library could not load.")}
function ready3D(){try{init3D();v3='ready';setView(view)}catch(e){console.error(e);v3='fail';c3.style.display='none';toast("The 3D view couldn't start on this device, so you're on the flat map.")}}
// Once, on a device with no graphics choice saved: after 2 seconds of play to warm up, time 5
// seconds of frames. Slower than 22 a second goes to Low. High slower than 28 goes to Medium, which is
// timed again and goes to Low under 28. (28, because an iPhone saving battery holds every page at 30.) Pauses, cards
// and the phone don't count, and the middle value ignores the odd long stall.
function fpsCheck(now){if(fpsDone)return;if(mode!=='play'){fpsLast=0;return}
 const gap=fpsLast?now-fpsLast:0;fpsLast=now;if(!gap)return;
 fpsT+=Math.min(gap,1000);if(fpsT>2000)fpsGaps.push(gap);if(fpsT<7000)return;
 fpsDone=true;const mid=fpsGaps.sort((a,b)=>a-b)[fpsGaps.length>>1];fpsGaps=[];
 if(gfx==='high'&&mid>1000/28&&mid<=1000/22){setGfx('medium');fpsDone=false;fpsT=0;return}
 if(mid>1000/(gfx==='medium'?28:22)){setGfx('low');toast('Switched to low graphics so the game runs smoothly. You can change it in the menu.')}}
function resize3D(){if(!R3)return;R3.setPixelRatio(Math.min(window.devicePixelRatio||1,gfxOf().px));R3.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix()}
function init3D(){
 R3=new T.WebGLRenderer({canvas:c3,antialias:true,powerPreference:'high-performance'});
 try{c3.addEventListener('webglcontextlost',e=>{e.preventDefault();if(typeof drop3D==='function')drop3D("The 3D view stopped working here, so you're on the flat map.")})}catch(e){}
 R3.outputEncoding=T.sRGBEncoding;
 TX=makeTextures();
 scene=new T.Scene();skyCol=new T.Color(0xbfe3f5);scene.fog=new T.Fog(0xbfe3f5,320,gfxOf().fog);
 cam=new T.PerspectiveCamera(72,1,2,4200);cam.rotation.order='YXZ';scene.add(cam);resize3D();
 G3={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,14),cyl6:new T.CylinderGeometry(1,1,1,7),sph:new T.SphereGeometry(1,12,9),ico:new T.IcosahedronGeometry(1,1),torus:new T.TorusGeometry(4.2,1.3,8,18)};
 // sky dome with a sun disc, stars and clouds
 skyU={top:{value:new T.Color()},hor:{value:new T.Color()},sunDir:{value:new T.Vector3(0,1,0)},sunCol:{value:new T.Color()},glow:{value:1}};
 skyMesh=new T.Mesh(new T.SphereGeometry(3900,32,16),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,sunCol,sunDir;uniform float glow;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.5));if(d.y<0.)c=hor*.92;float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(smoothstep(.9985,.9993,s)*1.6+pow(s,14.)*.32*glow);gl_FragColor=vec4(c,1.);}'}));
 skyMesh.renderOrder=-10;skyMesh.frustumCulled=false;scene.add(skyMesh);
 {const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*6.283,e=Math.random()*1.3+.15;p[i*3]=Math.cos(a)*Math.cos(e)*3500;p[i*3+1]=Math.sin(e)*3500;p[i*3+2]=Math.sin(a)*Math.cos(e)*3500}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial({map:TX.star,size:7,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,opacity:0}));stars.frustumCulled=false;stars.renderOrder=-9;scene.add(stars)}
 for(let i=0;i<18;i++){const s=new T.Sprite(new T.SpriteMaterial({map:TX.cloud,transparent:true,depthWrite:false,fog:false,opacity:.85}));const k=500+Math.random()*500;s.scale.set(k,k*.42,1);
  s.userData={x:Math.random()*W*1.6-W*.3,z:Math.random()*H*1.4-H*.2,y:620+Math.random()*260};s.renderOrder=-8;s.visible=gfx!=='low';scene.add(s);clouds.push(s)}
 // lights
 hemi=new T.HemisphereLight(0xd9ecff,0x55603c,.6);scene.add(hemi);
 sunL=new T.DirectionalLight(0xfff1d0,.9);
 if(sunL.shadow){const sc=sunL.shadow.camera;sc.left=-620;sc.right=620;sc.top=620;sc.bottom=-620;sc.near=20;sc.far=2600;sunL.shadow.bias=-.0005;sunL.shadow.normalBias=.6}
 scene.add(sunL,sunL.target);
 torch=new T.SpotLight(0xfff0c0,0,1100,.6,.55,1);torch.position.set(0,-2,0);cam.add(torch);torch.target.position.set(0,-40,-220);cam.add(torch.target);
 // Avoid out-of-range environment reflections on mobile and software WebGL.
 const add=(m,cast,recv)=>{m.castShadow=!!cast;m.receiveShadow=recv!==false;scene.add(m);return m};
 // ground
 {const gm=lam('#ffffff',{map:TX.grass});TX.grass.repeat.set((W+5000)/110,(H+5000)/110);add(new T.Mesh(groundWithPool(),gm))}
 buildHillGround();
 // roads with kerbs, lane paint and edge lines
 {const kerb=geoBuilder(),asph=geoBuilder(),yel=geoBuilder(),wht=geoBuilder(),edge=geoBuilder();
  for(const s of segs){kerb.quad(s.a,s.b,s.w+18,.7);asph.quad(s.a,s.b,s.w,1.3);
   if(MED[s.r.k]){const e=s.w/2-6,l=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y);if(l>70){const at=t=>({x:s.a.x+(s.b.x-s.a.x)*t/l,y:s.a.y+(s.b.y-s.a.y)*t/l}),gap=p=>{const c=ROUND.find(c=>Math.hypot(c.x-p.x,c.y-p.y)<3);return c?c.o:40},a=at(gap(s.a)),b=at(l-gap(s.b));for(const o of[e,-e])edge.quad(a,b,2.4,1.75,o)}}
   else if(s.r.k!=='st'){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l=Math.hypot(dx,dy);for(let t=20;t<l-28;t+=56){const a={x:s.a.x+dx*t/l,y:s.a.y+dy*t/l},b={x:s.a.x+dx*(t+28)/l,y:s.a.y+dy*(t+28)/l};(s.r.k==='hw'?wht:yel).quad(a,b,3.4,1.8)}
    if(l>70){const a={x:s.a.x+dx*30/l,y:s.a.y+dy*30/l},b={x:s.b.x-dx*30/l,y:s.b.y-dy*30/l};edge.quad(a,b,2.4,1.75,s.w/2-6);edge.quad(a,b,2.4,1.75,-(s.w/2-6))}}}
  for(const r of roads)for(const p of r.pts){kerb.disc(p,r.w/2+9,.7);asph.disc(p,r.w/2,1.3)}
  for(const c of ROUND){kerb.disc(c,c.o+9,.7,40);asph.disc(c,c.o,1.3,40)}
  scene.add(kerb.mesh(lam('#ffffff',{map:TX.pave}),40),asph.mesh(asphM=lam('#ffffff',{map:TX.asph}),90),yel.mesh('#e9c43a'),wht.mesh('#f2f2f2'),edge.mesh('#e8e8e8'))}
 // open areas
 const flat=(x,y,w,h,mat,yy)=>{const m=new T.Mesh(new T.BoxGeometry(w,1,h),mat);m.position.set(x+w/2,(yy||.9)+landH(x+w/2,y+h/2),y+h/2);return add(m)};
 const tex=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(rx,ry);return c};
 const oval=(X,Y,rx,ry,mat,yy)=>{const m=new T.Mesh(new T.CylinderGeometry(1,1,1,48),mat);m.scale.set(rx,1,ry);m.position.set(X,yy,Y);add(m)};
 for(const z of Z){if(z.t==='field')flat(z.x,z.y,z.w,z.h,lam('#ffffff',{map:tex(TX.pitch,z.w/60,1)}));
  else if(z.t==='track'){flat(z.x,z.y,z.w,z.h,lam(TRACK_BLUE),.8);flat(z.x+18,z.y+18,z.w-36,z.h-36,lam('#ffffff',{map:tex(TX.pitch,(z.w-36)/60,1)}),1.2)}
  else if(z.t==='stadium'){const x=z.x+z.w/2,y=z.y+z.h/2,a=BOWL.deep,b=a+BOWL.track,wt=lam('#ffffff');oval(x,y,z.w/2,z.h/2,lam('#b9b6ae'),.6);oval(x,y,z.w/2-a,z.h/2-a,lam(TRACK_BLUE),.8);for(const k of[1,2,3]){oval(x,y,z.w/2-a-k*7,z.h/2-a-k*7,wt,.8+k*.04);oval(x,y,z.w/2-a-k*7-.9,z.h/2-a-k*7-.9,lam(TRACK_BLUE),.82+k*.04)}oval(x,y,z.w/2-b,z.h/2-b,lam('#ffffff',{map:tex(TX.pitch,3,1)}),1.2)}
  else if(z.t==='market')flat(z.x,z.y,z.w,z.h,lam('#d9c6b4',{map:tex(TX.pave,z.w/40,z.h/40)}));
  else if(z.t==='hard'){flat(z.x,z.y,z.w,z.h,lam('#4f8f62'),.86);const wt=lam('#f4f4f0');for(const[x,y,w,h]of hardCourts(z)){flat(x+5,y+5,w-10,h-10,lam('#3d78bd'),.94);flat(x+5,y+h/2-.6,w-10,1.2,wt,1);for(const o of[8,w-9])flat(x+o,y+8,1.2,h-16,wt,1)}}
  else if(z.t==='yard')flat(z.x,z.y,z.w,z.h,lam('#ffffff',{map:tex(TX.dirt,z.w/90,z.h/90)}));
  else if(z.t==='court')flat(z.x,z.y,z.w,z.h,lam('#c0623b'));
  // the garden between the Diaspora halls: lawns, crossing paths and a round bed in the middle
  else if(z.t==='garden'){const cx=z.x+z.w/2,cz=z.y+z.h/2,pv=lam('#d8cdb6',{map:tex(TX.pave,3,6)});flat(z.x,z.y,z.w,z.h,lam('#b9d99a',{map:tex(TX.grass,z.w/110,z.h/110)}));flat(cx-9,z.y,18,z.h,pv,.94);flat(z.x,cz-9,z.w,18,pv,.94);for(const o of[-.3,.3])flat(z.x,cz+o*z.h-6,z.w,12,pv,.94);
   oval(cx,cz,52,52,pv,.97);oval(cx,cz,26,26,lam('#b3a48d'),1.6);oval(cx,cz,23,23,lam('#4d8a3c'),2.6);const bed=new T.Mesh(G3.ico,lam('#b8406a'));bed.scale.set(16,7,16);bed.position.set(cx,4,cz);add(bed,1)}
  if(z.n){const s=textSprite(z.n,.8);s.position.set(z.x+z.w/2,40+landH(z.x+z.w/2,z.y+z.h/2),z.y+z.h/2);scene.add(s);labelS.push(s)}}
 // instanced extras collected while building, drawn in one call each
 const IB={},ib=(k,geo,mat,cast)=>IB[k]||(IB[k]={geo,mat,cast,list:[]}),put=(k,x,y,z,sx,sy,sz,ry)=>IB[k].list.push([x,y,z,sx,sy,sz,ry||0]);
 const roofM2=(()=>{const t=TX.roofTile.clone();t.needsUpdate=true;t.repeat.set(1,1);return lam('#ffffff',{map:t})})(),sofM=lam('#5a4030');
 // every building, from its blueprint
 buildBuildings3D();buildBalme3D();
 buildRoadArt3D();buildSportArt3D();
 // the South Gate, the drive-through one by the stadium: white walls, square pillars, a dark pierced screen,
 // round windows, terracotta hipped roofs, dark windows over a red-brown plinth on the wings
 {const g=GATE,X=g.x,Zc=g.z,D=g.D,hf=g.half,inr=g.inner,cream=lam('#f4f0e6'),plin=lam('#8a3b28'),rf=[],sf=[];
  const bx=(x,y,z,sx,sy,sz,m)=>{const o=new T.Mesh(G3.box,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);return add(o,1)};
  for(const o of[-hf,-inr,inr,hf])for(const fx of[-1,1]){bx(X+fx*(D/2-4.5),21,Zc+o,9,42,9,cream);bx(X+fx*(D/2-4.5),2.5,Zc+o,10.5,5,10.5,plin)}
  bx(X,42.5,Zc,D,3,2*hf+9,cream);
  {const t=TX.lattice.clone();t.needsUpdate=true;const lm=lam('#ffffff',{map:t}),m=new T.Mesh(wallBox(D,18,2*inr-9,22,18),[lm,lm,cream,cream,cream,cream]);m.position.set(X,53,Zc);add(m,1)}
  for(const s2 of[-1,1]){const z0=Zc+s2*inr,z1=Zc+s2*(hf+4.5);bx(X,53,(z0+z1)/2,D,18,Math.abs(z1-z0)+9,cream);
   for(const fx of[-1,1]){const r=new T.Mesh(new T.TorusGeometry(5.2,1.1,8,20),cream);r.rotation.y=Math.PI/2;r.position.set(X+fx*(D/2+.4),53,(z0+z1)/2);add(r,1);
    const gl2=new T.Mesh(new T.CircleGeometry(5,20),lam('#2a2522'));gl2.rotation.y=fx*Math.PI/2;gl2.position.set(X+fx*(D/2+.15),53,(z0+z1)/2);scene.add(gl2)}}
  bx(X,63,Zc,D+2,2,2*hf+11,cream);hipInto(rf,X,63.5,Zc,D+22,2*hf+30,22,1,sf);
  {const wt=TX.gateWall,wmt=lam('#ffffff',{map:wt});for(const s2 of[-1,1]){const L=g.WL-4.5,zc=Zc+s2*(hf+4.5+L/2),m=new T.Mesh(wallBox(D,34,L,64,34),[wmt,wmt,cream,cream,wmt,wmt]);m.position.set(X,17,zc);add(m,1);
   hipInto(rf,X,33.5,zc,D+16,L+12,15,1,sf)}}
  add(roofMesh(rf,roofM2),1);scene.add(roofMesh(sf,sofM,1));
  const s=textSprite('SOUTH GATE',.9);s.position.set(X,104,Zc);scene.add(s);labelS.push(s)}
 // bus shelters
 for(const s of shelters){const roof=new T.Mesh(G3.box,std('#2e86c1',.5,.3));roof.scale.set(s.w+6,3,s.h+6);roof.position.set(s.x+s.w/2,30,s.y+s.h/2);add(roof,1);
  const bench=new T.Mesh(G3.box,lam('#6d4c2f'));bench.scale.set(s.w*.8,2,5);bench.position.set(s.x+s.w/2,9,s.y+s.h/2);add(bench,1);
  for(const dx of[-1,1]){const post=new T.Mesh(G3.box,std('#cccccc',.4,.6));post.scale.set(2,30,2);post.position.set(s.x+s.w/2+dx*s.w/2,15,s.y+s.h/2);add(post,1)}}
 // food stalls in the yard behind Bush Canteen (the Night Market's shops are in sport-art.js)
 for(const s of stalls){if(s.shop)continue;const c=new T.Mesh(G3.box,lam('#7b5a3a'));c.scale.set(s.w,10,s.h);c.position.set(s.x+s.w/2,5,s.y+s.h/2);add(c,1);
  const can=new T.Mesh(new T.ConeGeometry(Math.max(s.w,s.h)*.8,12,4),lam(s.c));can.rotation.y=Math.PI/4;can.position.set(s.x+s.w/2,26,s.y+s.h/2);add(can,1);
  const post=new T.Mesh(G3.box,lam('#555555'));post.scale.set(2,20,2);post.position.set(s.x+s.w/2,14,s.y+s.h/2);add(post,1);
  for(let k=0;k<3;k++){const bowl=new T.Mesh(G3.sph,lam(['#e67e22','#f1c40f','#c0392b'][k]));bowl.scale.set(3,1.6,3);bowl.position.set(s.x+6+k*9,10.8,s.y+s.h/2);scene.add(bowl)}}
 // fountain
 {const b=new T.Mesh(new T.CylinderGeometry(FOUNT.r,FOUNT.r+2,6,32),lam('#d7dde2'));b.position.set(FOUNT.x,3,FOUNT.y);add(b,1);const w=new T.Mesh(new T.CylinderGeometry(FOUNT.r-4,FOUNT.r-4,1,32),std('#4fb3e0',.05,.2));w.position.set(FOUNT.x,6.2,FOUNT.y);add(w);
  const j=new T.Mesh(new T.CylinderGeometry(1.5,3,26,10),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.6}));j.position.set(FOUNT.x,13,FOUNT.y);scene.add(j)}
 // trees: broadleaf crowns from three blobs, palms with drooping fronds
 {const d=new T.Object3D(),col=new T.Color();const broad=trees.filter(t=>!t.palm),palms=trees.filter(t=>t.palm);
  const trunk=new T.InstancedMesh(new T.CylinderGeometry(.7,1,1,7),lam('#6d4c2f'),trees.length);
  const leafM=swayMat(new T.MeshPhongMaterial({color:0xffffff,flatShading:true,shininess:4,specular:0x111111}),1);const crown=treeCrowns=new T.InstancedMesh(G3.ico,leafM,Math.max(1,broad.length*3));
  const fg=new T.BufferGeometry();{const p=[],nS=8;for(let i=0;i<nS;i++){const a=i/nS,b=(i+1)/nS,wa=Math.sin(a*Math.PI)*.16+.02,wb=Math.sin(b*Math.PI)*.16+.02,ya=-a*a*.55,yb=-b*b*.55;p.push(a,ya,-wa,b,yb,-wb,b,yb,wb,a,ya,-wa,b,yb,wb,a,ya,wa)}fg.setAttribute('position',new T.Float32BufferAttribute(p,3));fg.computeVertexNormals()}
  const frond=new T.InstancedMesh(fg,swayMat(new T.MeshLambertMaterial({color:LIN('#2f7d32'),side:T.DoubleSide}),1.6),Math.max(1,palms.length*8));
  let ti=0,ci=0,fi=0;
  for(const t of trees){if(t.own)continue;const th=t.palm?62+t.h*24:22+t.h*12+(t.tall||0),r=t.palm?3:4+t.s*.08;const g0=landH(t.cx,t.cy);d.position.set(t.cx,g0+th/2,t.cy);d.rotation.set(0,0,0);d.scale.set(r,th,r);d.updateMatrix();trunk.setMatrixAt(ti++,d.matrix);
   if(t.palm){for(let k=0;k<8;k++){d.position.set(t.cx,g0+th,t.cy);d.rotation.set(0,k/8*6.283+t.h*3,.25+((k%2)*.25));d.scale.set(30+t.s*.4,30,30);d.updateMatrix();frond.setMatrixAt(fi++,d.matrix)}}
   else{const s=t.s*1.05;for(let k=0;k<3;k++){const a=k*2.1+t.h*6;d.position.set(t.cx+Math.cos(a)*s*.42,g0+th+s*.55+(k===0?s*.25:0),t.cy+Math.sin(a)*s*.42);d.rotation.set(t.h*3,a,0);d.scale.set(s*.72,s*.6,s*.72);d.updateMatrix();crown.setMatrixAt(ci,d.matrix);
    col.set(['#2e7a35','#3b8a3a','#4a9440','#2a6b30'][(k+Math.floor(t.h*4))%4]).convertSRGBToLinear();crown.setColorAt(ci++,col)}}}
  crown.count=ci;trunk.count=ti;frond.count=fi;if(crown.instanceColor)crown.instanceColor.needsUpdate=true;[trunk,crown,frond].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)})}
 // hedges and bushes beside buildings and paths
 {const list=[];for(const b of B){const n=Math.round((b.w+b.h)/22);for(let k=0;k<n;k++){const side=k%4,u=Math.random();let x,y;
   if(side===0){x=b.x+u*b.w;y=b.y-9}else if(side===1){x=b.x+u*b.w;y=b.y+b.h+9}else if(side===2){x=b.x-9;y=b.y+u*b.h}else{x=b.x+b.w+9;y=b.y+u*b.h}
   const p=P[b.k];if(p&&Math.hypot(p.x-x,p.y-y)<44)continue;if(!b.walls.some(q=>x>q.x-12&&x<q.x+q.w+12&&y>q.y-12&&y<q.y+q.h+12)||b.posts.some(q=>q.r&&Math.hypot(q.cx-x,q.cy-y)<12))continue;if(!onRoad(x,y)&&!hillZone(x,y)&&!BGROUND.has(x,y))list.push([x,y])}} // the hill has its own planting: hill-garden.js
  const d=new T.Object3D(),col=new T.Color();bushes=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),swayMat(new T.MeshPhongMaterial({color:0xffffff,flatShading:true,shininess:4,specular:0x111111}),.5),Math.max(1,list.length));
  list.forEach((q,i)=>{const s=5+Math.random()*4;d.position.set(q[0],landH(q[0],q[1])+s*.55,q[1]);d.rotation.set(Math.random(),Math.random()*6,0);d.scale.set(s*1.3,s*.9,s*1.3);d.updateMatrix();bushes.setMatrixAt(i,d.matrix);
   col.set(Math.random()<.15?'#b8406a':Math.random()<.5?'#3d7f34':'#4e8f3a').convertSRGBToLinear();bushes.setColorAt(i,col)});
  if(bushes.instanceColor)bushes.instanceColor.needsUpdate=true;bushes.castShadow=true;bushes.receiveShadow=true;bushes.visible=gfx!=='low';scene.add(bushes)}
 // street lamps with glows and light pools for the night
 {const n=lamps.length,d=new T.Object3D(),metal=std('#3d4045',.5,.6);ib('pole',G3.cyl6,metal,1);ib('arm',G3.box,metal,1);ib('lhead',G3.box,lam('#2a2c30'),1);
  bulbMat=new T.MeshBasicMaterial({color:0x777766});const bulb=new T.InstancedMesh(G3.box,bulbMat,Math.max(1,n));const gp=new Float32Array(n*3);
  const near=l=>{let best=null,bd=1e9;for(const s of segs){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,L=dx*dx+dy*dy;let t=L?((l.x-s.a.x)*dx+(l.y-s.a.y)*dy)/L:0;t=Math.max(0,Math.min(1,t));const px=s.a.x+dx*t,py=s.a.y+dy*t,dd=Math.hypot(px-l.x,py-l.y);if(dd<bd){bd=dd;best={x:px,y:py}}}return best||{x:l.x+1,y:l.y}};
  lamps.forEach((l,i)=>{const q=near(l),a=Math.atan2(q.y-l.y,q.x-l.x),hx=l.x+Math.cos(a)*12,hz=l.y+Math.sin(a)*12;
   const g0=landH(l.x,l.y);l.z=landH(hx,hz);put('pole',l.x,g0+23,l.y,1.3,46,1.3);put('arm',l.x+Math.cos(a)*6,g0+46,l.y+Math.sin(a)*6,13,1.4,1.4,-a);put('lhead',hx,g0+45.5,hz,7,2.2,4,-a);
   d.position.set(hx,g0+44.2,hz);d.rotation.set(0,-a,0);d.scale.set(5.5,.6,3);d.updateMatrix();bulb.setMatrixAt(i,d.matrix);gp[i*3]=hx;gp[i*3+1]=g0+43;gp[i*3+2]=hz});
  scene.add(bulb);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(gp,3));
  lampPts=new T.Points(g,new T.PointsMaterial({map:TX.glow,size:46,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));scene.add(lampPts);
  const pg=new T.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);lampPools=new T.InstancedMesh(pg,new T.MeshBasicMaterial({map:TX.glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}),Math.max(1,n));
  lamps.forEach((l,i)=>{d.position.set(gp[i*3],l.z+2.6,gp[i*3+2]);d.rotation.set(0,0,0);d.scale.set(110,1,110);d.updateMatrix();lampPools.setMatrixAt(i,d.matrix)});scene.add(lampPools)}
 for(const k in IB){const o=IB[k];if(!o.list.length)continue;const im=new T.InstancedMesh(o.geo,o.mat,o.list.length),d=new T.Object3D();
  o.list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.set(p[3],p[4],p[5]);d.rotation.set(0,p[6],0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.castShadow=!!o.cast;im.receiveShadow=true;scene.add(im)}
 // mission beams and target
 misBeams=MIS.map(m=>{const b=new T.Mesh(new T.CylinderGeometry(16,16,240,20,1,true),new T.MeshBasicMaterial({color:LIN(m.col),transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}));b.position.set(m.at.x,120+landH(m.at.x,m.at.y),m.at.y);scene.add(b);return b});
 tgtBeam=new T.Mesh(new T.CylinderGeometry(26,26,320,24,1,true),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide}));scene.add(tgtBeam);
 tgtCone=new T.Mesh(new T.ConeGeometry(12,24,4),new T.MeshBasicMaterial({color:0xffffff}));tgtCone.rotation.x=Math.PI;scene.add(tgtCone);
 // cedi notes
 for(const n of notes){const m=new T.Mesh(G3.box,new T.MeshLambertMaterial({color:LIN('#2e8b57'),emissive:LIN('#1f6b3f'),emissiveIntensity:.7}));m.scale.set(14,1.5,8);scene.add(m);noteMeshes.push(m)}
 // vehicles and people
 vMats={paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.35}),glass:new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.7}),
  matte:new T.MeshLambertMaterial({vertexColors:true}),light:new T.MeshBasicMaterial({vertexColors:true})};envMats.push(vMats.paint,vMats.glass);
 pedMat=new T.MeshLambertMaterial({vertexColors:true});
 veh.forEach(v=>vMesh.set(v,mkVeh(v)));peds.forEach(p=>pMesh.set(p,mkPed(p)));
 {const n=veh.length*2;for(const [k,tx,sz] of [['h',TX.glow,34],['t',TX.redGlow,18]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
   const p=new T.Points(g,new T.PointsMaterial({map:tx,size:sz,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));p.frustumCulled=false;scene.add(p);if(k==='h')headPts=p;else tailPts=p}}
 // what you see of your own ride
 hood=new T.Group();cam.add(hood);hoodMat=std('#2f6fd6',.3,.35);const dk=lam('#1d1f23'),chrome=std('#c9ccd1',.25,.8);
 const hm=(geo,mat,sx,sy,sz,x,y,z,rx,ry,rz)=>{const m=new T.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);return m};
 const hb=hm(G3.box,hoodMat,36,2,34,0,-11.5,-42,.07);
 const dash=new T.Group();dash.add(hm(G3.box,dk,50,5,12,0,-13,-17),hm(G3.box,lam('#2b2e33'),50,1.5,4,0,-10.3,-21),hm(new T.TorusGeometry(5,.7,8,24),dk,1,1,1,0,-12.5,-12.5,-.35),hm(G3.box,dk,1.4,5,1.4,0,-14.5,-13,.6),
  hm(G3.box,lam('#2b2e33'),2.4,30,2.4,-22,1,-21,-.45,0,.28),hm(G3.box,lam('#2b2e33'),2.4,30,2.4,22,1,-21,-.45,0,-.28),hm(G3.box,lam('#2b2e33'),48,2.4,4,0,14.5,-15),hm(G3.box,dk,5.5,1.8,.6,0,11.5,-19));
 const bar=new T.Group();bar.add(hm(G3.cyl,chrome,.9,28,.9,0,-10,-15,0,0,Math.PI/2),hm(G3.cyl,dk,1.4,6,1.4,-12,-10,-15,0,0,Math.PI/2),hm(G3.cyl,dk,1.4,6,1.4,12,-10,-15,0,0,Math.PI/2),
  hm(G3.cyl,chrome,.35,8,.35,-13,-6,-17,0,0,.3),hm(G3.cyl,chrome,.35,8,.35,13,-6,-17,0,0,-.3),hm(G3.box,chrome,2.8,1.8,.5,-14.5,-2.2,-17),hm(G3.box,chrome,2.8,1.8,.5,14.5,-2.2,-17),hm(G3.cyl,lam('#222'),3,1.2,3,0,-8.5,-14,1.1));
 const tank=hm(G3.box,hoodMat,9,4,15,0,-15,-9);
 hood.add(hb,dash,bar,tank);hoodParts={hb,dash,bar,tank};buildPool3D();buildHillGarden3D();initLife3D();buildCampusScenery3D();lighten3D()}
// how a vehicle sits on the ground: its height, and how far the slope tips it (p nose up, r to the side)
function vehGround(v){if(!landNear(v,v))return{y:0,p:0,r:0};const c=Math.cos(v.a),s=Math.sin(v.a),L=v.len*.32,w=v.wid*.4,f=landH(v.x+c*L,v.y+s*L),b=landH(v.x-c*L,v.y-s*L),e=landH(v.x-s*w,v.y+c*w),q=landH(v.x+s*w,v.y-c*w);return{y:(f+b)/2,p:Math.atan2(f-b,2*L),r:Math.atan2(q-e,2*w)}}
function mkPed(p){return mkPedRig(p)}
const SKYK={dayTop:'#3b7fd0',dayHor:'#c4e4f4',goldTop:'#3b4f8f',goldHor:'#f5a35a',nightTop:'#03060e',nightHor:'#141d33'};
function render3D(){const n=darkness()/.66,hr=(gameMin/60)%24,o=player.veh||player,hi=gfx!=='low',Q=gfxOf();
 tickClocks();
 if(!C3.a){for(const k in SKYK)C3[k]=new T.Color(SKYK[k]);C3.a=new T.Color();C3.b=new T.Color();C3.sun=new T.Vector3();C3.warm=new T.Color('#ff9d51');C3.white=new T.Color('#fff4e0');C3.moon=new T.Color('#9fb4ff')}
 const ang=(hr-6)/12*Math.PI,sy=Math.sin(ang),gold=Math.max(0,1-Math.abs(sy)/.75)*(Math.cos(ang)<0||hr<12?1:1);
 C3.sun.set(Math.cos(ang)*.92,Math.max(sy,-.25),.3).normalize();
 const top=C3.a.copy(C3.dayTop).lerp(C3.goldTop,gold*.6).lerp(C3.nightTop,n),hor=C3.b.copy(C3.dayHor).lerp(C3.goldHor,gold*(1-n*.6)).lerp(C3.nightHor,n);
 skyU.top.value.copy(top);skyU.hor.value.copy(hor);skyU.sunDir.value.copy(C3.sun);skyU.sunCol.value.copy(C3.white).lerp(C3.warm,gold).multiplyScalar(sy>-.05?1:0);skyU.glow.value=1+gold;
 if(!C3.rain){C3.rain=new T.Color('#8a96a0');C3.rainN=new T.Color('#1c232b')}const rn=wx.rain,rc=C3.a.clone().copy(C3.rain).lerp(C3.rainN,n);if(rn>0){skyU.top.value.lerp(rc,rn*.6);skyU.hor.value.lerp(rc,rn*.65);hor.lerp(rc,rn*.65)}
 skyCol.copy(hor);scene.fog.color.copy(hor);scene.fog.far=Q.fog*(1-rn*.62)*(player.ins?3:1);scene.fog.near=320*(1-rn*.75);skyMesh.position.copy(cam.position);stars.position.copy(cam.position);stars.material.opacity=Math.max(0,n*1.2-.2);
 const day=sy>0.02;
 hemi.intensity=.62*(1-n)+.17*n;for(const m of envMats)m.envMapIntensity=1-n*.85;hemi.color.copy(C3.white).lerp(C3.moon,n);
 if(day){sunL.intensity=Math.min(1,sy*3.2)*.95*(1-n*.8);sunL.color.copy(C3.white).lerp(C3.warm,gold);C3.sun.multiplyScalar(1)}
 else{sunL.intensity=.22*n;sunL.color.copy(C3.moon);C3.sun.set(-Math.cos(ang)*.6,.75,.35).normalize()}
 const sx0=Math.round(o.x/8)*8,sz0=Math.round(o.y/8)*8;const gy0=Math.round(landH(o.x,o.y)/8)*8;sunL.target.position.set(sx0,gy0,sz0);sunL.position.set(sx0+C3.sun.x*1100,gy0+Math.max(80,C3.sun.y*1100),sz0+C3.sun.z*1100);
 sunL.intensity*=1-rn*.65;hemi.intensity*=1-rn*.25;if(player.ins)hemi.intensity=Math.max(hemi.intensity,.5);if(wx.flash>0)hemi.intensity+=wx.flash*1.6;
 torch.intensity=n>.12?1.6*n:0;
 for(const m of winMats)m.emissiveIntensity=n*1.25;bulbMat.color.setRGB(.3+.7*n,.3+.6*n,.25+.25*n);
 const glowOp=Math.max(0,(n-.15)/.85);lampPts.material.opacity=glowOp;lampPools.material.opacity=glowOp*.55;lampPools.visible=lampPts.visible=glowOp>0;
 for(const c of clouds){const u=c.userData;c.position.set(((u.x+tNow*5)%(W*1.6))-W*.3,u.y,u.z);c.material.color.copy(C3.white).lerp(C3.warm,gold*.8).lerp(C3.nightHor,n*.85);c.material.opacity=.85-n*.45}
 for(const a of V3a)if(a.userData.spin)a.rotation.y=tNow;
 const HP=headPts.geometry.attributes.position,TP=tailPts.geometry.attributes.position;let hk=0;
 for(const v of veh){const m=vMesh.get(v),far=Math.abs(v.x-o.x)>Q.cars||Math.abs(v.y-o.y)>Q.cars;m.visible=!(v===player.veh&&view==='fp')&&!far;if(m.visible){const near=Math.abs(v.x-cam.position.x)<Q.plates&&Math.abs(v.y-cam.position.z)<Q.plates;for(const s of m.userData.small)s.visible=near}const gz=v.gz=vehGround(v);m.position.set(v.x,gz.y+(v.heave||0),v.y);m.rotation.order='YZX';m.rotation.set(-(v.roll||0)+gz.r,-v.a,-(v.pitch||0)+gz.p);
  if(m.userData.rider)m.userData.rider.visible=!!v.npc;if(m.userData.pass)m.userData.pass.visible=!v.npc&&v.pax>0;
  if(m.visible&&(v.npc||Math.abs(v.spd)>5)){const ca=Math.cos(v.a),sa=Math.sin(v.a),L=v.len/2+1,wz=v.kind==='okada'?0:v.wid*.33;
   for(const s of v.kind==='okada'?[0]:[1,-1]){if(hk>=HP.count)break;HP.setXYZ(hk,v.x+ca*L-sa*wz*s,10+gz.y+gz.p*L,v.y+sa*L+ca*wz*s);TP.setXYZ(hk,v.x-ca*L-sa*wz*s,10.5+gz.y-gz.p*L,v.y-sa*L+ca*wz*s);hk++}}}
 for(let i=hk;i<HP.count;i++){HP.setXYZ(i,0,-999,0);TP.setXYZ(i,0,-999,0)}HP.needsUpdate=TP.needsUpdate=true;headPts.material.opacity=tailPts.material.opacity=glowOp;
 const dtL=life3D(o,hi);
 notes.forEach((nt,i)=>{const m=noteMeshes[i];m.visible=nt.t<=0;if(m.visible){m.position.set(nt.x,landH(nt.x,nt.y)+9+Math.sin(tNow*3+nt.x)*2,nt.y);m.rotation.y=tNow*2}});
 MIS.forEach((m,i)=>{let b=misBeams[i];if(!b){b=misBeams[i]=new T.Mesh(new T.CylinderGeometry(16,16,240,20,1,true),new T.MeshBasicMaterial({color:LIN(m.col),transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}));b.position.set(m.at.x,120+landH(m.at.x,m.at.y),m.at.y);scene.add(b)}b.visible=!mis;b.material.color.set(done.has(m.id)?'#6b7280':m.col).convertSRGBToLinear()});
 const tg=guideT();tgtBeam.visible=tgtCone.visible=!!tg;if(tg){tgtBeam.material.color.set(guideCol()).convertSRGBToLinear();tgtCone.material.color.copy(tgtBeam.material.color);const gy=landH(tg.x,tg.y);tgtBeam.position.set(tg.x,160+gy,tg.y);tgtCone.position.set(tg.x,gy+70+Math.abs(Math.sin(tNow*4))*10,tg.y);tgtCone.rotation.y=tNow*2}
 for(const s of labelS)s.visible=Math.abs(s.position.x-o.x)<1300&&Math.abs(s.position.z-o.y)<1300;
 // camera: first person, behind you, or above
 const v=player.veh;
 if(view==='fp'){let ex,ey,eh,yaw,roll=0;
  if(v){const seat={car:[-2,15],taxi:[-2,15],trotro:[10,22],okada:[-3,25]}[v.kind];yaw=v.a+look.yaw;ex=v.x+Math.cos(v.a)*seat[0];ey=v.y+Math.sin(v.a)*seat[0];eh=seat[1]+(v.heave||0)+(v.gz?v.gz.y+v.gz.p*seat[0]:0);if(v.kind==='okada')roll=-(v.steer||0)*.08;else roll=(v.roll||0)*.5}
  else{yaw=player.a;ex=player.x;ey=player.y;const sp=player.anim?player.anim.spd:0,eye=player.sw?swimEye():null;eh=(player.z||0)+(player.pose==='sit'?19:player.pose==='lie'?13:player.state==='fallen'?8:27+Math.sin(player.step*2)*(sp>150?1.4:.8)-(player.land||0)*4);roll=Math.sin(player.step)*.006;if(eye){eh=eye.y;roll=eye.roll}}
  let sx=0,sy2=0;if(shake>.2){sx=(Math.random()-.5)*shake*.6;sy2=(Math.random()-.5)*shake*.6;shake*=.88}
  cam.position.set(ex+sx,eh+sy2,ey);cam.rotation.set(player.pose==='lie'&&!v?.9:look.pitch-(v?(v.pitch||0)*.6-(v.gz?v.gz.p:0):0),-yaw-Math.PI/2,roll)}
 else cameraLife(dtL,o);
 skyMesh.position.copy(cam.position);stars.position.copy(cam.position);
 weather3D(dtL,cam.position.x,cam.position.z);pool3D();
 hood.visible=!!v&&view==='fp';if(v){const ok=v.kind==='okada',tr=v.kind==='trotro';hoodParts.hb.visible=!ok&&!tr;hoodParts.dash.visible=!ok;hoodParts.bar.visible=hoodParts.tank.visible=ok;
  if(lastHoodCol!==v.color){hoodMat.color.set(v.color).convertSRGBToLinear();lastHoodCol=v.color}}
 if(hi)fpsCheck(performance.now());
 gardenLod(cam.position.x,cam.position.z);sceneryLod(cam.position.x,cam.position.z);R3.render(scene,cam)}

// the old first-person overlay became hud3D in view3d-life.js
