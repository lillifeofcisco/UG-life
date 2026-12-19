// The top-down view: draws the ground, roads, buildings, vehicles, people and night.

/* ---------- drawing (top view) ---------- */
const grassPat=(()=>{const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.fillStyle='#6aa84f';g.fillRect(0,0,160,160);
 for(let i=0;i<140;i++){g.fillStyle=rnd()<.5?'rgba(40,90,30,.22)':'rgba(170,210,110,.18)';g.beginPath();g.ellipse(R(0,160),R(0,160),R(2,7),R(1,3),R(0,3),0,7);g.fill()}return ctx.createPattern(c,'repeat')})();
function ellipse(x,y,a,b,rot){ctx.beginPath();ctx.ellipse(x,y,a,b,rot||0,0,Math.PI*2);ctx.fill()}
function label(t,x,y,size){ctx.font=`900 ${size||17}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(t,x,y);ctx.fillStyle='#fff';ctx.fillText(t,x,y)}
function drawZone(z){
 if(z.t==='field'){ctx.fillStyle='#7fbf5c';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.strokeRect(z.x+6,z.y+6,z.w-12,z.h-12)}
 else if(z.t==='track'){ctx.fillStyle='#b5523b';rr(z.x,z.y,z.w,z.h,z.h/2);ctx.fill();ctx.fillStyle='#4f9a3c';rr(z.x+18,z.y+18,z.w-36,z.h-36,z.h/2-18);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;rr(z.x+8,z.y+8,z.w-16,z.h-16,z.h/2-8);ctx.stroke()}
 else if(z.t==='stadium'){const X=z.x+z.w/2,Y=z.y+z.h/2;ctx.fillStyle='#b5523b';ellipse(X,Y,z.w/2,z.h/2);ctx.fillStyle='#4f9a3c';ellipse(X,Y,z.w/2-26,z.h/2-26);
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;for(const k of[9,17]){ctx.beginPath();ctx.ellipse(X,Y,z.w/2-k,z.h/2-k,0,0,7);ctx.stroke()}
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.strokeRect(X-z.w*.27,Y-z.h*.22,z.w*.54,z.h*.44);ctx.beginPath();ctx.moveTo(X,Y-z.h*.22);ctx.lineTo(X,Y+z.h*.22);ctx.stroke();ctx.beginPath();ctx.arc(X,Y,16,0,7);ctx.stroke()}
 else if(z.t==='pool'){ctx.fillStyle='#e8f1f5';ctx.fillRect(z.x-6,z.y-6,z.w+12,z.h+12);ctx.fillStyle='#3da5d9';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.fillStyle='rgba(255,255,255,.6)';for(let y=z.y+8;y<z.y+z.h;y+=10)ctx.fillRect(z.x+4,y,z.w-8,1.5)}
 else if(z.t==='market'||z.t==='yard'){ctx.fillStyle='#a8825d';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<14;i++)ellipse(z.x+((i*137)%z.w),z.y+((i*89)%z.h),14,6)}
 else if(z.t==='court'){ctx.fillStyle='#c0623b';ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(z.x+5,z.y+5,z.w-10,z.h-10);ctx.beginPath();ctx.moveTo(z.x+z.w/2,z.y+5);ctx.lineTo(z.x+z.w/2,z.y+z.h-5);ctx.stroke()}}
function drawGround(x0,y0,x1,y1){
 ctx.fillStyle=grassPat;ctx.fillRect(x0,y0,x1-x0,y1-y0);
 ctx.fillStyle='rgba(150,200,100,.35)';ellipse(HILL.x,HILL.y,HILL.r,HILL.r);
 for(const z of Z)if(z.x<x1&&z.x+z.w>x0&&z.y<y1&&z.y+z.h>y0)drawZone(z);
 ctx.lineCap='round';ctx.lineJoin='round';
 roads.forEach((r,i)=>{ctx.strokeStyle='#b9b1a1';ctx.lineWidth=r.w+16;ctx.stroke(roadPaths[i])});
 roads.forEach((r,i)=>{ctx.strokeStyle='#3b3d43';ctx.lineWidth=r.w;ctx.stroke(roadPaths[i])});
 ctx.setLineDash([28,28]);ctx.lineCap='butt';
 roads.forEach((r,i)=>{if(r.k==='st')return;ctx.strokeStyle=r.k==='hw'?'#f2f2f2':'#e9c43a';ctx.lineWidth=r.k==='hw'?5:4;ctx.stroke(roadPaths[i])});
 ctx.setLineDash([]);ctx.lineCap='butt'}
function hipRoof(b){const ins=Math.min(b.w,b.h)*.32,c=b.c;
 const q=(pts,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill()};
 const x=b.x,y=b.y,w=b.w,h=b.h,X=x+ins,Y=y+ins,X2=x+w-ins,Y2=y+h-ins;
 q([x,y,x+w,y,X2,Y,X,Y],shade(c,.12));q([x,y+h,x+w,y+h,X2,Y2,X,Y2],shade(c,-.18));q([x,y,X,Y,X,Y2,x,y+h],shade(c,-.06));q([x+w,y,X2,Y,X2,Y2,x+w,y+h],shade(c,.04));
 ctx.fillStyle=c;ctx.fillRect(X,Y,X2-X,Y2-Y)}
function drawBuilding(b){ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(b.x+9,b.y+11,b.w,b.h);
 if(b.t==='hall'&&b.w>=110&&b.h>=110){const i=Math.min(b.w,b.h)*.25;ctx.fillStyle=b.c;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle=shade(b.c,-.2);ctx.fillRect(b.x+i,b.y+i,b.w-2*i,b.h-2*i);ctx.fillStyle='#78b35a';ctx.fillRect(b.x+i+8,b.y+i+8,b.w-2*i-16,b.h-2*i-16);
  ctx.fillStyle=shade(b.c,.15);ctx.fillRect(b.x,b.y,b.w,8);ctx.fillStyle='#9aa3a8';for(let x=b.x+14;x<b.x+b.w-30;x+=30)ctx.fillRect(x,b.y+12,12,8)}
 else hipRoof(b);
 if(b.t==='lib'){ctx.fillStyle='#9fd3f0';ctx.fillRect(b.x+b.w/2-40,b.y+b.h/2-24,80,48);ctx.fillStyle='#fff';for(let x=b.x+16;x<b.x+b.w-10;x+=30)ctx.fillRect(x,b.y+b.h-6,10,12)}
 if(b.t==='canteen'){ctx.fillStyle='rgba(255,255,255,.15)';for(let x=b.x;x<b.x+b.w;x+=20)ctx.fillRect(x,b.y,10,b.h)}
 if(b.t==='clinic'){const X=b.x+b.w/2,Y=b.y+b.h/2,s=Math.min(b.w,b.h)*.3;ctx.fillStyle='#d63031';ctx.fillRect(X-s/4,Y-s,s/2,s*2);ctx.fillRect(X-s,Y-s/4,s*2,s/2)}
 if(b.t==='mosque'){ctx.fillStyle='#2e8b57';ellipse(b.x+b.w/2,b.y+b.h/2,b.w*.28,b.w*.28);ctx.fillStyle='#ddd';ellipse(b.x+6,b.y+6,5,5)}
 if(b.t==='great'){const X=b.x+b.w/2,Y=b.y+b.h/2;ctx.fillStyle='#bfb49b';ctx.fillRect(X-24,Y-24,48,48);ctx.fillStyle='#fff';ellipse(X,Y,18,18);ctx.strokeStyle='#222';ctx.lineWidth=3;
  const m=gameMin%720;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+Math.sin(m/720*6.283)*10,Y-Math.cos(m/720*6.283)*10);ctx.moveTo(X,Y);ctx.lineTo(X+Math.sin((m%60)/60*6.283)*15,Y-Math.cos((m%60)/60*6.283)*15);ctx.stroke()}
 const ly=b.t==='great'?b.y+b.h-12:b.y+b.h/2;label(b.s,b.x+b.w/2,ly,b.w<110?13:16)}
function drawTree(t){ctx.fillStyle='rgba(0,0,0,.2)';ellipse(t.cx+8,t.cy+10,t.s,t.s*.8);
 if(t.palm){ctx.fillStyle='#2f7d32';for(let i=0;i<7;i++){const a=i/7*6.283+t.h;ellipse(t.cx+Math.cos(a)*t.s*.55,t.cy+Math.sin(a)*t.s*.55,t.s*.62,t.s*.2,a)}ctx.fillStyle='#6d4c2f';ellipse(t.cx,t.cy,5,5)}
 else{ctx.fillStyle=t.h<.5?'#2e7a35':'#3b8a3a';ellipse(t.cx,t.cy,t.s,t.s);ctx.fillStyle=t.h<.5?'#3f9445':'#54a64b';ellipse(t.cx-t.s*.25,t.cy-t.s*.25,t.s*.6,t.s*.6)}}
function drawStall(s){ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(s.x+5,s.y+6,s.w,s.h);ctx.fillStyle='#7b5a3a';ctx.fillRect(s.x,s.y+s.h-8,s.w,8);
 for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#fff':s.c;ctx.beginPath();ctx.moveTo(s.x+s.w/2,s.y+s.h/2-2);ctx.arc(s.x+s.w/2,s.y+s.h/2-2,15,i/6*6.283,(i+1)/6*6.283);ctx.fill()}}
function drawVeh(v,isP){ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a);const L=v.len,Wd=v.wid;
 ctx.fillStyle='rgba(0,0,0,.28)';rr(-L/2+3,-Wd/2+5,L,Wd,5);ctx.fill();
 if(v.kind==='okada'){ctx.fillStyle='#111';ctx.fillRect(-L/2,-2.5,8,5);ctx.fillRect(L/2-8,-2.5,8,5);ctx.fillStyle=v.color;rr(-L/2+5,-Wd/2,L-10,Wd,4);ctx.fill();ctx.fillStyle='#222';ctx.fillRect(-6,-3.5,12,7);ctx.strokeStyle='#bbb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(L/2-8,-9);ctx.lineTo(L/2-8,9);ctx.stroke();
  if(isP||(v.pax&&!v.npc)){drawRider(0,isP?player.c:'#222')}if(v.pax&&!v.npc)drawRider(-9,'#ec4899');if(v.npc)drawRider(0,'#e67e22')}
 else{ctx.fillStyle=v.color;rr(-L/2,-Wd/2,L,Wd,5);ctx.fill();
  if(v.kind==='taxi'){ctx.fillStyle='#f7c600';ctx.fillRect(-L/2+1,-Wd/2,9,Wd);ctx.fillRect(L/2-10,-Wd/2,9,Wd)}
  if(v.kind==='trotro'){ctx.fillStyle=v.stripe;ctx.fillRect(-L/2,-Wd/2,L,4);ctx.fillRect(-L/2,Wd/2-4,L,4)}
  ctx.fillStyle='#1f3b52';ctx.fillRect(L/2-15,-Wd/2+3,8,Wd-6);ctx.fillRect(-L/2+3,-Wd/2+3,5,Wd-6);
  ctx.fillStyle=v.kind==='trotro'?'#dcd8ce':shade(v.color.length===7?v.color:'#888888',.12);ctx.fillRect(-L/2+9,-Wd/2+3,L-25,Wd-6);
  if(v.kind==='trotro'){ctx.strokeStyle='rgba(60,60,60,.5)';ctx.lineWidth=1;for(let x=-L/2+12;x<L/2-16;x+=6){ctx.beginPath();ctx.moveTo(x,-Wd/2+4);ctx.lineTo(x,Wd/2-4);ctx.stroke()}ctx.fillStyle='#8a5a2b';ctx.fillRect(-10,-7,16,14);
   ctx.fillStyle='#c0392b';ctx.font='900 6px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(v.slogan,-4,Wd/2-1.5)}
  if(v.kind==='taxi'){ctx.fillStyle='#f7c600';ctx.fillRect(-4,-6,8,12)}
  ctx.fillStyle='#fff6b0';ctx.fillRect(L/2-2,-Wd/2+2,2,4);ctx.fillRect(L/2-2,Wd/2-6,2,4);ctx.fillStyle='#d63031';ctx.fillRect(-L/2,-Wd/2+2,2,4);ctx.fillRect(-L/2,Wd/2-6,2,4)}
 ctx.restore()}
function drawRider(x,c){ctx.fillStyle=c;ellipse(x,0,5,7);ctx.fillStyle='#3a3a3a';ellipse(x+1,0,4.5,4.5)}
function drawPerson(p,isP){ctx.save();ctx.translate(p.x,p.y);
 if(p.state==='fallen'){ctx.rotate(p.a+1.2);ctx.fillStyle='rgba(0,0,0,.2)';ellipse(3,3,12,6);ctx.fillStyle=p.pant;ellipse(-6,0,7,4);ctx.fillStyle=p.c;ellipse(2,0,7,5);ctx.fillStyle=p.sk;ellipse(10,0,4.5,4.5);ctx.restore();
  ctx.fillStyle='#fcd116';for(let i=0;i<3;i++){const a=tNow*5+i*2.1;ellipse(p.x+Math.cos(a)*10,p.y-14+Math.sin(a)*4,2.2,2.2)}return}
 ctx.rotate(p.a);ctx.fillStyle='rgba(0,0,0,.2)';ellipse(2,3,8,9);
 const sw=Math.sin(p.step)*4;ctx.fillStyle=p.pant;ellipse(sw,-3.5,3.5,2.4);ellipse(-sw,3.5,3.5,2.4);
 if(isP){ctx.fillStyle='#2d3436';ctx.fillRect(-9,-5,5,10)}
 ctx.fillStyle=p.c;ellipse(0,0,5,8);ctx.fillStyle=p.sk;ellipse(-sw*.6,-8.5,2.4,2.4);ellipse(sw*.6,8.5,2.4,2.4);ellipse(1,0,4.5,4.5);
 ctx.fillStyle='#1a1a1a';ellipse(-.5,0,3.8,4);
 if(isP){ctx.fillStyle='#ce1126';ellipse(0,0,4.6,4.6);ctx.fillRect(2,-3,5,6)}
 ctx.restore()}
function drawBubble(o){if(!o.bub)return;ctx.font='800 12px Nunito,sans-serif';const t=o.bub.text,w=ctx.measureText(t).width+14,x=o.x-w/2,y=o.y-44;
 ctx.fillStyle='rgba(255,255,255,.95)';rr(x,y,w,22,8);ctx.fill();ctx.beginPath();ctx.moveTo(o.x-5,y+21);ctx.lineTo(o.x,y+29);ctx.lineTo(o.x+5,y+21);ctx.fill();
 ctx.fillStyle='#111';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,o.x,y+11.5)}
function marker(x,y,col,letter,pul){const r=18+Math.sin(tNow*4)*3*pul;ctx.fillStyle=col+'44';ellipse(x,y,r+12,(r+12)*.7);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,r+12,(r+12)*.7,0,0,7);ctx.stroke();
 ctx.fillStyle=col;ellipse(x,y,16,16);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.stroke();label(letter,x,y+1,15)}
function drawGate(){const g=GATE,x0=g.x-g.D/2-7,z0=g.z-g.half-g.WL-7,w=g.D+14,h=2*(g.half+g.WL)+14;ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(x0+8,z0+10,w,h);
 ctx.fillStyle='#f3efe6';ctx.fillRect(g.x-g.D/2,z0+7,g.D,h-14);ctx.fillStyle='#b5553a';ctx.fillRect(x0,z0,w,g.WL+12);ctx.fillRect(x0,z0+h-g.WL-12,w,g.WL+12);
 ctx.fillStyle='#c4613f';ctx.fillRect(x0-4,g.z-g.half-10,w+8,2*g.half+20);ctx.strokeStyle='#8f3c26';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x,z0+16);ctx.lineTo(g.x,z0+h-16);ctx.stroke();
 ctx.save();ctx.translate(g.x,g.z);ctx.rotate(-Math.PI/2);label('MAIN GATE',0,0,12);ctx.restore()}
function drawShelter(s){ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(s.x+4,s.y+5,s.w,s.h);ctx.fillStyle='#2e86c1';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle='#fff';ctx.font='900 9px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('BUS',s.x+s.w/2,s.y+s.h/2)}
function drawNote(n){if(n.t>0)return;const b=Math.sin(tNow*3+n.x)*2;ctx.fillStyle='rgba(252,209,22,.3)';ellipse(n.x,n.y,16,16);ctx.fillStyle='#2e8b57';ctx.save();ctx.translate(n.x,n.y+b);ctx.rotate(.3);ctx.fillRect(-10,-6,20,12);ctx.fillStyle='#fcd116';ctx.font='900 10px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('₵',0,1);ctx.restore()}
function drawFountain(){const{x,y,r}=FOUNT;ctx.fillStyle='#1d6fa5';ellipse(x,y,r,r);ctx.fillStyle='#bcd';ellipse(x,y,r-5,r-5);ctx.fillStyle='#4fb3e0';ellipse(x,y,r-8,r-8);ctx.fillStyle='#fff';const s=3+Math.sin(tNow*6)*1.2;ellipse(x,y,s,s)}
function drawStands(){for(let i=0;i<stands.length;i++){const s=stands[i];ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(s.x+5,s.y+6,s.w,s.h);ctx.fillStyle='#8d8f94';ctx.fillRect(s.x,s.y,s.w,s.h);
 for(let k=0;k<3;k++){ctx.fillStyle=['#ce1126','#fcd116','#006b3f'][i?2-k:k];ctx.fillRect(s.x+4,s.y+3+k*6,s.w-8,4)}}}

function darkness(){const h=(gameMin/60)%24;if(h>=7&&h<17.5)return 0;if(h>=17.5&&h<19.5)return(h-17.5)/2*.66;if(h>=19.5||h<5)return .66;return(1-(h-5)/2)*.66}
function toScreen(x,y){return{x:(x-cx)*zoom+vw/2,y:(y-cy)*zoom+vh/2}}
function drawNight(dk){const s=night.width/vw;nctx.globalCompositeOperation='source-over';nctx.clearRect(0,0,night.width,night.height);nctx.fillStyle=`rgba(8,12,42,${dk})`;nctx.fillRect(0,0,night.width,night.height);
 nctx.globalCompositeOperation='destination-out';
 const light=(wx,wy,rad,str)=>{const p=toScreen(wx,wy),r=rad*zoom;if(p.x<-r||p.y<-r||p.x>vw+r||p.y>vh+r)return;const x=p.x*s,y=p.y*s,R2=r*s;const g=nctx.createRadialGradient(x,y,0,x,y,R2);g.addColorStop(0,`rgba(0,0,0,${str})`);g.addColorStop(1,'rgba(0,0,0,0)');nctx.fillStyle=g;nctx.fillRect(x-R2,y-R2,R2*2,R2*2)};
 lamps.forEach(l=>light(l.x,l.y,150,.9));marketLights.forEach(l=>light(l.x,l.y,110,.9));
 B.forEach(b=>light(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)*.5,.35));
 light(player.x,player.y,110,.7);
 for(const v of veh){if(!v.npc&&v!==player.veh)continue;light(v.x+Math.cos(v.a)*v.len*1.4,v.y+Math.sin(v.a)*v.len*1.4,v.len*1.5,.85)}
 nctx.globalCompositeOperation='source-over';ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(night,0,0,cv.width,cv.height);
 ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(vw/2-cx*zoom),dpr*(vh/2-cy*zoom));
 ctx.globalCompositeOperation='lighter';
 for(const l of lamps){const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,40);g.addColorStop(0,`rgba(255,200,110,${dk*.6})`);g.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=g;ctx.fillRect(l.x-40,l.y-40,80,80)}
 for(const l of marketLights){ctx.fillStyle=`rgba(255,${150+(Math.round(l.x)%3)*40},80,${dk*.9})`;ellipse(l.x,l.y,4,4)}
 ctx.globalCompositeOperation='source-over'}

// a floor plan of the room you're in, for when the 3D view can't load
function drawRoom2D(){const I=IN[player.ins.t],o=I.o,z=clamp(Math.min(vw/(o.w+60),vh/(o.h+60)),.6,1.6);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#1b1712';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(dpr*z,0,0,dpr*z,dpr*(vw/2-(o.x+o.w/2)*z),dpr*(vh/2-(o.y+o.h/2)*z));
 ctx.fillStyle=I.L.floor;ctx.fillRect(o.x,o.y,o.w,o.h);
 if(I.k==='hall'){ctx.fillStyle='rgba(0,0,0,.1)';ctx.fillRect(o.x,o.y,o.w,I.L.up.y);const u=I.L.up;for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#a8937a':'#b59f84';ctx.fillRect(o.x+u.sx,o.y+u.sy0-(i+1)*(u.sy0-u.sy1)/12,u.sw,(u.sy0-u.sy1)/12)}label('Stairs up',o.x+u.sx+u.sw/2,o.y+330,12);label('Upstairs',o.x+60,o.y+180,12)}
 const KC={desk:'#8a5a36',bed:'#f5f5f4',shelf:'#94a3b8',till:'#334155',counter:'#b45309',table:'#8a5a36',books:'#7b2d26'};
 for(const s2 of I.solids){ctx.fillStyle=s2.wall?shade(I.L.wall,-.35):KC[s2.kind]||'#777';ctx.fillRect(s2.x,s2.y,s2.w,s2.h)}
 for(const d of I.doors){ctx.fillStyle=d.open>.5?'#c9b79a':'#7a4f2a';ctx.fillRect(d.x-d.w/2,d.y-4,d.w,8)}
 for(const st0 of I.seats){ctx.fillStyle='#5a3d22';ctx.fillRect(st0.x-4,st0.y-4,8,8)}
 ctx.fillStyle='#16a34a';ctx.fillRect(I.exit.x-12,o.y+o.h-8,24,8);label('Exit',I.exit.x,o.y+o.h-18,12);
 for(const q of I.people)drawPerson(q);drawPerson(player,1);
 for(const q of I.people)if(q.bub)drawBubble(q);if(player.bub)drawBubble(player);
 label(BK[player.ins.k].n,o.x+o.w/2,o.y-16,16);ctx.setTransform(dpr,0,0,dpr,0,0)}
function render(){
 if(player.ins){drawRoom2D();drawMini();hud();return}
 const o=player.veh||player;
 const base=clamp(Math.min(vw,vh)/560,.62,1.35),sp=player.veh?Math.min(Math.abs(player.veh.spd)/player.veh.max,1):0;
 zoom+=(base*(1-sp*.2)-zoom)*.05;
 const la=player.veh?player.veh.spd*.35:0,tx=o.x+(player.veh?Math.cos(player.veh.a)*la:0),ty=o.y+(player.veh?Math.sin(player.veh.a)*la:0);
 cx+=(tx-cx)*.1;cy+=(ty-cy)*.1;
 let sx=0,sy=0;if(shake>.2){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake*=.88}
 cx=clamp(cx,vw/2/zoom-200,W-vw/2/zoom+200);cy=clamp(cy,vh/2/zoom-200,H-vh/2/zoom+200);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#2b4d27';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(vw/2-cx*zoom+sx),dpr*(vh/2-cy*zoom+sy));
 const x0=cx-vw/2/zoom-60,y0=cy-vh/2/zoom-60,x1=cx+vw/2/zoom+60,y1=cy+vh/2/zoom+60;
 const vis=(x,y,m)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m;
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();drawGround(Math.max(0,x0),Math.max(0,y0),Math.min(W,x1),Math.min(H,y1));ctx.restore();
 campusDetails2D();drawFountain();drawStands();
 for(const z of Z)if(z.n&&vis(z.x+z.w/2,z.y+z.h/2,z.w))label(z.n,z.x+z.w/2,z.t==='stadium'?z.y+z.h/2+38:z.y+z.h/2,13);
 shelters.forEach(drawShelter);
 stalls.forEach(s=>{if(vis(s.x,s.y,80))drawStall(s)});
 for(const l of lamps)if(vis(l.x,l.y,20)){ctx.fillStyle='#444';ellipse(l.x,l.y,4,4);ctx.fillStyle='#ffe9a8';ellipse(l.x,l.y,2,2)}
 B.forEach(b=>{if(vis(b.x,b.y,b.w+b.h))drawBuilding(b)});
 notes.forEach(n=>{if(vis(n.x,n.y,30))drawNote(n)});
 if(!mis)for(const m of MIS)if(vis(m.at.x,m.at.y,60))marker(m.at.x,m.at.y,done.has(m.id)?'#6b7280':m.col,'!',1);
 spotIcons2D(vis);
 const tg=guideT(),gc=guideCol();
 if(tg){const b=Math.abs(Math.sin(tNow*4))*10;ctx.strokeStyle=gc;ctx.lineWidth=5;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(tg.x,tg.y,46+b*.5,32+b*.35,0,0,7);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=gc;ctx.beginPath();ctx.moveTo(tg.x,tg.y-34-b);ctx.lineTo(tg.x-13,tg.y-56-b);ctx.lineTo(tg.x+13,tg.y-56-b);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 for(const p of peds)if(!p.hidden&&vis(p.x,p.y,30))drawPerson(p);
 for(const v of veh)if(vis(v.x,v.y,60))drawVeh(v,v===player.veh);
 if(!player.veh)drawPerson(player,1);
 trees.forEach(t=>{if(vis(t.cx,t.cy,40))drawTree(t)});
 if(vis(GATE.x,GATE.z,GATE.half+GATE.WL+40))drawGate();
 const dk=darkness();if(dk>.01)drawNight(dk);
 for(const v of veh)if(!v.npc&&v.pax&&v.kind!=='okada'&&vis(v.x,v.y,60)){ctx.fillStyle='rgba(0,0,0,.7)';rr(v.x-16,v.y-v.wid-20,32,16,8);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 11px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(v.pax+' pax',v.x,v.y-v.wid-12)}
 for(const p of peds)if(!p.hidden&&p.bub&&vis(p.x,p.y,80))drawBubble(p);
 for(const p of peds){if(p.hidden||!vis(p.x,p.y,40))continue;if(p.need){const b=Math.abs(Math.sin(tNow*5))*5;ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(p.x,p.y-30-b,10,0,7);ctx.fill();label('?',p.x,p.y-29-b,15)}else if((p.named||p.lect)&&dist(p,o)<260)label(p.name,p.x,p.y-24,12);else if(p.mem&&p.mem.met&&dist(p,o)<140)label(p.name,p.x,p.y-24,11)}
 for(const v of veh)if(v.bub&&vis(v.x,v.y,80))drawBubble(v);
 if(player.bub)drawBubble(player.veh?{x:player.x,y:player.y,bub:player.bub}:player);
 if(!mis)for(const m of MIS)if(dist(o,m.at)<160)label(m.name+(done.has(m.id)?' (done)':''),m.at.x,m.at.y-36,14);
 for(const f of floats){ctx.globalAlpha=clamp(f.t,0,1);ctx.font='900 18px Nunito,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.c;ctx.fillText(f.text,f.x,f.y);ctx.globalAlpha=1}
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(tg){const p=toScreen(tg.x,tg.y),m=46;if(p.x<m||p.y<m+60||p.x>vw-m||p.y>vh-m){const a=Math.atan2(p.y-vh/2,p.x-vw/2),ex=clamp(p.x,m,vw-m),ey=clamp(p.y,m+80,vh-m-20);
  ctx.save();ctx.translate(ex,ey);ctx.rotate(a);ctx.fillStyle=gc;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(-12,-14);ctx.lineTo(-6,0);ctx.lineTo(-12,14);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.font='900 13px Nunito,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#000';const dtx=Math.round(dist(o,tg)*UNIT_M)+' m';ctx.strokeText(dtx,ex-Math.cos(a)*30,ey-Math.sin(a)*30+4);ctx.fillStyle='#fff';ctx.fillText(dtx,ex-Math.cos(a)*30,ey-Math.sin(a)*30+4)}}
 drawMini();hud()}

