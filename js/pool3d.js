// The swimming pool in 3D: a tiled basin sunk into the ground, water that bends the light and reflects the sky,
// the sun's moving pattern on the tiles, drops and bubbles, the poolside, the swimmer's body and the camera
// in the water. The rules of swimming and the movement of the water are in js/pool.js.

let poolG=null,waterM=null,poolU=null,dropPts=null,bubblePts=null,poolLabel=null,swimRigKey='';

/* ---------- textures made here, so nothing is downloaded ---------- */
// a height field that repeats at its edges, from a handful of waves: returns the slope at each point
function rippleSlopes(n,waves,lo,hi,seed){const r=rngOf(seed),gx=new Float32Array(n*n),gy=new Float32Array(n*n),tab=new Float32Array(n);for(let i=0;i<n;i++)tab[i]=Math.cos(i/n*Math.PI*2);
 for(let w=0;w<waves;w++){const k=lo+r()*(hi-lo),a=r()*Math.PI*2,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k),ph=Math.floor(r()*n),amp=1/Math.pow(Math.hypot(kx,ky)||1,.9);if(!kx&&!ky)continue;
  for(let y=0;y<n;y++){let q=(((ky*y+ph)%n)+n)%n;const st=((kx%n)+n)%n,o=y*n;for(let x=0;x<n;x++){const c=tab[q]*amp;gx[o+x]+=c*kx;gy[o+x]+=c*ky;q+=st;if(q>=n)q-=n}}}
 return{gx,gy}}
// what the sun does through rippled water: send a grid of rays down, bend each by the slope, count where they land
function causticTex(){const n=256,{gx,gy}=rippleSlopes(n,34,3,12,91),acc=new Float32Array(n*n),D=2.6;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,k2=y*n+(x+1)%n,k3=((y+1)%n)*n+x;for(let s=0;s<4;s++){const a=(s&1)/2,b=(s>>1)/2,sx=gx[k]+(gx[k2]-gx[k])*a+(gx[k3]-gx[k])*b,sy=gy[k]+(gy[k2]-gy[k])*a+(gy[k3]-gy[k])*b;
   const fx=x+a-sx*D+n*8,fy=y+b-sy*D+n*8,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=fy-iy,i0=ix%n,i1=(ix+1)%n,j0=(iy%n)*n,j1=((iy+1)%n)*n;acc[j0+i0]+=(1-u)*(1-v);acc[j0+i1]+=u*(1-v);acc[j1+i0]+=(1-u)*v;acc[j1+i1]+=u*v}}
 return dataTex(n,(i,o,d)=>{const c=clamp(Math.pow(acc[i]/4,1.5)*48,0,255);d[o]=d[o+1]=d[o+2]=c;d[o+3]=255})}
function slopeTex(){const n=256,{gx,gy}=rippleSlopes(n,46,4,26,17);let m=0;for(let i=0;i<n*n;i++)m=Math.max(m,Math.abs(gx[i]),Math.abs(gy[i]));return dataTex(n,(i,o,d)=>{d[o]=128+gx[i]/m*127;d[o+1]=128+gy[i]/m*127;d[o+2]=128;d[o+3]=255})}
function dataTex(n,fill){const d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++)fill(i,i*4,d);const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;try{t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy())}catch(e){}return t}

/* ---------- anything seen under water ---------- */
// Water swallows red first, then green, so tiles turn turquoise and then blue the further light has come through it.
// This adds that, the sun's pattern and the pool lamps to a normal material, below the surface only.
const SUB_FRAG=`
uniform float uPW,uPT,uPSun,uPLamp;uniform vec3 uPCam,uPSunD,uPScat;uniform vec4 uPRect;uniform sampler2D uPCau;varying vec3 vPW;
vec3 underWater(vec3 c){float dep=uPW-vPW.y;if(dep<=0.||vPW.x<uPRect.x-.6||vPW.x>uPRect.z+.6||vPW.z<uPRect.y-.6||vPW.z>uPRect.w+.6)return c;
 vec2 q=(vPW.xz+uPSunD.xz/max(uPSunD.y,.3)*dep*.7)/92.;
 // on the walls the pattern runs up the tiles
 if(min(min(vPW.x-uPRect.x,uPRect.z-vPW.x),min(vPW.z-uPRect.y,uPRect.w-vPW.z))<.4)q=vec2(vPW.x+vPW.z,vPW.y*.8)/92.;
 float a=texture2D(uPCau,q+uPT*vec2(.017,.011)).r,b=texture2D(uPCau,q*.86+vec2(.37,.11)+uPT*vec2(-.013,.016)).r,k=min(a,b);
 float focus=smoothstep(.5,14.,dep)*(1.-.35*smoothstep(24.,60.,dep));
 c*=1.+uPSun*focus*(k*3.1-.36);
 vec3 v=uPCam-vPW;float d=length(v),path=uPCam.y>uPW?dep/sqrt(1.-(1.-pow(max(v.y,0.)/d,2.))*.5653):d;
 vec2 lw=vec2(mod(vPW.x-uPRect.x-50.,100.)-50.,min(vPW.z-uPRect.y,uPRect.w-vPW.z));float ld=dot(lw,lw)+(vPW.y+15.)*(vPW.y+15.);
 c+=uPLamp*vec3(.5,.95,1.)*(.62/(1.+ld*.004)+.1);
 c*=exp(-vec3(.0125,.0032,.0018)*(dep*.45+path));
 return c+(uPScat+uPLamp*vec3(.004,.07,.1))*(1.-exp(-path*.0105));}
`;
function poolUniforms(){if(!poolU){const cau=causticTex();poolU={uPW:{value:POOL.water},uPT:{value:0},uPSun:{value:1},uPLamp:{value:0},uPCam:{value:new T.Vector3()},uPSunD:{value:new T.Vector3(0,1,0)},uPScat:{value:new T.Color()},uPRect:{value:new T.Vector4(POOL.x,POOL.y,POOL.x2,POOL.y2)},uPCau:{value:cau}}}return poolU}
// bounce: how much of the light that comes back up off the pale tiles this surface catches
function wetMat(m,bounce){const U=poolUniforms();m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='varying vec3 vPW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='#define BOUNCE '+(bounce||.1).toFixed(3)+'\n'+SUB_FRAG+sh.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=underWater(gl_FragColor.rgb+(vPW.y<uPW?diffuseColor.rgb*BOUNCE*(uPSun+.25):vec3(0.)));\n#include <tonemapping_fragment>')};
 m.customProgramCacheKey=()=>'pool'+(bounce||'');return m}

