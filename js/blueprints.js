// Building blueprints: the shape of every building on campus, drawn from photos of the
// real ones and their outlines on the map. One description is used three times: the 3D
// view builds walls and roofs from it, the flat map draws its roof plan from it, and
// tools/make-blueprints.js prints it as a plan and a front view.
//
// Every building is drawn looking at its front door:
//   x runs left to right along the front (0 is the middle),
//   y is up,
//   z is 0 at the front wall and goes negative towards the back.
// Lengths are game units. A person is about 34 tall, so a storey is 34 to 40.

/* ---------- drawing tools ---------- */
const WHITE='#fbf8f0',CREAM='#f3e6c8',TIMBER='#4b352a',PLINTH='#8a3b28',STONE='#b3a48d',DARK='#2b2522',PAVE='#cfc6b4',GREY='#8d8a84';
function makeModel(W,D){
 const F=[],X=[],SOL=[];
 // up: how far everything drawn next is lifted, for buildings that climb the hill in steps
 const m={W,D,F,X,SOL,top:0,ex:0,dz:0,dh:34,up:0};
 // one flat face. Points go anticlockwise seen from outside; uv is only for textured finishes
 m.face=(mat,col,p,uv)=>{if(m.up)p=p.map(q=>[q[0],q[1]+m.up,q[2]]);F.push({m:mat,c:col,p,uv});for(const q of p)if(q[1]>m.top)m.top=q[1]};
 // a wall from left to right as you look at it. st is a finish, or a list of finishes from the ground up
 m.wall=(st,col,x0,z0,x1,z1,y0,sh,n,bay)=>{const L=Math.hypot(x1-x0,z1-z0),nb=Math.max(1,Math.round(L/(bay||30))),S=Array.isArray(st)?st:[st],at=i=>S[Math.min(i,S.length-1)];
  for(let i=0;i<n;){let j=i+1;while(j<n&&at(j)===at(i))j++;const a=y0+i*sh,b=y0+j*sh,o=(F.length*2)%4;
   m.face(at(i),col,[[x0,a,z0],[x1,a,z1],[x1,b,z1],[x0,b,z0]],[[o,i],[o+nb,i],[o+nb,j],[o,j]]);i=j}};
 // four walls. sides can override the finish: {f,r,b,l}
 m.block=(st,col,x0,x1,zf,zb,y0,sh,n,sides,bay)=>{const s=sides||{};
  m.wall(s.f||st,col,x0,zf,x1,zf,y0,sh,n,bay);m.wall(s.r||st,col,x1,zf,x1,zb,y0,sh,n,bay);m.wall(s.b||st,col,x1,zb,x0,zb,y0,sh,n,bay);m.wall(s.l||st,col,x0,zb,x0,zf,y0,sh,n,bay)};
 m.box=(col,x0,x1,y0,y1,z0,z1,mat)=>{const a=mat||'plain';if(z0>z1){const t=z0;z0=z1;z1=t}
  const u=(l,h)=>a==='plain'?null:[[0,0],[l/40,0],[l/40,h/40],[0,h/40]];
  m.face(a,col,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],u(x1-x0,y1-y0));m.face(a,col,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],u(z1-z0,y1-y0));
  m.face(a,col,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],u(x1-x0,y1-y0));m.face(a,col,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],u(z1-z0,y1-y0));
  m.face(a,col,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],u(x1-x0,z1-z0));if(y0>6)m.face(a,col,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],u(x1-x0,z1-z0))};
 // roof slope: texture runs along the eave and up the slope
 m.slope=(mat,col,p)=>{const a=p[0],b=p[1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,uz=(b[2]-a[2])/l;
  m.face(mat,col,p,p.map(q=>{const dx=q[0]-a[0],dy=q[1]-a[1],dz=q[2]-a[2],s=dx*ux+dy*uy+dz*uz;return[s/24,Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-s*s))/24]}))};
 // the boards under the eaves and along the gables; set m.trim for a building that is not timber-trimmed
 const soffit=(x0,x1,z0,z1,y)=>m.face('plain',m.trim||TIMBER,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]]);
 // hipped roof over a rectangle; ov is how far the eaves hang over
 m.hip=(x0,x1,zf,zb,y,h,ov,mat,col)=>{ov=ov==null?10:ov;mat=mat||'tile';col=col||'#ffffff';x0-=ov;x1+=ov;zf+=ov;zb-=ov;soffit(x0,x1,zb,zf,y);
  const w=x1-x0,d=zf-zb,t=y+h;
  if(w>=d){const r=d/2,c=(zf+zb)/2,a=[x0+r,t,c],b=[x1-r,t,c];m.slope(mat,col,[[x0,y,zf],[x1,y,zf],b,a]);m.slope(mat,col,[[x1,y,zb],[x0,y,zb],a,b]);m.slope(mat,col,[[x1,y,zf],[x1,y,zb],b]);m.slope(mat,col,[[x0,y,zb],[x0,y,zf],a])}
  else{const r=w/2,c=(x0+x1)/2,a=[c,t,zf-r],b=[c,t,zb+r];m.slope(mat,col,[[x1,y,zf],[x1,y,zb],b,a]);m.slope(mat,col,[[x0,y,zb],[x0,y,zf],a,b]);m.slope(mat,col,[[x0,y,zf],[x1,y,zf],a]);m.slope(mat,col,[[x1,y,zb],[x0,y,zb],b])}};
 // gabled roof. ax 'x': the ridge runs left to right; 'z': front to back (a gable faces you). gc is the gable colour
 m.gable=(x0,x1,zf,zb,y,h,ax,ov,gc,mat,col)=>{ov=ov==null?8:ov;mat=mat||'tile';col=col||'#ffffff';gc=gc||WHITE;const X0=x0-ov,X1=x1+ov,Zf=zf+ov,Zb=zb-ov,t=y+h;
  // where the roof runs past a gable you see its boarded underside and a timber edge board
  const verge=(e,p,q,r)=>{m.face('plain',m.trim||TIMBER,[p(e),p(r),q(r),q(e)]);const lo=v=>[v[0],v[1]-2.6,v[2]];m.face('plain',m.trim||TIMBER,[lo(p(e)),lo(q(e)),q(e),p(e)])};
  if(ax==='x'){soffit(x0,x1,Zb,Zf,y)}else soffit(X0,X1,zb,zf,y);
  if(ax==='x'){const c=(zf+zb)/2;m.slope(mat,col,[[X0,y,Zf],[X1,y,Zf],[X1,t,c],[X0,t,c]]);m.slope(mat,col,[[X1,y,Zb],[X0,y,Zb],[X0,t,c],[X1,t,c]]);
   m.face('plain',gc,[[x1,y,Zf],[x1,y,Zb],[x1,t-.02,c]]);m.face('plain',gc,[[x0,y,Zb],[x0,y,Zf],[x0,t-.02,c]]);
   verge(X1,e=>[e,y,Zf],e=>[e,t,c],x1);verge(X1,e=>[e,t,c],e=>[e,y,Zb],x1);verge(X0,e=>[e,y,Zb],e=>[e,t,c],x0);verge(X0,e=>[e,t,c],e=>[e,y,Zf],x0)}
  else{const c=(x0+x1)/2;m.slope(mat,col,[[X1,y,Zf],[X1,y,Zb],[c,t,Zb],[c,t,Zf]]);m.slope(mat,col,[[X0,y,Zb],[X0,y,Zf],[c,t,Zf],[c,t,Zb]]);
   m.face('plain',gc,[[X0,y,zf],[X1,y,zf],[c,t-.02,zf]]);m.face('plain',gc,[[X1,y,zb],[X0,y,zb],[c,t-.02,zb]]);
   verge(Zf,e=>[X0,y,e],e=>[c,t,e],zf);verge(Zf,e=>[c,t,e],e=>[X1,y,e],zf);verge(Zb,e=>[X1,y,e],e=>[c,t,e],zb);verge(Zb,e=>[c,t,e],e=>[X0,y,e],zb)}};
 // flat roof with a low parapet
 m.flat=(x0,x1,zf,zb,y,ph,col)=>{m.face('flat','#ffffff',[[x0,y,zf],[x1,y,zf],[x1,y,zb],[x0,y,zb]],[[0,0],[(x1-x0)/60,0],[(x1-x0)/60,(zf-zb)/60],[0,(zf-zb)/60]]);
  const c=col||'#e2dccf',p=ph==null?6:ph;if(p){m.box(c,x0-1,x1+1,y-1,y+p,zf-2,zf+1);m.box(c,x0-1,x1+1,y-1,y+p,zb-1,zb+2);m.box(c,x0-1,x0+2,y-1,y+p,zb,zf);m.box(c,x1-2,x1+1,y-1,y+p,zb,zf)}};
 // four wings of width w round a courtyard, with one mitred roof. gaps are ground-floor
 // archways through the side wings: {l:[z0,z1],r:[z0,z1]}
 m.ring=(st,col,x0,x1,zf,zb,w,sh,n,rh,o)=>{o=o||{};const s=o.sides||{},ov=o.ov==null?9:o.ov,y1=sh*n,inn=o.inn||st,ix0=x0+w,ix1=x1-w,izf=zf-w,izb=zb+w;
  const run=(a,b,c,d,style,g)=>{if(!g)return m.wall(style,col,a,b,c,d,0,sh,n,o.bay);
   const up=Array.isArray(style)?style.slice(1):[style],fwd=d<b,p=fwd?Math.max(g[0],g[1]):Math.min(g[0],g[1]),q=fwd?Math.min(g[0],g[1]):Math.max(g[0],g[1]),lo=Array.isArray(style)?style[0]:style;
   m.wall(lo,col,a,b,c,p,0,sh,1,o.bay);m.wall(lo,col,a,q,c,d,0,sh,1,o.bay);m.wall(up.length?up:style,col,a,b,c,d,sh,sh,n-1,o.bay)};
  const L=o.gaps&&o.gaps.l,Rr=o.gaps&&o.gaps.r;
  run(x0,zf,x1,zf,s.f||st);run(x1,zf,x1,zb,s.r||st,Rr);run(x1,zb,x0,zb,s.b||st);run(x0,zb,x0,zf,s.l||st,L);
  run(ix1,izf,ix0,izf,inn);run(ix0,izf,ix0,izb,inn,L);run(ix0,izb,ix1,izb,inn);run(ix1,izb,ix1,izf,inn,Rr);
  for(const[g,a,b]of[[L,x0,ix0],[Rr,ix1,x1]])if(g){const z0=Math.min(...g),z1=Math.max(...g);m.face('plain',col,[[a,0,z0],[b,0,z0],[b,sh,z0],[a,sh,z0]]);m.face('plain',col,[[b,0,z1],[a,0,z1],[a,sh,z1],[b,sh,z1]]);m.face('plain','#d9d2c4',[[a,sh,z0],[b,sh,z0],[b,sh,z1],[a,sh,z1]]);
   m.face('plain',PAVE,[[a-14,.45,z1],[b+14,.45,z1],[b+14,.45,z0],[a-14,.45,z0]])}
  if(rh){const t=y1+rh,h=w/2,mt=o.mat||'tile',rc=o.rc||'#ffffff',O=(i,y)=>[[x0+i,y,zf-i],[x1-i,y,zf-i],[x1-i,y,zb+i],[x0+i,y,zb+i]],A=O(-ov,y1),M=O(h,t),I=O(w+ov,y1);
   for(let i=0;i<4;i++){const j=(i+1)%4;m.slope(mt,rc,[A[i],A[j],M[j],M[i]]);m.slope(mt,rc,[I[j],I[i],M[i],M[j]]);m.face('plain',TIMBER,[A[j],A[i],I[i],I[j]])}}
  else{const y=y1;m.flat(x0,x1,zf,izf,y);m.flat(x0,x1,izb,zb,y);m.flat(x0,ix0,izf,izb,y);m.flat(ix1,x1,izf,izb,y)}};
 // a wing crossing a courtyard from ridge to ridge, so its roof meets the ring's roof in clean valleys
 m.cross=(st,col,x0,x1,zf,zb,ax,sh,n,rh,reach,ov)=>{ov=ov==null?9:ov;
  if(ax==='x'){m.wall(st,col,x0,zf,x1,zf,0,sh,n);m.wall(st,col,x1,zb,x0,zb,0,sh,n);const y=sh*n,c=(zf+zb)/2;m.slope('tile','#ffffff',[[x0-reach,y,zf+ov],[x1+reach,y,zf+ov],[x1+reach,y+rh,c],[x0-reach,y+rh,c]]);m.slope('tile','#ffffff',[[x1+reach,y,zb-ov],[x0-reach,y,zb-ov],[x0-reach,y+rh,c],[x1+reach,y+rh,c]])}
  else{m.wall(st,col,x1,zf,x1,zb,0,sh,n);m.wall(st,col,x0,zb,x0,zf,0,sh,n);const y=sh*n,c=(x0+x1)/2;m.slope('tile','#ffffff',[[x1+ov,y,zf+reach],[x1+ov,y,zb-reach],[c,y+rh,zb-reach],[c,y+rh,zf+reach]]);m.slope('tile','#ffffff',[[x0-ov,y,zb-reach],[x0-ov,y,zf+reach],[c,y+rh,zf+reach],[c,y+rh,zb-reach]])}};
 // n columns between x0 and x1. solid ones also stop people walking through them
 m.cols=(x0,x1,z,y0,h,n,w,o)=>{o=o||{};for(let i=0;i<n;i++){const x=n>1?x0+(x1-x0)*i/(n-1):(x0+x1)/2;if(o.round)m.cyl(o.col||WHITE,x,z,w/2,y0,y0+h,8);else m.box(o.col||WHITE,x-w/2,x+w/2,y0,y0+h,z-w/2,z+w/2);if(o.foot)m.box(o.foot,x-w/2-1,x+w/2+1,y0,y0+5,z-w/2-1,z+w/2+1);if(!o.ghost&&y0<6&&z>0)SOL.push({cx:x,cz:z,r:w/2+.4})}};
 m.cyl=(col,cx,cz,r,y0,y1,n,mat)=>{for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,p=[cx+Math.sin(a)*r,cz+Math.cos(a)*r],q=[cx+Math.sin(b)*r,cz+Math.cos(b)*r];m.face(mat||'plain',col,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],mat?[[i,0],[i+1,0],[i+1,1],[i,1]]:null);m.face('plain',col,[[p[0],y1,p[1]],[q[0],y1,q[1]],[cx,y1,cz]])}};
 m.cone=(col,cx,cz,r,y,h,n,mat,turn)=>{for(let i=0;i<n;i++){const a=(i+(turn||0))/n*6.28319,b=(i+1+(turn||0))/n*6.28319;m.slope(mat||'plain',col,[[cx+Math.sin(a)*r,y,cz+Math.cos(a)*r],[cx+Math.sin(b)*r,y,cz+Math.cos(b)*r],[cx,y+h,cz]])}};
 m.dome=(col,cx,cz,r,y)=>{const N=16,K=5;for(let k=0;k<K;k++){const e0=k/K*1.5708,e1=(k+1)/K*1.5708;for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319,P=(t,e)=>[cx+Math.sin(t)*Math.cos(e)*r,y+Math.sin(e)*r,cz+Math.cos(t)*Math.cos(e)*r];m.face('plain',col,k===K-1?[P(a,e0),P(b,e0),[cx,y+r,cz]]:[P(a,e0),P(b,e0),P(b,e1),P(a,e1)])}}};
 // a screen of n round-headed arches standing t in front of the wall at wz, with a dark space behind
 m.arches=(col,x0,x1,wz,y0,h,n,t,o)=>{o=o||{};const z=wz+t,bw=(x1-x0)/n,ow=bw*(o.open||.68),r=ow/2,sp=Math.max(6,Math.min(h-r-5,h*.86-r)),K=8;
  if(o.back!==0)m.face('plain',o.back||DARK,[[x0,y0,wz+.15],[x1,y0,wz+.15],[x1,y0+h,wz+.15],[x0,y0+h,wz+.15]]);
  m.face('plain',col,[[x1,y0,z],[x1,y0,wz],[x1,y0+h,wz],[x1,y0+h,z]]);m.face('plain',col,[[x0,y0,wz],[x0,y0,z],[x0,y0+h,z],[x0,y0+h,wz]]);
  for(let i=0;i<n;i++){const l=x0+i*bw,c=l+bw/2,a=c-r,b=c+r;
   for(const[p,q]of[[l,a],[b,l+bw]])m.face('plain',col,[[p,y0,z],[q,y0,z],[q,y0+h,z],[p,y0+h,z]]);
   m.face('plain',col,[[a,y0,z],[a,y0,wz],[a,y0+sp,wz],[a,y0+sp,z]]);m.face('plain',col,[[b,y0,wz],[b,y0,z],[b,y0+sp,z],[b,y0+sp,wz]]);
   for(let k=0;k<K;k++){const e=Math.PI*(1-k/K),f=Math.PI*(1-(k+1)/K),x2=c+Math.cos(e)*r,y2=y0+sp+Math.sin(e)*r,x3=c+Math.cos(f)*r,y3=y0+sp+Math.sin(f)*r;
    m.face('plain',col,[[x2,y2,z],[x3,y3,z],[x3,y0+h,z],[x2,y0+h,z]]);m.face('plain','#d8d0c0',[[x2,y2,z],[x2,y2,wz],[x3,y3,wz],[x3,y3,z]])}}
  m.face('plain',col,[[x0,y0+h,z],[x1,y0+h,z],[x1,y0+h,wz],[x0,y0+h,wz]])};
 // projecting balcony with a solid or railed front
 m.balcony=(x0,x1,z,y,d,col,rail)=>{m.box(col||WHITE,x0,x1,y-2,y,z,z+d);if(rail){for(const h of[5,9,13])m.box(rail,x0,x1,y+h,y+h+1,z+d-1.2,z+d-.2);const n=Math.max(1,Math.round((x1-x0)/30));for(let i=0;i<=n;i++){const x=x0+(x1-x0-1.4)*i/n;m.box(rail,x,x+1.4,y,y+14,z+d-1.6,z+d)}}else m.box(col||WHITE,x0,x1,y,y+12,z+d-1.6,z+d)};
 m.band=(x0,x1,zf,zb,y,h,out,col)=>{const o=out||1.4;m.box(col||WHITE,x0-o,x1+o,y,y+(h||2.4),zb-o,zf+o)};
 m.steps=(x0,x1,z,n,col)=>{for(let i=0;i<n;i++)m.box(col||STONE,x0-i*3,x1+i*3,0,2.4*(n-i)/n+.4,z,z+5*(i+1),'stone')};
 m.sign=(t,x,y,z,w,h,fg,bg,sub)=>X.push({t:'sign',s:t,x,y:y+m.up,z,w,h,fg:fg||DARK,bg:bg||null,sub:sub||''});
 m.clock=(x,y,z,r,a)=>X.push({t:'clock',x,y:y+m.up,z,r,a:a||0});
 // the front door: ex is where it stands along the front, dz how far in front of the wall line.
 // Unless bare, a plain panel hides whatever window would be behind it, with a stone frame
 m.entry=(x,o)=>{o=o||{};const w=o.w||34,h=o.h||40,z=o.z||0,t=o.trim||'#dcd3c1';m.ex=x;m.dz=z+(o.bare?.2:.5);m.dh=Math.min(34,h-3);m.doorCol=o.door||'#4a3426';if(o.bare)return;
  m.box(o.col||WHITE,x-w/2,x+w/2,0,h,z,z+.3);m.box(t,x-12.6,x-10.2,0,m.dh+2.6,z,z+1.6);m.box(t,x+10.2,x+12.6,0,m.dh+2.6,z,z+1.6);m.box(t,x-12.6,x+12.6,m.dh+.4,m.dh+2.6,z,z+1.6)};
 // porch: n columns in pairs either side of the door, a beam and its own little roof
 m.porch=(x0,x1,d,h,n,o)=>{o=o||{};const w=o.w||4;m.steps(x0,x1,0,1,o.floor||STONE);m.box(o.floor||PAVE,x0-2,x1+2,0,.7,0,d+2);const k=Math.max(1,n>>1),c=(x0+x1)/2,far=(x1-x0)/2-w/2;for(let i=0;i<k;i++){const x=k===1?far:14+(far-14)*i/(k-1);m.cols(c-x,c+x,d-w/2,.6,h-.6,2,w,{round:o.round,col:o.col,foot:o.foot})}
  m.box(o.beam||o.col||WHITE,x0-1,x1+1,h,h+(o.bh||6),0,d);const y=h+(o.bh||6);
  if(o.roof==='gable')m.gable(x0,x1,d,-2,y,o.rh||12,'z',5,o.gc||WHITE);else if(o.roof==='flat')m.box(o.col||WHITE,x0-4,x1+4,y,y+2.4,0,d+4);else m.hip(x0,x1,d,-(x1-x0)*.2,y,o.rh||12,5)};
 // a square tower with small windows up the shaft, a clock and stacked tiled roofs
 m.tower=(cx,cz,w,h,o)=>{o=o||{};const a=w/2;m.block('plain',WHITE,cx-a,cx+a,cz+a,cz-a,0,h,1);m.box(PLINTH,cx-a-1,cx+a+1,0,6,cz-a-1,cz+a+1);
  for(let i=1;i<=(o.wins||4);i++){const y=h*i/((o.wins||4)+1.6);for(const s of[1,-1]){m.box(DARK,cx-w*.12,cx+w*.12,y,y+w*.34,cz+s*a-.2,cz+s*a+.3);m.box(DARK,cx+s*a-.2,cx+s*a+.3,y,y+w*.34,cz-w*.12,cz+w*.12)}}
  for(let i=0;i<4;i++){const t=i*Math.PI/2;m.clock(cx+Math.sin(t)*(a+.6),h-w*.42,cz+Math.cos(t)*(a+.6),w*.3,t)}
  let y=h,r=a;for(const[k,hh]of(o.tiers||[[1,10],[.66,14]])){r=w*.5*k;if(y>h){m.block('plain',WHITE,cx-r,cx+r,cz+r,cz-r,y,hh*.8,1);m.box(DARK,cx-r*.6,cx+r*.6,y+hh*.15,y+hh*.65,cz-r-.3,cz+r+.3);m.box(DARK,cx-r-.3,cx+r+.3,y+hh*.15,y+hh*.65,cz-r*.6,cz+r*.6);y+=hh*.8}m.hip(cx-r,cx+r,cz+r,cz-r,y,hh*.7,w*.16);y+=hh*.42}
  m.box('#8f3c26',cx-.8,cx+.8,y,y+16,cz-.8,cz+.8)};
 // courtyard and garden pieces
 m.lawn=(x0,x1,zf,zb,col)=>m.face('plain',col||'#86a861',[[x0,.3,zf],[x1,.3,zf],[x1,.3,zb],[x0,.3,zb]]);
 m.path=(x0,x1,zf,zb,col)=>m.face('plain',col||PAVE,[[x0,.5,zf],[x1,.5,zf],[x1,.5,zb],[x0,.5,zb]]);
 m.pool=(cx,cz,r,rim,water)=>{m.cyl(rim||STONE,cx,cz,r,0,5,18);m.cyl(water||'#4fb3e0',cx,cz,r-2.5,5,5.3,18);m.cyl(STONE,cx,cz,r*.18,5,13,8);m.cyl(STONE,cx,cz,r*.42,13,14.6,12);SOL.push({cx,cz,r:r+.6})};
 m.gazebo=(cx,cz,r)=>{for(let i=0;i<6;i++){const a=i/6*6.28319;m.box(WHITE,cx+Math.sin(a)*r-1,cx+Math.sin(a)*r+1,0,30,cz+Math.cos(a)*r-1,cz+Math.cos(a)*r+1);SOL.push({cx:cx+Math.sin(a)*r,cz:cz+Math.cos(a)*r,r:1.6})}m.cyl(PAVE,cx,cz,r+3,0,.6,12);m.cone('#ffffff',cx,cz,r+6,30,14,6,'tile')};
 return m}

