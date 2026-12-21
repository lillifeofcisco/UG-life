// The parts of Balme Library that aren't walls or roofs: the lettering round the arch, the
// flowers, conifers, flags, globe lamps and the fountain. Where they stand is set in balme.js.
function buildBalme3D(){
 const G=BGROUND,L=BALME.lift,parts=[],W2=(x,z)=>G.at(x,z),r=rngOf(1948);
 const put=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz)=>{const w=W2(x,z);parts.push(part(geo,c,w[0],y,w[1],rx||0,ry||0,rz||0,sx,sy,sz))};
 const cone=new T.ConeGeometry(1,1,7);
 // dark, narrow conifers
 for(const[x,z,h,w]of G.conifers){const c=['#274d2c','#2f5a33','#23472a'][Math.floor(r()*3)],y=h<30?3:0;put(G3.cyl6,'#5a4130',x,y+2,z,1.4,5,1.4);
  if(h<30){put(cone,c,x,y+4+h*.36,z,w,h*.7,w,0,r()*3);put(cone,'#356338',x,y+4+h*.68,z,w*.66,h*.6,w*.66,0,r()*3)}
  else{put(G3.ico,c,x,h*.42,z,w,h*.42,w,0,r()*3);put(cone,c,x,h*.8,z,w*.8,h*.5,w*.8,0,r()*3)}}
 // flower beds and planters
 const flowers=(x,z,y,s,cols)=>{for(let i=0;i<9;i++){const a=i*2.4,d=s*Math.sqrt(i/9);put(G3.ico,i%3?'#3f6d33':'#4f7f3a',x+Math.cos(a)*d,y+1.6,z+Math.sin(a)*d,2.6,2.2,2.6,0,a);put(G3.ico,cols[i%cols.length],x+Math.cos(a+.6)*d,y+3.7,z+Math.sin(a+.6)*d,1.5,1.1,1.5,0,a)}};
 for(const[x,z,y]of G.beds)flowers(x,z,y===undefined?3.4:y,y===undefined?6:8,['#d8342f','#e8564a','#f08a7a']);
 for(const[x,y,z,s,c]of G.shrubs){for(let i=0;i<5;i++)put(G3.ico,i%2?c:'#4b6a35',x+r()*6-3,y+3+r()*4,z+r()*8-4,s*.7,s*.6,s*.7,0,r()*6)}
 // lily pads on the pool, some in flower
 for(const[x,z,w,i]of G.lilies){put(G3.cyl6,['#5f9148','#4c7f3e','#77a552'][i%3],x,3.8,z,w,.3,w,0,i);if(i%4===0){put(G3.ico,'#f3c6da',x,4.7,z,1.2,1,1.2);put(G3.ico,'#fff3f7',x,5.4,z,.7,.8,.7)}}
 // white statues on their stone blocks, turned to the pool
 for(const[x,z]of G.statues){const c='#e9e7e1',s=x<0?1:-1;put(cone,c,x,18,z,4.6,18,4.2);put(G3.cyl,c,x,23,z,2.7,9,2.2);put(G3.sph,c,x,30.4,z,2,2.5,2);put(G3.cyl6,c,x+s*2.4,24.6,z+2.2,.9,7,.9,0,0,s*.7);put(G3.cyl6,c,x-s*3,22.6,z,.9,8,.9,0,0,-s*.2)}
 // flagpoles with the flag of Ghana
 for(const[x,z]of G.flags){put(G3.cyl6,'#eef0f1',x,75,z,.9,150,.9);put(G3.ico,'#d4a72c',x,151,z,1.6,1.6,1.6);['#ce1126','#fcd116','#006b3f'].forEach((c,i)=>put(G3.box,c,x+15,143-i*5.6,z,28,5.6,.5));put(G3.box,'#111111',x+15,137.4,z+.1,3.4,3.4,.7,0,0,Math.PI/4)}
 // yellow lamp posts with two white globes
 const bulb=new T.MeshBasicMaterial({color:0xffffff});
 for(const[x,z]of G.globes){put(G3.cyl6,'#d3a021',x,27,z,1,54,1);put(G3.cyl6,'#d3a021',x,2.5,z,2.6,5,2.6);
  for(const s of[-1,1]){put(G3.box,'#d3a021',x+s*4,55,z,8.6,1.1,1.1,0,0,s*.35);put(G3.box,'#d3a021',x+s*9.6,54.6,z,4.6,1.1,1.1,0,0,-s*.6);const w=W2(x+s*11.4,z),g=new T.Mesh(G3.sph,bulb);g.scale.set(4,4,4);g.position.set(w[0],49.4,w[1]);scene.add(g)}}
 // the fountain's two bowls
 const f=G.fz,fx=0;put(G3.cyl,'#f2f2ee',fx,11,f,3,16,3);put(G3.cyl,'#2d4f9e',fx,2.6,f,FOUNT.r+2.4,2,FOUNT.r+2.4);put(G3.cyl,'#e6e8e6',fx,17.5,f,10,2,10);put(G3.cyl,'#f2f2ee',fx,23,f,1.8,10,1.8);put(G3.cyl,'#e6e8e6',fx,27.5,f,5,1.6,5);
 const m=new T.Mesh(merge(parts),new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;m.name='balme-garden';scene.add(m);
 // water arcing out of the top bowl and from the four pools
 const pos=[],arc=(cx,cy,cz,a,len,h,drop,w)=>{const N=9,at=t=>[cx+Math.cos(a)*len*t,cy+h*4*t*(1-t)-drop*t*t,cz+Math.sin(a)*len*t],nx=-Math.sin(a)*w,nz=Math.cos(a)*w;
  for(let i=0;i<N;i++){const p=at(i/N),q=at((i+1)/N);pos.push(p[0]-nx,p[1],p[2]-nz,q[0]-nx,q[1],q[2]-nz,q[0]+nx,q[1],q[2]+nz,p[0]-nx,p[1],p[2]-nz,q[0]+nx,q[1],q[2]+nz,p[0]+nx,p[1],p[2]+nz)}};
 const c=W2(fx,f);for(let i=0;i<22;i++)arc(c[0],28,c[1],i/22*6.283,16,9,21,.55);
 for(const[x,z]of G.pools){const w=W2(x,z);for(let i=0;i<7;i++)arc(w[0],7,w[1],i/7*6.283,4.5,5,1.4,.35)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 const jet=new T.Mesh(g,new T.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}));jet.name='balme-jets';jet.onBeforeRender=()=>{jet.material.opacity=.55+.12*Math.sin(tNow*9)};scene.add(jet);
 // THE BALME LIBRARY, one letter at a time round the arch
 {const t='THE BALME LIBRARY',R=21.5,cy=48-BALME.arch+L,c2=document.createElement('canvas');c2.width=c2.height=1024;const k=c2.getContext('2d'),S=1024/52;
  k.translate(512,512+S*10);k.fillStyle='#1c1a19';k.font=`700 ${S*4.7}px Georgia,'Times New Roman',serif`;k.textAlign='center';k.textBaseline='middle';
  const cw=[...t].map(ch=>k.measureText(ch).width),all=2.3*R*S,gap=(all-cw.reduce((p,q)=>p+q,0))/t.length,ws=cw.map(v=>v+gap);let at=-all/2;
  [...t].forEach((ch,i)=>{const a=(at+ws[i]/2)/(R*S);at+=ws[i];k.save();k.rotate(a);k.fillText(ch,0,-R*S);k.restore()});
  const tx=new T.CanvasTexture(c2);tx.encoding=T.sRGBEncoding;try{tx.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy())}catch(e){}
  const s=new T.Mesh(new T.PlaneGeometry(52,52),new T.MeshLambertMaterial({map:tx,transparent:true,alphaTest:.12,polygonOffset:true,polygonOffsetFactor:-2})),w=W2(0,.35);s.position.set(w[0],cy+10,w[1]);s.name='balme-arch-sign';scene.add(s)}
}