/* ---------- the water's surface ---------- */
const WATER_V=`
attribute float aH;attribute vec3 aN;varying vec3 vN,vP;uniform float uT;
void main(){vec3 p=position;p.y+=aH;vN=aN;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const WATER_F=`
uniform vec3 top,hor,sunCol,sunDir,uCam,uFog,uDeep;uniform vec2 uRes,uFogR;uniform float uT,uWind,uRef,uDay,uLamp,uRain;uniform sampler2D uScene,uSlope;uniform vec4 uRect;varying vec3 vN,vP;
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(lin(hor),lin(top),pow(h,.5));
 float e=.085+.035*sin(atan(d.z,d.x)*9.)+.02*sin(atan(d.z,d.x)*23.+1.7);c=mix(vec3(.018,.04,.014)*(.25+uDay),c,smoothstep(e-.03,e+.03,d.y));return c;}
void main(){vec3 V=uCam-vP;float dist=length(V);V/=dist;
 vec2 w=vP.xz;vec2 s1=texture2D(uSlope,w/118.+uT*vec2(.021,.013)).rg-.502,s2=texture2D(uSlope,w/47.+uT*vec2(-.037,.029)).rg-.502,s3=texture2D(uSlope,w/19.+uT*vec2(.05,.071)).rg-.502;
 float far=1./(1.+dist*.0016);vec2 sl=vN.xy+(s1*.13+s2*.1+s3*.055)*(.55+uWind*.9+uRain*1.2)*far;
 vec3 N=normalize(vec3(-sl.x,1.,-sl.y));bool below=uCam.y<vP.y;vec2 uv=gl_FragCoord.xy/uRes;vec3 col;float alpha=1.;
 vec2 bend=(viewMatrix*vec4(N.x,0.,N.z,0.)).xy;
 float edge=min(min(w.x-uRect.x,uRect.z-w.x),min(w.y-uRect.y,uRect.w-w.y));
 if(!below){float c=max(dot(N,V),0.),F=.02+.98*pow(1.-c,5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
  vec3 refl=sky(normalize(R));vec2 s5=sl*1.4+(s2*.3+s3*.42)*far;float g=max(dot(normalize(reflect(-V,normalize(vec3(-s5.x,1.,-s5.y)))),sunDir),0.);
  g=min(g,1.);float glint=pow(g,900.)*7.+pow(g,120.)*.28;
  if(uRef>.5){vec2 o=bend*min(.075,14./dist)*smoothstep(0.,5.,edge+1.);vec2 u2=clamp(uv+o,vec2(.002),vec2(.998));
   vec3 under;under.r=lin(texture2D(uScene,uv+o*.985).rgb).r;under.g=lin(texture2D(uScene,u2).rgb).g;under.b=lin(texture2D(uScene,uv+o*1.015).rgb).b;col=mix(under,refl,F)+sunCol*glint;}
  else{alpha=clamp(F+glint*.5+.05,0.,1.);col=refl+sunCol*glint;}
  // foam is a lace of bubbles: solid where there's a lot of it, then a net with holes, then threads
  vec2 fw=w+sl*9.;float n1=abs(texture2D(uSlope,fw/41.+uT*.004).r-.502),n2=abs(texture2D(uSlope,fw/17.-uT*.007).g-.502),n3=texture2D(uSlope,fw/6.5+uT*.011).r-.5,web=1.-min(min(n1,n2*1.15)*7.5,1.),am=clamp(vN.z,0.,1.);
  float foam=smoothstep(.04,.2,am)*smoothstep(1.02-am*.95,1.3-am*.72,web*.72+n3*.5+.3)*(.45+.5*am);
  foam=max(foam,smoothstep(1.3,.2,edge)*.16);col=mix(col,vec3(.86,.93,.95)*(.12+.88*uDay)+uLamp*vec3(.1,.2,.22),foam*.82);alpha=max(alpha,foam*.82);
 }else{N=-N;vec3 I=-V;float c=dot(N,V),k=1.-1.7689*(1.-c*c);vec3 deep=uDeep*max(1.25,1.9+1.3*s1.x*4.)+uLamp*vec3(.02,.16,.2);
  vec3 T=refract(I,N,1.333);float win=smoothstep(.0,.1,k);vec3 up=sky(normalize(vec3(T.x,abs(T.y)+.001,T.z)));up+=sunCol*(pow(max(dot(normalize(T+1e-5),sunDir),0.),160.)*2.4+pow(max(dot(normalize(T+1e-5),sunDir),0.),18.)*.25);
  if(uRef>.5){vec2 u2=clamp(uv+bend*.05,vec2(.002),vec2(.998));up=mix(up,lin(texture2D(uScene,u2).rgb),.45);}
  vec3 R=reflect(I,N);float pat=pow(max(0.,texture2D(uSlope,(w+R.xz*30.)/60.+uT*.02).g*1.5-.35),2.);deep+=uDeep*pat*3.2;
  col=mix(deep,up*vec3(.72,.93,.97),win*(1.-.02-.98*pow(1.-clamp(k,0.,1.),5.)));float foam=smoothstep(.35,.95,vN.z*1.3);col=mix(col,col*.55+uDeep*.7,foam*.6);
  col=mix(uDeep*1.5,col,exp(-dist*.0042));alpha=1.;}
 vec3 o=pow(max(col,0.),vec3(.4545));o=mix(o,uFog,clamp((dist-uFogR.x)/(uFogR.y-uFogR.x),0.,1.));gl_FragColor=vec4(o,alpha);}`;
function buildWater(){const{NX,NY,DX,DY}=Waves,g=new T.BufferGeometry(),n=NX*NY,p=new Float32Array(n*3),ix=[];
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;p[k*3]=POOL.x+i*DX;p[k*3+1]=POOL.water;p[k*3+2]=POOL.y+j*DY;if(i<NX-1&&j<NY-1)ix.push(k,k+NX,k+1,k+1,k+NX,k+NX+1)}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);const h=new T.BufferAttribute(new Float32Array(n),1),nn=new T.BufferAttribute(new Float32Array(n*3),3);h.setUsage(T.DynamicDrawUsage);nn.setUsage(T.DynamicDrawUsage);g.setAttribute('aH',h);g.setAttribute('aN',nn);
 g.boundingSphere=new T.Sphere(new T.Vector3(POOL.cx,POOL.water,POOL.cy),Math.hypot(POOL.w,POOL.h)/2+10);
 // what's behind the water, copied from the picture so far (three colours only, like the canvas)
 const sc=new T.DataTexture(new Uint8Array([20,60,70]),1,1,T.RGBFormat);sc.minFilter=sc.magFilter=T.LinearFilter;sc.generateMipmaps=false;sc.unpackAlignment=1;sc.needsUpdate=true;
 const U=Object.assign({uCam:{value:new T.Vector3()},uFog:{value:new T.Color()},uDeep:{value:new T.Color()},uRes:{value:new T.Vector2(1,1)},uFogR:{value:new T.Vector2(300,2300)},uT:{value:0},uWind:{value:.3},uRef:{value:1},uDay:{value:1},uLamp:{value:0},uRain:{value:0},uScene:{value:sc},uSlope:{value:slopeTex()},uRect:{value:new T.Vector4(POOL.x,POOL.y,POOL.x2,POOL.y2)}},{top:skyU.top,hor:skyU.hor,sunCol:skyU.sunCol,sunDir:{value:new T.Vector3(0,1,0)}});
 waterM=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:WATER_V,fragmentShader:WATER_F,side:T.DoubleSide,transparent:true,depthWrite:true,fog:false}));waterM.renderOrder=-5;
 const size=new T.Vector2(),at=new T.Vector2();
 waterM.onBeforeRender=()=>{if(U.uRef.value<.5)return;R3.getDrawingBufferSize(size);U.uRes.value.copy(size);const im=sc.image;
  // the copy keeps the screen's size; three.js reads it from the picture's own size
  if(im.width!==size.x||im.height!==size.y)sc.image={data:null,width:size.x,height:size.y};R3.copyFramebufferToTexture(at,sc)};
 waterM.userData.scene=sc;poolG.add(waterM)}
function waterFrame(){const g=waterM.geometry,H=g.attributes.aH,N=g.attributes.aN,{NX,NY,DX,DY,h,foam}=Waves,a=H.array,n=N.array;if(!Waves.moving&&waterM.userData.calm)return;waterM.userData.calm=!Waves.moving;
 for(let j=0;j<NY;j++){const u=j?-NX:0,d=j<NY-1?NX:0,sy=1/((u&&d?2:1)*DY);for(let i=0;i<NX;i++){const k=j*NX+i,l=i?k-1:k,r=i<NX-1?k+1:k;a[k]=h[k];n[k*3]=(h[r]-h[l])/((r-l||1)*DX);n[k*3+1]=(h[k+d]-h[k+u])*sy;n[k*3+2]=foam[k]}}
 H.needsUpdate=N.needsUpdate=true}

/* ---------- the basin, the deck and what stands on it ---------- */
function quadBuilder(){const P=[],N=[],UV=[],C=[];return{
 // four corners in order round the face as you look at it, a colour, and how many units of tile fit the picture
 face(a,b,c,d,col,uv,k){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const co=LIN(col),q=k||62.5;
  for(const p of[a,b,c,a,c,d]){P.push(p[0],p[1],p[2]);N.push(nx,ny,nz);C.push(co.r,co.g,co.b);const t=uv==='x'?[p[2],p[1]]:uv==='z'?[p[0],p[1]]:[p[0],p[2]];UV.push((t[0]-(uv==='x'?POOL.y:POOL.x))/q,(t[1]-(uv?0:POOL.y))/q)}},
 up(x0,z0,x1,z1,y,col,k,y1){y1=y1===undefined?y:y1;this.face([x0,y,z1],[x1,y1,z1],[x1,y1,z0],[x0,y,z0],col,'',k)},
 box(x0,y0,z0,x1,y1,z1,col,k){this.up(x0,z0,x1,z1,y1,col,k);this.face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,'z',k);this.face([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,'z',k);this.face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,'x',k);this.face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,'x',k)},
 mesh(m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const o=new T.Mesh(g,m);o.receiveShadow=true;return o}}}
// the ground everywhere except where the pool goes down into it
function groundWithPool(){const q=POOL,m=8,x0=W/2-(W+5000)/2,x1=W/2+(W+5000)/2,z0=H/2-(H+5000)/2,z1=H/2+(H+5000)/2,a=q.x-m,b=q.x2+m,c=q.y-m,d=q.y2+m,p=[],uv=[],nr=[];
 const quad=(X0,Z0,X1,Z1)=>{for(const[x,z]of[[X0,Z1],[X1,Z1],[X1,Z0],[X0,Z1],[X1,Z0],[X0,Z0]]){p.push(x,0,z);nr.push(0,1,0);uv.push((x-x0)/(x1-x0),1-(z-z0)/(z1-z0))}};
 quad(x0,z0,x1,c);quad(x0,d,x1,z1);quad(x0,c,a,d);quad(b,c,x1,d);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
function tileTex(){return cvTex(512,512,(g,w,h)=>{const n=20,s=w/n,r=rngOf(5);g.fillStyle='#c3d6da';g.fillRect(0,0,w,h);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=238+r()*17|0;g.fillStyle=`rgb(${v-3},${v},${v})`;g.fillRect(i*s+1.1,j*s+1.1,s-2.2,s-2.2)}})}
function deckTex(){return cvTex(256,256,(g,w,h)=>{g.fillStyle='#a99f8e';g.fillRect(0,0,w,h);const r=rngOf(8);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=206+r()*18|0;g.fillStyle=`rgb(${v},${v-8},${v-22})`;g.fillRect(i*64+1.5,j*64+1.5,61,61)}speck(g,w,h,2600,['rgba(120,108,90,.35)','rgba(255,250,240,.35)','rgba(90,84,74,.25)'],1.6)})}
function buildPool3D(){const q=POOL,W0=q.water,TOP=q.top,Xs=[q.x,q.x+q.w*q.slope0,q.x+q.w*q.slope1,q.x2],Ys=Xs.map((x,i)=>W0-(i<2?q.shallow:q.deep));poolG=new T.Group();scene.add(poolG);
 const tile=wetMat(new T.MeshLambertMaterial({map:tileTex(),vertexColors:true})),b=quadBuilder(),pale='#dff1f4',navy='#12406e',aqua='#6fb9cf';
 // floor, with a dark line down the middle of each lane ending in a T two metres from the wall
 for(let i=0;i<3;i++){b.up(Xs[i],q.y,Xs[i+1],q.y2,Ys[i],pale,0,Ys[i+1])}
 const fy=x=>{const u=(x-q.x)/q.w;return W0-(q.shallow+(q.deep-q.shallow)*clamp((u-q.slope0)/(q.slope1-q.slope0),0,1))};
 for(let l=0;l<6;l++){const z=q.y+(l+.5)*q.h/6,xs=[q.x+(Math.abs(z-q.cy)<q.stepHalf+4?74:40),Xs[1],Xs[2],q.x2-40];for(let i=0;i<3;i++)b.up(xs[i],z-2.5,xs[i+1],z+2.5,fy(xs[i])+.4,navy,0,fy(xs[i+1])+.4);for(const x of[xs[0],xs[3]])b.up(x-2.5,z-10,x+2.5,z+10,fy(x)+.45,navy);
  // the target on the end wall
  b.face([q.x2-.4,W0-28,z-2.5],[q.x2-.4,W0-28,z+2.5],[q.x2-.4,W0-6,z+2.5],[q.x2-.4,W0-6,z-2.5],navy,'x');b.face([q.x2-.45,W0-18,z-10],[q.x2-.45,W0-18,z+10],[q.x2-.45,W0-13,z+10],[q.x2-.45,W0-13,z-10],navy,'x')}
 // walls, with a band of darker tile at the waterline
 for(const[y0f,y1,col]of[[null,W0-5,pale],[W0-5,TOP,aqua]]){for(let i=0;i<3;i++){const a=Xs[i],c=Xs[i+1],ya=y0f===null?Ys[i]:y0f,yc=y0f===null?Ys[i+1]:y0f;b.face([a,ya,q.y],[c,yc,q.y],[c,y1,q.y],[a,y1,q.y],col,'z');b.face([c,yc,q.y2],[a,ya,q.y2],[a,y1,q.y2],[c,y1,q.y2],col,'z')}
  b.face([q.x,y0f===null?Ys[0]:y0f,q.y2],[q.x,y0f===null?Ys[0]:y0f,q.y],[q.x,y1,q.y],[q.x,y1,q.y2],col,'x');b.face([q.x2,y0f===null?Ys[3]:y0f,q.y],[q.x2,y0f===null?Ys[3]:y0f,q.y2],[q.x2,y1,q.y2],[q.x2,y1,q.y],col,'x')}
 // steps down into the shallow end, each with a dark edge
 for(let i=0;i<q.steps;i++){const y=TOP-(i+1)*q.stepH,x1=q.x+(i+1)*q.stepD,x0=q.x+i*q.stepD;b.box(x0,Ys[0],q.cy-q.stepHalf,x1,y,q.cy+q.stepHalf,pale);b.up(x1-1.6,q.cy-q.stepHalf,x1,q.cy+q.stepHalf,y+.08,navy)}
 // lamps in the long walls
 for(let i=0;i<5;i++)for(const s of[0,1]){const x=q.x+50+i*100,z=s?q.y2-.2:q.y+.2,f=s?[[x+3,-18,z],[x-3,-18,z],[x-3,-12,z],[x+3,-12,z]]:[[x-3,-18,z],[x+3,-18,z],[x+3,-12,z],[x-3,-12,z]];b.face(...f,'#ffffff','z',900)}
 poolG.add(b.mesh(tile));
 // the deck: coping, a drain all the way round, and tiles
 const D=q.deck,dk=lam('#ffffff',{map:deckTex()}),dg=quadBuilder(),e=5.5,ring=(g,i,o,y,c,k)=>{g.up(q.x-o,q.y-o,q.x2+o,q.y-i,y,c,k);g.up(q.x-o,q.y2+i,q.x2+o,q.y2+o,y,c,k);g.up(q.x-o,q.y-i,q.x-i,q.y2+i,y,c,k);g.up(q.x2+i,q.y-i,q.x2+o,q.y2+i,y,c,k)};
 ring(dg,e+4.5,D,TOP,'#ffffff',48);for(const[a2,b2,c2,d2,u]of[[[q.x-D,0,q.y2+D],[q.x2+D,0,q.y2+D],[q.x2+D,TOP,q.y2+D],[q.x-D,TOP,q.y2+D],'z'],[[q.x2+D,0,q.y-D],[q.x-D,0,q.y-D],[q.x-D,TOP,q.y-D],[q.x2+D,TOP,q.y-D],'z'],[[q.x2+D,0,q.y2+D],[q.x2+D,0,q.y-D],[q.x2+D,TOP,q.y-D],[q.x2+D,TOP,q.y2+D],'x'],[[q.x-D,0,q.y-D],[q.x-D,0,q.y2+D],[q.x-D,TOP,q.y2+D],[q.x-D,TOP,q.y-D],'x']])dg.face(a2,b2,c2,d2,'#d8cfbf',u,48);
 poolG.add(dg.mesh(dk));dk.vertexColors=true;
 const cg=quadBuilder(),cm=wetMat(new T.MeshLambertMaterial({vertexColors:true}));ring(cg,-1.1,e,TOP+.25,'#e9e4d8');ring(cg,e,e+4.5,TOP+.05,'#cfd4d6');for(let x=q.x-e;x<q.x2+e;x+=2.6)for(const z of[q.y-e-4.3,q.y2+e+.2])cg.up(x,z,x+1.2,z+4.1,TOP+.12,'#4b5563');for(let z=q.y-e;z<q.y2+e;z+=2.6)for(const x of[q.x-e-4.3,q.x2+e+.2])cg.up(x,z,x+4.1,z+1.2,TOP+.12,'#4b5563');
 // the lip of the coping over the water
 {const o=1.1,y0=TOP-1.1,y1=TOP+.25,c='#dcd6c8',X0=q.x+o,X1=q.x2-o,Z0=q.y+o,Z1=q.y2-o;cg.face([X0,y0,Z0],[X1,y0,Z0],[X1,y1,Z0],[X0,y1,Z0],c,'z');cg.face([X1,y0,Z1],[X0,y0,Z1],[X0,y1,Z1],[X1,y1,Z1],c,'z');cg.face([X0,y0,Z1],[X0,y0,Z0],[X0,y1,Z0],[X0,y1,Z1],c,'x');cg.face([X1,y0,Z0],[X1,y0,Z1],[X1,y1,Z1],[X1,y1,Z0],c,'x')}
 poolG.add(cg.mesh(cm));
 // steel: a rail on each side of the steps and a ladder in each long wall
 const steel=std('#c5ccd3',.28,.75),tube=(pts,r)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.18),m=new T.Mesh(new T.TubeGeometry(c,22,r||.75,7),steel);m.castShadow=true;poolG.add(m)};
 for(const s of[-1,1]){const z=q.cy+s*(q.stepHalf-3);tube([[q.x-13,TOP,z],[q.x-13,TOP+15,z],[q.x-9,TOP+18.5,z],[q.x+20,TOP+4,z],[q.x+44,TOP-9,z],[q.x+46,TOP-14,z],[q.x+46,-26,z]])}
 for(const[x,s]of[[q.x2-46,-1],[q.x2-46,1],[q.x+92,-1]]){const z=s<0?q.y:q.y2,n=-s;for(const d of[-5,5])tube([[x+d,TOP,z-n*11],[x+d,TOP+15,z-n*10],[x+d,TOP+17,z-n*3],[x+d,TOP+9,z+n*2.6],[x+d,-26,z+n*2.6]],.65);for(let k=0;k<4;k++){const m=new T.Mesh(G3.box,steel);m.scale.set(10,.7,2.2);m.position.set(x,-6-k*6,z+n*2.6);poolG.add(m)}}
 // starting blocks, numbered by lane
 const parts=[],put=(g,c,x,y,z,sx,sy,sz,rz,ry)=>parts.push(part(g,c,x,y,z,0,ry||0,rz||0,sx,sy,sz));
 poolSide.blocks.forEach((k,i)=>{const x=k.x+k.w/2,z=k.y+k.h/2;put(G3.box,'#e5e7eb',x+1,TOP+5,z,9,10,8);put(G3.box,'#1d4f91',x,TOP+11,z,15,1.6,12,-.12);put(G3.box,'#9fb6cc',x-7.6,TOP+8.6,z,.8,1,9);
  const t=cvTex(64,64,(g)=>{g.fillStyle='#e5e7eb';g.fillRect(0,0,64,64);g.fillStyle='#1d4f91';g.font='900 50px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),32,35)}),n=new T.Mesh(new T.PlaneGeometry(7,7),lam('#ffffff',{map:t}));n.rotation.y=Math.PI/2;n.position.set(x+5.6,TOP+5.4,z);poolG.add(n)});
 // the lifeguard's chair
 {const{x,y:z}=poolSide.chair;for(const a of[-1,1])for(const c of[-1,1])put(G3.box,'#f3f4f6',x+a*5.6,TOP+15,z+c*5.2,1.3,31,1.3);for(let k=0;k<4;k++)put(G3.box,'#f3f4f6',x,TOP+5+k*6.4,z-5.6,11,1.1,1.1);put(G3.box,'#d62828',x,TOP+30,z,13,1.4,12);put(G3.box,'#d62828',x,TOP+38,z-6,13,13,1.2);for(const a of[-1,1])put(G3.box,'#f3f4f6',x+a*6.4,TOP+34,z+.5,1,1,11);put(G3.torus,'#f97316',x+7.4,TOP+20,z,1,1,1,0,Math.PI/2)}
 // loungers and sunshades
 poolSide.loungers.forEach((l,i)=>{const x=l.x+l.w/2,z=l.y+l.h/2;for(const a of[-1,1])for(const c of[-12,10])put(G3.box,'#f8fafc',x+a*5.4,TOP+2.6,z+c,1,5.4,1);put(G3.box,'#f8fafc',x,TOP+5.4,z+4,12.5,1,25);put(G3.box,i%2?'#2a7fb8':'#f59e0b',x,TOP+6.5,z+4.5,11.4,1.4,24);
  const g=G3.box.clone();g.scale(11.4,1.4,14);g.rotateX(.75);parts.push(part(g,i%2?'#2a7fb8':'#f59e0b',x,TOP+11,z-11.6))});
 for(const x of[q.x+99,q.x+215,q.x+355]){const z=q.y2+40;put(G3.cyl6,'#e5e7eb',x,TOP+22,z,.7,44,.7);put(G3.cyl,'#94a3b8',x,TOP+1,z,4,2,4);const c=new T.ConeGeometry(25,9,8);parts.push(part(c,x===q.x+215?'#f8fafc':'#ce1126',x,TOP+46,z))}
 // little flags over the water, five metres from each wall, that tell a swimmer on their back the end is near
 const cols=['#ce1126','#fcd116','#006b3f'],tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-2.6,0,0,0,-7,0,2.6,0,0,2.6,0,0,0,-7,0,-2.6,0,0],3));tri.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1],3));
 for(const x of[q.x+100,q.x2-100]){for(const z of[q.y-14,q.y2+14])put(G3.cyl6,'#e5e7eb',x,TOP+22,z,.8,44,.8);const n=34;for(let i=0;i<=n;i++){const u=i/n,z=q.y-14+u*(q.h+28),y=TOP+43-Math.sin(u*Math.PI)*5;if(i<n){put(G3.box,'#f8fafc',x,y-.1,z+(q.h+28)/n/2,.25,.25,(q.h+28)/n+.3)}if(i&&i<n)put(tri,cols[i%3],x,y,z,1,1,1,0,Math.PI/2)}}
 const props=new T.Mesh(merge(parts),pedMat||new T.MeshLambertMaterial({vertexColors:true}));props.castShadow=props.receiveShadow=true;poolG.add(props);
 // how deep it is, painted on the edge
 const paint=(t,x,z,r)=>{const tx=cvTex(256,64,(g)=>{g.fillStyle='#e9e4d8';g.fillRect(0,0,256,64);g.fillStyle='#12406e';g.font='900 46px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,35)}),m=new T.Mesh(new T.PlaneGeometry(26,6.5),lam('#ffffff',{map:tx}));m.rotation.set(-Math.PI/2,0,r||0);m.position.set(x,TOP+.35,z);m.receiveShadow=true;poolG.add(m)};
 for(const z of[q.y-14,q.y2+14]){const r=z<q.y?0:0;paint('1.2 m',q.x+60,z,r);paint('1.2 m · NO DIVING',q.x+150,z,r);paint('2.7 m',q.x2-70,z,r)}
 buildWater();buildSpray();poolLabel=labelS.find(s=>Math.abs(s.position.x-q.cx)<2&&Math.abs(s.position.z-q.cy)<2)||null;poolG.traverse(m=>{if(m.isMesh&&m!==waterM)m.matrixAutoUpdate=false,m.updateMatrix()})}

/* ---------- drops and bubbles ---------- */
function buildSpray(){const mk=(max,frag,order)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(max*3),3));g.setAttribute('aS',new T.BufferAttribute(new Float32Array(max),1));g.setAttribute('aK',new T.BufferAttribute(new Float32Array(max),1));
  const m=new T.Points(g,new T.ShaderMaterial({uniforms:{uH:{value:600},uL:{value:1},uScat:poolUniforms().uPScat},transparent:true,depthWrite:false,vertexShader:'attribute float aS,aK;uniform float uH;varying float vK;void main(){vec4 p=viewMatrix*vec4(position,1.);vK=aK;gl_Position=projectionMatrix*p;gl_PointSize=clamp(aS*uH/max(1.,-p.z),1.6,140.);}',fragmentShader:frag}));m.frustumCulled=false;m.renderOrder=order;poolG.add(m);return m};
 // drops, and (vK above zero) soft clouds of spray
 dropPts=mk(620,'uniform float uL;varying float vK;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;if(vK>0.){gl_FragColor=vec4(vec3(.9,.95,.97)*(.15+.85*uL),(1.-r)*(1.-r)*.3*vK);return;}float hi=smoothstep(.5,0.,length(q-vec2(-.3,-.35)));gl_FragColor=vec4(vec3(.74,.86,.92)*uL+hi*.45*uL,(.62+.15*r+hi*.35)*.8);}',1);
 bubblePts=mk(420,'uniform float uL;varying float vK;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float rim=smoothstep(.35,1.,r),hi=smoothstep(.45,0.,length(q-vec2(-.35,-.4)));gl_FragColor=vec4(vec3(.62,.9,.95)*(.35+.65*uL)+hi*.4,.1+rim*.55+hi*.6);}',-6)}
function sprayFrame(h,day){let i=0,j=0;const dp=dropPts.geometry.attributes,bp=bubblePts.geometry.attributes;for(const f of spray){const fade=clamp((f.t-f.m)*3,0,1);if(f.k==='b'){if(j<420){bp.position.setXYZ(j,f.x,f.z,f.y);bp.aS.setX(j++,f.s*1.9*fade)}}else if(i<620){dp.position.setXYZ(i,f.x,f.z,f.y);dp.aS.setX(i,f.s*(f.k==='m'?2:.8*fade));dp.aK.setX(i++,f.k==='m'?fade*Math.min(1,f.m*12):0)}}
 for(const[m,n]of[[dropPts,i],[bubblePts,j]]){m.geometry.setDrawRange(0,n);m.visible=n>0;m.geometry.attributes.position.needsUpdate=m.geometry.attributes.aS.needsUpdate=true;if(m.geometry.attributes.aK)m.geometry.attributes.aK.needsUpdate=true;m.material.uniforms.uH.value=h;m.material.uniforms.uL.value=.2+.8*day}}

/* ---------- each frame ---------- */
function pool3D(){if(!poolG)return;const o=player.veh||player,far=Math.hypot(cam.position.x-POOL.cx,cam.position.z-POOL.cy);poolG.visible=!player.ins&&far<2600;
 if(poolLabel)poolLabel.visible=poolLabel.visible&&!inPool(o.x,o.y,170);if(!poolG.visible)return;
 const hi=gfx==='high',U=waterM.material.uniforms,P=poolU,n=clamp(darkness()/.66,0,1),day=1-n,rain=wx.rain,sun=sunL.intensity;
 P.uPT.value=U.uT.value=tNow;P.uPCam.value.copy(cam.position);U.uCam.value.copy(cam.position);P.uPSunD.value.copy(C3.sun);U.sunDir.value.copy(C3.sun);
 P.uPSun.value=clamp(sun*1.05,0,1)*(1-rain*.85)*day;P.uPLamp.value=U.uLamp.value=clamp((n-.25)/.6,0,1)*.9;P.uPScat.value.setRGB(.012,.12,.165).multiplyScalar(.06+.94*day*(1-rain*.4));
 U.uDeep.value.setRGB(.012,.15,.21).multiplyScalar(.07+.93*day*(1-rain*.4));U.uFog.value.copy(scene.fog.color);U.uFogR.value.set(scene.fog.near,scene.fog.far);U.uWind.value=clamp(wx.wind,0,1.2);U.uRain.value=rain;U.uDay.value=day*(1-rain*.35);U.uRef.value=hi&&far<1100?1:0;
 waterFrame();sprayFrame(R3.getContext().drawingBufferHeight/(2*Math.tan(cam.fov*Math.PI/360)),day)}

/* ---------- the swimmer's body ---------- */
// Your student's skeleton takes the pose from js/pool.js: the body is turned about its pivot and each arm is bent
// so the hand stays on its path through the water, whatever the shoulders do.
const SwimRig=(()=>{let S=null,fade=null,last=null,key='',V=null;const c0={};
 function init(){V={a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3(),d:new T.Vector3(),e:new T.Vector3(),u:new T.Vector3(),w:new T.Vector3(),x:new T.Vector3(),y:new T.Vector3(),z:new T.Vector3(),piv:new T.Vector3(),q:new T.Quaternion(),q2:new T.Quaternion(),frame:new T.Quaternion(),body:new T.Quaternion(),m:new T.Matrix4(),Y:new T.Vector3(0,1,0),Z:new T.Vector3(0,0,1)};S=Stroke.blank();for(const k of PK)c0[k]=0}
 // bend an arm or a leg so its end reaches a point in the world, with the elbow or knee toward the pole
 function limb(B,up,lo,l1,l2,to,pole,knee,wt){const U=B[up],par=U.parent;V.a.copy(U.position).applyMatrix4(par.matrixWorld);V.d.copy(to).sub(V.a);const len=V.d.length()||1e-4,L=clamp(len,Math.abs(l1-l2)+.3,l1+l2-.03);V.d.multiplyScalar(1/len);
  V.w.copy(pole).addScaledVector(V.d,-pole.dot(V.d));if(V.w.lengthSq()<1e-5)V.w.set(.01,1,0).addScaledVector(V.d,-V.d.y);V.w.normalize();
  const ca=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),sa=Math.sqrt(1-ca*ca),bend=Math.PI-Math.acos(clamp((l1*l1+l2*l2-L*L)/(2*l1*l2),-1,1));
  V.u.copy(V.d).multiplyScalar(ca).addScaledVector(V.w,sa);V.x.copy(V.d).multiplyScalar(sa).addScaledVector(V.w,-ca);if(knee)V.x.negate();V.y.copy(V.u).negate();V.z.crossVectors(V.x,V.y);
  V.m.makeBasis(V.x,V.y,V.z);V.q.setFromRotationMatrix(V.m);par.getWorldQuaternion(V.q2);V.q.premultiply(V.q2.invert());const w=wt===undefined?1:wt,k=knee?-bend:bend;
  if(w>=1){U.quaternion.copy(V.q);B[lo].rotation.set(0,0,k)}else{U.quaternion.slerp(V.q,w);const z=B[lo].rotation.z;B[lo].rotation.set(0,0,z+(k-z)*w)}}
 function remember(rig){const B=rig.userData.B;if(!last)last={q:BONES.map(()=>new T.Quaternion()),hip:new T.Vector3(),root:new T.Quaternion(),pos:new T.Vector3(),x:0,y:0};BONES.forEach((n,i)=>last.q[i].copy(B[n].quaternion));last.hip.copy(B.hips.position);last.root.copy(rig.quaternion);last.pos.copy(rig.position);last.x=player.x;last.y=player.y}
 // when one way of moving hands over to another, the body eases from the last pose into the new one
 function blend(rig,k,dt){if(k!==key){if(key&&last){fade={t:0,d:k==='air'?.16:.32,q:last.q.map(q=>q.clone()),hip:last.hip.clone(),root:last.root.clone(),pos:last.pos.clone(),x:last.x,y:last.y}}key=k}
  if(fade){fade.t+=dt;const u=clamp(fade.t/fade.d,0,1),w=1-u*u*(3-2*u);if(w<=.001)fade=null;else{const B=rig.userData.B;BONES.forEach((n,i)=>B[n].quaternion.slerp(fade.q[i],w));B.hips.position.lerp(fade.hip,w);rig.quaternion.slerp(fade.root,w);V.a.copy(fade.pos);V.a.x+=player.x-fade.x;V.a.z+=player.y-fade.y;rig.position.lerp(V.a,w)}}
  rig.updateMatrixWorld(true);remember(rig)}
 const face=(rig,o)=>{c0.smile=.15;c0.jaw=o.jaw;c0.lids=0;poseRig(rig,c0)};
 function pose(rig,dt){const s=player.sw,{B,D}=rig.userData,hs=D.hs,PY=Swim.pivot();if(!V)init();Stroke.mix(s,S);face(rig,S);rig.userData.groundCorrection=null;
  V.frame.setFromAxisAngle(V.Y,-player.a).multiply(V.q.setFromAxisAngle(V.Z,-S.pitch));V.body.copy(V.frame).multiply(V.q.setFromAxisAngle(V.Y,S.roll));
  V.piv.set(player.x,s.y+S.dy*hs,player.y);rig.quaternion.copy(V.body);rig.position.copy(V.piv).sub(V.a.set(0,PY,0).applyQuaternion(V.body));
  B.hips.position.y=D.hipY;B.hips.rotation.set(0,0,0);B.spine.rotation.set(0,S.chest*.35,S.arch*.8);B.chest.rotation.set(0,S.chest*.65,S.arch);B.neck.rotation.set(0,S.ny*.4,S.nk*.45);B.head.rotation.set(0,S.ny*.6,S.nk*.55);B.hair.rotation.set(0,0,-.2);
  for(const[k,n,d]of[['r','R',1],['l','L',-1]]){B['th'+n].rotation.set(-d*S[k+'ab'],-d*S[k+'ex'],S[k+'th']);B['kn'+n].rotation.set(0,0,-S[k+'kn']);B['ft'+n].rotation.set(0,-d*Math.max(0,S[k+'ex'])*1.1,S[k+'ft'])}
  rig.updateMatrixWorld(true);
  for(const[k,n]of[['r','R'],['l','L']]){V.b.set(S[k+'x'],S[k+'y'],S[k+'z']).multiplyScalar(hs).applyQuaternion(V.frame).add(V.piv);V.c.set(S[k+'px'],S[k+'py'],S[k+'pz']).applyQuaternion(V.frame);limb(B,'sh'+n,'el'+n,D.up,D.fore,V.b,V.c,false);B['ha'+n].rotation.set(0,0,S[k+'w'])}
  if(s.hold||s.m==='climb')side(rig,s,B,D)}
 // hands on the edge, and when climbing out, one foot and then the other on the deck
 function side(rig,s,B,D){const c=s.climb&&s.m==='climb'?s.climb:null,h=c||s.hold,hs=D.hs,e=c?{x:c.x,y:c.y}:{x:h.nx?(h.nx>0?POOL.x2:POOL.x):player.x,y:h.ny?(h.ny>0?POOL.y2:POOL.y):player.y},tx=-h.ny,ty=h.nx,u=c?s.u||0:0,g=c?1-clamp((u-.68)/.16,0,1):clamp(h.t*3,0,1);
  if(g>0)for(const[n,d]of[['R',1],['L',-1]]){V.b.set(e.x+h.nx*(1.2+(c?1.5:0))+tx*d*5.4*hs,POOL.top+1.2,e.y+h.ny*(1.2+(c?1.5:0))+ty*d*5.4*hs);V.c.set(-h.nx*.5+tx*d*.8,c&&u>.2?.3:-.7,-h.ny*.5+ty*d*.8);limb(B,'sh'+n,'el'+n,D.up,D.fore,V.b,V.c,false,g);B['ha'+n].rotation.set(0,0,.9*g)}
  if(!c)return;const step=(n,d,a,b)=>{const w=clamp((u-a)/(b-a),0,1);if(w<=0)return;const k=w*w*(3-2*w),up=Math.sin(w*Math.PI)*3,i=d>0?10:14;V.b.set(e.x+h.nx*(-9+(i+9)*k)+tx*d*2.4*hs,(1-k)*-14+k*(POOL.top+1.45*hs)+up,e.y+h.ny*(-9+(i+9)*k)+ty*d*2.4*hs);V.c.set(h.nx,.55,h.ny);limb(B,'th'+n,'kn'+n,D.thigh,D.shin,V.b,V.c,true,Math.min(1,w*4));
   B['ft'+n].rotation.set(0,0,k*(s.pitch-(B['th'+n].rotation.z+B['kn'+n].rotation.z)))};step('R',1,.4,.62);step('L',-1,.6,.84)}
 // standing in the shallows the legs walk as usual and the arms go out over the surface
 function wade(rig,dt){const s=player.sw,{B,D}=rig.userData,hs=D.hs,dep=poolDepthAt(player.x,player.y),w=clamp((dep-9)/9,0,1);if(!V)init();if(w<=0)return;const ph=player.anim?player.anim.ph:0,m=clamp(s.v/25,0,1),y=POOL.water+.6+Math.sin(s.t*1.3)*.3,c=Math.cos(player.a),n=Math.sin(player.a);
  for(const[k,d]of[['R',1],['L',-1]]){const f=5.2+Math.sin(ph)*-d*3.6*m+Math.sin(s.t*.9+d)*.8*(1-m),r=d*(9.6-1.6*m);V.b.set(player.x+(c*f-n*r)*hs,y,player.y+(n*f+c*r)*hs);V.c.set(-c*.5-n*d*.8,-.35,-n*.5+c*d*.8);limb(B,'sh'+k,'el'+k,D.up,D.fore,V.b,V.c,false,w);B['ha'+k].rotation.set(0,0,.15)}}
 return{pose,wade,blend,get key(){return key},set key(k){key=k},reset(){fade=null;key='';last=null},get S(){return S},limb}})();
// put on swimwear going in, and your clothes when you leave the poolside; the bag waits on the deck
let deckBag=null;
function wearSwim(){if(!scene||!pRig)return;rebuildPlayerRig();const L=playerLook();if(deckBag){poolG.remove(deckBag);deckBag=null}
 if(player.swimwear&&poolG&&L.bag!=='none'){const g=new T.Group(),bag=new T.Mesh(rigGeos().rbox,lam(L.bagCol)),fold=new T.Mesh(rigGeos().rbox,lam(L.topCol));bag.scale.set(5,7,6);bag.position.y=3.4;bag.rotation.z=.25;fold.scale.set(7,1.4,6);fold.position.set(7,.7,1);bag.castShadow=fold.castShadow=true;g.add(bag,fold);
  const w=Swim.side(player.x,player.y);g.position.set((clamp(player.x,POOL.x+20,POOL.x2-60)+30)*(w.nx?0:1)+(w.nx>0?POOL.x2+34:w.nx<0?POOL.x-34:0),POOL.top,(w.ny?0:clamp(player.y,POOL.y+20,POOL.y2-60)+30)+(w.ny>0?POOL.y2+15:w.ny<0?POOL.y-20:0));poolG.add(g);deckBag=g}}

/* ---------- the camera in the water ---------- */
const swimCam={u:0,y:null};
// where your eyes are when you see through them
function swimEye(){const s=player.sw,b=s.prone||0,p=s.ph;return s.m==='wade'?null:s.m==='under'?{y:Math.min(s.y+2.5,POOL.water-3.2),roll:0}:s.m==='air'||s.m==='sink'||s.m==='climb'?{y:s.m==='sink'&&s.y+11>POOL.water-2.6&&s.y+11<POOL.water+2.6?POOL.water+2.7:s.y+11,roll:0}:{y:POOL.water+Math.max(3,Waves.at(player.x,player.y)+(6.4-2.6*b)+Math.sin(p*12.566)*.35*b),roll:-Math.cos((p-.27)*6.283)*.07*b*(s.stroke==='breast'?0:1)}}
// behind the swimmer: low over the water, or down in it when you dive, always inside the walls
function poolCam(dt){const s=player.sw;if(s.m==='wade'||s.m==='climb'){swimCam.u=Math.max(0,swimCam.u-dt*3);if(s.m==='wade'&&swimCam.u<=0&&poolDepthAt(player.x,player.y)<12)return false}
 const sp=s.v;if(!look.on){cam3.idle+=dt;if(sp>8&&cam3.idle>.6)cam3.yaw+=angDiff(player.a,cam3.yaw)*Math.min(1,dt*1.3)}else cam3.idle=0;
 const down=(s.m==='under'&&s.y<POOL.water-11)||(s.m==='sink'&&s.y<POOL.water-12&&s.mt>.3);swimCam.u=clamp(swimCam.u+(down?dt:-dt)*3.4,0,1);const k=swimCam.u*swimCam.u*(3-2*swimCam.u);
 const body=s.m==='wade'?player.z+25:s.m==='climb'||s.m==='air'?s.y+5:Math.max(s.y+4,down?-99:POOL.water+1);swimCam.y=swimCam.y===null||Math.abs(swimCam.y-body)>60?body:swimCam.y+(body-swimCam.y)*Math.min(1,dt*7);
 camD+=(clamp(cam3.dist,34,140)*.86-camD)*Math.min(1,dt*3);const d=camD,pa=clamp(cam3.pitch,.1,1.1),pb=clamp(cam3.pitch-.26,-.3,.5),at=(p,dd)=>[player.x-Math.cos(cam3.yaw)*Math.cos(p)*dd,swimCam.y+Math.sin(p)*dd,player.y-Math.sin(cam3.yaw)*Math.cos(p)*dd],A=at(pa,d),U=at(pb,d*.86);
 A[1]=Math.max(A[1]+3,POOL.top+7.5);U[0]=clamp(U[0],POOL.x+6,POOL.x2-6);U[2]=clamp(U[2],POOL.y+6,POOL.y2-6);U[1]=clamp(U[1],poolFloorAt(U[0],U[2])+6,POOL.water-5);
 let y=A[1]+(U[1]-A[1])*k;if(k>.02&&k<.98&&Math.abs(y-POOL.water)<3.2)y=POOL.water+(y<POOL.water?-3.2:3.2);
 cam.position.set(A[0]+(U[0]-A[0])*k,y,A[2]+(U[2]-A[2])*k);cam.lookAt(player.x+Math.cos(player.a)*4*(s.prone||0),swimCam.y+1,player.y+Math.sin(player.a)*4*(s.prone||0));return true}
// your own arms doing the stroke, seen through your eyes
function swimArms(){const s=player.sw,S=SwimRig.S||Stroke.blank();Stroke.mix(s,S);const out=[];for(const[k,d]of[['r',1],['l',-1]]){const x=S[k+'z'],y=-S[k+'x']-(s.m==='under'||s.prone>.5?5.2:0),z=-(S[k+'y']-9),sx=d*4.6,sy=-6.5,sz=3,dx=x-sx,dy=y-sy,dz=z-sz,l=Math.hypot(dx,dy,dz)||1;out.push({x:x-dx/l*8,y:y-dy/l*8,z:z-dz/l*8,rx:Math.asin(clamp(dy/l,-1,1)),ry:Math.atan2(-dx,-dz)})}return out}