/* ---------- parts many buildings share ---------- */
// the white 1950s campus style: red-brown plinth, dark louvred windows, deep eaves, tiled hipped roof
function oldBar(m,x0,x1,zf,zb,n,rh,o){o=o||{};const sh=o.sh||38;m.block(o.st||'louvre',o.col||WHITE,x0,x1,zf,zb,0,sh,n,o.sides);m.band(x0,x1,zf,zb,0,6,1.2,o.plinth||PLINTH);
 if(o.gable)m.gable(x0,x1,zf,zb,sh*n,rh,o.gable,o.ov==null?9:o.ov,TIMBER);else m.hip(x0,x1,zf,zb,sh*n,rh,o.ov==null?11:o.ov)}
// ---- Legon Hill: Commonwealth Hall, the Registry and the Great Hall, drawn from drone footage and the satellite plan.
// Heights here are measured from the ground at each building's own front door, so a part that stands
// further up the hill is given the height of its own level, y (see the levels in hill.js).
const EAVE='#2f241e',BAY='#29241f';
// a flat panel on a wall, facing front, right, back or left. a and b run along the wall
function hallPane(m,side,at,a,b,y0,y1,col,o){const p=Math.min(a,b),q=Math.max(a,b),k=o==null?.7:o,L=side==='f'?[[p,at+k],[q,at+k]]:side==='b'?[[q,at-k],[p,at-k]]:side==='r'?[[at+k,q],[at+k,p]]:[[at-k,p],[at-k,q]];
 m.face('plain',col,[[L[0][0],y0,L[0][1]],[L[1][0],y0,L[1][1]],[L[1][0],y1,L[1][1]],[L[0][0],y1,L[0][1]]])}
// a dark shuttered window: c is its middle, y its sill
function hallWin(m,side,at,c,y,w,h){hallPane(m,side,at,c-w/2,c+w/2,y,y+h,'#3b2c23');if(w>7){hallPane(m,side,at,c-w*.4,c-w*.04,y+h*.1,y+h*.92,'#1f2225',1);hallPane(m,side,at,c+w*.04,c+w*.4,y+h*.1,y+h*.92,'#1f2225',1)}}
// n wide dark openings in a row, with white posts between: an open gallery behind a solid parapet
function hallBand(m,side,at,a,b,y,h,n){const p=Math.min(a,b),w=Math.abs(b-a)/n;for(let i=0;i<n;i++){const x=p+w*i+2.4,X=p+w*(i+1)-2.4,c=(x+X)/2;hallPane(m,side,at,x,X,y,y+h,BAY);hallPane(m,side,at,c-(X-x)*.36,c-(X-x)*.1,y,y+h*.82,'#382c25',1);hallPane(m,side,at,c+(X-x)*.08,c+(X-x)*.38,y+h*.12,y+h*.76,'#333a3d',1)}}
// a white range under one low tiled roof with dark timber gables. y: the level it stands on, lo: how far
// down its walls reach, ax: which way the ridge runs. The whole of it is solid
function hallBar(m,x0,x1,zf,zb,y,n,sh,rh,ax,o){o=o||{};const e=y+n*sh;m.block(o.st||'plain',WHITE,x0,x1,zf,zb,y,sh,n,o.sides,o.bay);if(o.lo!==undefined&&o.lo<y)m.block('plain',WHITE,x0,x1,zf,zb,o.lo,y-o.lo,1);
 // rf, rb: where the roof ends when it has to run on to meet the ridge of the next one
 if(rh)m.gable(x0,x1,o.rf==null?zf:o.rf,o.rb==null?zb:o.rb,e,rh,ax,o.ov==null?8:o.ov,o.gc||EAVE);if(o.solid!==0)(m.solid=m.solid||[]).push([x0,x1,zb,zf,e+(rh||0)]);return e}
// the front of a gable end: narrow windows upstairs opening on a small terrace, which is the top of a
// stepped-out porch with the door in it. lo is the ground in front, e the eaves
function hallGableEnd(m,c,z,lo,e){const T=e-30,o=9,g=z+o;m.box(WHITE,c-20,c+20,lo,T,z-1,g);m.box(WHITE,c-20,c+20,T,T+6,g-1.6,g);for(const s of[-1,1])m.box(WHITE,c+s*20-(s>0?1.6:0),c+s*20+(s>0?0:1.6),T,T+6,z,g);
 m.box('#453a33',c-20.6,c+20.6,T+6,T+7,g-2.2,g+.6);hallWin(m,'f',z,c,T+1,10,23);for(const s of[-1,1])hallWin(m,'f',z,c+s*12.5,T+7,6,17);
 if(T-lo>52)hallWin(m,'f',g,c-2,T-20,10,14);
 m.box('#4b352a',c-12,c+12,lo,lo+31,g,g+.7);hallPane(m,'f',g,c-10.4,c-.5,lo,lo+29,'#22262a',1.1);hallPane(m,'f',g,c+.5,c+10.4,lo,lo+29,'#22262a',1.1);m.slope('tile','#ffffff',[[c-15,lo+32,g+7],[c+15,lo+32,g+7],[c+15,lo+36,g],[c-15,lo+36,g]]);m.face('plain',EAVE,[[c-15,lo+31.8,g],[c+15,lo+31.8,g],[c+15,lo+31.8,g+7],[c-15,lo+31.8,g+7]]);
 m.solid.push([c-20,c+20,z,g,T+7])}
// a long cross block, three storeys, seen side on as you climb. It runs from u=a to u=b (measured out
// from the middle line, on side s), and where the long arm meets it, at u=c, it has a gable to the front
// with a row of small square windows under the timber. ga: galleries from here outwards, end: the plain far end
function hallCross(m,s,a,b,zf,zb,y,sh,o){const n=3,e=y+n*sh,c=o.c||215,g=38,R=(p,q)=>s>0?[p,q]:[-q,-p],W=(p,q,f)=>{const r=R(p,q);f(r[0],r[1],Math.max(1,Math.round((q-p)/(o.bay||38))))},lo=Math.max(-1,y-14),end=o.end==null?30:o.end,[x0,x1]=R(a,b);
 m.block('plain',WHITE,x0,x1,zf,zb,lo,e-lo,1);m.gable(x0,x1,zf,zb,e,o.rh||20,'x',8,EAVE);m.solid.push([x0,x1,zb,zf,e+(o.rh||20)]);
 // galleries on both long sides, small windows at the plain ends
 for(let i=0;i<n;i++){const w=y+i*sh+12,h=sh-15;W(a+(o.a||10),c-g-3,(p,q,k)=>{hallBand(m,'f',zf,p,q,w,h,k)});if(b-end>c+g+20)W(c+g+3,b-end,(p,q,k)=>{if(o.fine)m.wall('loggia',WHITE,p,zf+.5,q,zf+.5,y+i*sh,sh,1,26);else hallBand(m,'f',zf,p,q,w,h,k)});
  W(a+8,b-8,(p,q)=>m.wall(i?'loggia':'louvre',WHITE,q,zb-.5,p,zb-.5,y+i*sh,sh,1,32));
  if(b-end>c+g){hallWin(m,'f',zf,s*(b-end/2),w+4,7,9)}else for(const d of[c+g+12,b-9])hallWin(m,'f',zf,s*d,w+6,6,7);
  for(const[k,at]of[[s,b],[-s,a]])for(const z of[zf-(zf-zb)*.3,zf-(zf-zb)*.7])hallWin(m,k>0?'r':'l',s*at,z,w+2,9,14)}
 const f=zf+6,[g0,g1]=R(c-g,c+g);m.block('plain',WHITE,g0,g1,f,zf-2,lo,e-lo,1);m.gable(g0,g1,f,(zf+zb)/2+10,e+.3,(o.rh||20)-1,'z',9,EAVE);m.solid.push([g0,g1,zf,f,e]);
 for(let i=0;i<4;i++)hallPane(m,'f',f,s*c-24+i*15,s*c-18.5+i*15,e-13,e-7,BAY)}
// a low gatehouse across the central path: white, one storey, red roof, a porch of white columns you walk
// through, and dark lattice links to the buildings at each side. half: half its width, out: where the links end
function hallGatehouse(m,zf,zb,y,half,out){const e=y+41,w=30,lo=Math.max(-1,y-6);for(const s of[-1,1]){const x0=s>0?w:-half,x1=s>0?half:-w,c=(x0+x1)/2;m.block('plain',WHITE,x0,x1,zf,zb,lo,e-lo,1);for(const[d,z]of[['f',zf],['b',zb]])hallWin(m,d,z,c,y+13,6,17);m.solid.push([x0,x1,zb,zf,e]);
   const L=s>0?[half,out]:[-out,-half],q=zf-14,r=zf-30;m.box(EAVE,L[0],L[1],lo,y+5,r,q);m.box('#5d4a3c',L[0],L[1],y+5,y+32,q-1,q,'lattice');m.box('#5d4a3c',L[0],L[1],y+5,y+32,r,r+1,'lattice');m.gable(L[0],L[1],q,r,y+32,8,'x',3,EAVE);m.solid.push([...L,r,q,y+38]);
   for(const z of[zf-3,zb+3]){m.box(WHITE,s*(w-3)-1.7,s*(w-3)+1.7,y,e,z-1.7,z+1.7);m.SOL.push({cx:s*(w-3),cz:z,r:2.2})}}
 for(const z of[zf-3,zb+3])m.box(EAVE,-w,w,e-5,e,z-2,z+2);m.gable(-half,half,zf,zb,e,17,'x',7,EAVE)}
