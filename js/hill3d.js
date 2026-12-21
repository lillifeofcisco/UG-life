// Legon Hill in 3D: the ground, terraces and stairs from js/hill.js, and the stone walls between levels.
// buildHillGround() is called from init3D. The gardens and fountains are in js/hill-garden3d.js.

// a patch of ground as triangles. face takes four corners anticlockwise from above (or from outside)
function groundBuilder(){const P=[],N=[],U=[];return{P,
 face(a,b,c,d,uv){const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  for(const p of[a,b,c,a,c,d]){P.push(p[0],p[1],p[2]);N.push(nx,ny,nz);if(uv==='x')U.push(p[2],p[1]);else if(uv==='z')U.push(p[0],p[1]);else U.push(p[0],-p[2])}},
 mesh(mat,k,name){const g=new T.BufferGeometry(),u=U.map(v=>v/k);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;m.castShadow=false;return m}}}
let redStoneM=null;
// the hall's walls are rough red-brown stone in uneven courses
function redStoneMat(){return redStoneM||(redStoneM=lam('#ffffff',{map:cvTex(256,256,(g,w,h)=>{const r=rngOf(23);g.fillStyle='#8d6a58';g.fillRect(0,0,w,h);const C=['#a9583c','#b8694a','#94492f','#c07a58','#a26147','#8a4a36','#b98a6c'];
  for(let y=0;y<9;y++){let x=-r()*40;const yy=y*h/9;while(x<w){const q=22+r()*34;g.fillStyle=C[Math.floor(r()*C.length)];g.beginPath();g.moveTo(x+2+r()*3,yy+2+r()*3);g.lineTo(x+q-2-r()*3,yy+1.5+r()*3);g.lineTo(x+q-1.5-r()*3,yy+h/9-2-r()*3);g.lineTo(x+1.5+r()*3,yy+h/9-1.5-r()*3);g.closePath();g.fill();x+=q}}
  speck(g,w,h,2600,['rgba(60,28,18,.25)','rgba(235,190,160,.22)','rgba(120,70,50,.3)'],2)})}))}
function buildHillGround(){const G0=HGRID,{xs,ys,nx,ny}=G0,b={grass:groundBuilder(),pave:groundBuilder(),asph:groundBuilder(),stone:groundBuilder(),step:groundBuilder(),riser:groundBuilder()};
 const cell=(i,j)=>G0.cell[j*nx+i];
 // open ground dips a little under the roads so grass never shows through the tarmac
 const top=(z,i,j)=>{const h=G0.at(z,i,j);return z||!onRoad(xs[i],ys[j],16)?h:h-3};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const z=cell(i,j);if(z&&z.t==='step')continue;const X0=xs[i],X1=xs[i+1],Y0=ys[j],Y1=ys[j+1],h00=top(z,i,j),h10=top(z,i+1,j),h11=top(z,i+1,j+1),h01=top(z,i,j+1);
  if(!z&&h00<=0&&h10<=0&&h11<=0&&h01<=0)continue;b[z?z.t:'grass'].face([X0,h01,Y1],[X1,h11,Y1],[X1,h10,Y0],[X0,h00,Y0])}
 // the rest of the hill, in bigger pieces, out past the edge of the map
 {const line=(a,c,s)=>{const n=Math.round((c-a)/s),o=[];for(let i=0;i<=n;i++)o.push(a+(c-a)*i/n);return o},bx=HBOX,far=line(-4600,bx.x0,90),n1=line(HY-HSIDE[1],bx.y0,70),s1=line(bx.y1,HY+HSIDE[1],70);
  const h=(x,y)=>landOpen(x,y)-(onRoad(x,y,16)?3:0),patch=(X,Y)=>{for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++)b.grass.face([X[i],h(X[i],Y[j+1]),Y[j+1]],[X[i+1],h(X[i+1],Y[j+1]),Y[j+1]],[X[i+1],h(X[i+1],Y[j]),Y[j]],[X[i],h(X[i],Y[j]),Y[j]])};
  patch(xs,n1);patch(xs,s1);patch(far,n1);patch(far,ys);patch(far,s1)}
 // stairs: one tread and one riser at a time
 for(const z of HZ){if(z.t!=='step')continue;const lo=Math.min(...z.h),hi=Math.max(...z.h),r=(hi-lo)/z.n,up=z.h[1]>z.h[0]?1:-1;
  for(let k=0;k<z.n;k++){const y=lo+(k+1)*r,L=(z.along?z.y1-z.y0:z.x1-z.x0)/z.n;
   if(z.along){const a=up>0?z.y0+k*L:z.y1-(k+1)*L,c=a+L;b.step.face([z.x0,y,c],[z.x1,y,c],[z.x1,y,a],[z.x0,y,a]);if(up>0)b.riser.face([z.x1,y-r,a],[z.x0,y-r,a],[z.x0,y,a],[z.x1,y,a],'z');else b.riser.face([z.x0,y-r,c],[z.x1,y-r,c],[z.x1,y,c],[z.x0,y,c],'z');
    b.step.face([z.x0,lo-2,c],[z.x0,lo-2,a],[z.x0,y,a],[z.x0,y,c],'x');b.stone.face([z.x1,lo-2,c],[z.x1,lo-2,a],[z.x1,y,a],[z.x1,y,c],'x')}
   else{const a=up>0?z.x0+k*L:z.x1-(k+1)*L,c=a+L;b.step.face([a,y,z.y1],[c,y,z.y1],[c,y,z.y0],[a,y,z.y0]);if(up>0)b.riser.face([a,y-r,z.y0],[a,y-r,z.y1],[a,y,z.y1],[a,y,z.y0],'x');else b.riser.face([c,y-r,z.y1],[c,y-r,z.y0],[c,y,z.y0],[c,y,z.y1],'x');
    for(const[q,s]of[[z.y1,1],[z.y0,-1]])b.stone.face(...(s>0?[[a,lo-2,q],[c,lo-2,q],[c,y,q],[a,y,q]]:[[c,lo-2,q],[a,lo-2,q],[a,y,q],[c,y,q]]),'z')}}}
 // walls where one level stands above the next
 for(const c of HCLIFFS){if(c.lo&&c.lo.t==='step'&&c.hi&&c.hi.t==='step')continue;const p0=[c.x0,c.a0-3,c.y0],p1=[c.x1,c.a1-3,c.y1],q1=[c.x1,c.b1,c.y1],q0=[c.x0,c.b0,c.y0];
  // seen from the low side
  const flip=c.dx?c.dx>0:c.dy<0;b.stone.face(...(flip?[p1,p0,q0,q1]:[p0,p1,q1,q0]),c.dx?'x':'z')}
 const own=(t)=>{const q=t.clone();q.needsUpdate=true;q.repeat.set(1,1);return q};
 const mats={grass:lam('#ffffff',{map:own(TX.grass)}),pave:lam('#efe6d8',{map:own(TX.pave)}),asph:lam('#ffffff',{map:own(TX.asph)}),stone:redStoneMat(),step:lam('#d6cfc6',{map:own(TX.pave)}),riser:lam('#6f655c')},size={grass:110,pave:60,asph:90,stone:46,step:60,riser:60};
 for(const k in b)scene.add(b[k].mesh(mats[k],size[k],'hill-'+k))}
