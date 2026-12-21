// Physics: how you speed up and slow down on foot, stamina and breathing when you
// run, jumping and landing, footsteps, how vehicles grip, lean, brake and crash,
// dust, sparks and splashes, and the weather (rain, wet roads, puddles and wind).

/* ---------- weather ---------- */
const wx={rain:0,target:0,wet:0,wind:.3,windA:.7,windT:.3,next:0,thunder:0,flash:0,puddles:[],told:0};
{const r=rngOf(4242);for(const s of segs){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,l=Math.hypot(dx,dy);if(l<120)continue;const n=Math.floor(l/260);
  for(let i=0;i<n;i++){if(r()<.45)continue;const t=(i+.5+r()*.4)/(n+1),sd=r()<.5?-1:1,off=sd*(s.w/2-10-r()*s.w*.25);wx.puddles.push({x:s.a.x+dx*t-dy/l*off,y:s.a.y+dy*t+dx/l*off,r:9+r()*14,e:.5+r()*.5,a:Math.atan2(dy,dx)})}}
 for(const z of Z)if(z.t==='market'||z.t==='yard'||z.t==='field')for(let i=0;i<3;i++)wx.puddles.push({x:z.x+r()*z.w,y:z.y+r()*z.h,r:12+r()*16,e:.4+r()*.6,a:r()*3})}
function setRain(v){wx.target=v;wx.rain=v;wx.wet=Math.max(wx.wet,v);wx.next=gameMin+90}
function weatherUpdate(dt){
 if(gameMin>wx.next){const raining=wx.target>.1;if(raining){wx.target=0;wx.next=gameMin+R(240,900)}else if(Math.random()<.22){wx.target=R(.35,1);wx.next=gameMin+R(30,110)}else wx.next=gameMin+R(60,240)}
 wx.rain+=clamp(wx.target-wx.rain,-dt*.03,dt*.03);
 const inside=typeof player!=='undefined'&&player.ins;
 wx.wet=clamp(wx.wet+(wx.rain>.05?dt*.02*wx.rain:-dt*.0025),0,1);
 wx.windT+=(Math.sin(tNow*.05)*.25+.35+wx.rain*.45-wx.windT)*Math.min(1,dt*.2);wx.wind=clamp(wx.windT+Math.sin(tNow*.8)*.12+Math.sin(tNow*2.3)*.06,0,1.2);wx.windA+=Math.sin(tNow*.02)*dt*.02;
 if(wx.rain>.7&&Math.random()<dt*.04){wx.flash=1;wx.thunder=1.2+Math.random()*1.5}
 if(wx.thunder>0){wx.thunder-=dt;if(wx.thunder<=0&&!inside)sfx.thunder()}
 if(wx.flash>0)wx.flash=Math.max(0,wx.flash-dt*3);
 if(wx.rain>.3&&!wx.told&&mode==='play'){wx.told=1;toast('It\'s raining. Roads are slippery and people are running for cover.')}if(wx.rain<.05)wx.told=0;
 rainSound(inside?wx.rain*.35:wx.rain)}

/* ---------- sound for steps, breath, rain and crashes ---------- */
let noiseBuf=null,rainSrc=null,rainGain=null;
function noise(){if(!ac)return null;if(noiseBuf)return noiseBuf;const n=ac.sampleRate*2|0;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf}
function burst(f,q,d,vol,type,delay){if(!ac)return;try{const b=noise();if(!b)return;const t=ac.currentTime+(delay||0),s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 s.connect(fl).connect(g).connect(ac.destination);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}catch(e){}}
function rainSound(v){if(!ac)return;try{if(!rainSrc&&v>.02){const b=noise();rainSrc=ac.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=900;rainGain=ac.createGain();rainGain.gain.value=0;rainSrc.connect(f).connect(rainGain).connect(ac.destination);rainSrc.start()}
 if(rainGain)rainGain.gain.setTargetAtTime(mode==='play'?v*.05:0,ac.currentTime,.4)}catch(e){}}
