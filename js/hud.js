// The minimap, the full campus map and the on-screen info (clock, prompts, speed).

/* ---------- maps ---------- */
const MS=.1,mapC=document.createElement('canvas');mapC.width=(W-WX)*MS;mapC.height=H*MS;
{const g=mapC.getContext('2d');g.fillStyle='#6aa84f';g.fillRect(0,0,mapC.width,mapC.height);g.scale(MS,MS);g.translate(-WX,0);
 drawHill2D(g);
 const zc={field:'#86c562',track:'#2f74c0',stadium:'#b9b6ae',pool:'#3da5d9',market:'#bfae9d',yard:'#a8825d',court:'#c0623b',hard:'#3d78bd',garden:'#86c562'};for(const z of Z){g.fillStyle=zc[z.t];if(z.t==='stadium'){g.beginPath();g.ellipse(z.x+z.w/2,z.y+z.h/2,z.w/2,z.h/2,0,0,7);g.fill();for(const[q,k]of[[BOWL.deep,'#2f74c0'],[BOWL.deep+BOWL.track,'#4f9a3c']]){g.fillStyle=k;g.beginPath();g.ellipse(z.x+z.w/2,z.y+z.h/2,z.w/2-q,z.h/2-q,0,0,7);g.fill()}}else g.fillRect(z.x,z.y,z.w,z.h)}
 g.fillStyle='#2e6b30';trees.forEach(t=>{g.beginPath();g.arc(t.cx,t.cy,t.s,0,7);g.fill()});
 g.lineCap='round';g.lineJoin='round';roads.forEach((r,i)=>{g.strokeStyle=r.k==='hw'?'#6d6f75':'#3b3d43';g.lineWidth=r.w+(r.k==='st'?20:30);g.stroke(roadPaths[i])});
 drawRoadArt2D(g);drawSport2D(g);
 B.forEach(b=>drawPlan(g,b));g.fillStyle='#7b5a3a';stalls.forEach(s=>g.fillRect(s.x,s.y,s.w,s.h))}