// a round window with a dark frame, and the round head of a tall arched one
function roundWin(m,x,y,z,r){for(const[q,c,o]of[[r+1.6,'#e2dccf',.3],[r,TIMBER,.6],[r-1.8,'#1f2225',.9]])m.face('plain',c,[...Array(16)].map((_,i)=>[x+Math.cos(i*Math.PI/8)*q,y+Math.sin(i*Math.PI/8)*q,z+o]))}
function roundTop(m,x,y,z,r,c){m.face('plain',c,[...Array(9)].map((_,i)=>[x+Math.cos(i*Math.PI/8)*r,y+Math.sin(i*Math.PI/8)*r,z]))}
// a hall of residence of the diaspora group: four storeys round a long courtyard, with the entrance bay in the middle of
// the long side. o: court is the colour of the ball court, back adds the second bay behind, art puts a sculpture in the bed
function diaspora(m,name,o){o=o||{};const{W,D}=m,h=W/2,w=44,sh=35,n=4,g=[-D*.5-22,-D*.5+22],top=sh*n+4,GL='#26313a';
 m.ring('balcony',WHITE,-h,h,0,-D,w,sh,n,25,{inn:'gallery',gaps:{l:g,r:g},ov:9,sides:{f:'balcony'}});
 for(const y of[sh,2*sh,3*sh]){m.box(WHITE,-h-1.6,h+1.6,y-1,y+1.2,0,1.6);m.box(WHITE,-h-1.6,h+1.6,y-1,y+1.2,-D-1.6,-D);m.box(WHITE,-h-1.6,-h,y-1,y+1.2,-D,0);m.box(WHITE,h,h+1.6,y-1,y+1.2,-D,0)}
 // open stair towers that rise above the roof
 for(const s of[-1,1]){const x=s*h*.52;m.block('plain',WHITE,x-13,x+13,3,-w/2,0,sh*n+22,1);for(let i=0;i<4;i++)m.box(DARK,x-5,x+5,i*sh+12,i*sh+28,3,3.5);m.hip(x-13,x+13,3,-w/2,sh*n+22,10,5)}
 // the entrance bay stands forward: a tall arched dark window over the porch, under a gable
 m.block('plain',WHITE,-32,32,7,-6,0,top,1);m.gable(-32,32,7,-w/2,top,24,'z',7,WHITE);
 m.box(GL,-13,13,56,112,6.8,7.6);roundTop(m,0,112,7.6,13,GL);
 for(const x of[-4.6,4.2])m.box(WHITE,x,x+1,56,122,7.6,8.4);for(const y of[74,93,111])m.box(WHITE,-13,13,y,y+1,7.6,8.4);m.box(WHITE,-16,16,53,56,7,9);
 m.entry(0,{z:7});m.SOL.push({x0:-32,x1:32,z0:0,z1:7});
 m.box(PAVE,-40,40,0,.7,0,30);m.cols(-34,34,25,.6,41,2,5,{round:1});m.cols(-24,24,25,.6,41,2,5,{round:1});m.box(WHITE,-39,39,41.6,49,7,29);m.box(WHITE,-41,41,49,51,7,31);
 m.sign(name.toUpperCase(),0,45.4,29.3,70,6,'#ffffff','#1f4f8f');
 if(o.back){m.block('plain',WHITE,-32,32,-D+6,-D-7,0,top,1);m.gable(-32,32,-D+w/2,-D-7,top,24,'z',7,WHITE);m.box(GL,-13,13,40,112,-D-7.6,-D-7);m.face('plain',GL,[...Array(9)].map((_,i)=>[-Math.cos(i*Math.PI/8)*13,112+Math.sin(i*Math.PI/8)*13,-D-7.6]));m.SOL.push({x0:-32,x1:32,z0:-D-7,z1:-D})}
 // courtyard: a path from door to door across the short way with a round bed in the middle, and the ball court on one side
 const X=h-w,c=-D/2;m.lawn(-X+3,X-3,-w-3,-D+w+3);m.path(-7,7,-w,-D+w);m.path(-X,X,c+7,c-7);m.cyl(STONE,0,c,15,0,5,18);m.cyl('#6b3f6e',0,c,13,5,7,14);m.SOL.push({cx:0,cz:c,r:15.4});
 if(o.art)for(const[a,y]of[[0,7],[1.2,16],[2.4,25]])m.cyl('#5a3a44',Math.sin(a)*2.4,c+Math.cos(a)*2.4,3.4-y*.05,y,y+9,7);else m.cone('#4d8a3c',0,c,5,7,16,8);
 m.gazebo(-X*.36,c+30,11);m.gazebo(-X*.74,c-30,11);
 if(o.court){m.path(40,X-14,-w-10,-D+w+10,o.court);const x0=46,x1=X-20,q=(x0+x1)/2;m.box(WHITE,q-.6,q+.6,.6,.8,-D+w+12,-w-12);for(const x of[x0,x1]){m.box('#3d4045',x-1,x+1,0,38,c-1,c+1);m.box(WHITE,x-.5,x+.5,32,42,c-8,c+8)}}
 else m.gazebo(X*.55,c+28,11);
 m.solid=[[-h,h,0,-w],[-h,h,-D+w,-D]];for(const s of[-1,1]){const a=s<0?-h:h-w;m.solid.push([a,a+w,-w,g[1]],[a,a+w,g[0],-D+w])}}
// a tall hall annex: a white slab with rows of balconies on both long sides and a stair tower at one end
function annex(m,name,n,shops){const{W,D}=m,h=W/2,sh=34,t=h-18;m.block([shops?'shop':'pillars','balcony'],WHITE,-h,h,0,-D,0,sh,n,{l:'plain',r:'plain'});
 for(let i=1;i<n;i++)m.box('#e6e1d5',-h-1,h+1,sh*i-1.4,sh*i+1.4,-D-1.4,1.8);m.flat(-h,h,0,-D,sh*n,7,WHITE);m.block('plain',WHITE,t,h+1,4,-D-1,0,sh*n+16,1);m.flat(t,h+1,4,-D-1,sh*n+16,3,WHITE);for(let i=0;i<n;i++)m.box(DARK,t+6,t+12,sh*i+10,sh*i+26,4,4.4);
 m.entry(-6,{h:33});m.box(WHITE,-26,14,33,37,0,14);m.sign(name,-6,35,14.4,38,3.4,DARK)}
// one block of the International Students Hostel
function ishBlock(m,name){const{W,D}=m,h=W/2,w=Math.min(46,D*.3),n=4,sh=35;m.ring(['louvre','balcony'],'#f7efe0',-h,h,0,-D,w,sh,n,0,{inn:'gallery'});m.box('#3a332d',-h-5,h+5,sh*n,sh*n+4,0,5);m.box('#3a332d',-h-5,h+5,sh*n,sh*n+4,-D-5,-D);m.box('#3a332d',-h-5,-h,sh*n,sh*n+4,-D,0);m.box('#3a332d',h,h+5,sh*n,sh*n+4,-D,0);m.lawn(-h+w+2,h-w-2,-w-2,-D+w+2);
 for(let i=1;i<n;i++)m.box(WHITE,-h-1.4,h+1.4,sh*i-1,sh*i+10,0,2.2);m.entry(0);m.porch(-26,26,20,36,4,{w:5,rh:14,bh:8,roof:'gable'});m.sign(name,0,40.4,20.4,50,4.6,DARK)}
// the old N Block. Its long front closes the view north from the fountain
function oldNBlock(m){const{W,D}=m,h=W/2,c=48,R='#c2493a',z1=-24,bk=-D+20;
 // two wings of lecture rooms behind the walkway
 for(const s of[-1,1]){const a=s<0?-h:c,b=s<0?-c:h;m.block('classroom',CREAM,a,b,z1,bk,0,40,1,null,34);m.gable(a,b,0,bk,40,24,'x',7,'#f7f3e8','metal',R)}
 // middle hall, higher, with the strip of windows under a wide white gable
 m.block('classroom',CREAM,-c,c,z1+2,-D,0,40,1,null,34);m.block('plain','#f7f3e8',-c,c,z1+2,-D,40,8,1);m.block('clere','#f7f3e8',-c,c,z1+2,-D,48,16,1,null,17);m.gable(-c,c,0,-D,64,24,'z',8,'#f7f3e8','metal',R);
 // walkway: square pillars, a beam and a paved floor from end to end
 m.box('#d8cdb8',-h,h,0,.7,z1,3);m.cols(-h+4,-34,-3,.6,37,6,6,{foot:'#2f8f8c'});m.cols(34,h-4,-3,.6,37,6,6,{foot:'#2f8f8c'});m.box('#f7f3e8',-h,h,36,41,-6,1);m.box('#f7f3e8',-c-3,c+3,41,64,-4,0);
 m.box('#26313a',-c+6,c-6,47,59,-.2,.4);for(let i=0;i<=8;i++){const x=-c+6+(2*c-12)*i/8;m.box('#f7f3e8',x-1,x+1,46,60,0,.8)}
 m.box('#f7f3e8',-17,17,0,36,z1,0);m.entry(0,{w:30,h:36,col:'#f7f3e8',door:'#5b3a26'});m.sign('N BLOCK',0,39,1.4,54,4.4,'#ffffff','#1d6f6c');
 for(const[x,t]of[[-102,'ROOM 1'],[-70,'ROOM 2'],[70,'ROOM 3'],[102,'ROOM 4']])m.sign(t,x,36.8,z1+.8,20,3.4,'#ffffff','#5b3a26');
 // washrooms at the back
 m.block('plain',CREAM,-h+20,-c-10,bk-8,-D,0,30,1);m.flat(-h+20,-c-10,bk-8,-D,30,3)}
// ---- The University of Ghana Business School: the older block on the main campus and the graduate campus by the N4.
// Both stand back from the road inside their own plot, so m.stand says how far in the front door is.
const UGBS_NAVY='#1f2f6b',UGBS_RED='#b5322c',UGBS_BEAM='#a9adae',UGBS_ROOF='#b8433c',ASPHALT='#8b8a86';
// parking bays: painted lines from x0 to x1, d deep, starting at depth z
function ugbsBays(m,x0,x1,z,d,step){for(let x=x0;x<=x1+.1;x+=step)m.path(x-.6,x+.6,z,z-d,'#eceae4')}
// a pierced concrete screen: a white panel with staggered dark holes, n to a row
function ugbsScreen(m,x0,x1,z,y0,y1,n){m.box(WHITE,x0,x1,y0,y1,z-2,z);const w=(x1-x0-2)/n,r=Math.round((y1-y0)/8),h=(y1-y0)/r;
 for(let i=0;i<n;i++)for(let j=0;j<r;j++){const a=x0+1+i*w,b=y0+j*h+((i+j)%2?1.2:2.6);hallPane(m,'f',z,a+.5,a+w-.5,b,b+h-3.4,j%5===4?'#6d675f':BAY,.25)}
 for(let i=0;i<=n;i++)m.box(WHITE,x0+.6+i*w-.4,x0+.6+i*w+1,y0,y1,z,z+1.6)}
function ugbsMain(m){const{W,D}=m,h=W/2,F=-124,R=F-34,sh=40,top=120;m.solid=[];
 // the forecourt: a lawn with the flags at the road, then the car park
 m.path(-h,h,-48,F,ASPHALT);m.path(h-28,h,0,-48,ASPHALT);m.lawn(-h,h-30,0,-46);ugbsBays(m,-h+10,h-40,-50,26,23);
 m.path(-49,49,F,R,PAVE);m.path(-14,18,-90,F,PAVE);m.cyl('#b9b2a4',-h+16,-24,8,0,7,7);m.SOL.push({cx:-h+16,cz:-24,r:8.4});
 [22,38,54].forEach((x,i)=>{m.cyl('#e4e4e0',x,-40,.8,0,74,6);m.SOL.push({cx:x,cz:-40,r:1.4});const X=x+.8;
  const bar=(y,H,k)=>m.box(k,X,X+15,y,y+H,-40.3,-39.7);if(i===1){bar(68,4,'#ce1126');bar(64,4,'#fcd116');bar(60,4,'#006b3f');m.box('#1c1c1c',X+6,X+9,64.6,67.4,-40.5,-39.5)}else{bar(60,12,WHITE);m.box(i?UGBS_NAVY:UGBS_RED,X+5,X+10,63,69,-40.5,-39.5)}});
 // the main mass, and the two closed ends that come forward of it
 m.block('ribbon',WHITE,-h,h,R,-D,0,sh,3,{f:['glass','ribbon','ribbon']},32);m.solid.push([-h,h,-D,R,165]);
 for(const[a,b]of[[-h,-50],[50,h]]){m.block('plain',WHITE,a,b,F,R,0,top,1);m.solid.push([a,b,R,F,150]);for(const y of[39.4,79.4])m.box('#d8d3c8',a,b,y,y+1,F,F+.3)}
 ugbsScreen(m,-68,-51,F+1.6,2,118,3);ugbsScreen(m,51,77,F+1.6,2,118,5);
 // between them, open galleries on slim columns
 for(const x of[-49,-14,18,49]){m.box(WHITE,x-2,x+2,0,top,F-3,F+1);m.SOL.push({cx:x,cz:F-1,r:2.6})}
 for(const y of[sh,2*sh])m.box('#e9e4d8',-50,50,y-3,y,R,F-14);
 m.box(WHITE,-47,-16,sh-3,sh+12,F-4,F);m.box('#e9e4d8',-47,-16,sh-3,sh,R,F);
 m.box(WHITE,-48,-14,2*sh-3,2*sh+12,F-16,F-14);m.box(WHITE,20,47,sh-3,sh+12,F-16,F-14);
 // the top floor rooms stand forward over the entrance
 m.block('ribbon',WHITE,-14,50,F-.5,R,2*sh,sh,1,null,32);m.box(WHITE,-14,50,2*sh-6,2*sh+10,F-3,F+.8);m.box('#d8d3c8',-14,50,2*sh-6,2*sh-5,R,F);
 // the name board over the door
 m.box(WHITE,-13,17,sh+1,sh+16,F-2,F+1.4);m.sign('UGBS',2,sh+11,F+1.8,22,7,UGBS_NAVY);m.sign('University of Ghana Business School',2,sh+4.6,F+1.8,28,3,UGBS_RED);
 m.entry(2,{z:R,h:36,w:28,door:'#23303a'});m.stand=R;
 // the deep white roof edge, leaning outwards, and the row of roof lights behind it
 {const r=(o,y)=>[[-h-o,y,F+o],[h+o,y,F+o],[h+o,y,-D-o],[-h-o,y,-D-o]],a=r(5,top+2),b=r(13,top+20);for(let i=0;i<4;i++){const j=(i+1)%4;m.face('plain',WHITE,[a[i],a[j],b[j],b[i]])}m.face('plain','#cfc9bb',[a[3],a[2],a[1],a[0]]);m.face('flat','#ffffff',b,[[0,0],[3,0],[3,3],[0,3]]);
  m.box('#5a5148',-h+3,h-3,top,top+2,-D+3,F-3);
  const y=top+20;m.block('clere',WHITE,-h+30,h-14,F-22,-D+24,y,22,1,null,20);m.box('#4d4a47',-h+24,h-8,y+22,y+25,-D+18,F-20);for(const x of[-40,-26])m.cyl('#efece4',x,F-30,3.4,y+25,y+30,8)}
 m.labelY=164;m.labelZ=F}