Object.assign(sfx,{
 step(kind,loud){const v=(loud?.05:.028)*(kind==='grass'?.7:1);if(kind==='splash'){burst(1400,1.2,.16,v*1.4);burst(500,.8,.1,v*.8)}else if(kind==='grass')burst(2600,.7,.07,v);else if(kind==='tile')burst(1800,2.5,.05,v*1.2);else burst(1100,1.4,.06,v)},
 breath(v){burst(700,.6,.32,.018*v,'bandpass');burst(1500,.9,.22,.01*v,'bandpass',.08)},
 land(h){burst(160,.7,.18,.05+h*.002,'lowpass');burst(900,1,.08,.03)},
 crash(v){burst(240,.6,.35,Math.min(.14,.03+v*.0003),'lowpass');burst(2400,2,.18,Math.min(.06,v*.00015));tone(70,.25,'square',.05,40)},
 skid(v){burst(2800,8,.12,Math.min(.03,v*.00006))},
 thunder(){burst(80,.5,2.6,.12,'lowpass');burst(220,.6,1.4,.05,'lowpass',.15)},
 door(open){tone(open?180:140,.12,'triangle',.05,open?120:90);burst(500,1,.1,.02)},
 knock(){burst(260,3,.07,.09,'bandpass');tone(110,.06,'triangle',.06)},
 beep(){tone(1240,.07,'square',.035)},
 bite(){burst(3000,2,.05,.03)},gulp(){tone(220,.09,'sine',.05,160)},
 zip(){burst(4200,4,.25,.025)},plug(){tone(900,.05,'square',.04);tone(1300,.06,'square',.035,0,.06)}});

/* ---------- moving on foot: speeding up, stamina, jumps ---------- */
function staminaMax(){return 45+st.en*.45+st.fit*.25}
function tryJump(){if(mode==='play'&&player.sw&&!photoOn)return Swim.jump();if(mode!=='play'||player.veh||player.act||player.pose||photoOn)return;const floor=typeof zAt==='function'?zAt(player.x,player.y):0;if((player.z||0)>floor+.5)return;if(st.sta<6){toast('Too tired to jump');return}
 player.vz=98;player.z=floor+.6;st.sta-=6;burst(1200,1,.06,.03)}
function footPhysics(dt,dirx,diry,mag,run){
 const base=(run?165*runMul():90)*walkMul()*(player.ins?.8:1)*(wx.wet>.5&&!player.ins?.96:1),floorBefore=typeof zAt==='function'?zAt(player.x,player.y):0,air=(player.z||0)>floorBefore+.5||(player.vz||0)>0;
 const pacedBase=typeof WalkingIK!=='undefined'?WalkingIK.limitSpeed(player,base,run):base;
 const tx=dirx*mag*pacedBase,ty=diry*mag*pacedBase;player.vx=player.vx||0;player.vy=player.vy||0;
 const want=Math.hypot(tx,ty),have=Math.hypot(player.vx,player.vy),acc=(want>have?(run?720:620):1250)*(air?.12:1)*(wx.wet>.6&&!player.ins?.85:1);
 const pacedAcc=typeof RunningIK!=='undefined'&&typeof WalkingIK!=='undefined'?RunningIK.acceleration(player,acc,run,want,have,WalkingIK.enabled):acc;
 let dx=tx-player.vx,dy=ty-player.vy;const dl=Math.hypot(dx,dy),mx3=pacedAcc*dt;if(dl>mx3){dx*=mx3/dl;dy*=mx3/dl}player.vx+=dx;player.vy+=dy;
 player.x+=player.vx*dt;player.y+=player.vy*dt;const sp=Math.hypot(player.vx,player.vy);player.step+=dt*sp*.11;
 // stamina and breathing
 const mxS=staminaMax();if(st.sta===undefined)st.sta=mxS;
 const exerting=typeof RunningIK!=='undefined'&&typeof WalkingIK!=='undefined'?RunningIK.exerting(player,sp,run,WalkingIK.enabled,run&&sp>100):run&&sp>100;
 if(exerting){st.sta=Math.max(0,st.sta-dt*15*(1-st.fit/320));player.breath=Math.min(1,(player.breath||0)+dt*.25);player.ran=true}
 else{st.sta=Math.min(mxS,st.sta+dt*(sp<10?14:8));player.breath=Math.max(0,(player.breath||0)-dt*.07)}
 if(st.sta<=0&&run&&!player.puffT){player.puffT=4;toast('Out of breath. Walk for a bit.');say(player,'*huff huff*',1.4)}if(player.puffT)player.puffT=Math.max(0,player.puffT-dt);
 player.brT=(player.brT||0)-dt;if(player.breath>.2&&player.brT<=0){player.brT=1.7-player.breath*1.15;sfx.breath(player.breath)}
 // jumping and landing
 const fz=typeof zAt==='function'?zAt(player.x,player.y):0;player.z=player.z||0;player.vz=player.vz||0;
 // walking down the hill or its stairs keeps your feet on the ground instead of falling a little at every step
 if(!air&&!player.ins&&player.z>fz&&player.z-fz<14&&landNear(player,player))player.z=fz;
 if(player.z>fz+.5||player.vz>0){player.vz-=380*dt;player.z+=player.vz*dt;if(player.z<=fz){const h=-player.vz;player.z=fz;player.vz=0;if(h>60){player.land=.22;sfx.land(h);puff(player.x,player.y,fz,'dust',6);if(h>200){shake=4;addSt({hp:-Math.round((h-200)/30)})}}}}
 else{player.z+=(fz-player.z)*Math.min(1,dt*14);player.vz=0}
 if(player.land>0)player.land=Math.max(0,player.land-dt);
 // footsteps at each foot plant
 const ph=player.anim?player.anim.ph:player.step;
 const footstep=typeof WalkingIK!=='undefined'?WalkingIK.footstep(player,ph):{index:Math.floor(ph/Math.PI),minSpeed:25};
 const fs=footstep.index;if(fs!==player.lastFs){player.lastFs=fs;if(sp>footstep.minSpeed&&!air)sfx.step(surfaceAt(player.x,player.y),typeof RunningIK!=='undefined'&&typeof WalkingIK!=='undefined'?RunningIK.heavyStep(player,sp,run,WalkingIK.enabled,run&&sp>160):run&&sp>160)}
 return sp}