const mini=$('mini'),mctx=mini.getContext('2d');
function sizeMini(){const s=mini.clientWidth||136;mini.width=s*dpr;mini.height=s*dpr}
function mDot(g,x,y,r,col,str){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();if(str){g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}}
function drawArrow(g,x,y,a,s){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff';g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(s,0);g.lineTo(-s*.7,-s*.7);g.lineTo(-s*.3,0);g.lineTo(-s*.7,s*.7);g.closePath();g.fill();g.stroke();g.restore()}
function headA(){return player.veh?player.veh.a+(view==='fp'?look.yaw:0):player.ins?-Math.PI/2:player.a}
function drawMini(){const S2=mini.width/dpr,h=S2/2,o=player.ins?{x:player.ins.door.ox,y:player.ins.door.oy}:(player.veh||player);mctx.setTransform(dpr,0,0,dpr,0,0);mctx.fillStyle='#2b4d27';mctx.fillRect(0,0,S2,S2);
 mctx.drawImage(mapC,h-(o.x-WX)*MS,h-o.y*MS);
 const pt=(x,y)=>({x:clamp(h+(x-o.x)*MS,6,S2-6),y:clamp(h+(y-o.y)*MS,6,S2-6)});
 if(!mis)MIS.forEach(m=>{const p=pt(m.at.x,m.at.y);mDot(mctx,p.x,p.y,5,done.has(m.id)?'#6b7280':m.col,1)});
 for(const p of peds)if(p.need&&!p.hidden){const q=pt(p.x,p.y);mDot(mctx,q.x,q.y,3.5,'#facc15',0)}
 const tg=guideT();if(tg){const p=pt(tg.x,tg.y);mDot(mctx,p.x,p.y,6.5,guideCol(),1)}
 buyers().forEach(b=>{const p=pt(b.x,b.y);mDot(mctx,p.x,p.y,3.5,'#22c55e',0)});
 secMini(mctx,pt,o);
 drawArrow(mctx,h,h,headA(),7)}
const bigC=$('bigC'),bctx=bigC.getContext('2d');
const MAPLBL=['commonwealth','greatHall','registry','volta','balme','jqb','legon','akuafo','sarbah','jubilee','ish','nblock','ugbs','ugbsgrad','stats','law','econ','pent','evandy','bani','au','mall','hospital','police','bush','ias','basic','mosque','nb','physics','chemistry','botany','zoology','engsci','cafeteria','waccbip','valco','oldlaw','perfarts'];
const DIASPORA=['aka','sey','kwapong','limann'];
function toggleMap(){bigOpen=!bigOpen;$('bigmap').classList.toggle('show',bigOpen);$('mapX').style.display=bigOpen?'block':'none';if(bigOpen)drawBig()}
function drawBig(){const s=Math.min((vw-24)/mapC.width,(vh-80)/mapC.height);const w=mapC.width*s,h=mapC.height*s;bigC.width=w*dpr;bigC.height=h*dpr;bigC.style.width=w+'px';bigC.style.height=h+'px';
 const g=bctx;g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=true;g.drawImage(mapC,0,0,w,h);const k=MS*s;
 g.font=`900 ${clamp(9*s/1.2,8,13)}px Nunito,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 const lb=(t,x,y)=>{const e=g.measureText(t).width/2+4;x=clamp(x,e,w-e);/* names near the edge stay on the map */g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y)};
 for(const key of MAPLBL){const b=BK[key];lb(b.s,(b.x+b.w/2-WX)*k,(b.y+b.h/2)*k)}
 // the Diaspora halls stand close together, so their short names take turns high and low
 DIASPORA.forEach((key,i)=>{const b=BK[key];lb(b.s.replace(' Hall',''),(b.x+b.w/2-WX)*k,(b.y+b.h*(i%2?.8:.2))*k)});{const a=BK[DIASPORA[0]],b=BK[DIASPORA[3]];lb('Diaspora Halls',((a.x+b.x+b.w)/2-WX)*k,(b.y+b.h)*k+9)}
 for(const z of Z)if(z.n&&z.k!=='quad')lb(z.n,(z.x+z.w/2-WX)*k,(z.y+z.h/2)*k);
 lb('South Gate',(GATE.x-WX)*k,GATE.z*k-12);lb('West Gate',(WESTGATE.x-WX)*k,WESTGATE.z*k-12);
 lb('Main Gate',(P.gate.x-WX)*k,P.gate.y*k-12);g.fillStyle='#fcd116';lb('N4',(mx(1372)-WX)*k,my(1000)*k);
 if(!mis)MIS.forEach(m=>mDot(g,(m.at.x-WX)*k,m.at.y*k,6,done.has(m.id)?'#6b7280':m.col,1));
 g.font='14px sans-serif';for(const s of allSpots()){if(s.kind==='sleep'&&s.k!=='commonwealth')continue;g.fillText(KIND_ICON[s.kind]||'',(s.x-WX)*k,s.y*k-14)}
 g.font=`900 ${clamp(9*s/1.2,8,13)}px Nunito,sans-serif`;for(const p of peds)if(p.need&&!p.hidden)mDot(g,(p.x-WX)*k,p.y*k,5,'#facc15',1);
 const tg=guideT();if(tg)mDot(g,(tg.x-WX)*k,tg.y*k,8,guideCol(),1);
 const o=player.veh||player;drawArrow(g,(o.x-WX)*k,o.y*k,headA(),9)}

/* ---------- hud ---------- */
let lastPrompt='',lastClock='',lastObj='',lastTm='';
function hud(){const c=clockText();if(c!==lastClock){$('clock').textContent=c;lastClock=c}
 if(mode!=='play'){return}
 studentHud();let pr='';const it=player.veh?null:interactNow(),v=player.veh||player.ins?null:nearVeh(),m=player.ins?null:nearMission(),sl=m||player.ins?null:buyerNear(),spt=m||sl||player.ins?null:nearSpot(),tp=sl?{p:sl,label:'Sell data to '+(sl.mem.met?sl.name:'a student')}:m||spt||player.ins?null:talkPed();
 const useV=v&&(!it||dist(player,v)<40);
 if(touchUI){fightBtns();const b=$('bEnter');b.textContent=player.veh?'GET OUT':useV?'GET IN':it?it.b:'USE';b.style.visibility=(player.veh||v||it)?'visible':'hidden';$('bAct').style.visibility=m||spt||tp?'visible':'hidden';$('bAct').textContent=m?'START':sl?'SELL':spt?'USE':'TALK';$('bRun').textContent=player.veh?'BRAKE':player.sw?'FAST':'RUN';
  if(m)pr='Tap START: '+m.name;else if(spt)pr='Tap USE: '+spt.label;else if(tp)pr='Tap '+(sl?'SELL':'TALK')+': '+tp.label;else if(useV)pr='Tap GET IN for the '+vehName(v);else if(it&&!it.quiet)pr='Tap '+it.b+': '+it.l}
 else{const a=[];if(useV)a.push('E: get in the '+vehName(v));else if(it&&!it.quiet)a.push('E: '+it.l);if(player.veh)a.push('E: get out');if(m)a.push('F: start '+m.name);else if(spt)a.push('F: '+spt.label);else if(tp)a.push('F: '+tp.label);if(FT.on)a.push('R: punch · hold C: block');else if(tp&&canFight())a.push('R: punch');pr=a.join('  ·  ')}
 if(player.act&&player.act.lbl)pr=player.act.lbl;
 const sb=$('staBar');if(sb){const mx=staminaMax(),r=clamp(st.sta/mx,0,1),show=!player.veh&&r<.99;sb.style.display=show?'block':'none';if(show){$('staFill').style.width=Math.round(r*100)+'%';$('staFill').style.background=r<.25?'#ef4444':'#facc15'}}
 if(pr!==lastPrompt){$('prompt').textContent=pr;$('prompt').style.display=pr?'block':'none';lastPrompt=pr}
 $('prompt').style.bottom=touchUI?(innerWidth>innerHeight&&innerHeight<=520?'calc(env(safe-area-inset-bottom) + 70px)':'calc(env(safe-area-inset-bottom) + 190px)'):'calc(env(safe-area-inset-bottom) + 64px)';
 const sp=$('speed');if(player.veh&&(!touchUI||view==='fp')){sp.style.display='block';sp.textContent=Math.round(Math.abs(player.veh.spd)*.22)+' km/h'}else sp.style.display='none';
 if(mis){const t=objText();if(t!==lastObj){$('objX').textContent=t;lastObj=t}const tm=fmtT(mis.t);if(tm!==lastTm){$('objT').textContent=tm;$('objT').className='tm'+(mis.t<15?' low':'');lastTm=tm}}}

