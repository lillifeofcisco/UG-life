// The cars, taxis, trotros and okadas in 3D. Cars and trotros are shaped after the models
// you really see on campus. Each body is a row of cross-sections from the back bumper to the
// front one, so bonnets slope, boots step down and roofs taper like the real thing.

// Real sizes (length x width x height, mm) the shapes are drawn from. Every car keeps the game's
// footprint for its kind (VK in vehicles.js), so only the look differs, not the driving.
//   body:  [x, height of the panel line, half width], x from -.5 (back) to .5 (front) of the length
//   glass: [back window foot, roof back, roof front, windscreen foot] as x and the heights of foot and roof
const CAR_SHAPES={
 vitz:{mm:[3750,1695,1520],body:[[-.5,8.6,.43],[-.485,12.6,.46],[-.38,13.2,.49],[-.1,12.8,.5],[.2,12.4,.5],[.32,11.5,.49],[.43,10,.46],[.48,8.4,.41],[.5,7,.35]],glass:[-.468,-.37,.0,.262],h:[13,20.8],wheel:4.7,axle:[-.315,.33],post:[-.23,-.02],lamp:'tall',tail:'high'},
 corolla:{mm:[4540,1760,1470],body:[[-.5,8,.42],[-.488,12.2,.45],[-.36,12.7,.48],[-.1,12.2,.5],[.18,11.8,.5],[.3,11.2,.49],[.42,10,.46],[.48,8.4,.42],[.5,7,.36]],glass:[-.345,-.2,.03,.225],h:[12.4,18.6],wheel:4.5,axle:[-.29,.325],post:[-.19,.005],lamp:'wide',tail:'low'},
 rav4:{mm:[4310,1815,1685],body:[[-.5,9.4,.44],[-.49,14.4,.47],[-.36,15,.49],[-.1,14.6,.5],[.18,14.2,.5],[.3,13.6,.49],[.42,12.4,.47],[.48,10.4,.43],[.5,8.6,.38]],glass:[-.475,-.42,.0,.215],h:[14.8,22.6],wheel:5.6,axle:[-.3,.325],post:[-.25,-.03],lamp:'wide',tail:'high',clad:1,spare:1},
 astra:{mm:[4110,1709,1425],body:[[-.5,8.2,.42],[-.49,11.8,.45],[-.4,12.5,.48],[-.1,12,.5],[.18,11.7,.5],[.3,11.1,.49],[.42,10,.46],[.485,8.6,.42],[.5,7,.37]],glass:[-.455,-.27,.02,.22],h:[12.2,18.6],wheel:4.5,axle:[-.3,.315],post:[-.2,.0],lamp:'low',tail:'low'},
 picanto:{mm:[3495,1495,1480],body:[[-.5,8.4,.41],[-.49,12.8,.44],[-.38,13.3,.47],[-.1,12.9,.48],[.22,12.6,.48],[.34,11.8,.47],[.44,10.2,.44],[.485,8.4,.4],[.5,7,.35]],glass:[-.475,-.4,.03,.29],h:[13.2,21.2],wheel:4.4,axle:[-.335,.35],post:[-.24,.0],lamp:'tall',tail:'high'}
};
const VAN_SHAPES={
 sprinter:{mm:[5640,1933,2400],body:[[-.5,27.6,.46],[-.485,28.4,.475],[-.1,28.8,.48],[.2,28.6,.475],[.27,27.2,.47],[.385,16.2,.48],[.455,13.4,.46],[.49,10.6,.43],[.5,8,.4]],screen:[.385,16.4,.272,26.6],front:'slope'},
 '207':{mm:[4800,1980,2300],body:[[-.5,25.4,.47],[-.49,26.2,.485],[-.1,26.6,.49],[.3,26.4,.485],[.345,25.2,.48],[.42,16.4,.485],[.475,14.6,.47],[.495,12.4,.46],[.5,8,.45]],screen:[.42,16.6,.347,24.6],front:'flat',cap:1}
};
const TAXI_YELLOW='#f5a81c',LAMP='#fff6d2',REAR='#d8261f',GLASS='#16232d',RUBBER='#17181a';