function surfaceAt(x,y){if(player.ins)return'tile';if(wx.wet>.25){for(const p of wx.puddles)if(Math.abs(p.x-x)<p.r&&Math.abs(p.y-y)<p.r&&Math.hypot(p.x-x,p.y-y)<p.r*Math.min(1,wx.wet*1.4)){puff(x,y,landH(x,y),'splash',4);return'splash'}}return onRoad(x,y,-6)?'road':'grass'}
/* bump into people on foot */
function bumpPeds(dt){if(player.veh)return;const sp=Math.hypot(player.vx||0,player.vy||0);
 for(const p of peds){if(p.hidden||p.fixed||p.pose==='sit')continue;const dx=p.x-player.x,dy=p.y-player.y,d=Math.hypot(dx,dy);if(d>15||d<.01)continue;const push=15-d;
  p.x+=dx/d*push*.7;p.y+=dy/d*push*.7;player.x-=dx/d*push*.3;player.y-=dy/d*push*.3;collide(p,7);
  if(sp>190&&p.cool<=0&&p.state!=='fallen'){p.state='fallen';p.t=1.1;p.angryT=4;say(p,pick(['Ei! Watch where you\'re going!','Chale, slow down!','Ow!']),1.8);p.cool=3;player.vx*=.3;player.vy*=.3;sfx.land(80);if(p.rel!==undefined)p.rel=Math.max(0,p.rel-3)}
  else if(sp>60&&p.cool<=0){p.cool=2.5;p.angryT=1.5;p.lookAt=player;if(Math.random()<.5)say(p,pick(['Excuse me o','Sorry!','Herh!']),1.2)}}}

/* ---------- dust, sparks, splashes and skid marks ---------- */
const fx=[],skids=[];
function puff(x,y,z,k,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=k==='spark'?R(80,220):R(15,55);fx.push({x,y,z:z+(k==='splash'?1:2),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:k==='spark'?R(40,120):k==='splash'?R(40,90):R(10,30),t:k==='spark'?R(.25,.5):R(.4,.8),m:0,k})}if(fx.length>260)fx.splice(0,fx.length-260)}
function fxUpdate(dt){for(const f of fx){f.m+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=(f.k==='dust'?40:300)*dt;f.vx*=1-dt*2;f.vy*=1-dt*2;const g0=landH(f.x,f.y);if(f.z<g0)f.z=g0}for(let i=fx.length-1;i>=0;i--)if(fx[i].m>fx[i].t)fx.splice(i,1);
 for(const s of skids)s.t-=dt*.02;while(skids.length&&skids[0].t<=0)skids.shift()}