function ugbsGraduate(m){const{W,D}=m,h=W/2,sh=35,n=5,E=sh*n,Q=200,w=78,I=Q-w,F1=-372,F0=F1-34,B0=F0-84,C=38,GX=-90;m.solid=[];m.trim='#66767c';
 const beam=(x0,x1,y0,y1,z)=>m.box(UGBS_BEAM,x0,x1,y0,y1,z,z+1);
 // --- the wall round the campus, and the gate on IPS Road ---
 const wall=(x0,x1,z0,z1)=>{m.box('#e6dccb',x0,x1,0,20,z0,z1);m.box('#cbbfab',x0-.6,x1+.6,20,21.4,z0-.6,z1+.6);m.solid.push([x0,x1,Math.min(z0,z1),Math.max(z0,z1),21])};
 wall(-h,GX-84,-14,-10);wall(GX+84,h,-14,-10);wall(-h,-h+4,-D,-14);wall(h-4,h,-D,-14);wall(-h+4,h-4,-D,-D+4);
 const P='#dccdbd',P2='#cdbcab',S='#6d7f89',g0=-46,g1=-8;
 for(const s of[-1,1]){const R=(a,b)=>s>0?[GX+a,GX+b]:[GX-b,GX-a],[a,b]=R(46,84),[c,d]=R(42,90),x=GX+s*36;
  m.box(P,a,b,0,36,g0,g1);m.solid.push([a,b,g0,g1,44]);m.box(P2,c,d,36,46,g0-4,g1+4);hallWin(m,'f',g1,GX+s*65,14,14,14);hallWin(m,'b',g0,GX+s*65,14,14,14);
  for(const z of[g0+5,g1-5]){m.cyl(P,x,z,4,0,62,10);m.cyl(S,x,z,4.3,0,22,10);m.SOL.push({cx:x,cz:z,r:4.6})}
  // the canopy comes down to the gatehouse on a slant
  const u=GX+s*36,v=GX+s*58,K=[[u,74],[v,46],[v,36],[u,60]],f=(z,o)=>{const q=K.map(p=>[p[0],p[1],z]);m.face('plain',P,(s>0)===o?q.reverse():q)};f(g1+3,true);f(g0-3,false);
  const lid=(p,q,o,k)=>{const r=[[p[0],p[1],g1+3],[q[0],q[1],g1+3],[q[0],q[1],g0-3],[p[0],p[1],g0-3]];m.face('plain',k,(s>0)===o?r:r.reverse())};lid(K[0],K[1],true,P2);lid(K[3],K[2],false,'#b7a797');
  // the leaves of the gate, swung open
  m.box(S,GX+s*30-.7,GX+s*30+.7,2,16,g0-34,g0+2);for(let i=0;i<9;i++)m.box(S,GX+s*30-.5,GX+s*30+.5,16,28,g0-33+i*4.2,g0-32.2+i*4.2);m.box(S,GX+s*30-.7,GX+s*30+.7,28,29.4,g0-34,g0+2);m.solid.push([GX+s*30-1,GX+s*30+1,g0-34,g0+2,29])}
 m.box(P,GX-36,GX+36,60,74,g0-3,g1+3);m.box(WHITE,GX-24,GX+24,63,71,g1+3,g1+3.8);m.sign('STEP INTO EXCELLENCE',GX,67,g1+4.2,44,5.6,UGBS_NAVY);
 m.sign('UG',GX-17,82,g1,24,13,UGBS_NAVY);m.sign('BS',GX+17,82,g1,24,13,UGBS_NAVY);m.box(UGBS_NAVY,GX-4,GX+4,76,88,g1-.5,g1+.3);m.box('#d9a53a',GX-4.6,GX+4.6,87,89.4,g1-.6,g1+.6);m.box('#d9a53a',GX-1,GX+1,79,85,g1+.3,g1+.7);for(const x of[-30,30])m.box('#8d9499',GX+x-.4,GX+x+.4,74,90,g1-1,g1-.4);
 // --- the drive, the car parks and their trees ---
 m.path(GX-27,GX+27,0,-296,'#77767a');m.path(-h+8,h-8,-296,-332,'#77767a');for(let z=-60;z>-286;z-=26)m.path(GX-.7,GX+.7,z,z-12,'#eceae4');
 m.path(GX+34,h-8,-54,-290,ASPHALT);m.path(-h+30,h-30,-336,F1-4,ASPHALT);
 for(const z of[-60,-144,-172,-256])ugbsBays(m,GX+44,h-20,z,28,25);ugbsBays(m,-I+6,-46,-342,34,24);ugbsBays(m,46,I-4,-342,34,24);
 m.lawn(-h+8,GX-32,-54,-290);m.trees=[[GX-60,-90,20,.6],[GX-76,-160,22,.8],[GX-56,-235,19,.5],[4,-116,14,.4],[54,-229,15,.4],[150,-229,14,.6]];
 for(const x of[4,54,150]){const z=x===54||x===150?-229:-116;m.lawn(x-9,x+9,z+9,z-9)}
 for(const[x,z]of[[-34,-60],[80,-60],[204,-60],[-34,-288],[204,-288]]){m.cyl('#d5d7d6',x,z,1,0,62,6);m.cyl('#f3f1e6',x,z,3,62,67,8);m.SOL.push({cx:x,cz:z,r:1.6})}
 // --- the second building by the car park: terracotta and white, with a round glass drum under a flat disc ---
 {const a=134,b=208,f=-76,k=-206,T='#b8613f';m.block('ribbon',T,a,b,f,k,0,sh,n);for(let i=1;i<=n;i++)m.box(WHITE,a-1,b+1,i*sh-4,i*sh,k-1,f+1);m.flat(a,b,f,k,E,4,WHITE);m.solid.push([a,b,k,f,E]);
  m.cyl(T,a,f-22,24,0,12,20);m.cyl('#5d8296',a,f-22,23,12,E+6,20,'glass');m.cyl(WHITE,a,f-22,31,E+6,E+11,24);m.SOL.push({cx:a,cz:f-22,r:24.4});m.box('#a9743f',a+30,b-6,E+16,E+18,k+10,f-10,'lattice');for(const x of[a+32,b-8])for(const z of[k+12,f-12])m.box(WHITE,x-1,x+1,E,E+16,z-1,z+1);m.sign('University of Ghana Business School',(a+b)/2+16,E-16,f+1.4,44,5,UGBS_NAVY,'#ffffff')}
 // --- the building: a long bar five floors high, a wing at each end and one behind ---
 // ground floor of the front, open in the middle for the porch
 for(const[a,b]of[[-I,-C],[C,I]])m.wall('biz',WHITE,a,F0,b,F0,0,sh,n,21);
 m.wall('biz',WHITE,I,B0,36,B0,0,sh,n,28);m.wall('biz',WHITE,-36,B0,-I,B0,0,sh,n,28);
 m.solid.push([-I,I,B0,F0-32,200],[-I,-C,F0-32,F0,200],[C,I,F0-32,F0,200]);
 m.gable(-I,I,F0,B0,E,24,'x',8,WHITE,'metal',UGBS_ROOF);
 for(const s of[-1,1]){const[a,b]=s>0?[I,Q]:[-Q,-I],zb=B0-12,k=s>0?'l':'r',o=s>0?'r':'l',X=v=>s*v;
  m.block('biz',WHITE,a,b,F1,zb,0,sh,n,{f:'plain',[k]:'plain'},24);m.gable(a,b,F1,zb,E,24,'z',8,WHITE,'metal',UGBS_ROOF);m.solid.push([a,b,zb,F1,200]);
  // the blank panels in their grey frame
  for(const v of[I,I+24,I+50,Q-2.4]){const p=X(v),q=X(v+2.4);beam(Math.min(p,q),Math.max(p,q),0,E+(v===I+24||v===I+50?12:0),F1)}
  for(let i=1;i<=n;i++){const p=X(I+24),q=X(Q);beam(Math.min(p,q),Math.max(p,q),i*sh-5,i*sh-1,F1)}
  // open landings at the inner corner, on both faces
  for(let i=0;i<n;i++){const y=i*sh;hallPane(m,'f',F1,X(I+2.4),X(I+24),y+(i?15:0),y+sh-4,BAY);hallPane(m,'f',F1,X(I+12),X(I+20),y+(i?15:4),y+sh-9,'#5a544c',.9);
   hallPane(m,k,s*I,F1-3,F0+3,y+(i?15:0),y+sh-4,BAY);hallPane(m,k,s*I,F1-22,F1-10,y+(i?15:4),y+sh-9,'#5a544c',.9);
   if(i){const p=X(I+1),q=X(I+24);m.box(WHITE,Math.min(p,q),Math.max(p,q),y-4,y+15,F1,F1+1.8);const u=s*I,v=s*(I-1.8);m.box(WHITE,Math.min(u,v),Math.max(u,v),y-4,y+15,F0+3,F1+1.8)}}}
 // the wing behind
 m.block('biz',WHITE,-36,36,B0,-D+34,0,sh,n,{f:'plain'},24);m.gable(-36,36,(F0+B0)/2,-D+34,E,22,'z',8,WHITE,'metal',UGBS_ROOF);m.solid.push([-36,36,-D+34,B0,200]);
 // the entrance bay: dark glass four floors high between white piers, the middle one arched, under its own gable
 const z=F0+10,y0=37,y1=E-6;m.box(WHITE,-C,C,y0-5,E+7,F0-32,z);m.box(UGBS_BEAM,-C-2,C+2,y0-6,y0-1,F0,z+2);m.gable(-C,C,z,(F0+B0)/2,E+7,22,'z',7,WHITE,'metal',UGBS_ROOF);
 const pane=(a,b,t)=>m.face('bronze',WHITE,[[a,y0,z+.4],[b,y0,z+.4],[b,t,z+.4],[a,t,z+.4]],[[0,0],[1,0],[1,4],[0,4]]);
 pane(-C+1,-14,y1);pane(14,C-1,y1);pane(-10,10,y1-22);
 for(let k=0;k<8;k++){const a=Math.PI*k/8,b=Math.PI*(k+1)/8,t=y1-22;m.face('plain','#3a332d',[[0,t,z+.4],[Math.cos(a)*10,t+Math.sin(a)*10,z+.4],[Math.cos(b)*10,t+Math.sin(b)*10,z+.4]])}
 for(const x of[-14,10])m.box(WHITE,x,x+4,y0,y1,z,z+2);
 m.sign('UGBS',0,E+6,z+.6,34,10,UGBS_NAVY);m.sign('University of Ghana Business School',0,E-1.6,z+.6,40,4,UGBS_RED);
 // the porch under it, with its tiled floor, columns and handrails
 m.wall('plain','#d9d3c6',-C,F0-32,C,F0-32,0,32,1);m.wall('plain','#e9e4d8',-C,F0,-C,F0-32,0,32,1);m.wall('plain','#e9e4d8',C,F0-32,C,F0,0,32,1);
 m.path(-C,C,z+18,F0-32,'#a8644e');for(const x of[-34,-12,12,34]){m.cyl(WHITE,x,z-4,2.2,0,33,8);m.SOL.push({cx:x,cz:z-4,r:2.8})}
 for(const x of[-28,-20,20,28]){m.box('#7f97a5',x-.4,x+.4,10,11,z,z+16);for(const q of[z+1,z+15])m.box('#7f97a5',x-.4,x+.4,0,10,q-.4,q+.4)}
 hallPane(m,'f',F0-32,-34,-15,3,28,'#26313a');hallPane(m,'f',F0-32,15,34,3,28,'#26313a');m.entry(0,{z:F0-32,h:32,w:26,door:'#23303a'});m.stand=F0-32;
 // the school's flag in front
 m.cyl('#e4e4e0',-58,F1+30,.9,0,96,6);m.SOL.push({cx:-58,cz:F1+30,r:1.5});m.box(WHITE,-57,-35,80,94,F1+29.7,F1+30.3);m.box(UGBS_NAVY,-49,-43,84,91,F1+29.5,F1+30.5);
 m.labelY=E+75;m.labelZ=z}
// departments we only have an outline for: the campus house style, sized to the map
function dept(m,o){const{W,D}=m,h=W/2;o=o||{};const n=o.n||1,sh=o.sh||38,rh=o.rh||Math.min(34,Math.max(18,Math.min(W,D)*.26));
 if(o.court&&D>=90&&W>=90){const w=Math.min(o.w||36,W*.3,D*.36);m.ring(o.st||'louvre',o.col||WHITE,-h,h,0,-D,w,sh,n,rh*.8,{inn:o.inn||'loggia',ov:9});m.band(-h,h,0,-w,0,5,1.1,o.plinth||PLINTH);m.lawn(-h+w+2,h-w-2,-w-2,-D+w+2)}
 else oldBar(m,-h,h,0,-D,n,rh,o);
 m.entry(0,{h:Math.min(sh,40)});if(o.porch!==0)m.porch(-(o.pw||26),o.pw||26,16,34,o.pn||4,{rh:11,w:4,roof:o.proof});
 if(o.name)m.sign(o.name,0,o.sy||37.4,o.porch===0?1:16.4,Math.min((o.pw||26)*2-4,o.name.length*4.4+6),4.6,DARK)}