function mkVeh(v){const g=new T.Group(),L=v.len,Wd=v.wid,Pp={paint:[],glass:[],matte:[],light:[]},c=v.color;
 const bx=(k,col,w,h,d,x,y,z,rx,ry,rz)=>Pp[k].push(part(G3.box,col,x,y,z,rx,ry,rz,w,h,d));
 // flat faces given by their corners, anticlockwise from outside
 const skin=(k,list)=>{const p=[],n=[],q=[];for(const[col,P]of list){const a=LIN(col),u=[0,1,2].map(i=>P[1][i]-P[0][i]),w=[0,1,2].map(i=>P[2][i]-P[0][i]),N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...N)||1;
   for(let i=1;i<P.length-1;i++)for(const j of[0,i,i+1]){p.push(...P[j]);n.push(N[0]/l,N[1]/l,N[2]/l);q.push(a.r,a.g,a.b)}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(q,3));Pp[k].push(o)};
 // the same face on both sides of the car. P is given for the right side (z positive)
 const both=(k,col,P)=>skin(k,[[col,P],[col,P.map(q=>[q[0],q[1],-q[2]]).reverse()]]);
 const wheel=(x,z,r,wd)=>{const s=z>0?1:-1;Pp.matte.push(part(G3.cyl,RUBBER,x,r,z,Math.PI/2,0,0,r,wd,r));Pp.paint.push(part(G3.cyl,'#b9bdc3',x,r,z+s*wd*.45,Math.PI/2,0,0,r*.64,wd*.14,r*.64));
  for(let i=0;i<5;i++){const a=i*1.2566+.3;Pp.matte.push(part(G3.box,'#3a3d42',x+Math.cos(a)*r*.36,r+Math.sin(a)*r*.36,z+s*wd*.53,0,0,a,r*.4,r*.1,.2))}Pp.paint.push(part(G3.cyl,'#e2e4e7',x,r,z+s*wd*.54,Math.PI/2,0,0,r*.15,.3,r*.15))};
 // body shell from cross-sections: sill, waist, shoulder and top edge on each side
 const shell=(S,y0,shoulder,tint)=>{const sec=S.map(([x,y,h])=>{const w=h*Wd;return[[x*L,y0,w*.86],[x*L,y0+1.4,w*.98],[x*L,y0+(y-y0)*.52,w],[x*L,y-shoulder,w*.965],[x*L,y,w*.86]]}),F=[];
  for(let i=0;i<sec.length-1;i++){const a=sec[i],b=sec[i+1],xm=(S[i][0]+S[i+1][0])/2;
   for(let k=0;k<4;k++){const col=tint(xm,k),P=[a[k],b[k],b[k+1],a[k+1]];F.push([col,P],[col,P.map(q=>[q[0],q[1],-q[2]]).reverse()])}
   const col=tint(xm,4);F.push([col,[a[4],b[4],[b[4][0],b[4][1],-b[4][2]],[a[4][0],a[4][1],-a[4][2]]]])}
  const cap=(s,flip)=>{const P=[...s,...s.slice().reverse().map(q=>[q[0],q[1],-q[2]])];F.push([tint(flip?-.5:.5,5),flip?P.slice().reverse():P])};cap(sec[sec.length-1],false);cap(sec[0],true);
  // the front cap runs from the right sill up and over to the left one
  skin('paint',F);return sec};
 // a lamp that lies flush on the shell, wrapped round the corner. x0..x1 along the body, t0..t1 up the
 // side: 0 sill, 1, 2 waist, 3 shoulder, 4 top edge, then 4 to 5 across the top to the centre line
 const lampOn=(sec,S,col,x0,x1,t0,t1)=>{const out=x0>0?1:-1,at=(x,t)=>{let i=0;while(i<S.length-2&&S[i+1][0]<x)i++;const f=(x-S[i][0])/(S[i+1][0]-S[i][0]),A=sec[i],B=sec[i+1],mix=(P,Q,h)=>P.map((q,j)=>q+(Q[j]-q)*h),
    row=[0,1,2,3,4].map(j=>mix(A[j],B[j],f));row.push([row[4][0],row[4][1],0]);const j=Math.min(4,Math.floor(t)),q=mix(row[j],row[j+1],t-j);return[q[0]+out*.16,q[1]+(t>3?.12:0),q[2]+(t<4.01?.14:0)]};
   const cuts=(a,b,more)=>[a,...more.filter(q=>q>a+1e-4&&q<b-1e-4),b],X=cuts(x0,x1,S.map(q=>q[0])),Y=cuts(t0,t1,[1,2,3,4]);for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length-1;j++)both('light',col,[at(X[i],Y[j]),at(X[i+1],Y[j]),at(X[i+1],Y[j+1]),at(X[i],Y[j+1])])};
 const plate=(x,y)=>{const biz=v.kind!=='car',n=((veh.indexOf(v)+3)*7919)%9000+1000,t=cvTex(128,32,(q,w,h)=>{q.fillStyle=biz?'#f2c21a':'#f7f7f4';q.fillRect(0,0,w,h);q.strokeStyle='#111';q.lineWidth=3;q.strokeRect(2,2,w-4,h-4);q.fillStyle='#111';q.font='900 20px Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('GR '+n+'-'+(10+n%16),w/2,h/2+1)});
  const m=new T.MeshLambertMaterial({map:t});for(const s of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(7.6,1.9),m);o.rotation.y=s*Math.PI/2;o.position.set(s*x,y,0);g.add(o)}};

 if(v.kind==='okada'){for(const sx of[1,-1]){Pp.matte.push(part(G3.torus,'#141414',sx*(L/2-5),5.5,0));bx('paint','#bbbbbb',2.4,2.4,2.4,sx*(L/2-5),5.5,0)}
  bx('paint',c,L*.34,4.5,5,1.5,12.5,0);bx('matte','#1a1a1a',L*.4,2.2,5.6,-L*.16,13.6,0);bx('matte','#4d5055',8,6,5,0,8,0);bx('paint',c,8,1.4,4,-L/2+5,10.6,0);
  Pp.paint.push(part(G3.cyl,'#cfd2d6',-L*.18,6.5,-3.4,0,0,Math.PI/2,1.1,L*.42,1.1));
  for(const sz of[2.2,-2.2])bx('paint','#8a8d92',1.1,12,1.1,L/2-6.5,10.5,sz,0,0,-.35);bx('matte','#222',1.2,1.2,15,L/2-8.5,17.5,0);bx('light','#fff6c8',1.2,2.8,2.8,L/2-4.6,14.5,0);bx('light','#e0322b',.8,1.4,2.6,-L/2+3.6,12,0);
  const rider=[part(G3.box,v.npc?'#e67e22':'#222222',-1,22,0,0,0,-.15,5,12,8),part(G3.sph,'#5b3a26',0,31,0,0,0,0,3.6,4,3.6),part(G3.sph,v.npc?'#c0392b':'#1f3b52',.2,32,0,0,0,0,4.3,3.8,4.3),
   part(G3.box,'#5b3a26',4,22,4.6,0,0,1.25,2,10,2),part(G3.box,'#5b3a26',4,22,-4.6,0,0,1.25,2,10,2),part(G3.box,'#1f2a44',1,14,3,0,0,1.4,3,11,3),part(G3.box,'#1f2a44',1,14,-3,0,0,1.4,3,11,3)];
  const r=new T.Mesh(merge(rider),vMats.matte);r.castShadow=true;g.add(r);g.userData.rider=r;
  const pass=new T.Mesh(merge([part(G3.box,'#ec4899',-9,21,0,0,0,0,4.6,11,7.5),part(G3.sph,'#4a2e1e',-9,30.5,0,0,0,0,3.6,4,3.6),part(G3.sph,'#111',-9.3,31.4,0,0,0,0,3.8,3.4,3.8),part(G3.box,'#1f2a44',-6,14,2.8,0,0,1.4,3,10,3),part(G3.box,'#1f2a44',-6,14,-2.8,0,0,1.4,3,10,3)]),vMats.matte);
  pass.castShadow=true;g.add(pass);g.userData.pass=pass}

 else if(v.kind==='trotro'){const M=VAN_SHAPES[v.model]||VAN_SHAPES.sprinter,y0=4,hw=Wd*.485,top=M.body[2][1];
  const sec=shell(M.body,y0,1.6,()=>c);
  // windscreen, then the side windows with a post between each
  const[sx,sy,rx,ry]=M.screen,z0=Wd*.42,z1=Wd*.4;skin('glass',[[GLASS,[[sx*L+.35,sy,z0],[sx*L+.35,sy,-z0],[rx*L+.35,ry,-z1],[rx*L+.35,ry,z1]]]]);
  bx('matte',RUBBER,.4,.5,Wd*.36,(sx*L+rx*L)/2-1.6,sy+1.5,2,0,.3,0);
  const wy0=sy-.4,wy1=Math.min(ry,top-3.4),fx=(sx+rx)/2*L-1.2,side=(a,b,s)=>{const P=[[a,wy0,s*(hw+.15)],[b,wy0,s*(hw+.15)],[b,wy1,s*(hw-.1)],[a,wy1,s*(hw-.1)]];skin('glass',[[GLASS,s>0?P:P.slice().reverse()]])};
  for(const s of[1,-1]){const P=[[.215*L,wy0,s*(hw+.2)],[fx+1.8,wy0,s*(hw+.2)],[rx*L-1.4,wy1,s*(hw-.05)],[.215*L,wy1,s*(hw-.05)]];skin('glass',[[GLASS,s>0?P:P.slice().reverse()]]);for(let i=0;i<4;i++)side((-.455+i*.165)*L,(-.455+i*.165+.145)*L,s);
   // door lines and handles; passengers get in on the right
   bx('matte','#2a2c30',.35,wy0-y0+8,.25,.205*L,(wy0+y0)/2+3,s*(hw+.12));bx('matte','#2a2c30',2.2,.7,.4,.24*L,wy0-2.2,s*(hw+.35));bx('matte',RUBBER,3.4,4.6,1.6,sx*L-.6,sy+2.8,s*(hw+2));bx('matte','#2a2c30',2,.5,1.8,sx*L-1,sy+1,s*(hw+.8));
   bx('matte','#33363b',L*.86,2.4,.5,-.04*L,y0+1.6,s*(hw+.1))}
  bx('matte','#2a2c30',L*.46,.45,.4,-.03*L,wy0-2.6,hw+.25);bx('matte','#2a2c30',.35,wy0-y0+8,.25,.04*L,(wy0+y0)/2+3,hw+.12);bx('matte','#2a2c30',2.4,.7,.5,.165*L,wy0-2.4,hw+.35);
  bx('paint',v.stripe,L*.68,1.3,Wd*.972+.5,-.14*L,wy0-4.4,0);
  // nose: bumper, grille and lamps
  bx('matte','#26282c',2.4,3.6,Wd*.9,L/2-.3,5.6,0);bx('matte','#26282c',2.4,3.6,Wd*.95,-L/2+.3,5.6,0);
  if(M.front==='flat'){bx('matte','#1c1d20',.8,3.8,Wd*.86,L/2-.1,11,0);for(const s of[1,-1]){Pp.light.push(part(G3.cyl,LAMP,L/2+.35,11,s*Wd*.33,0,0,Math.PI/2,1.75,.7,1.75));bx('light','#f39a1e',.6,1.4,1.6,L/2+.3,8,s*Wd*.36)}}
  else{bx('matte','#1c1d20',1.2,2.8,Wd*.36,L/2-.7,10.6,0,0,0,.2);lampOn(sec,M.body,LAMP,.442,.4995,2.45,4.42)}
  Pp.paint.push(part(G3.torus,'#d5d8dc',L/2+.35,11.2,0,0,Math.PI/2,0,.3,.3,.3));bx('paint','#d5d8dc',.4,1.3,.3,L/2+.4,11.8,0);bx('paint','#d5d8dc',.4,1.2,.3,L/2+.4,10.8,.6,.9);bx('paint','#d5d8dc',.4,1.2,.3,L/2+.4,10.8,-.6,-.9);
  // back doors: two windows, lamps down the corners, and the owner's saying across the top
  for(const s of[1,-1]){bx('glass',GLASS,.4,7.4,Wd*.32,-L/2-.1,wy0+3.6,s*Wd*.19);bx('light',REAR,.7,4.6,1.7,-L/2-.15,11.6,s*Wd*.4);bx('light','#f39a1e',.72,1.4,1.7,-L/2-.15,15,s*Wd*.4)}bx('matte','#2a2c30',.3,18,.3,-L/2-.2,15.5,0);bx('matte','#2a2c30',.8,.8,2.4,-L/2-.4,13,1.8);
  if(M.cap)bx('paint',shade(c,.06),L*.7,2.2,Wd*.74,-.08*L,top+.9,0);
  // roof rack with a load
  const ry2=top+(M.cap?2.6:.6);for(const s of[1,-1]){bx('matte','#3a3a3a',L*.6,.5,.5,-.1*L,ry2+2,s*Wd*.36);for(let i=0;i<4;i++)bx('matte','#3a3a3a',.5,2,.5,(-.38+i*.18)*L,ry2+1,s*Wd*.36)}for(let i=0;i<5;i++)bx('matte','#3a3a3a',.5,.5,Wd*.72,(-.39+i*.145)*L,ry2+1.6,0);
  bx('matte','#6d4c2f',10,4.5,8,-L*.26,ry2+4,3);bx('matte','#2d5d8a',8,4,9,-L*.06,ry2+3.8,-3);bx('matte','#d8c08a',7,3.4,6.5,-L*.15,ry2+3.4,-4.5);
  for(const[a,s]of[[.32,1],[.32,-1],[-.29,1],[-.29,-1]]){Pp.matte.push(part(G3.cyl,'#1d1e21',a*L,5.6,s*(hw-.1),Math.PI/2,0,0,6.4,.8,6.4));wheel(a*L,s*(Wd/2-1.7),5.4,3.4)}
  const sl=v.slogan||'GOD DEY',t=cvTex(256,48,(q,w,h)=>{q.fillStyle=c;q.fillRect(0,0,w,h);q.fillStyle=c==='#f4f1ea'?'#b8231a':'#ffffff';q.font='900 27px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(sl,w/2,h/2+1,244)}),back=new T.Mesh(new T.PlaneGeometry(Wd*.8,Wd*.15),new T.MeshLambertMaterial({map:t}));back.rotation.y=-Math.PI/2;back.position.set(-L/2-.3,wy0+9.6,0);g.add(back);
  plate(L/2+1.05,6)}

 else{const M=CAR_SHAPES[v.model]||CAR_SHAPES.vitz,y0=M.clad?4.6:3.4,taxi=v.kind==='taxi',[gb,rb,rf,gf]=M.glass,[foot,roof]=M.h,hw=Wd*.5,k=M.body[3][2]*2,zf=Wd*.43*k,zr=Wd*.345*k,[ar,af]=M.axle;
  // Ghana taxis: only the wings at the four corners are orange-yellow, the rest keeps the car's own colour
  const wing=x=>taxi&&((x>af-.12&&x<.47)||(x<ar+.09&&x>-.496));
  const sec=shell(M.body,y0,1.3,(x,i)=>i<4&&wing(x)?TAXI_YELLOW:M.clad&&i<1?'#2a2c30':c);
  // cabin: glass all round, painted roof and posts
  const G=(x,y,z)=>[x*L,y,z];
  skin('glass',[[GLASS,[G(gf,foot-.9,zf),G(gf,foot-.9,-zf),G(rf,roof-.5,-zr),G(rf,roof-.5,zr)]],[GLASS,[G(gb,foot-.2,-zf),G(gb,foot-.2,zf),G(rb,roof-.5,zr),G(rb,roof-.5,-zr)]]]);
  both('glass',GLASS,[G(gb,foot-.4,zf),G(gf,foot-.9,zf),G(rf,roof-.5,zr),G(rb,roof-.5,zr)]);
  skin('paint',[[c,[G(rb-.012,roof-.5,zr+.35),G(rf+.012,roof-.5,zr+.35),G(rf-.03,roof+.6,zr*.8),G(rb+.03,roof+.6,zr*.8)]],[c,[G(rf+.012,roof-.5,-zr-.35),G(rb-.012,roof-.5,-zr-.35),G(rb+.03,roof+.6,-zr*.8),G(rf-.03,roof+.6,-zr*.8)]],
   [c,[G(rf+.012,roof-.5,zr+.35),G(rf+.012,roof-.5,-zr-.35),G(rf-.03,roof+.6,-zr*.8),G(rf-.03,roof+.6,zr*.8)]],[c,[G(rb-.012,roof-.5,-zr-.35),G(rb-.012,roof-.5,zr+.35),G(rb+.03,roof+.6,zr*.8),G(rb+.03,roof+.6,-zr*.8)]],
   [c,[G(rb+.03,roof+.6,zr*.8),G(rf-.03,roof+.6,zr*.8),G(rf-.03,roof+.6,-zr*.8),G(rb+.03,roof+.6,-zr*.8)]]]);
  const post=(a,b,w,col)=>both('paint',col||c,[G(a,foot-.5,zf+.12),G(a+w,foot-.5,zf+.12),G(b+w,roof-.4,zr+.12),G(b,roof-.4,zr+.12)]);
  post(gf-.03,rf-.012,.03);post(gb,rb,.07);post(M.post[1],M.post[1]-.01,.028,'#1c1e21');if(v.model!=='corolla')post(M.post[0],M.post[0]+.012,.022,'#1c1e21');
  skin('paint',[1,-1].map(s=>{const P=[G(gf+.002,foot-.9,s*zf),G(gf+.002,foot-.9,s*(zf-1.1)),G(rf+.004,roof-.5,s*(zr-1)),G(rf+.004,roof-.5,s*zr)];return[c,s>0?P:P.slice().reverse()]}));
  // door shut lines, handles, mirrors, a rubbing strip
  for(const s of[1,-1]){for(const x of[M.post[0]-.02,M.post[1]+.012,gf-.055])bx('matte','#1c1e21',.3,foot-y0-2.2,.2,x*L,(foot+y0)/2-.4,s*(hw*k-.02));for(const x of[M.post[1]-.05,gf-.24])bx('paint',M.clad?'#2a2c30':shade(c,-.12),2.2,.6,.5,x*L,foot-2.4,s*(hw*k-.05));
   bx('paint',c,1.8,2,1.9,(gf-.045)*L,foot+.7,s*(hw*k+1));bx('matte','#1c1e21',(af-ar)*L-10,M.clad?1.8:.8,.4,(af+ar)/2*L,y0+(M.clad?1:2.2),s*(hw*k-.05))}
  // face: bumper, grille, badge, lamps
  const nose=M.body[M.body.length-3],yl=(nose[1]+7.2)/2;bx('matte','#1b1c1f',.9,1.5,Wd*.52,L/2+.05,5.2,0);bx('matte','#16171a',1.2,1.7,Wd*(M.lamp==='wide'?.4:.3),L*.489,yl+.5,0,0,0,.35);bx('paint','#d5d8dc',.5,.8,1.5,L*.5,yl+.7,0,0,0,.3);if(M.clad||v.model==='astra')bx('matte','#2a2c30',2,2.4,Wd*.9,L/2-1,5.4,0);
  const[hx,ht0,ht1]={tall:[.428,2.5,4.4],wide:[.448,2.6,4.5],low:[.455,2.8,4.5]}[M.lamp];lampOn(sec,M.body,LAMP,hx,.4995,ht0,ht1);
  for(const s of[1,-1]){bx('light','#f39a1e',.5,.8,1.4,L*.5+.1,5.8,s*Wd*.29);
   if(M.tail==='high')bx('light',REAR,.6,M.clad?5.4:4,1.7,-L*.5-.1,(M.clad?14:11.8)-2.2,s*Wd*.385);else bx('light',REAR,.6,2.2,Wd*.17,-L*.5-.1,8.6,s*Wd*.31)}
  lampOn(sec,M.body,REAR,-.4995,M.tail==='high'?-.478:-.46,2.2,3.6);
  bx('matte','#1b1c1f',1,1.6,Wd*.8,-L/2+.1,5,0);if(M.tail==='low')bx('paint',shade(c,-.14),.3,.4,Wd*.8,-L/2+.2,7.6,0);bx('matte',RUBBER,.35,.45,Wd*.3,(gf-.02)*L+.4,foot-.1,1.5,0,.25,0);
  if(M.spare){Pp.matte.push(part(G3.cyl,RUBBER,-L/2-.9,11.5,0,0,0,Math.PI/2,4.2,2,4.2));Pp.paint.push(part(G3.cyl,c,-L/2-2,11.5,0,0,0,Math.PI/2,3.4,.4,3.4));for(const s of[1,-1])bx('matte','#2a2c30',(rf-rb)*L-1,.6,.6,(rf+rb)/2*L,roof+1.2,s*zr*.86)}
  if(taxi){bx('light','#ffd23f',3.4,2.2,9,(rf+rb)/2*L+2,roof+1.8,0);const t=cvTex(128,32,(q,w,h)=>{q.fillStyle='#ffd23f';q.fillRect(0,0,w,h);q.fillStyle='#111';q.font='900 26px Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('TAXI',w/2,h/2+1)}),m=new T.MeshBasicMaterial({map:t});for(const s of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(8.6,2),m);o.rotation.y=s*Math.PI/2;o.position.set((rf+rb)/2*L+2+s*1.75,roof+1.8,0);g.add(o)}}
  for(const a of[af,ar])for(const s of[1,-1]){Pp.matte.push(part(G3.cyl,'#1b1c1f',a*L,M.wheel+.3,s*(hw*k-.35),Math.PI/2,0,0,M.wheel+.9,.9,M.wheel+.9));wheel(a*L,s*(hw*k-1.35),M.wheel,3)}
  plate(L/2+(M.spare?.6:.6),M.spare?7:6.6)}
 for(const q in Pp)if(Pp[q].length){const m=new T.Mesh(merge(Pp[q]),vMats[q]);m.castShadow=q!=='light';m.receiveShadow=q!=='light';g.add(m)}
 // number plates and TAXI boards, which nobody can read from afar
 g.userData.small=g.children.filter(o=>o.isMesh&&o.material.map);
 scene.add(g);return g}