function skidMark(v){const ca=Math.cos(v.a),sa=Math.sin(v.a),bx=v.x-ca*v.len*.3,by=v.y-sa*v.len*.3,wz=v.kind==='okada'?0:v.wid*.36;
 for(const s of v.kind==='okada'?[0]:[1,-1]){const x=bx-sa*wz*s,y=by+ca*wz*s,k='l'+s;if(v[k]&&Math.hypot(x-v[k].x,y-v[k].y)<24)skids.push({x1:v[k].x,y1:v[k].y,x2:x,y2:y,t:1});v[k]={x,y}}if(skids.length>420)skids.splice(0,skids.length-420)}

/* ---------- vehicle suspension (all vehicles), from how they speed up and turn ---------- */
const MASS={car:1,taxi:1.05,trotro:2.3,okada:.45};
function suspUpdate(v,dt){if(v.pitch===undefined){v.pitch=v.roll=v.heave=v.pv=v.rv=v.hv=0;v.ls=v.spd;v.la=v.a}
 const aL=(v.spd-v.ls)/Math.max(dt,1e-3),yr=angDiff(v.a,v.la)/Math.max(dt,1e-3);v.ls=v.spd;v.la=v.a;const m=MASS[v.kind]||1,soft=v.kind==='trotro'?1.5:v.kind==='okada'?.5:1;
 const tp=clamp(-aL*.00011*soft,-.09,.09),tr=clamp(v.spd*yr*.00009*soft,-.11,.11)*(v.kind==='okada'?-2.2:1);
 const off=!onRoad(v.x,v.y),bumpy=(off?1:0)+wx.wet*.1;if(bumpy&&Math.abs(v.spd)>30&&Math.random()<dt*Math.abs(v.spd)*.03*bumpy)v.hv+=R(-1,1)*Math.abs(v.spd)*.012;
 const K=60/Math.sqrt(m),C=7;v.pv+=(-(v.pitch-tp)*K-v.pv*C)*dt;v.pitch+=v.pv*dt;v.rv+=(-(v.roll-tr)*K-v.rv*C)*dt;v.roll+=v.rv*dt;v.hv+=(-v.heave*K*1.2-v.hv*C)*dt;v.heave+=v.hv*dt;
 if(v.kx||v.ky){v.x+=v.kx*dt;v.y+=v.ky*dt;v.kx*=Math.max(0,1-dt*2.5);v.ky*=Math.max(0,1-dt*2.5);if(Math.hypot(v.kx,v.ky)<5)v.kx=v.ky=0;v.a+=(v.ks||0)*dt;v.ks=(v.ks||0)*Math.max(0,1-dt*3);vehCollide(v)}}