/* ---------- one blueprint for each building ---------- */
// f: which way the front faces. real: size in metres on OpenStreetMap or satellite (width x depth of the footprint).
// src: photo = drawn from photos; map = outline and roof from the map and satellite view; style = no clear photo
// found, so it follows the campus house style.
const BLUE={
registry:{f:'e',real:[79,70],src:'map',note:'Two long white ranges either side of the great court below the Great Hall, red tiled roofs with dark timber gables, open galleries towards the court',draw(m){
 for(const s of[-1,1]){const a=s<0?-185:130,b=a+55,c=(a+b)/2,court=s<0?'r':'l',sides={f:'plain',b:'louvre',[court]:['pillars','loggia'],[s<0?'l':'r']:'louvre'};
  hallBar(m,a,b,-40,-250,0,2,36,17,'z',{sides,lo:-1,bay:32,rf:-35});
  // the block across the east end, and the gable that faces the hall
  hallBar(m,a-4,b+4,-6,-46,0,2,37,18,'x',{st:'louvre',sides:{f:'plain'},lo:-1});m.block('plain',WHITE,c-24,c+24,0,-7,-1,75,1);m.gable(c-24,c+24,0,-17,74.2,16,'z',8,EAVE);m.solid.push([c-24,c+24,-7,0,74]);
  for(const x of[-13,0,13])hallWin(m,'f',0,c+x,45,x?6:9,19);for(const x of[-28,28])for(const y of[12,48])hallWin(m,'f',-6,c+x,y,6,14)}
 const c=157.5;m.entry(c,{h:38});m.slope('tile','#ffffff',[[c-20,38,11],[c+20,38,11],[c+20,43,.4],[c-20,43,.4]]);m.box(EAVE,c-20,c+20,36.6,38,0,10);for(const x of[c-18,c+18]){m.box(WHITE,x-1.5,x+1.5,0,37,7,10);m.SOL.push({cx:x,cz:8.5,r:2})}
 m.sign('UNIVERSITY REGISTRY',-157.5,37,.7,42,4.6,DARK);m.box(WHITE,c-17,c+17,33.4,37,9.2,10.3);m.sign('REGISTRY',c,35.2,10.6,26,3.4,DARK);hallWin(m,'f',0,-157.5,10,14,17);m.labelY=70}},
greatHall:{f:'e',real:[75,131],src:'photo',note:'The top of the hill, drawn from drone footage and the satellite view: a low front range with a way through, a court between two long ranges, the broad hall under a pyramid of red tiled roofs and the slim white clock tower',draw(m){const U=16;m.solid=[];
 // the front range: a taller gateway in the middle, low ranges, and a gabled block at each end
 for(const s of[-1,1]){const R=(a,b)=>s>0?[a,b]:[-b,-a],[a,b]=R(40,136),[c,d]=R(130,190),[p,q]=R(24,46),e=s*160;
  hallBar(m,a,b,-8,-54,0,1,42,17,'x',{sides:{f:'plain',b:'pillars'},lo:-1});for(let i=0;i<4;i++)if(s>0||i!==0)hallWin(m,'f',-8,s*(58+i*20),13,9,18);
  hallBar(m,c,d,0,-60,0,1,48,18,'z',{sides:{f:'plain',b:'louvre'},lo:-1});hallWin(m,'f',0,e,14,24,20);m.box(WHITE,e-15,e+15,11,13.4,0,2);
  m.block('plain',WHITE,p,q,0,-60,-1,59,1);m.solid.push([p,q,-60,0,58]);hallWin(m,'f',0,s*35,31,8,15);hallWin(m,'b',-60,s*35,12,8,20)}
 m.box(WHITE,-24,24,50,58,-60,0);m.gable(-46,46,0,-60,58,19,'x',9,EAVE);for(const z of[-3,-57])for(const x of[-21.5,21.5]){m.box(WHITE,x-2,x+2,0,50,z-2,z+2);m.box(PLINTH,x-2.8,x+2.8,0,5,z-2.8,z+2.8);m.SOL.push({cx:x,cz:z,r:3})}
 m.arches(WHITE,-19.5,19.5,-3,0,50,1,3,{open:.92,back:0});m.sign('THE GREAT HALL',0,54.4,.6,40,4.8,DARK);
 m.entry(-61,{z:-8,w:30,h:39,door:'#3d2b20'});
 // the ranges down each side of the court, stepping up with the ground
 for(const s of[-1,1]){const R=(a,b)=>s>0?[a,b]:[-b,-a],[a,b]=R(132,188),k=s>0?'l':'r',o=s>0?'r':'l';
  hallBar(m,a,b,-56,-172,0,1,46,17,'z',{sides:{[k]:'pillars',[o]:'louvre'},lo:-1});hallBar(m,a,b,-168,-330,U,1,46,17,'z',{st:'louvre',sides:{[k]:'pillars',f:'plain'},lo:2});
  const[p,q]=R(88,134);hallBar(m,p,q,-282,-326,U,1,44,14,'x',{sides:{f:'pillars',b:'louvre'},lo:2})}
 // the hall: tall windows and columns, then a tiled skirt, a band of windows and the great pyramid roof
 m.up=U;const a=90,f=-234,b=-368;m.block('plain',WHITE,-a,a,f,b,-14,94,1);m.solid.push([-a,a,b,f,170+U]);
 for(let i=0;i<9;i++){const x=-72+i*18;if(Math.abs(x)>70)continue;hallPane(m,'f',f,x-5.6,x+5.6,i%2?8:14,70,'#2b3034');hallPane(m,'f',f,x-.5,x+.5,14,70,WHITE,1.1);hallPane(m,'f',f,x-5.6,x+5.6,44,45.4,WHITE,1.1)}
 for(const x of[-18,18,0]){m.box('#3d2b20',x-6.4,x+6.4,0,34,f,f+1.4);m.box('#d4b15a',x-.4,x+.4,0,34,f+1.3,f+1.7)}
 for(let i=0;i<8;i++){const x=-63+i*18;m.box(WHITE,x-2.2,x+2.2,.4,76,f+11,f+15.4);m.SOL.push({cx:x,cz:f+13.2,r:2.8})}m.box(PAVE,-76,76,-1,.7,f,f+22);m.box(WHITE,-68,68,74,80,f,f+16);
 for(const[d,x]of[['l',-a],['r',a]])for(let i=0;i<5;i++)hallWin(m,d,x,f-20-i*24,22,11,44);for(let i=0;i<6;i++)hallWin(m,'b',b,-62+i*25,22,11,44);
 m.hip(-a,a,f+6,b,80,34,12);m.block('plain',WHITE,-66,66,f-20,b+18,92,30,1);
 for(const[d,at,p,q]of[['f',f-20,-62,62],['b',b+18,-62,62],['l',-66,b+22,f-24],['r',66,b+22,f-24]])hallBand(m,d,at,p,q,104,13,6);
 m.hip(-66,66,f-20,b+18,122,40,20);m.block('plain',EAVE,-11,11,-290,-312,152,10,1);m.hip(-11,11,-290,-312,161,12,6);
 // the clock tower at the front left corner of the hall
 m.tower(-108,-216,22,232,{wins:6,tiers:[[1,14],[.74,18],[.5,18],[.3,14]]});m.up=0;m.solid.push([-120,-96,-228,-204,320]);m.labelY=190}},
commonwealth:{f:'e',real:[183,269],src:'photo',note:'Drawn from drone footage and the satellite view: a column-fronted gate you walk through, gabled wings each side, and white blocks with dark timber gables stepping up the hill round three courts to a columned pavilion',draw(m){
 // LO: how far down the front walls reach. The car park in front of the wings is 18 lower than the gate
 // Z turns a place on the line up the hill (map x, see hill.js) into a depth behind the front wall
 const Z=x=>x-430,L2=12,L3=28,L4=44,LO=-18;m.solid=[];
 // --- the gate: two white blocks and a deep porch the full height between them, open right through ---
 {const e=82,b=-70;m.gable(-75,75,0,b,e,25,'x',10,WHITE);
  for(const s of[-1,1]){const R=(p,q)=>s>0?[p,q]:[-q,-p],[a,c]=R(45,75),[p,q]=R(20,45.5),k=s*60;m.block('plain',WHITE,a,c,0,b,-1,e+1,1);m.block('plain',WHITE,p,q,-22,b,-1,e+1,1);m.solid.push([a,c,b,0,e+20],[p,q,b,-22,e+20]);
   // shuttered window with a slightly arched head, over a door on one side and a plaque on the other
   m.box('#e2dccf',k-8.6,k+8.6,46,47.6,0,1.6);hallWin(m,'f',0,k,47.6,17,19);m.box('#3b2c23',k-6,k+6,66.6,68,0,.7);if(s>0){m.box('#2b2522',k-6,k+6,0,30,0,.7);m.box('#b98f84',k-4.6,k+4.6,0,21,.7,2);m.box('#8f6a60',k-5.6,k+5.6,21,22.4,.7,2.6)}
   // inside the porch: a tall narrow window with a small one over it, and slim white columns in front
   hallWin(m,'f',-22,s*32.5,12,7,24);hallWin(m,'f',-22,s*32.5,48,7,11);for(const x of[24.5,43]){m.box(WHITE,s*x-2.1,s*x+2.1,0,e,-6.2,-2);m.box('#e2dccf',s*x-2.8,s*x+2.8,0,3,-6.9,-1.3);m.SOL.push({cx:s*x,cz:-4.1,r:2.6})}
   hallWin(m,'b',b,k,47,13,16);hallWin(m,'b',b,k,12,11,18);hallWin(m,'b',b,s*33,47,9,16);
   for(const z of[-18,-50])for(const y of[12,47])hallWin(m,s>0?'r':'l',s*75,z,y,9,17);
   // dark timber doors folded back inside the way through
   m.box('#33271f',s*20-(s>0?1:0),s*20+(s>0?0:1),0,46,-66,-25)}
  m.box(EAVE,-45,45,e-1.4,e-.4,-22,0);m.box(EAVE,-20,20,e-2,e-1,b,-22);m.box('#e9e3d6',-20,20,e-13,e-2,b,b+2);
  // fretwork under the eaves, and a dark timber screen over the way through
  for(const[p,q]of[[-41,-26.5],[-22.5,22.5],[26.5,41]])m.box('#6a5444',p,q,e-10,e-1,-5,-3.6,'lattice');m.box(WHITE,-45,45,e-13,e-10,-6,-2.2);m.box('#241d19',-20,20,46,e-1,-26,-24.6);for(let i=0;i<5;i++)m.box('#5a4738',-20+i*9.7,-18.8+i*9.7,46,e-1,-24.6,-23.8);m.box('#5a4738',-20,20,45,47,-25,-23.6);
  m.sign('COMMONWEALTH HALL',0,e-11.5,-1.9,62,2.9,DARK);m.sign('TRUTH STANDS',0,51,-23.4,34,4,'#cfc6b4');m.entry(-60,{bare:1,z:.2,door:'#33271f'});m.dh=32;for(const x of[-71.6,-50.4])m.box('#e2dccf',x-1.2,x+1.2,0,34.6,0,1.6);m.box('#e2dccf',-72.8,-49.2,33,35.2,0,2)}
 for(const s of[-1,1]){const R=(p,q)=>s>0?[p,q]:[-q,-p],inn=s>0?'l':'r',out=s>0?'r':'l',c=s*215,z4=[Z(-440),Z(-500)];
  // low link from the gate to the wing, with a round window
  {const[a,b]=R(74,107),x=s*90;m.block('plain',WHITE,a,b,-46,-60,-1,43,1);m.gable(a,b,-46,-60,42,9,'x',4,EAVE);m.solid.push([a,b,-60,-46,48]);for(const[r,col,o]of[[9.4,'#4b352a',.5],[7.6,'#1f2225',.9]])m.face('plain',col,[...Array(8)].map((_,i)=>{const t=(i+.5)*Math.PI/4;return[x+Math.cos(t)*r,24+Math.sin(t)*r,-46+o]}));for(const q of[-1,1])m.box('#5a4738',x-7,x+7,24+q*2.6-.4,24+q*2.6+.4,-45.4,-44.8)}
  // the front wing: a range across, and a gabled arm coming forward to the car park
  {const[a,b]=R(106,290),[p,q]=R(181,249),zf=Z(386),zb=Z(322),e=68;hallBar(m,a,b,zf,zb,0,2,34,20,'x',{sides:{f:'plain',b:['louvre','loggia']},lo:LO});hallBar(m,p,q,Z(453),zf+1,0,2,34,19.6,'z',{lo:LO,ov:9,rb:Z(354)+10});hallGableEnd(m,c,Z(453),LO,e);
   for(let i=0;i<3;i++)hallWin(m,'f',zf,s*(120+i*21),12,10,15);hallBand(m,'f',zf,s*112,s*178,43,17,3);for(const y of[12,45]){hallWin(m,'f',zf,s*268,y,10,15);for(let i=0;i<3;i++)for(const[d,x]of[[inn,181],[out,249]])hallWin(m,d,s*x,Z(442)-i*20,y,9,15);for(const z of[zf-16,zb+16])hallWin(m,out,s*290,z,y,9,15)}
   for(const x of[-27,27])hallWin(m,'f',Z(453),c+x,44,5,12)}
  // the first arm, a cross block with a small flat-topped stair tower, and the arm behind it
  const arm=(x0,x1,y,n,o)=>{const[a,b]=R(184,246);return hallBar(m,a,b,Z(x0),Z(x1),y,n,o&&o.sh||34,18.5,'z',Object.assign({st:'louvre',sides:{[inn]:n>2?['louvre','loggia','loggia']:['louvre','loggia']},lo:Math.max(-1,y-14),bay:34},o))};
  arm(323,266,0,2,{rf:Z(354)-9});hallCross(m,s,86,306,Z(265),Z(205),L2,33.4,{});
  {const[a,b]=R(62,87);m.block('plain',WHITE,a,b,Z(258),Z(214),-1,79,1);m.flat(a,b,Z(258),Z(214),78,7,'#f1ece1');m.solid.push([a,b,Z(214),Z(258),84]);for(const y of[18,50])hallWin(m,'f',Z(258),s*74,y,7,17);for(const y of[18,50])for(const z of[Z(246),Z(226)])hallWin(m,inn,s*62,z,y,8,15)}
  arm(206,131,L2,2);
  // the first long range, right across the hill, and the gabled stub behind it that looks on to the central square
  hallCross(m,s,72,s<0?470:388,Z(130),Z(66),L2,36,{fine:1,a:26,end:34,rh:21});
  {const[a,b]=R(183,247);hallBar(m,a,b,Z(67),Z(24),L2,2,34,18.5,'z',{lo:L2-13,sides:{b:'plain'}});for(const x of[-14,0,14])hallWin(m,'b',Z(24),c+x,L2+43,x?6:9,18);m.box('#4b352a',c-9,c+9,L2,L2+31,Z(24)-1,Z(24));m.box(WHITE,c-19,c+19,L2+36,L2+38,Z(24)-9,Z(24));m.box(WHITE,c-19,c+19,L2+38,L2+46,Z(24)-9,Z(24)-7.6);
   hallBar(m,a,b,Z(-150),Z(-191),L3,2,34,18.5,'z',{lo:L3-14,st:'louvre',sides:{f:'plain'}});hallGableEnd(m,c,Z(-150),L3,L3+68)}
  hallCross(m,s,72,s<0?470:388,Z(-190),Z(-254),L3,36,{fine:1,a:26,end:34,rh:21});
  // upper court: a tall arm, a cross block, the last arm and the blocks beside the pavilion
  arm(-253,-402,L3,3,{sh:33});arm(-398,-441,L4,2,{sh:41.5});hallCross(m,s,112,306,...z4,L4,36,{});arm(-499,-631,L4,2,{sh:36});hallCross(m,s,132,300,Z(-632),Z(-690),L4,35,{});
 }
 // a wing coming forward from the south end of the second long range
 hallBar(m,-470,-414,Z(-64),Z(-191),L3,2,34,18,'z',{lo:L3-12,sides:{f:'plain',r:['pillars','loggia'],l:'louvre'}});for(const x of[-14,14])for(const y of[12,46])hallWin(m,'f',Z(-64),-442+x,L3+y,9,15);
 // --- the dining hall, north of the central square: a big tall roof, with a low wing each side ---
 {const a=404,b=640,f=Z(-22),k=Z(-134),e=L3+84;hallBar(m,a,b,f,k,L3,1,84,46,'x',{lo:L3-14,gc:WHITE,ov:10});for(const[d,at]of[['f',f],['b',k]])for(let i=0;i<9;i++)hallWin(m,d,at,a+22+i*24,L3+20,11,48);
  for(let i=0;i<3;i++)hallWin(m,'l',a,(f+k)/2+(i-1)*28,L3+48,9,24);for(const x of[-1,1])m.box('#4b352a',a-.8,a,L3,L3+34,(f+k)/2+x*7-5.6,(f+k)/2+x*7+5.6);hallPane(m,'l',a,(f+k)/2-9,(f+k)/2+9,e+10,e+24,BAY);
  hallBar(m,410,468,Z(52),f+1,L3,1,42,19,'z',{lo:L3-14,st:'louvre',sides:{f:'plain'}});hallWin(m,'f',Z(52),439,L3+14,20,17);hallBar(m,410,468,k-1,Z(-186),L3,1,42,19,'z',{lo:L3-14,st:'louvre'});hallBar(m,520,600,Z(48),f+1,L3,1,38,17,'x',{lo:L3-14,st:'louvre'})}
 // --- the two low gatehouses on the central path, and the red and white mast ---
 hallGatehouse(m,Z(128),Z(80),L2,52,74);hallGatehouse(m,Z(-192),Z(-240),L3,56,74);
 {const x=-60,z=Z(48);for(let i=0;i<8;i++)m.box(i%2?WHITE:'#c62f2a',x-1.5,x+1.5,L2+i*17,L2+(i+1)*17,z-1.5,z+1.5);m.box(GREY,x-3.4,x+3.4,L2-1,L2+3,z-3.4,z+3.4);m.box('#c62f2a',x-7,x+7,L2+122,L2+123.6,z-.8,z+.8);m.SOL.push({cx:x,cz:z,r:4})}
 // --- the columned pavilion at the top, with a way through its ground floor ---
 {const f=Z(-622),b=Z(-698),g=L4+36,e=L4+92;for(const s of[-1,1]){const R=(p,q)=>s>0?[p,q]:[-q,-p],[a,c]=R(16,68),[p,q]=R(67,121);
   m.block('plain',WHITE,a,c,f-14,b,L4-8,44,1);m.solid.push([a,c,b,f-14,e]);hallBar(m,p,q,f-12,b+6,L4,2,35,19,'x',{lo:L4-10,sides:{b:'louvre'}});for(const y of[12,45])for(const x of[80,106])hallWin(m,'f',f-12,s*x,L4+y,10,y>40?17:18);
   m.block('plain',WHITE,...R(52,68),f,f-15,L4-8,100,1);m.solid.push([...R(52,68),f-15,f,e]);hallWin(m,'f',f,s*60,L4+48,6,24);hallPane(m,'f',f-14,s*22,s*48,L4,L4+27,BAY);m.box(WHITE,s*20-2.2,s*20+2.2,L4,g,f-5,f-.6);m.SOL.push({cx:s*20.4,cz:f-2.8,r:2.8});m.box(WHITE,s*50-2,s*50+2,L4,g,f-5,f-.6)
   for(const x of[30,60])hallWin(m,'b',b,s*x,L4+10,11,18)}
  m.block('plain',WHITE,-68,68,f-14,b,g,e-g,1);m.face('plain','#d9d2c4',[[-16,g,b],[16,g,b],[16,g,f-14],[-16,g,f-14]]);m.box(WHITE,-52,52,g-3,g+3,f-15,f);hallPane(m,'f',f-14,-51,51,g+3,e-5,'#3a3036');for(let i=0;i<8;i++){const x=-45.5+i*13;m.box(WHITE,x-1.9,x+1.9,g+3,e,f-4.4,f-.6);if(i<7)hallPane(m,'f',f-14,x+3.4,x+9.6,g+8,e-10,'#59606a',1.2)}m.box(WHITE,-68,68,e-5,e,f-15,f);
  hallBand(m,'b',b,-60,60,g+14,26,5);m.gable(-69,69,f,b,e,27,'x',9,WHITE);
  // the lantern on the ridge
  const z=(f+b)/2;m.block('plain',WHITE,-24,24,z+15,z-15,e+14,24,1);for(const[d,at]of[['f',z+15],['b',z-15]])hallBand(m,d,at,-22,22,e+27,8,3);m.hip(-24,24,z+15,z-15,e+38,13,8);m.box(EAVE,-6,6,e+48,e+53,z-4,z+4)}
 m.labelY=128}},
pharmacy:{f:'e',src:'map',note:'Two storeys under a red hipped roof',draw(m){dept(m,{n:2,name:'PHARMACY',pw:22})}},
nursing:{f:'s',src:'map',note:'Two storeys under a red hipped roof',draw(m){dept(m,{n:2,name:'NURSING',st:'ribbon'})}},
volta:{f:'e',real:[59,21],src:'photo',note:'Broad two-storey white front with one round arch in the middle, a tiled ledge and five square windows over it, a round window each side and wide steps, then a court round a garden',draw(m){const{W,D}=m,h=W/2;m.ring(['louvre','loggia'],WHITE,-h,h,0,-D,42,37,2,22,{inn:['loggia','louvre'],sides:{f:['louvre','louvre']}});m.band(-h,h,0,-42,0,6,1.2,PLINTH);
 m.cross('loggia',WHITE,-21,21,-42,-D+42,'z',37,2,22,21);m.lawn(-h+44,-22,-44,-D+44);m.lawn(22,h-44,-44,-D+44);
 m.block('plain',WHITE,-72,72,3,-40,0,84,1);m.hip(-72,72,3,-44,84,22,10);m.arches(WHITE,-20,20,3,0,47,1,3,{open:.8,back:0});
 m.slope('tile','#ffffff',[[-26,49,14],[26,49,14],[26,55,3.2],[-26,55,3.2]]);m.box(TIMBER,-26,26,47.6,49,3,13.6);for(let i=0;i<5;i++)hallWin(m,'f',3,-44+i*22,60,10,16);
 for(const s of[-1,1]){roundWin(m,s*46,30,3,9);hallWin(m,'f',3,s*62,12,8,20);m.box(STONE,s*34-7,s*34+7,0,8,5,15,'stone');m.box('#5d8a3c',s*34-6,s*34+6,8,15,6,14)}
 m.entry(0,{bare:1,z:3.2});m.steps(-24,24,4,3);m.sign('VOLTA HALL',0,51.8,9.6,36,4.2,DARK)}},
cedi:{f:'w',real:[48,47],src:'photo',note:'White two-storey hall behind a row of giant square columns, a deep cornice with the name on it, and a red metal hipped roof',draw(m){const{W,D}=m,h=W/2;m.block(['glass','ribbon'],WHITE,-h,h,-14,-D,0,38,2,{r:'ribbon',l:'ribbon',b:'ribbon'});m.band(-h,h,-14,-D,0,6,1.2,PLINTH);m.box(PAVE,-h,h,0,.7,-14,0);
 m.cols(-h+4,-18,-4,0,76,3,6.5,{foot:PLINTH});m.cols(18,h-4,-4,0,76,3,6.5,{foot:PLINTH});m.box(WHITE,-h-2,h+2,76,88,-D-2,2);m.box('#d8d2c4',-h-5,h+5,88,91,-D-5,5);m.hip(-h,h,0,-D,91,28,6,'metal','#b8433c');
 m.entry(0,{z:-14,h:37,w:30,door:'#23303a'});m.sign('UG CEDI CONFERENCE CENTRE',0,82,2.5,84,6,DARK);m.steps(-18,18,0,1)}},
balme:{f:'s',real:[161,69],src:'photo',note:'Four long tiled wings joined by a cross wing, with open courts between them. A round arch leads through the front court to the tower block and its clock',draw(m){drawBalme(m)}},
bookshop:{f:'s',real:[19,61],src:'map',note:'Twin of the Economics block: long, white and tiled, with columns at the end that faces the avenue',draw(m){const{W,D}=m,h=W/2;oldBar(m,-h,h,0,-D,2,26,{sh:36});m.entry(0);m.porch(-h+6,h-6,14,34,6,{roof:'flat',w:4.4,foot:PLINTH});m.sign('UNIVERSITY BOOKSHOP',0,37,14.4,76,5,DARK)}},
econ:{f:'s',real:[19,61],src:'photo',note:'Tall recessed portico on square columns, dark glass door, tiled roof with a second raised roof on top, a round window at the side',draw(m){const{W,D}=m,h=W/2;m.block('ribbon',WHITE,-h,h,-10,-D,0,36,2);m.band(-h,h,-10,-D,0,6,1.2,PLINTH);m.hip(-h,h,-10,-D,72,18,11);m.block('clere',WHITE,-h*.52,h*.52,-26,-D+16,80,16,1,null,18);m.hip(-h*.52,h*.52,-26,-D+16,96,12,8);
 m.block('plain',WHITE,-40,40,0,-12,0,76,1);m.box(DARK,-33,33,0,66,0,.2);for(const x of[14.5,33])m.cols(-x,x,3.4,0,68,2,5.6,{foot:PLINTH});m.box(WHITE,-40,40,68,76,0,7);m.hip(-40,40,6,-26,76,14,7);m.entry(0,{h:36,w:22,door:'#23303a'});m.sign('ECONOMICS',0,72,7.3,44,5.4,DARK);
 m.steps(-38,38,4,2)}},
ugcs:{f:'e',real:[20,38],src:'map',note:'Two-storey computing block with ribbon windows and a red roof',draw(m){dept(m,{n:2,st:'ribbon',name:'UGCS',pw:24,proof:'flat'})}},
nblock:{f:'s',real:[93,31],src:'photo',note:'One long storey of lecture rooms: bright green walls and square green pillars under a broad brown-red metal roof, with a second roof raised over the middle on a strip of openings',draw(m){const{W,D}=m,h=W/2,R='#93402f',G='#46a94e',bk=-D+12;
 m.block('ribbon','#a5dc97',-h,h,-22,bk,0,40,1,null,34);m.band(-h,h,-22,bk,0,12,1.2,G);m.hip(-h,h,-2,bk,40,24,10,'metal',R);
 m.block('clere',CREAM,-h+46,h-46,-40,bk+34,48,20,1,null,18);m.hip(-h+46,h-46,-40,bk+34,68,16,9,'metal',R);
 m.box('#d8cdb8',-h,h,0,.7,-22,3);m.cols(-h+4,-26,-3,.6,37,6,6,{col:G});m.cols(26,h-4,-3,.6,37,6,6,{col:G});m.box('#f7f3e8',-h,h,36,41,-6,1);
 m.entry(0,{z:-22,w:30,h:38,col:G,door:'#5b3a26'});m.sign('NEW N BLOCK',0,38.6,1.4,54,4.4,'#ffffff','#2c7d36')}},
ugbs:{f:'n',real:[64,53],src:'photo',note:'The older block: three white storeys with closed ends and pierced concrete screens, open galleries on slim columns in the middle with the top floor standing out over the door, and a deep white roof edge that leans outwards. Lawn, flags and car park in front',draw(m){ugbsMain(m)}},
ugbsgrad:{f:'n',real:[151,192],src:'photo',note:'The graduate campus: a gate with a slanted canopy, a walled car park, and a white five-storey building with grey bands, red metal roofs, gabled wings and a tall front of dark glass over the porch',draw(m){ugbsGraduate(m)}},
psych:{f:'n',real:[46,12],src:'map',note:'Long single-storey range under an orange tiled roof',draw(m){dept(m,{n:1,st:'ribbon',name:'PSYCHOLOGY',rh:26,porch:0})}},
polsci:{f:'s',real:[56,11],src:'map',note:'Long narrow two-storey range',draw(m){dept(m,{n:2,st:'louvre',name:'POLITICAL SCIENCE',sh:34,pw:30})}},
isser:{f:'s',real:[42,9],src:'photo',note:'Three white storeys with long open galleries, rows of pierced white blocks at both ends and a flat roof, behind a clipped lawn with a brown name board',draw(m){const{W,D}=m,h=W/2,n=3,sh=36;m.block(['ribbon','gallery','gallery'],WHITE,-h,h,0,-D,0,sh,n,{l:'plain',r:'plain'});m.flat(-h,h,0,-D,sh*n,6,WHITE);for(let i=1;i<n;i++)m.box(WHITE,-h-1,h+1,sh*i-2,sh*i+1,-D-1,1.4);
 ugbsScreen(m,-h,-h+30,1.6,4,sh*n-4,5);ugbsScreen(m,h-30,h,1.6,4,sh*n-4,5);m.entry(0,{h:35});m.porch(-24,24,18,34,2,{roof:'flat',w:5});m.sign('ISSER',0,37.2,18.4,26,5.4,DARK);
 for(const s of[-1,1])m.box('#5f8f3f',s*62-20,s*62+20,0,5,4,9);m.box('#5b3a26',-86,-46,6,20,11,12.4);m.sign('Institute of Statistical, Social and Economic Research',-66,13,12.6,36,8,'#f4e9c8');m.SOL.push({x0:-86,x1:-46,z0:11,z1:12.4})}},
compsci:{f:'s',real:[34,10],src:'map',note:'Two-storey block with ribbon windows',draw(m){dept(m,{n:2,st:'ribbon',name:'COMPUTER SCIENCE',pw:30})}},
law:{f:'e',real:[65,15],src:'photo',note:'Modern: a curved white entrance drum with tall glazed bays, stone-clad wings and a taller block behind',draw(m){const{W,D}=m,h=W/2;m.block('ribbon',WHITE,-h,h,-70,-D,0,36,4);m.flat(-h,h,-70,-D,144,8,WHITE);for(const x of[-h,h-14])m.box('#b9a183',x-.6,x+14.6,0,146,-D+20,-69.4,'stone');
 for(const s of[-1,1]){m.box('#b9a183',s<0?-h:22,s<0?-22:h,0,76,-70,-8,'stone');m.box('#26313a',s<0?-h+6:28,s<0?-28:h-6,14,64,-8.2,-7.6);m.flat(s<0?-h:22,s<0?-22:h,-8,-70,76,4,WHITE)}
 const r=30,N=10;for(let i=0;i<N;i++){const a=-Math.PI/2+Math.PI*i/N,b=-Math.PI/2+Math.PI*(i+1)/N,P=t=>[Math.sin(t)*r,-30+Math.cos(t)*r],p=P(a),q=P(b);m.face('glass',WHITE,[[p[0],0,p[1]],[q[0],0,q[1]],[q[0],78,q[1]],[p[0],78,p[1]]],[[i,0],[i+1,0],[i+1,2],[i,2]]);m.face('plain',WHITE,[[p[0],78,p[1]],[q[0],78,q[1]],[q[0],96,q[1]],[p[0],96,p[1]]]);m.face('flat','#ffffff',[[p[0],96,p[1]],[q[0],96,q[1]],[0,96,-30]],[[0,0],[1,0],[.5,1]]);const k=1.05;m.box(WHITE,p[0]*k-1.5,p[0]*k+1.5,0,80,-30+(p[1]+30)*k-1.5,-30+(p[1]+30)*k+1.5)}
 m.entry(0,{h:38,w:26,door:'#23303a'});m.sign('SCHOOL OF LAW',0,87,.9,52,8,DARK)}},
maths:{f:'s',real:[44,22],src:'map',note:'Two-storey range with a tiled roof',draw(m){dept(m,{n:2,st:'louvre',name:'MATHEMATICS',pw:30})}},
stats:{f:'s',real:[26,11],src:'map',note:'Two-storey range with a tiled roof',draw(m){dept(m,{n:2,st:'ribbon',name:'STATISTICS',pw:28})}},
humanities:{f:'w',src:'style',note:'Three-storey court in the campus style',draw(m){dept(m,{n:3,sh:35,court:1,w:34,name:'HUMANITIES',pw:26})}},
homesci:{f:'n',src:'style',note:'Single storey with a wide tiled roof',draw(m){dept(m,{n:1,name:'HOME SCIENCE',rh:28})}},
cia:{f:'w',real:[56,50],src:'map',note:'LECIAD: three storeys round a small court',draw(m){dept(m,{n:3,sh:35,court:1,w:36,st:'ribbon',name:'LECIAD',pw:24})}},
geog:{f:'s',real:[60,14],src:'photo',note:'Long two-storey white range with ribbon windows, wide steps and a tiled roof',draw(m){const{W,D}=m,h=W/2;m.block('ribbon',WHITE,-h,h,0,-40,0,37,2);m.band(-h,h,0,-40,0,6,1.2,PLINTH);m.hip(-h,h,0,-40,74,20,11);for(const s of[-1,1])oldBar(m,s<0?-h:h-40,s<0?-h+40:h,-42,-D,1,18,{st:'louvre'});m.lawn(-h+42,h-42,-42,-D);m.entry(0);m.porch(-34,34,15,34,6,{roof:'flat',w:4.4,foot:PLINTH});m.steps(-34,34,15,2);m.sign('GEOGRAPHY',0,37,15.4,44,5,DARK)}},
jqb:{f:'w',real:[49,53],src:'photo',note:'Modern white three-level block: open ground floor on posts, blank panels and tall upright fins above, bare concrete frames at the ends, low metal roof',draw(m){const{W,D}=m,h=W/2;
 m.block('ribbon','#e9e4d8',-h+8,h-8,-14,-D+8,0,38,1);m.block('fins',WHITE,-h,h,0,-D,38,34,2,null,26);m.box('#d8d2c4',-h,h,36,40,-D,0);
 m.cols(-h+4,-26,-4,0,37,4,5,{col:'#cfc9bb'});m.cols(26,h-4,-4,0,37,4,5,{col:'#cfc9bb'});
 m.box(WHITE,-h-1,h+1,70,75,-D-1,1);m.box(WHITE,-h-1,h+1,105,110,-D-1,1);
 // bare concrete frame bays at both ends
 for(const s of[-1,1]){const a=s<0?-h:h-34,b=a+34;m.box('#26313a',a+2,b-2,40,104,0,1);for(const x of[a,a+15.5,b-3])m.box('#bdb6a7',x,x+3,0,108,0,5);for(const y of[38,71,104])m.box('#bdb6a7',a,b,y,y+4,0,6);for(let y=46;y<102;y+=6)m.box('#d8d2c4',a+3,b-3,y,y+1.4,1,3)}
 // stair tower with slot windows, right of the door
 m.block('plain',WHITE,34,60,3,-30,38,84,1);for(let i=0;i<4;i++)m.box(DARK,45,48,50+i*17,60+i*17,3,3.4);m.flat(34,60,3,-30,122,4,WHITE);
 m.hip(-h,h,0,-D,110,16,10,'metal','#a9adb0');
 m.box(WHITE,-20,20,0,37,-14,0);m.entry(0,{h:37,w:30,door:'#23303a'});m.box('#a4583a',-34,30,38,42,0,20);m.box('#cfc9bb',-33,-30,0,38,16,19);m.box('#cfc9bb',26,29,0,38,16,19);m.box(PAVE,-34,30,0,.7,0,22);
 m.sign('K.A.B. JONES-QUARTEY BUILDING',-16,72.6,1.4,88,4.4,DARK);m.sign('JQB  LECTURE HALLS',-2,40,20.4,56,3.6,'#ffffff')}},
pent:{f:'w',real:[124,115],src:'photo',note:'Rows of linked four-storey blocks with red and orange hipped roofs, balconies and orange-brick ends. In the middle Block C: a tall white gabled front with a glazed arch',draw(m){const{W,D}=m,n=4,sh=35,U=6,p=W/U;
 for(let r=0;r<2;r++)for(let i=0;i<U;i++){const x=-W/2+p*i,z=-r*(D/2+6)-(i%2?10:0),d=D/2-18;m.block('balcony',CREAM,x+5,x+p-5,z,z-d,0,sh,n);m.box('#b5503c',x+4,x+11,0,sh*n+1,z-1,z+1.4);m.box('#b5503c',x+p-11,x+p-4,0,sh*n+1,z-1,z+1.4);m.hip(x+5,x+p-5,z,z-d,sh*n,22,8,'tile',r?'#ffd9b8':'#ffffff');if(i<U-1)m.block('louvre',CREAM,x+p-6,x+p+6,z-14,z-d+10,0,sh,n-1);if(i<U-1)m.flat(x+p-6,x+p+6,z-14,z-d+10,sh*(n-1),3)}
 m.box(CREAM,-W/2+5,W/2-5,0,16,-D/2-10,-D/2+4);
 m.block('plain','#f7f0de',-26,26,4,-30,0,150,1);m.gable(-26,26,4,-34,150,20,'z',6,'#f7f0de');m.box('#26313a',-14,14,52,124,3.8,4.6);m.cyl('#26313a',0,4.2,14,124,125,2);roundTop(m,0,125,4.6,14,'#26313a');for(const y of[68,90,112])m.box('#f7f0de',-14,14,y,y+2,4.4,5.2);m.box('#f7f0de',-.8,.8,52,138,4.4,5.2);
 m.entry(0,{z:4,col:'#f7f0de'});m.porch(-28,28,22,36,4,{roof:'gable',w:4,rh:12,gc:'#b5503c'});m.sign('PENT HOSTELS',0,39,22.4,50,4.8,'#ffffff','#b5503c');m.sign('BLOCK C',0,146,4.8,24,5,DARK)}},
au:{f:'e',real:[107,124],src:'photo',note:'A chain of three-storey cream pavilions with orange-red hipped roofs, dark windows and a brick-red band along the ground, joined by lower links, with a small gabled porch',draw(m){const{W,D}=m,h=W/2,sh=35,n=3,p=W/3,B='#a8482f',C='#f7efe0',d=62;
 const pav=(a,b,f,k)=>{m.block('louvre',C,a,b,f,k,0,sh,n);m.band(a,b,f,k,0,13,1.2,B);m.hip(a,b,f,k,sh*n,20,9,'tile','#ffc79a')},link=(a,b,f,k)=>{m.block('gallery',C,a,b,f,k,0,sh,n-1);m.band(a,b,f,k,0,13,1,B);m.flat(a,b,f,k,sh*(n-1),4,C)};
 for(const f of[0,-D+d])for(let i=0;i<3;i++){pav(-h+p*i+(i?7:0),-h+p*(i+1)-(i<2?7:0),i===1&&!f?0:f,f-d);if(i<2)link(-h+p*(i+1)-8,-h+p*(i+1)+8,f-12,f-d+12)}
 for(const s of[-1,1])link(s<0?-h+8:h-34,s<0?-h+34:h-8,-d+1,-D+d-1);m.lawn(-h+36,h-36,-d-1,-D+d+1);
 m.entry(0,{col:C,h:36});m.porch(-22,22,20,35,4,{roof:'gable',rh:14,w:4,gc:C});m.steps(-22,22,20,2);m.sign('AFRICAN UNION HALL',0,38,20.4,42,4.4,DARK)}},
evandy:{f:'s',real:[60,40],src:'photo',note:'Five storeys in cream and orange, dark-red roof edge, side balconies and a sign over the porch',draw(m){const{W,D}=m,h=W/2,sh=34,n=5;m.block('balcony','#f6e3bd',-h,h,0,-D,0,sh,n);for(const x of[-h,-52,38,h-14])m.box('#e08a35',x,x+14,0,sh*n+4,0,2.2);for(const s of[-1,1])m.box('#e08a35',s<0?-h-1.6:h,s<0?-h:h+1.6,0,sh*n+4,-D*.65,-D*.35);
 m.flat(-h,h,0,-D,sh*n,9,'#7d2a22');m.box('#7d2a22',-h-7,h+7,sh*n-2,sh*n+3,-D-7,7);m.hip(-h+20,h-20,-20,-D+20,sh*n+3,16,6,'metal','#8a3128');m.entry(0,{h:38});m.porch(-34,34,22,36,4,{roof:'flat',w:5,round:1,bh:12,beam:'#7d2a22'});m.sign('EVANDY',0,42,22.4,48,9,'#ffffff')}},
bani:{f:'s',real:[128,60],src:'photo',note:'Cream five-storey blocks facing each other across a long court, red tiled roofs, a glazed entrance bay under a pediment',draw(m){const{W,D}=m,h=W/2,sh=34,n=5,d=92,C='#f5e6c4';
 for(const f of[0,-D+d]){m.block('balcony',C,-h,h,f,f-d,0,sh,n);for(let i=1;i<n;i++)m.box(WHITE,-h-1,h+1,sh*i-1,sh*i+1.4,f-d-1.6,f+1.6);m.hip(-h,h,f,f-d,sh*n,30,10)}
 m.block('gallery',C,-h,-h+30,-d,-D+d,0,sh,3);m.flat(-h,-h+30,-d,-D+d,sh*3,5,C);m.path(-h+30,h,-d,-D+d);m.lawn(-h+44,h-14,-d-14,-D+d+14);m.solid=[[-h,h,-d,0],[-h,h,-D,-D+d],[-h,-h+30,-D+d,-d]];
 m.block('plain','#f9f1de',-28,28,4,-6,0,sh*n,1);m.gable(-28,28,4,-40,sh*n,24,'z',7,'#f9f1de');m.box('#3b5f78',-17,17,47,158,3.8,4.6);for(let y=64;y<158;y+=18)m.box('#f9f1de',-17,17,y,y+1.6,4.4,5.2);for(const x of[-6,5])m.box('#f9f1de',x,x+1.4,47,158,4.4,5.2);m.entry(0,{z:4,col:'#f9f1de'});m.arches('#f9f1de',-26,26,14,0,42,1,4,{open:.76,back:0});for(const x of[-26,24])m.box('#f9f1de',x,x+2,0,42,4,16);m.box('#f9f1de',-26,26,42,45,4,18.2);m.sign('BANI',0,39.6,18.3,26,5,'#8a2f22')}},
empire:{f:'w',src:'map',note:'Four-storey private hostel with balconies and a red roof',draw(m){const{W,D}=m,h=W/2;m.block('balcony','#efe3cf',-h,h,0,-D,0,34,4);m.hip(-h,h,0,-D,136,26,10);m.box('#7a5fb0',-h,h,136,139,-1,2);m.entry(0);m.porch(-22,22,16,34,2,{roof:'flat',w:5,round:1});m.sign('EMPIRE HOSTEL',0,37,16.4,40,4.8,DARK)}},
hospital:{f:'w',real:[148,257],src:'style',note:'Low white hospital wings round a court, red cross over the door',draw(m){const{W,D}=m,h=W/2;m.ring('louvre',WHITE,-h,h,0,-D,50,38,2,24,{inn:'loggia'});m.lawn(-h+52,h-52,-52,-D+52);m.entry(0);m.porch(-34,34,26,36,4,{roof:'flat',w:5,bh:9});m.sign('UNIVERSITY HOSPITAL',0,40.6,26.4,62,6,'#b3261e');m.X.push({t:'cross',x:0,y:118,z:-25})}},
police:{f:'w',src:'style',note:'Small station in police blue and yellow',draw(m){const{W,D}=m,h=W/2;m.block('louvre','#f1ead6',-h,h,0,-D,0,38,1);m.box('#1f3d7a',-h-1,h+1,0,11,-D-1,1);m.box('#f0c419',-h-1.2,h+1.2,11,13,-D-1.2,1.2);m.hip(-h,h,0,-D,38,26,10);m.entry(0);m.porch(-22,22,16,34,2,{roof:'flat',w:5,col:'#1f3d7a'});m.sign('GHANA POLICE',0,37,16.4,40,5,'#ffffff')}},
mall:{f:'w',real:[88,89],src:'style',note:'Two-level mall with a glass front and a wide canopy',draw(m){const{W,D}=m,h=W/2;m.block('plain','#e9ebee',-h,h,0,-D,0,82,1);m.wall('glass',WHITE,-h+16,.6,h-16,.6,0,34,2,32);m.box('#c0392b',-h-1,h+1,72,84,-1,2.4);m.flat(-h,h,0,-D,82,8,'#e9ebee');m.box('#d8dade',-50,50,82,104,-60,-4);m.flat(-50,50,-4,-60,104,3);for(const x of[-60,20])m.box('#b8bcc2',x,x+30,82,96,-D+40,-D+70);m.entry(0,{door:'#23303a'});m.box('#c0392b',-46,46,38,43,0,26);m.cols(-42,42,22,0,38,4,4,{col:'#b8bcc2'});m.sign('LEGON CITY MALL',0,78,2.8,104,9,'#ffffff')}},
fuel:{f:'w',src:'style',note:'Forecourt canopy on posts with a small shop behind',draw(m){const{W,D}=m,h=W/2;m.block('shop','#f4f4f4',-h+6,h-6,-D+46,-D,0,34,1);m.flat(-h+6,h-6,-D+46,-D,34,5,'#c0392b');m.box('#f4f4f4',-h-6,h+6,44,52,-D+60,6);m.box('#e4a11b',-h-6.4,h+6.4,46,49,-D+59.6,6.4);m.cols(-h+12,h-12,-16,0,44,2,5,{ghost:1});m.cols(-h+12,h-12,-D+76,0,44,2,5,{ghost:1});for(const x of[-h+22,h-22])for(const z of[-40,-70]){m.box('#c0392b',x-5,x+5,0,22,z-3.5,z+3.5);m.box('#26313a',x-3.5,x+3.5,13,19,z-3.9,z+3.9)}m.nodoor=1;m.solid=[[-h+6,h-6,-D+46,-D]];for(const x of[-h+22,h-22])for(const z of[-40,-70])m.solid.push([x-5,x+5,z+4,z-4]);for(const x of[-h+12,h-12])for(const z of[-16,-D+76])m.solid.push([x-2.5,x+2.5,z+2.5,z-2.5]);m.sign('FUEL',0,48,6.6,24,6,'#1f2a44');m.top=52}},
language:{f:'n',src:'style',note:'Two-storey court in the campus style',draw(m){dept(m,{n:2,court:1,w:34,name:'LANGUAGE CENTRE',pw:30})}},
legon:{f:'n',real:[172,235],src:'photo',note:'Two-storey white front with three great arches in the middle, louvred windows, an open upper gallery, long tiled roofs and garden courts behind',draw(m){const{W,D}=m,h=W/2,w=46,sh=38,rh=25;
 m.ring(['louvre','louvre'],WHITE,-h,h,0,-D,w,sh,2,rh,{inn:['loggia','louvre'],ov:11,sides:{l:['louvre','loggia'],r:['louvre','loggia']}});m.band(-h,h,0,-w,0,6,1.2,PLINTH);
 for(const x of[-h/3-w/2+8,h/3-w/2-8])m.cross(['loggia','louvre'],WHITE,x,x+w,-w,-D+w,'z',sh,2,rh,w/2,11);
 for(const[a,b]of[[-h+w+2,-h/3-w/2+6],[-h/3+w/2+10,h/3-w/2-10],[h/3+w/2-6,h-w-2]]){m.lawn(a,b,-w-2,-D+w+2);m.path((a+b)/2-5,(a+b)/2+5,-w-2,-D+w+2)}m.cyl('#6d4c2f',0,-D/2,4,0,26,8);m.dome('#3f7a36',0,-D/2,26,24);
 // entrance block
 m.block('plain',WHITE,-62,62,2,-w+4,0,86,1);m.hip(-62,62,6,-w+4,86,27,11);m.arches(WHITE,-60,60,2,0,56,3,4,{open:.7});for(let i=0;i<5;i++){const x=-44+i*22;m.box('#3a2f28',x-6,x+6,64,81,1.8,2.6);m.box(WHITE,x-.6,x+.6,64,81,2.4,3.2)}m.box(WHITE,-62,62,56,60,1.8,7);
 m.entry(0,{bare:1,z:2.2});m.steps(-56,56,6,3);m.sign('LEGON HALL',0,51,6.3,22,3.4,DARK)}},
akuafo:{f:'n',real:[185,240],src:'photo',note:'Plain two-storey white front with square pillars below, painted statues of cocoa farmers before it, a round pool with a red-orange rim in the first of three courts, green lower walls inside',draw(m){const{W,D}=m,h=W/2,w=40,sh=38,rh=23;m.ring(['louvre','louvre'],WHITE,-h,h,0,-D,w,sh,2,rh,{inn:['loggia','louvre'],ov:10,sides:{f:['pillars','louvre']}});m.band(-h,h,0,-w,0,5,1.1,PLINTH);
 const q=(D-2*w)/3;for(const k of[1,2])m.cross(['loggia','louvre'],WHITE,-h+w,h-w,-w-q*k+w/2,-w-q*k-w/2,'x',sh,2,rh,w/2,10);
 for(let k=0;k<3;k++){const a=-w-q*k-(k?w/2:0)-3,b=-w-q*(k+1)+(k<2?w/2:0)+3;m.lawn(-h+w+2,h-w-2,a,b);m.path(-4,4,a,b);for(const s of[-1,1])m.box('#5d9a5a',s*(h-w)-.5,s*(h-w)+.5,5,20,b,a)}
 {const z=-w-q/2+w/4;m.path(-32,32,z+32,z-32);m.pool(0,z,17,'#c9542f')}
 m.block('plain',WHITE,-30,30,3,-w/2,0,78,1);m.gable(-30,30,5,-w/2-6,78,14,'x',7,WHITE);for(const x of[-18,0,18])hallWin(m,'f',3,x,50,9,18);m.entry(0,{z:3,h:42});m.box(WHITE,-20,20,40,43,3,13);m.sign('AKUAFO HALL',0,46.4,3.4,40,4.6,DARK);
 // the farmers in green cloth with baskets of cocoa, in kerbed flower beds
 for(const s of[-1,1]){const x=s*54,z=22;m.cyl('#f2f0ea',x,z,9,0,2.4,10);m.cyl('#4f8a3a',x,z,7.6,2.4,3.4,10);m.cyl('#3f8f4a',x,z,3,3,18,8);m.cyl('#5b3a26',x,z,1.9,18,22,8);m.dome('#4a2f20',x,z,2.6,23);m.cyl('#a07a45',x,z,4.2,27,30,8);m.dome('#e0a92a',x,z,3.6,30);m.SOL.push({cx:x,cz:z,r:9})}}},
medical:{f:'s',src:'style',note:'Single-storey clinic',draw(m){dept(m,{n:1,name:'MEDICAL CENTRE',rh:22,st:'ribbon'});m.X.push({t:'cross',x:0,y:78,z:-20})}},
sarbah:{f:'n',real:[160,190],src:'photo',note:'A white gatehouse with one tall opening and sky-blue lower walls, a garden with the bust of John Mensah Sarbah in front, two-storey courts each side and a dining hall with a thin spire behind a round blue pool',draw(m){const{W,D}=m,h=W/2,w=40,sh=37,rh=22,g=40;
 for(const s of[-1,1]){const a=s<0?-h:g,b=s<0?-g:h;m.ring(['louvre','loggia'],WHITE,a,b,0,-D,w,sh,2,rh,{inn:['loggia','louvre'],ov:10,sides:{f:['louvre','louvre']}});m.band(a,b,0,-w,0,6,1.2,PLINTH);m.cross(['louvre','loggia'],WHITE,a+w,b-w,-D/2+w/2,-D/2-w/2,'x',sh,2,rh,w/2,10);m.lawn(a+w+2,b-w-2,-w-2,-D/2+w/2+2);m.lawn(a+w+2,b-w-2,-D/2-w/2-2,-D+w+2)}
 // gatehouse, court with its pool, and dining hall in the middle
 m.block('plain',WHITE,-g+2,g-2,2,-46,0,84,1);m.hip(-g+2,g-2,5,-46,84,24,10);for(const s of[-1,1])m.box('#8fc4e0',s<0?-g+2:16,s<0?-16:g-2,0,20,2,2.6);
 m.box(DARK,-13,13,0,62,2,2.3);for(const x of[-16,13])m.box(WHITE,x,x+3,0,65,2,5);m.box(WHITE,-16,16,62,65,2,5);m.box('#6a5444',-13,13,38,62,2.4,3,'lattice');m.path(-g+2,g-2,-46,-D+90,'#c9bda6');m.pool(0,-D+124,15,'#e6e1d5','#1f4f9a');
 m.block('ribbon',WHITE,-g+2,g-2,-D+90,-D+6,0,48,1);m.gable(-g+2,g-2,-D+90,-D+6,48,26,'z',8,TIMBER);m.box(WHITE,-4,4,68,82,-D+46,-D+54);m.cone('#8f3c26',0,-D+50,6,82,34,6);
 m.entry(0,{bare:1,z:2.4});m.steps(-20,20,5,2);m.sign('MENSAH SARBAH HALL',0,71,2.5,62,5,DARK);
 m.cyl('#e4e1d8',0,38,9,0,2,12);m.cyl('#5d8a3c',0,38,8,2,2.6,12);m.box('#c98f86',-3,3,2,14,35,41);m.cyl('#6b4a2c',0,38,2.6,14,17,8);m.dome('#6b4a2c',0,38,2.2,17);m.SOL.push({cx:0,cz:38,r:7})}},
vikings:{f:'s',real:[50,52],src:'photo',note:'Five white storeys in an L, long stacked balconies, a brick-red band round the base and a flat-looking roof',draw(m){const{W,D}=m,h=W/2,sh=34,n=5,d=54,B='#a8482f';const bar=(a,b,f,k)=>{m.block('balcony',WHITE,a,b,f,k,0,sh,n);m.flat(a,b,f,k,sh*n,8,WHITE);m.band(a,b,f,k,0,13,1.3,B);for(let i=1;i<n;i++)m.box(WHITE,a-1,b+1,sh*i-1.4,sh*i+1.4,k-1.6,f+1.6)};
 bar(-h,h,0,-d);bar(-h,-h+60,-d,-D);m.path(-h+62,h,-d-2,-D);m.solid=[[-h,h,-d,0],[-h,-h+60,-D,-d]];m.entry(0,{h:36});m.box(B,-24,24,38,43,0,18);m.cols(-20,20,15,0,38,2,4);m.sign('VIKINGS HOSTEL',0,40.5,18.4,42,4.4,'#ffffff')}},
basic:{f:'n',src:'map',note:'Single-storey classroom ranges round a yard',draw(m){const{W,D}=m,h=W/2;m.ring('classroom',CREAM,-h,h,0,-D,38,38,1,20,{inn:'pillars'});m.lawn(-h+40,h-40,-40,-D+40,'#b98f63');m.entry(0,{w:30,h:38});m.porch(-24,24,14,34,2,{roof:'gable',rh:12});m.sign('BASIC SCHOOL',0,37.4,14.4,42,4.8,DARK)}},
ecobank:{f:'e',src:'map',note:'Glass-fronted bank in Ecobank blue',draw(m){const{W,D}=m,h=W/2;m.block('plain','#eef3f6',-h,h,0,-D,0,58,1);m.wall('glass',WHITE,-h+10,.6,h-10,.6,0,42,1,28);m.box('#0b5c8a',-h-1,h+1,44,60,-3,3);m.box('#8dc63f',-h-1.2,h+1.2,42,44,-3,3.2);m.hip(-h,h,0,-D,58,24,8);m.entry(0,{door:'#23303a'});m.sign('ECOBANK',0,52,3.4,62,10,'#ffffff')}},
mosque:{f:'s',src:'style',note:'White prayer hall with a green dome and one minaret',draw(m){const{W,D}=m,h=W/2;m.block('plain',WHITE,-h,h,0,-D,0,52,1);m.flat(-h,h,0,-D,52,6,WHITE);for(let i=0;i<5;i++)m.cone('#2e8b57',-h+8+i*(W-16)/4,-1,4,58,8,4);m.arches(WHITE,-h+1,h-1,0,0,46,5,2,{open:.94,back:'#3d5a4a'});m.cyl(WHITE,0,-D/2,W*.3,52,64,16);m.dome('#2e8b57',0,-D/2,W*.3,64);m.box('#d4a72c',-.8,.8,64+W*.3,76+W*.3,-D/2-.8,-D/2+.8);
 m.cyl(WHITE,-h+10,-10,7,0,106,10);m.cyl(WHITE,-h+10,-10,10,88,92,10);m.cone('#2e8b57',-h+10,-10,9,106,18,10);m.entry(0,{bare:1,z:.2,door:'#2b5c40'});m.sign('LEGON MOSQUE',0,49.2,.4,50,4.6,'#1f5c3a')}},
jubilee:{f:'e',real:[125,75],src:'photo',note:'Long low white wings round one big open field: two storeys in front and three behind, red hipped roofs with dark eaves, gabled bays faced in orange-brown stone with a round arch, and a round white drum with a beam at the entrance',draw(m){const{W,D}=m,h=W/2,w=44,sh=36,S='#c98552';m.ring(['louvre','loggia'],WHITE,-h,h,0,-D,w,sh,2,20,{inn:['gallery','gallery']});
 m.block(['louvre','loggia','louvre'],WHITE,-h-.6,h+.6,-D+w+.6,-D-.6,0,sh,3);m.hip(-h,h,-D+w,-D,sh*3,20,11);m.face('plain','#a9a468',[[-h+w+2,.3,-w-2],[h-w-2,.3,-w-2],[h-w-2,.3,-D+w+2],[-h+w+2,.3,-D+w+2]]);m.gazebo(-60,-D/2,12);for(const x of[60,74]){m.box(STONE,x-6,x+6,0,8,-D/2-6,-D/2+6);m.cyl('#26282b',x,-D/2,5.4,8,24,10)}
 for(const x of[-h*.78,h*.32,h*.78]){m.box(S,x-19,x+19,0,72,-14,3,'stone');m.gable(x-19,x+19,3,-20,72,18,'z',6,S);m.arches(S,x-17,x+17,3,0,36,1,3,{open:.8});m.balcony(x-18,x+18,3,39,8,WHITE,'#e9e4d8');m.box(DARK,x-10,x+10,40,64,3,3.4)}
 // the entrance: a windowless drum, and a slanting beam from it over the path
 m.cyl(WHITE,-46,1,20,0,58,20);m.SOL.push({cx:-46,cz:1,r:20.4});m.box(WHITE,-34,30,44,52,8,22);m.box('#a8583a',-34,30,42,44,8,22);m.cyl(WHITE,26,16,2.4,0,43,8);m.SOL.push({cx:26,cz:16,r:3});m.entry(0,{h:40});m.sign('JUBILEE HALL',-2,48,22.4,46,5.4,'#1f4f8f')}},
ish:{f:'e',real:[75,67],src:'photo',note:'Square four-storey hostel round a lawn, long white balcony bands over dark recesses, flat dark eaves and a small gabled red-roofed porch',draw(m){ishBlock(m,'INTERNATIONAL STUDENTS HOSTEL')}},
guest:{f:'e',src:'style',note:'Two-storey guest house',draw(m){dept(m,{n:2,name:'GUEST CENTRE',pw:26,st:['louvre','loggia']})}},
bush:{f:'w',real:[57,57],src:'map',note:'Open eating sheds with low tiled and metal roofs',draw(m){const{W,D}=m,h=W/2;m.block('shop','#e9dcc0',-h,h,-D+70,-D,0,36,1);m.gable(-h,h,-D+70,-D,36,20,'x',9,'#e9dcc0','metal','#3f8f5a');for(let r=0;r<2;r++){const z=-r*98-2,b=z-86;m.box('#c9b390',-h+2,h-2,0,14,b+3,b+5);m.box('#c9b390',-h+2,-h+4,0,14,b,z);m.box('#c9b390',h-4,h-2,0,14,b,z);for(const zz of[z-3,b+4])m.cols(-h+5,h-5,zz,0,32,5,3.6,{col:'#7a5a3c',ghost:1});m.gable(-h,h,z,b,32,20,'x',8,'#7a5a3c','metal',r?'#c2493a':'#3f8f5a');for(let i=0;i<4;i++){const x=-h+30+i*(W-60)/3;m.box('#8a6a45',x-10,x+10,11,13,z-52,z-34);m.box('#6d5236',x-2,x+2,0,11,z-45,z-41)}}m.box('#c9b390',-h+2,h-2,0,14,-4,-2);m.nodoor=1;m.sign('BUSH CANTEEN',0,30.6,-.6,60,5,'#ffffff','#2d6b45')}},
ias:{f:'w',real:[38,45],src:'photo',note:'White two-storey front, the same on both sides of a gabled entrance bay, on a stone terrace',draw(m){const{W,D}=m,h=W/2;m.ring(['louvre','louvre'],WHITE,-h,h,0,-D,38,37,2,21,{inn:['loggia','louvre']});m.band(-h,h,0,-38,0,8,1.4,PLINTH);m.lawn(-h+40,h-40,-40,-D+40);m.block('plain',WHITE,-22,22,3,-19,0,84,1);m.gable(-22,22,3,-19,84,18,'z',7,WHITE);m.box('#3a2f28',-10,10,56,76,2.8,3.6);m.box(WHITE,-.7,.7,56,76,3.4,4.2);m.entry(0,{z:3});m.porch(-22,22,20,36,4,{roof:'gable',rh:12,w:4});m.steps(-26,26,20,3);m.sign('INSTITUTE OF AFRICAN STUDIES',0,39,20.5,42,3.6,DARK)}},
agric:{f:'e',src:'style',note:'Two-storey range in the campus style',draw(m){dept(m,{n:2,name:'AGRICULTURE',pw:26})}},
limann:{f:'w',real:[158,75],src:'photo',note:'Diaspora hall, facing Kwapong across the street. Four storeys round a long courtyard, red tiled roof, a gabled entrance bay with a tall arched window in the middle of the long side, paired columns at the porch, ball court inside',draw(m){diaspora(m,'Dr Hilla Limann Hall',{court:'#6fa58c',back:1})}},
kwapong:{f:'e',real:[158,75],src:'photo',note:'Diaspora hall, facing Limann across the street. Same plan, with a bright blue ball court inside',draw(m){diaspora(m,'Alexander Kwapong Hall',{court:'#3f78c4'})}},
sey:{f:'w',real:[158,75],src:'photo',note:'Diaspora hall, facing Aka across the street. Same plan, with a second arched bay on the side towards the garden',draw(m){diaspora(m,'Elizabeth Frances Sey Hall',{back:1})}},
aka:{f:'e',real:[158,75],src:'photo',note:'Diaspora hall, facing Sey across the street. Same plan, with a sculpture in the round bed',draw(m){diaspora(m,'Jean Nelson Aka Hall',{court:'#6fa58c',art:1})}},
nb:{f:'s',real:[88,38],src:'photo',note:'The old N Block, closing the view north from the fountain: red metal roofs on the wings, a wide low white gable with a strip of windows in the middle, a pillared walkway along the whole front, blue-green lower walls',draw(m){oldNBlock(m)}},
ugbs2:{f:'n',real:[27,65],src:'photo',note:'The tan block of the Business School: four storeys with white window strips, and a set-back top floor with blue windows',draw(m){const{W,D}=m,h=W/2,T='#c08a52';m.block('ribbon',T,-h,h,0,-D,0,36,4);for(let i=1;i<=4;i++)m.box(WHITE,-h-1,h+1,36*i-3,36*i,-D-1,1);for(const x of[-h,h-9])m.box('#a8743f',x,x+9,0,146,0,2);m.flat(-h,h,0,-D,144,5,WHITE);
 m.block('glass','#bcd3ea',-h+10,h-10,-14,-D+14,146,26,1);m.box(WHITE,-h+5,h-5,172,176,-D+9,-9);m.entry(0,{h:35,door:'#23303a'});m.box(WHITE,-20,20,37,41,0,14);m.sign('UGBS',0,48,1.4,26,8,UGBS_NAVY,'#ffffff');m.labelY=182}},
ish2:{f:'e',real:[70,65],src:'photo',note:'The second block of the International Students Hostel, across the car park from the first and much like it',draw(m){ishBlock(m,'I.S.H. 2')}},
// ---- places the campus videos showed that the map did not have
physics:{f:'s',real:[83,60],src:'map',note:'Two-storey white ranges round a court, in the campus house style',draw(m){dept(m,{n:2,court:1,w:38,name:'PHYSICS',pw:28})}},
chemistry:{f:'s',real:[70,42],src:'photo',note:'Frank Torto Building: four cream storeys with long balconies over an open ground floor on columns, and a blank end wall with the name',draw(m){const{W,D}=m,h=W/2,sh=36,n=4,C='#f1e3c0';m.block(['pillars','gallery'],C,-h,h-44,0,-D,0,sh,n);m.block('plain',C,h-44,h,3,-D,0,sh*n+8,1);for(let i=1;i<=n;i++)m.box(WHITE,-h-1,h-44,sh*i-2,sh*i+1,-D-1.4,1.4);m.flat(-h,h-44,0,-D,sh*n,6,C);m.flat(h-44,h,3,-D,sh*n+8,4,C);
 for(let i=0;i<n;i++)m.box(DARK,h-42,h-34,sh*i+8,sh*i+28,3,3.4);m.sign('UG DEPARTMENT OF CHEMISTRY',h-18,100,3.6,34,5,DARK);m.sign('FRANK TORTO BUILDING',h-18,92,3.6,30,4,DARK);m.entry(-20,{h:35});m.box(WHITE,-46,6,36,40,0,16);m.cols(-42,2,13,0,36,2,4)}},
infostudies:{f:'w',real:[50,30],src:'map',note:'Low range beside the old N Block, in the campus house style',draw(m){dept(m,{n:1,st:'ribbon',name:'INFORMATION STUDIES',pw:30})}},
botany:{f:'s',real:[71,60],src:'map',note:'Two-storey ranges round a court north of the fountain',draw(m){dept(m,{n:2,court:1,w:38,name:'BOTANY',pw:26})}},
zoology:{f:'s',real:[71,60],src:'map',note:'Two-storey ranges round a court, the pair of Botany across the double road',draw(m){dept(m,{n:2,court:1,w:38,name:'ANIMAL BIOLOGY',pw:28})}},
nutrition:{f:'s',real:[36,24],src:'map',note:'Small range on the road from Mathematics to the Business School',draw(m){dept(m,{n:1,name:'NUTRITION',pw:22})}},
gcb:{f:'w',real:[42,65],src:'photo',note:'Pale two-storey lecture hall: an open ground floor on thin round columns, a deep white balcony band all along the upper floor, big steps and a wide low brown-red roof with a small gable on top',draw(m){const{W,D}=m,h=W/2,R='#93402f';m.block('glass',WHITE,-h+10,h-10,-14,-D+8,0,36,1);m.block('ribbon',WHITE,-h,h,0,-D,36,34,1);m.box(WHITE,-h-3,h+3,36,50,-D-3,3);m.cols(-h+4,-24,-4,0,36,3,3.4,{round:1});m.cols(24,h-4,-4,0,36,3,3.4,{round:1});m.hip(-h,h,0,-D,70,24,16,'metal',R);m.gable(-20,20,-D/2+16,-D/2-16,86,14,'x',6,WHITE,'metal',R);
 m.box(PAVE,-h,h,0,.7,-14,2);m.entry(0,{z:-14,h:35,w:30,door:'#23303a'});m.steps(-30,30,2,3);m.sign('GCB LECTURE HALL',0,43,3.4,58,6,DARK)}},
waccbip:{f:'e',real:[42,65],src:'photo',note:'Biochemistry and WACCBIP: white with red metal roofs, a glass stair tower and blue car shades in front',draw(m){const{W,D}=m,h=W/2;m.block('ribbon',WHITE,-h,h,0,-D,0,37,3);m.hip(-h,h,0,-D,111,20,10,'metal','#b8433c');m.block('glass',WHITE,22,50,5,-20,0,40,3);m.flat(22,50,5,-20,120,4,WHITE);m.entry(-12,{h:36});m.box(WHITE,-34,10,37,41,0,16);m.cols(-30,6,13,0,37,2,4);m.sign('WACCBIP  BIOCHEMISTRY',-12,48,.6,60,5,DARK);m.box('#2f6fb0',-h+4,-40,27,29,4,22);m.cols(-h+8,-44,20,0,27,2,2)}},
engsci:{f:'w',real:[74,60],src:'photo',note:'School of Engineering Sciences: four white four-storey blocks with brown-red hipped roofs joined in a cross, a small red gabled porch in the middle',draw(m){const{W,D}=m,h=W/2,sh=36,n=4,c=W*.17,z0=-D/2+c,z1=-D/2-c,RC='#e2a48c';m.solid=[];const bar=(a,b,f,k)=>{m.block('louvre',WHITE,a,b,f,k,0,sh,n);m.band(a,b,f,k,0,6,1.2,PLINTH);m.hip(a,b,f,k,sh*n,20,9,'tile',RC);m.solid.push([a,b,k,f])};
 bar(-c,c,0,z0);bar(-c,c,z1,-D);bar(-h,-c,z0,z1);bar(c,h,z0,z1);m.block('ribbon',WHITE,-c,c,z0,z1,0,sh,n+1);m.hip(-c,c,z0,z1,sh*(n+1),24,9,'tile',RC);m.solid.push([-c,c,z1,z0]);for(const s of[-1,1])m.path(s<0?-h:c+2,s<0?-c-2:h,-2,z0+2,ASPHALT);
 m.entry(0,{h:36});m.porch(-18,18,16,34,2,{roof:'gable',rh:13,gc:'#b8433c',w:4});m.sign('SCHOOL OF ENGINEERING SCIENCES',0,46,.8,58,5,DARK)}},
intlhouse:{f:'s',real:[48,36],src:'map',note:'International House: two white storeys under a tiled roof',draw(m){dept(m,{n:2,st:['louvre','loggia'],name:'INTERNATIONAL HOUSE',pw:30})}},
oldlaw:{f:'s',real:[56,50],src:'map',note:'The old Law Faculty: a two-storey court in the campus house style',draw(m){dept(m,{n:2,court:1,w:36,name:'OLD LAW FACULTY',pw:28})}},
perfarts:{f:'n',real:[50,42],src:'map',note:'School of Performing Arts: low ranges round a court',draw(m){dept(m,{n:1,court:1,w:34,name:'PERFORMING ARTS',pw:28,st:'ribbon'})}},
cafeteria:{f:'n',real:[56,33],src:'photo',note:'Central Cafeteria: a white hall under a wide flat roof that leans outwards on V-shaped struts, a zigzag of dark triangular windows below it, a glazed upper floor and very broad brown steps',draw(m){const{W,D}=m,h=W/2,f=-26,y=14,t=66;m.block('plain','#d8d2c6',-h,h,f,-D,0,y,1);m.wall('glass',WHITE,-h,f,h,f,y,30,1,24);m.block('ribbon',WHITE,-h,h,f-.2,-D,y,30,1,{f:'plain'});
 // the zigzag under the roof, front and sides
 m.block('plain',WHITE,-h,h,f,-D,y+30,t-y-30,1);const n=9,q=W/n;for(let i=0;i<n;i++){const a=-h+i*q;m.face('plain','#2a2d30',[[a+2,y+32,f+.5],[a+q-2,y+32,f+.5],[a+q/2,t-2,f+.5]])}
 {const r=(o,Y)=>[[-h-o,Y,f+o],[h+o,Y,f+o],[h+o,Y,-D-o],[-h-o,Y,-D-o]],a=r(6,t),b=r(17,t+8);for(let i=0;i<4;i++){const j=(i+1)%4;m.face('plain',WHITE,[a[i],a[j],b[j],b[i]])}m.face('plain','#c98a4a',[a[3],a[2],a[1],a[0]]);m.face('flat','#ffffff',b,[[0,0],[3,0],[3,2],[0,2]])}
 for(let i=0;i<=4;i++){const x=-h+6+i*(W-12)/4;for(const s of[-1,1])m.face('plain','#f4f1e9',[[x-1.4,y,f+3],[x+1.4,y,f+3],[x+s*7+1.4,t,f+8],[x+s*7-1.4,t,f+8]])}
 for(let i=0;i<6;i++)m.box('#7a4f38',-h+8,h-8,0,y*(6-i)/6,f+i*4,f+(i+1)*4);m.entry(0,{z:f,h:36,w:26,door:'#23303a'});m.dh=34;m.sign('CENTRAL CAFETERIA',0,t+4,f+17.6,70,7,'#8a2f22')}},
legonA:{f:'s',real:[58,21],src:'photo',note:'Legon Hall Annex A: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'LEGON HALL ANNEX A',6)}},
legonB:{f:'s',real:[59,22],src:'photo',note:'Legon Hall Annex B: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'LEGON HALL ANNEX B',6)}},
legonC:{f:'e',real:[46,25],src:'photo',note:'Legon Hall Annex C: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'ANNEX C',6)}},
akuafoA:{f:'s',real:[62,22],src:'photo',note:'Akuafo Hall Annex A: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'AKUAFO HALL ANNEX A',6)}},
akuafoB:{f:'s',real:[62,22],src:'photo',note:'Akuafo Hall Annex B: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'AKUAFO HALL ANNEX B',6)}},
akuafoC:{f:'e',real:[44,21],src:'photo',note:'Akuafo Hall Annex C: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'ANNEX C',5)}},
akuafoD:{f:'w',real:[44,21],src:'photo',note:'Akuafo Hall Annex D: a tall white slab with rows of balconies and a stair tower',draw(m){annex(m,'ANNEX D',5)}},
sarbahA:{f:'s',real:[62,24],src:'photo',note:'Sarbah Hall Annex A: five storeys of white balconies over a ground floor of shops',draw(m){annex(m,'SARBAH HALL ANNEX A',5,1)}},
sarbahB:{f:'s',real:[62,24],src:'photo',note:'Sarbah Hall Annex B: five storeys of white balconies over a ground floor of shops',draw(m){annex(m,'SARBAH HALL ANNEX B',5,1)}},
sarbahC:{f:'e',real:[50,21],src:'photo',note:'Sarbah Hall Annex C: five storeys of white balconies',draw(m){annex(m,'ANNEX C',5)}},
sarbahD:{f:'w',real:[50,21],src:'photo',note:'Sarbah Hall Annex D: five storeys of white balconies',draw(m){annex(m,'ANNEX D',5)}},
valco:{f:'n',real:[80,80],src:'map',note:'Valco Trust Hostel: two long white bars side by side with a planted court between',draw(m){const{W,D}=m,h=W/2,d=62;m.solid=[];for(const f of[0,-D+d]){m.block('balcony','#f6efdf',-h,h,f,f-d,0,34,4);m.hip(-h,h,f,f-d,136,22,10);m.solid.push([-h,h,f-d,f])}m.path(-h,h,-d,-D+d);m.lawn(-h+14,h-14,-d-14,-D+d+14);m.entry(0);m.porch(-26,26,16,34,4,{roof:'flat',w:4});m.sign('VALCO TRUST HOSTEL',0,37,16.4,46,4.6,DARK)}},
banksq:{f:'s',real:[50,36],src:'photo',note:'Banking Square: a one-storey white range of bank fronts under a red roof',draw(m){const{W,D}=m,h=W/2,p=W/3;m.block('plain',WHITE,-h,h,0,-D,0,36,1);m.band(-h,h,0,-D,0,5,1.1,PLINTH);m.hip(-h,h,0,-D,36,24,11);[['ACCESS BANK','#e8762c'],['CALBANK','#d9a520'],['CBG','#2b5fa8']].forEach(([t,c],i)=>{const x=-h+p*(i+.5);m.wall('glass',WHITE,x-p/2+4,.6,x+p/2-4,.6,0,28,1,24);m.box(c,x-p/2+3,x+p/2-3,28,36,0,2.4);m.sign(t,x,32,2.8,p-12,5,'#ffffff')});m.entry(0,{door:'#23303a',h:30})}},
sports:{f:'n',real:[60,33],src:'map',note:'Sports Directorate, between the pool and the stadium: a low white building with a red roof',draw(m){dept(m,{n:1,st:'ribbon',name:'SPORTS DIRECTORATE',pw:30,rh:24})}}
};

/* ---------- placing a blueprint on the map ---------- */
// b is a map rectangle {x,y,w,h}. Gives the front width, the depth, the turn for the 3D view
// and a function from blueprint (x,z) to map (x,y)
function bpFrame(b,f){const cx=b.x+b.w/2,cy=b.y+b.h/2;
 return f==='n'?{W:b.w,D:b.h,rot:Math.PI,dx:0,dy:-1,at:(x,z)=>[cx-x,b.y-z]}:f==='e'?{W:b.h,D:b.w,rot:Math.PI/2,dx:1,dy:0,at:(x,z)=>[b.x+b.w+z,cy-x]}:
  f==='w'?{W:b.h,D:b.w,rot:-Math.PI/2,dx:-1,dy:0,at:(x,z)=>[b.x-z,cy+x]}:{W:b.w,D:b.h,rot:0,dx:0,dy:1,at:(x,z)=>[cx+x,b.y+b.h+z]}}
const bpCache={};
function blueprint(b){if(bpCache[b.k])return bpCache[b.k];const d=BLUE[b.k];if(!d)return null;const fr=bpFrame(b,d.f),m=makeModel(fr.W,fr.D);d.draw(m);m.frame=fr;m.k=b.k;return bpCache[b.k]=m}
// what stops people and cars: the whole footprint, or only the walls where a building can be walked into
function bpSolids(b,m){const fr=m.frame,rect=(x0,x1,z0,z1)=>{const p=fr.at(x0,z0),q=fr.at(x1,z1);return{x:Math.min(p[0],q[0]),y:Math.min(p[1],q[1]),w:Math.abs(p[0]-q[0]),h:Math.abs(p[1]-q[1])}};
 // a fifth figure in m.solid is how high that wall goes, so the camera can look over the low ones
 const walls=m.solid?m.solid.map(s=>Object.assign(rect(...s),s[4]!==undefined?{top:s[4]}:{})):[b],extra=[];
 for(const s of m.SOL)if(s.r){const p=fr.at(s.cx,s.cz);if(m.solid||s.cz>0)extra.push({cx:p[0],cy:p[1],r:s.r})}else extra.push(rect(s.x0,s.x1,s.z0,s.z1));
 return{walls,extra}}