/* ---------- driving your own vehicle ---------- */
function drivePhysics(v,dt,thr,steerIn,brake,hand){const m=MASS[v.kind]||1,off=!onRoad(v.x,v.y);
 if(v.vx===undefined){v.vx=Math.cos(v.a)*v.spd;v.vy=Math.sin(v.a)*v.spd}
 const ca=Math.cos(v.a),sa=Math.sin(v.a);let f=v.vx*ca+v.vy*sa,l=-v.vx*sa+v.vy*ca;
 const grip=(v.kind==='okada'?.85:1)*(1-.38*wx.wet*(off?.5:1))*(off?.72:1),max=v.max*(off?(v.kind==='okada'?.8:.58):1)*driveMul();
 // steering eases in and gets lighter with speed
 v.steer=v.steer||0;v.steer+=(steerIn-v.steer)*Math.min(1,dt*(steerIn?5.5:8));
 // engine, brakes, rolling resistance and air drag
 if(brake){const bd=(hand?650:900)*grip+120;if(Math.abs(f)>bd*dt)f-=Math.sign(f)*bd*dt;else f=0;if(Math.abs(f)>140&&grip<.9||Math.abs(f)>260)v.skid=1}
 else if(thr>0)f+=(f<-5?v.acc*2.6:v.acc/Math.pow(m,.25))*thr*dt*(f>max?0:1);
 else if(thr<0)f+=(f>5?-v.acc*2.6*grip:-v.acc*.7)*-thr*dt;
 f-=Math.sign(f)*(55+.0017*f*f/m+(off?140:0))*dt*(Math.abs(f)<3?0:1);if(!thr&&!brake&&Math.abs(f)<6)f=0;
 if(f>max)f=Math.max(max,f-500*dt);if(f<-v.max*.3)f=-v.max*.3;
 // turning: the faster you go, the gentler the steering
 let tf=clamp(Math.abs(f)/110,0,1)*Math.sign(f);if(thr>0&&Math.abs(f)<50)tf=Math.max(tf,.45);
 const yaw=v.steer*v.turn*tf*(1-.32*Math.min(Math.abs(f)/v.max,1));v.a+=yaw*dt;
 // sideways grip: tyres kill sideways slide, less so when wet; a hard slide leaves skid marks
 const lg=Math.exp(-dt*(hand?2.5:14)*grip);l*=lg;if(Math.abs(l)>55)v.skid=1;
 const c2=Math.cos(v.a),s2=Math.sin(v.a);v.vx=c2*f-s2*l;v.vy=s2*f+c2*l;v.spd=f;v.slip=l;
 v.x+=v.vx*dt;v.y+=v.vy*dt;
 if(v.skid){skidMark(v);if(Math.random()<dt*8)sfx.skid(Math.abs(f)+Math.abs(l));v.skid=0}else{v.ll=v.lr=v['l1']=v['l-1']=v['l0']=null}}
/* crashing into walls and other vehicles: bounce, spin and share momentum */
function crashWall(v,ox,oy){const nx=v.x-ox,ny=v.y-oy,nl=Math.hypot(nx,ny);if(nl<.01)return;const n1=nx/nl,n2=ny/nl,vn=v.vx*n1+v.vy*n2;if(vn>=0)return;
 const imp=-vn;v.vx-=1.3*vn*n1;v.vy-=1.3*vn*n2;const ca=Math.cos(v.a),sa=Math.sin(v.a);v.spd=v.vx*ca+v.vy*sa;v.a+=clamp((-sa*n1+ca*n2)*imp*.0012,-.35,.35);
 if(imp>90){shake=Math.min(12,imp/30);sfx.crash(imp);puff(v.x-n1*v.wid*.5,v.y-n2*v.wid*.5,landH(v.x,v.y)+8,'spark',Math.min(14,imp/25|0));v.hv-=imp*.02;v.pv+=(Math.random()-.5)*imp*.004}
 if(imp>170)hurt(imp+60)}
function crashVeh(v,o){const dx=v.x-o.x,dy=v.y-o.y,d=Math.hypot(dx,dy)||1,n1=dx/d,n2=dy/d;const ovx=Math.cos(o.a)*o.spd+(o.kx||0),ovy=Math.sin(o.a)*o.spd+(o.ky||0);
 const rv=(v.vx-ovx)*n1+(v.vy-ovy)*n2;if(rv>=0)return 0;const m1=MASS[v.kind]||1,m2=(MASS[o.kind]||1)*(o.npc?1.1:1),j=-(1.25)*rv/(1/m1+1/m2);
 v.vx+=j/m1*n1;v.vy+=j/m1*n2;const ca=Math.cos(v.a),sa=Math.sin(v.a);v.spd=v.vx*ca+v.vy*sa;
 o.kx=(o.kx||0)-j/m2*n1;o.ky=(o.ky||0)-j/m2*n2;o.ks=(Math.random()-.5)*j*.004;o.spd*=.3;o.wait=0;o.force=0;o.dazed=1.5;
 const imp=-rv;if(imp>70){shake=Math.min(10,imp/35);sfx.crash(imp);puff((v.x+o.x)/2,(v.y+o.y)/2,landH(v.x,v.y)+10,'spark',Math.min(12,imp/30|0));o.hv=(o.hv||0)-imp*.015}return imp}
