// The swimming pool's rules: how its water moves, and how you swim in it. You wade where you can stand,
// swim where you can't, tread water when you stop, dive, hold your breath, and climb out at the side.
// Nothing here needs the 3D view (js/pool3d.js draws it), so tests can run it on its own.
// Heights are map units: 20 units make a metre, a person is about 34 tall, and the water lies at POOL.water.

/* ---------- moving water ---------- */
// A grid of heights over the pool. Whatever touches the water pushes the grid, the ripples travel out,
// bounce off the walls and die away. Foam sits on top of it and fades.
const Waves=(()=>{const NX=126,NY=64,DX=POOL.w/(NX-1),DY=POOL.h/(NY-1),n=NX*NY,h=new Float32Array(n),v=new Float32Array(n),foam=new Float32Array(n);
 const STEP=1/60,C2=(34/DX)**2,MAX=7;let acc=0,busy=0;
 // press the water down (negative) or heap it up (positive) in a round patch of radius r
 function each(x,y,r,fn){const gx=(x-POOL.x)/DX,gy=(y-POOL.y)/DY,rx=r/DX,ry=r/DY;
  for(let j=Math.max(0,Math.ceil(gy-ry));j<=Math.min(NY-1,gy+ry);j++)for(let i=Math.max(0,Math.ceil(gx-rx));i<=Math.min(NX-1,gx+rx);i++){const d=((i-gx)/rx)**2+((j-gy)/ry)**2;if(d<1)fn(j*NX+i,(1-d)*(1-d))}}
 function push(x,y,r,amt){busy=8;each(x,y,Math.max(r,DX*1.6),(k,g)=>{h[k]=clamp(h[k]+amt*g,-MAX,MAX)})}
 function froth(x,y,r,amt){busy=Math.max(busy,4);each(x,y,Math.max(r,DX*1.3),(k,g)=>{foam[k]=Math.min(1,foam[k]+amt*g)})}
 function tick(){for(let j=0;j<NY;j++){const up=j?-NX:0,dn=j<NY-1?NX:0;for(let i=0;i<NX;i++){const k=j*NX+i,c=h[k];v[k]+=(h[i?k-1:k]+h[i<NX-1?k+1:k]+h[k+up]+h[k+dn]-4*c)*C2*STEP}}
  const dv=1-.55*STEP,dh=1-.12*STEP,df=1-.8*STEP;for(let k=0;k<n;k++){v[k]*=dv;h[k]=clamp((h[k]+v[k]*STEP)*dh,-MAX,MAX);foam[k]*=df}}
 function step(dt){busy-=dt;if(busy<=0){if(busy>-1){h.fill(0);v.fill(0);foam.fill(0);busy=-1}return false}
  acc=Math.min(acc+dt,STEP*4);while(acc>=STEP){tick();acc-=STEP}return true}
 function at(x,y){const gx=clamp((x-POOL.x)/DX,0,NX-1.001),gy=clamp((y-POOL.y)/DY,0,NY-1.001),i=Math.floor(gx),j=Math.floor(gy),a=gx-i,b=gy-j,k=j*NX+i;
  return(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+NX]*(1-a)+h[k+NX+1]*a)*b}
 return{NX,NY,DX,DY,h,foam,push,froth,step,at,get moving(){return busy>0}}})();

/* ---------- how a swimmer's body moves ---------- */
// Every pose is a set of numbers for the skeleton. The body turns about its pivot, a point between the hips and
// the ribs. Hands are placed in the swimmer's own frame before the body rolls: [front of the chest, toward the
// head, to the right], measured from the pivot in units of a 34-tall person, so arms keep a true path through
// the water while the shoulders roll around them. Legs are joint angles in radians.
const Stroke=(()=>{
 const KEYS=['pitch','roll','chest','arch','nk','ny','dy','rx','ry','rz','lx','ly','lz','rpx','rpy','rpz','lpx','lpy','lpz','rw','lw','rth','rab','rex','rkn','rft','lth','lab','lex','lkn','lft','smile','jaw','lids'];
 const SH=7.1,LEVEL=1.5,TAU=Math.PI*2; // the shoulders lie 7.1 above the pivot; a swimmer on the surface has the pivot 1.5 under it
 const blank=()=>{const o={};for(const k of KEYS)o[k]=0;return o};
 // smooth closed path through rows of [phase, values...]
 function path(rows){const N=rows.length,M=rows[0].length;return(ph,out)=>{ph-=Math.floor(ph);let i=N-1;for(let k=0;k<N;k++)if(rows[k][0]<=ph)i=k;
   const w=q=>{const m=((q%N)+N)%N;return[rows[m],rows[m][0]+Math.floor(q/N)]},[a,ta]=w(i-1),[b,tb]=w(i),[c,tc]=w(i+1),[d,td]=w(i+2),T=tc-tb,u=(ph-tb)/T;
   for(let k=1;k<M;k++){const m0=(c[k]-a[k])/(tc-ta)*T,m1=(d[k]-b[k])/(td-tb)*T,u2=u*u,u3=u2*u;out[k-1]=(2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1}return out}}
 const hump=(p,a,b)=>{p-=Math.floor(p);if(b>1&&p<b-1)p+=1;return p<=a||p>=b?0:.5-.5*Math.cos((p-a)/(b-a)*TAU)};
 const ramp=(p,a,b)=>{const u=clamp((p-a)/(b-a),0,1);return u*u*(3-2*u)};
 // one arm of front crawl. Rows: phase, forward of the shoulders, height over the water, out from the middle,
 // and which way the elbow points [down, forward, out]. The hand goes in, reaches, catches with a high elbow,
 // pulls under the body, leaves by the thigh, and comes over relaxed with the elbow highest.
 const CRAWL=path([[0,9.4,-.3,3.9,-.9,0,.45],[.1,11.2,-1.9,4.1,-.85,.1,.5],[.21,11.1,-4,4.7,-.8,.1,.6],[.31,8.9,-8.8,5.2,-.75,.25,.65],[.41,3.8,-12.4,4.3,-.5,.3,.8],[.5,-1.4,-12.8,3.3,-.35,.1,.95],
  [.58,-6.8,-9.8,3.9,-.5,-.1,.85],[.65,-10.2,-4.3,4.9,-.8,-.2,.6],[.705,-9.6,.9,5.7,-1,-.1,.4],[.79,-4.6,3.1,8.8,-1,.15,.35],[.875,1.6,3.5,9,-1,.2,.35],[.945,6.9,2.2,6,-1,.1,.4]]);
 // backstroke: a straight arm comes over the top, the bent arm pushes past the ribs under water
 const BACK=path([[0,11,-1.4,4.6,.2,0,1],[.1,9.6,-4.8,7,.6,0,.8],[.22,4.6,-7.4,9.6,.8,0,.5],[.34,-2.6,-7.4,9,.8,-.1,.4],[.44,-9.2,-6.8,5.4,.6,0,.7],[.53,-11,-2.2,4.5,.2,0,1],[.64,-8.8,5.4,4.4,.2,0,1],[.75,-.8,9.6,4.4,.1,0,1],[.87,8.2,6.4,4.5,.1,0,1]]);
 // breaststroke, both arms together: press out, sweep in under the chin, shoot forward, glide
 const BREAST=path([[0,11,-2.2,1.4,-.4,0,.9],[.1,10.5,-3,5,-.6,0,.8],[.2,7.6,-4.4,9.4,-.7,.2,.7],[.3,2.6,-7.2,8,-.5,.2,.9],[.38,1.6,-6.2,3,.3,-.2,.9],[.47,4.2,-3.4,1.6,.5,-.2,.8],[.57,8.8,-2.3,1.4,.2,0,1],[.67,11,-2.2,1.3,-.2,0,1]]);
 const q=[0,0,0,0,0,0];
 const arm=(o,s,side,a)=>{o[s+'x']=-(a[1]+LEVEL);o[s+'y']=SH+a[0];o[s+'z']=side*a[2];o[s+'px']=a[3];o[s+'py']=a[4];o[s+'pz']=side*a[5]};
 // which stroke a breath comes on: every third arm, so the head turns to the right, then to the left
 function breath(c){const k=Math.floor((c-.8)/1.5+.5),at=.8+k*1.5,d=(c-at)/.21;return Math.abs(d)>=1?0:(k%2?-1:1)*(.5+.5*Math.cos(d*Math.PI))}
 function kick(o,s,th,amp){const f=Math.sin(th);o[s+'th']=.1+amp*f;o[s+'kn']=.07+amp*1.35*Math.pow((Math.cos(th+1.05)+1)/2,1.5);o[s+'ft']=-1.12+amp*.7*Math.cos(th);o[s+'ab']=.03;o[s+'ex']=-.12}
 const P={
  crawl(o,s){const c=s.ph,p=c-Math.floor(c),wv=Math.cos((p-.27)*TAU),b=breath(c),side=Math.abs(b),hard=s.hard;
   o.pitch=1.49;o.roll=.4*wv;o.chest=.3*wv;o.arch=.03;o.nk=.22+.05*side;o.ny=-(o.roll+o.chest)-b*1.62;o.jaw=side>.5?.8:.05;
   arm(o,'r',1,CRAWL(p,q));arm(o,'l',-1,CRAWL(p+.5,q));o.rw=.25*hump(p,.62,1);o.lw=.25*hump(p+.5,.62,1);
   kick(o,'r',p*3*TAU,.17+.07*hard);kick(o,'l',p*3*TAU+Math.PI,.17+.07*hard);o.dy=.25*Math.sin(p*2*TAU)+.2*hard},
  back(o,s){const c=s.ph,p=c-Math.floor(c),wv=Math.cos((p-.2)*TAU);
   o.pitch=1.5;o.roll=Math.PI-.38*wv;o.chest=-.24*wv;o.nk=-.22;o.ny=.62*wv;o.jaw=.12;
   arm(o,'r',-1,BACK(p,q));arm(o,'l',1,BACK(p+.5,q));kick(o,'r',p*3*TAU,.19);kick(o,'l',p*3*TAU+Math.PI,.19);o.dy=.3+.2*Math.sin(p*2*TAU)},
  breast(o,s){const p=s.ph-Math.floor(s.ph),up=hump(p,.16,.58),rec=ramp(p,.33,.53),fire=ramp(p,.55,.71),leg=rec*(1-fire),wide=hump(p,.44,.74);
   o.pitch=1.5-.36*up;o.arch=.1*up-.05*hump(p,.5,.9);o.nk=.12+.55*up;o.dy=.7*up-.35*hump(p,.62,1);o.jaw=up>.6?.8:.05;
   arm(o,'r',1,BREAST(p,q));arm(o,'l',-1,q);
   for(const[a]of['r','l']){o[a+'th']=.85*leg;o[a+'kn']=.08+2.15*leg;o[a+'ab']=.05+.3*leg+.55*wide*(.4+.6*fire);o[a+'ex']=.7*wide;o[a+'ft']=-1.15+1.45*hump(p,.42,.72)}},
  // the same pull and kick below the surface, longer, with the head in line
  under(o,s){P.breast(o,s);const up=hump(s.ph,.16,.58);o.pitch=s.pitch+.1*up;o.dy=0;o.nk=.42;o.arch=.05;o.jaw=0},
  // hands together in front, body long: after a dive or a push from the wall
  glide(o,s){o.pitch=s.pitch;o.nk=.1;arm(o,'r',1,[11.4,-LEVEL,.7,-.3,0,1]);arm(o,'l',-1,[11.4,-LEVEL,.7,-.3,0,1]);const f=Math.sin(s.t*11)*.05;o.rth=.02+f;o.lth=.02-f;o.rkn=o.lkn=.06;o.rft=o.lft=-1.2},
  // dolphin kick: a wave that runs from the chest to the toes
  dolphin(o,s){P.glide(o,s);const w=s.t*TAU*1.55;o.pitch=s.pitch+.13*Math.sin(w);o.arch=.17*Math.sin(w+1);o.nk=.12-.1*Math.sin(w);for(const a of['r','l']){o[a+'th']=.05+.27*Math.sin(w+2.4);o[a+'kn']=.12+.55*Math.pow((Math.sin(w+3.6)+1)/2,1.5);o[a+'ft']=-1.15+.2*Math.sin(w+2.9)}},
  // upright with the chin at the surface: hands scull, legs turn like an egg beater
  tread(o,s){const w=s.t*TAU*.52,k=s.t*TAU*.86;o.pitch=.13;o.nk=.06;o.dy=.45*Math.sin(w*2);
   const sc=Math.sin(w);for(const[a,d]of[['r',1],['l',-1]]){const e=Math.sin(w+(d<0?.35:0));o[a+'x']=6.6-1.3*Math.abs(e);o[a+'y']=3.4+.7*Math.cos(w*2);o[a+'z']=d*(7+3.5*e);o[a+'px']=-.45;o[a+'py']=-.8;o[a+'pz']=d*.65;o[a+'w']=.2*sc;
    const g=k+(d<0?Math.PI:0);o[a+'th']=1.02+.24*Math.sin(g);o[a+'ab']=.42+.22*Math.cos(g);o[a+'kn']=1.3+.55*Math.sin(g+1.3);o[a+'ex']=.35;o[a+'ft']=-.35+.45*Math.cos(g)}},
  // jumping in: arms out and knees soft in the air, arms drifting up on the way down through the water
  drop(o,s){const w=s.wetIn||0;o.pitch=.1;o.nk=.12;for(const[a,d]of[['r',1],['l',-1]]){o[a+'x']=2.4;o[a+'y']=8.5+3*w;o[a+'z']=d*(11.6-1.5*w);o[a+'px']=-.6;o[a+'py']=-.5;o[a+'pz']=d*.5;o[a+'ab']=.12;o[a+'ft']=-.7}
   o.rth=.62;o.rkn=.85;o.lth=.12;o.lkn=.5;o.jaw=w?0:.6},
  // holding the side (the 3D view puts the hands on the edge)
  // back on your feet at the end of the climb, arms by your sides
  stand(o,s){o.pitch=s.pitch;for(const[a,d]of[['r',1],['l',-1]]){o[a+'x']=1.2;o[a+'y']=-4;o[a+'z']=d*5.6;o[a+'px']=-1;o[a+'py']=0;o[a+'pz']=d*.4;o[a+'th']=.04;o[a+'kn']=.08}},
  hold(o,s){P.tread(o,s);o.pitch=.02;o.rz=5;o.lz=-5;o.rx=o.lx=8;o.ry=o.ly=10;for(const a of['r','l']){o[a+'th']=.7+.06*Math.sin(s.t*1.7+(a==='r'?0:2));o[a+'kn']=1.25;o[a+'ab']=.16;o[a+'ex']=.1;o[a+'ft']=-.2}}};
 const tmp=blank();
 // the mix of poses for this moment; weights come from the swimmer's state
 function mix(s,out){let sum=0;for(const k in s.w)sum+=s.w[k];for(const k of KEYS)out[k]=0;if(sum<=0){P.tread(out,s);return out}
  for(const n in s.w){const w=s.w[n]/sum;if(w<.002)continue;for(const k of KEYS)tmp[k]=0;P[n](tmp,s);for(const k of KEYS)out[k]+=tmp[k]*w}return out}
 return{KEYS,SH,LEVEL,blank,mix,poses:P,breath}})();

/* ---------- drops and bubbles ---------- */
const spray=[];
function sprayAt(k,x,y,z,n,sp,up,dirx,diry){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=sp*(.25+Math.random()*.75);
  spray.push(k==='b'?{k,x:x+R(-2,2),y:y+R(-2,2),z:z+R(-2,2),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:R(8,20),t:R(1,3.2),m:0,s:.2+.75*Math.random()**2}
   :k==='m'?{k,x:x+Math.cos(a)*3,y:y+Math.sin(a)*3,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:up*(.3+Math.random()*.7),t:R(.45,.95),m:0,s:R(2.4,5)}
   :{k,x:x+Math.cos(a)*1.5,y:y+Math.sin(a)*1.5,z,vx:Math.cos(a)*s+(dirx||0),vy:Math.sin(a)*s+(diry||0),vz:up*(.35+Math.random()*.65),t:1.8,m:0,s:R(.3,.95)})}
 if(spray.length>620)spray.splice(0,spray.length-620)}
function sprayUpdate(dt){for(const f of spray){f.m+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;
  if(f.k==='b'){f.vx*=1-dt*3;f.vy*=1-dt*3;f.vz+=(16+f.s*8-f.vz)*dt*3;f.x+=Math.sin(f.m*9+f.s*20)*dt*2;if(f.z>POOL.water-.2){f.m=9;Waves.froth(f.x,f.y,5,.05)}}
  else{f.vz-=196*dt;if(f.k==='m'){f.vx*=1-dt*2.5;f.vy*=1-dt*2.5;f.s+=dt*5}const wet=inPool(f.x,f.y);if(f.vz<0&&f.z<(wet?POOL.water:surfaceHeightAt(f.x,f.y))){f.m=9;if(wet&&f.k==='d'&&f.s>.6)Waves.push(f.x,f.y,6,-.2*f.s)}}}
 for(let i=spray.length-1;i>=0;i--)if(spray[i].m>spray[i].t)spray.splice(i,1)}
Object.assign(sfx,{
 splash(v){burst(700,.5,.25+v*.45,Math.min(.16,.03+v*.13),'lowpass');burst(2600,.7,.18+v*.4,Math.min(.07,.012+v*.055));burst(1500,.6,.5*v+.1,v*.04,'bandpass',.08)},
 stroke(v){burst(1300,.8,.2,.016+v*.016);burst(480,.7,.26,.02+v*.012,'lowpass')},
 slosh(v){burst(520,.7,.3,.012+v*.02,'lowpass');burst(1500,.9,.2,.006+v*.01)},
 bubbles(n){for(let i=0;i<n;i++){const f=260+Math.random()*520;tone(f,.05+Math.random()*.05,'sine',.016,f*1.7,Math.random()*.5)}},
 gasp(){burst(1700,.8,.42,.035);burst(900,.7,.3,.02,'bandpass',.05)}});

/* ---------- swimming ---------- */
const Swim=(()=>{const Q=POOL,LVL=Q.water,G0=230,STROKES=['crawl','breast','back'],NAME={crawl:'Front crawl',breast:'Breaststroke',back:'Backstroke'},LEN={crawl:46,breast:31,back:42};
 const p=player,dims=()=>p._dims||(p._dims=dimsOf(p.look||playerLook())),pivot=()=>{const D=dims();return D.hipY+D.spine+D.hs};
 const chin=()=>26*dims().hs;            // deeper than this you can't stand with your head out
 const upright=()=>LVL-9.4*dims().hs;    // pivot height treading water
 const flat=()=>LVL-Stroke.LEVEL;        // pivot height lying on the surface
 const airTime=()=>20+(st.fit||0)*.16;   // seconds you can hold your breath
 const toward=(v,t,k,dt)=>v+(t-v)*(1-Math.exp(-k*dt)),slide=(v,t,r)=>v<t?Math.min(t,v+r):Math.max(t,v-r);
 function begin(m,o){const s=p.sw=Object.assign({m,t:0,mt:0,y:(p.z||0)+pivot(),vy:0,v:0,ph:0,prone:0,pitch:.1,hard:0,air:1,stroke:save.stroke||'crawl',w:{},still:0,go:0,hold:null,end:0,lt:0,dist:0},o||{});
  p.hold=null;p.lastFs=null;dress();return s}
 // change into swimwear (the 3D view swaps the model); poolTick changes you back
 function dress(){if(!p.swimwear){p.swimwear=1;if(typeof wearSwim==='function')wearSwim()}}
 let hinted=0;
 function mode_(s,m){s.m=m;s.mt=0;s.still=s.go=0;
  if(m==='swim'&&!hinted){hinted=1;toast(touchUI?'Move the stick to swim. FAST sprints, DIVE goes under, STYLE changes stroke.':'W swims, Shift sprints, Space goes under and back up, E changes stroke or climbs out.')}}
 // out of the water and back on your feet
 function leave(){if(!p.sw)return;p.sw=null;p.vz=0;if(p.anim)p.anim.px=null}
 const side=(x,y)=>{const d=[[x-Q.x,-1,0,Q.x,y],[Q.x2-x,1,0,Q.x2,y],[y-Q.y,0,-1,x,Q.y],[Q.y2-y,0,1,x,Q.y2]];d.sort((a,b)=>a[0]-b[0]);const[e,nx,ny,x0,y0]=d[0];return{d:e,nx,ny,x:x0,y:y0}};
 const onSteps=(x,y)=>x<Q.x+Q.steps*Q.stepD+2&&Math.abs(y-Q.cy)<=Q.stepHalf;
 // how far the swimmer can go before the wall in front
 function ahead(x,y,a){const c=Math.cos(a),s=Math.sin(a);return Math.min(c>1e-4?(Q.x2-x)/c:c<-1e-4?(Q.x-x)/c:1e9,s>1e-4?(Q.y2-y)/s:s<-1e-4?(Q.y-y)/s:1e9)}
 // the wall in front of you
 function faced(x,y,a){const c=Math.cos(a),s=Math.sin(a),dx=c>1e-4?(Q.x2-x)/c:c<-1e-4?(Q.x-x)/c:1e9,dy=s>1e-4?(Q.y2-y)/s:s<-1e-4?(Q.y-y)/s:1e9;return dx<dy?{nx:Math.sign(c),ny:0}:{nx:0,ny:Math.sign(s)}}
 // keep the whole body inside: head and feet when lying flat, just the shoulders when upright
 function keepIn(s){const c=Math.cos(p.a),sn=Math.sin(p.a),L=(s.flat||0)*Math.sin(clamp(s.pitch,0,Math.PI));
  for(const[f,r]of s.m==='air'?[[0,2],[13*L,4]]:[[0,7],[13*L,5],[-19*L,3]]){const x=p.x+c*f,y=p.y+sn*f;p.x+=clamp(x,Q.x+r,Q.x2-r)-x;p.y+=clamp(y,Q.y+r,Q.y2-r)-y}}
 function splash(x,y,v,wide){sfx.splash(v);sprayAt('d',x,y,LVL+1,Math.round(30+v*130),18+40*v,52+92*v);sprayAt('m',x,y,LVL+1,Math.round(8+v*26),12+26*v,34+66*v);for(let i=0;i<13;i++){const a=R(0,6.283),d=(wide||14)*(.3+.9*v)*R(.2,1.5);Waves.froth(x+Math.cos(a)*d,y+Math.sin(a)*d,R(5,11),R(.15,.4)+.25*v);if(i<7)Waves.push(x+Math.cos(a)*d,y+Math.sin(a)*d,6,R(.3,1.6)*(1+v))}Waves.push(x,y,(wide||14)+10*v,-2.5-5*v);Waves.froth(x,y,(wide||14)+6*v,.4+.35*v);sprayAt('b',x,y,LVL-7,Math.round(10+v*34),10,0)}

 /* getting in */
 function enter(){const sp=Math.hypot(p.vx||0,p.vy||0),z=p.z||0,h=p.a;if(sp>1)p.a=Math.atan2(p.vy,p.vx);
  if(onSteps(p.x,p.y)&&z<Q.top+2&&!(p.vz>0)){const s=begin('wade');s.v=sp;p.a=h;return}
  const up=z>Q.top+1.5||p.vz>0,far=Math.min(130,60+sp),dep=poolDepthAt(p.x+Math.cos(p.a)*50,p.y+Math.sin(p.a)*50),head=p.headFirst||up&&sp>105&&dep>=40;p.headFirst=0;
  begin('air',{y:z+pivot(),kind:head?'dive':'drop',v:Math.min(sp,head?far:92),vy:up?Math.min(p.vz||0,70):sp>40?34:18,pitch:head?.45:.08});if(sp>120&&!head)p.sw.vy=46}
 // from the edge: swing the arms, spring, and go in head first where it's deep and feet first where it isn't
 function deckEdge(){if(p.sw||p.veh||p.ins||p.pose||!inPool(p.x,p.y,24)||inPool(p.x,p.y))return null;const x=clamp(p.x,Q.x,Q.x2),y=clamp(p.y,Q.y,Q.y2);
  let nx=x-p.x,ny=y-p.y;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(onSteps(x+1,y)&&nx>.7)return null;return{x,y,a:Math.atan2(ny,nx),deep:poolDepthAt(x+nx*50,y+ny*50)>=40}}
 function goIn(e){dress();p.a=e.a;p.vx=p.vy=0;p.x=e.x-Math.cos(e.a)*6;p.y=e.y-Math.sin(e.a)*6;cam3.idle=0;
  doAct(e.deep?'dive':'hop',e.deep?.72:.45,{fn:()=>{p.headFirst=e.deep?1:0;const v=e.deep?84:46;p.vx=Math.cos(e.a)*v;p.vy=Math.sin(e.a)*v;p.vz=e.deep?42:44;p.x=e.x+Math.cos(e.a)*.5;p.y=e.y+Math.sin(e.a)*.5;p.z=Q.top;enter()}})}

 /* each way of being in the water */
 const DO={
  // in the air over the pool
  air(s,dt){const c=Math.cos(p.a),n=Math.sin(p.a);s.vy-=G0*dt;s.y+=s.vy*dt;p.x+=c*s.v*dt;p.y+=n*s.v*dt;const dive=s.kind==='dive';
   if(dive){s.pitch=slide(s.pitch,Math.PI/2-Math.atan2(s.vy,s.v)+.12,dt*5.2);s.flat=1}else s.flat=0;
   const tip=dive?s.y+Math.cos(s.pitch)*16:s.y-pivot();
   if(!s.broke&&tip<LVL){s.broke=1;const x=p.x+(dive?c*14:0),y=p.y+(dive?n*14:0);splash(clamp(x,Q.x+3,Q.x2-3),clamp(y,Q.y+3,Q.y2-3),dive?.35:.75)}
   if(s.y<LVL+(dive?2:6)){splash(p.x,p.y,dive?.55:.35,12);sfx.bubbles(6);if(dive){mode_(s,'under');s.v*=.9;s.goal='glide'}else{mode_(s,'sink');s.v*=.55}s.vy*=dive?.75:.6}
   keepIn(s)},
  // going down feet first, then floating back up
  sink(s,dt){s.wetIn=1;s.flat=0;const sub=clamp((LVL+4-s.y)/12,0,1);s.vy+=(58*sub-G0*(1-sub)-s.vy*Math.abs(s.vy)*.018*sub-s.vy*1.1*sub)*dt;s.y+=s.vy*dt;s.v*=Math.exp(-dt*1.9);p.x+=Math.cos(p.a)*s.v*dt;p.y+=Math.sin(p.a)*s.v*dt;keepIn(s);
   const f=poolFloorAt(p.x,p.y)+pivot()-5;if(s.y<f){s.y=f;s.vy=Math.max(s.vy,0)}
   if(Math.random()<dt*26)sprayAt('b',p.x,p.y,s.y+8,1,4,0);
   if(poolDepthAt(p.x,p.y)<chin()&&s.mt>.35&&(s.vy>=0||s.mt>1)){mode_(s,'wade');s.rise=pivot()-(s.y-poolFloorAt(p.x,p.y));surface(s);return}
   if(s.vy>0&&s.y>=upright()-3){mode_(s,'swim');s.prone=0;surface(s)}},
  // under the surface: JUMP goes down or comes up, the stick swims along
  under(s,dt,mag,run){const D=poolDepthAt(p.x,p.y),floor=LVL-D;s.air-=dt/airTime();if(s.goal==='glide'&&s.mt>.75)s.goal='up';
   if(s.air<=0&&s.goal!=='up'){s.goal='up';toast('Out of breath. Coming up.')}else if(s.air<.3&&!s.warned){s.warned=1;toast('You need air soon. '+(touchUI?'Tap UP':'Press Space')+' to come up.')}
   const vt=mag*(run?34:23);s.hard=run?1:0;s.v+=(vt-s.v)*(s.v>vt?1.05:1.5)*dt;s.v-=s.v*Math.abs(s.v)*.004*dt;
   const low=Math.min(floor+9,LVL-9),yT=s.goal==='down'?low:s.goal==='up'?flat()+4:s.y,vy=s.goal==='glide'?s.vy:clamp((yT-s.y)*2,-24,s.goal==='up'?26:20);
   s.vy=toward(s.vy,vy,s.goal==='glide'?0:3,dt);if(s.goal==='glide')s.vy+=(9-s.vy*3.6)*dt;if(s.y<floor+8&&s.vy<0)s.vy=toward(s.vy,14,12,dt);
   s.y+=s.vy*dt;const still=s.v<6&&s.goal==='down'&&s.y<low+4;s.pitch=slide(s.pitch,still?1.25:clamp(Math.PI/2-Math.atan2(s.vy,Math.max(s.v,9)),.35,2.7),dt*2.4);s.flat=1;
   p.x+=Math.cos(p.a)*s.v*Math.sin(clamp(s.pitch,.5,2.6))*dt;p.y+=Math.sin(p.a)*s.v*Math.sin(clamp(s.pitch,.5,2.6))*dt;keepIn(s);s.y=Math.max(s.y,poolFloorAt(p.x,p.y)+6);
   advance(s,dt,'breast',Math.max(s.v,vt*.7));if(ahead(p.x,p.y,p.a)<24&&s.v>8)s.v=toward(s.v,6,5,dt);
   if(s.v>40&&Math.random()<dt*30)sprayAt('b',p.x+Math.cos(p.a)*11,p.y+Math.sin(p.a)*11,s.y,1,3,0);
   // breathe out a little at a time
   s.puff=(s.puff||.6)-dt;if(s.puff<0){s.puff=R(.7,1.3);sprayAt('b',p.x+Math.cos(p.a)*13,p.y+Math.sin(p.a)*13,s.y,5+Math.floor(Math.random()*5),4,0);sfx.bubbles(3)}
   if(s.y>LVL-7){Waves.push(p.x,p.y,16,.9*dt*s.v*.12)}
   if(s.goal==='up'&&s.y>=flat()-1.4){mode_(s,'swim');s.prone=1;surface(s)}else if(D<17)s.goal='up'},
  // on the surface
  swim(s,dt,mag,run){const D=poolDepthAt(p.x,p.y),wall=side(p.x,p.y);s.air=Math.min(1,s.air+dt*.3);s.warned=0;
   const kind=mag>.05&&mag<.55?'breast':s.stroke,front=ahead(p.x,p.y,p.a);
   // a hand on the side when you stop next to it
   if(!s.hold&&s.v<10&&!onSteps(p.x,p.y)){const w=front<25?faced(p.x,p.y,p.a):mag<.05&&wall.d<16?wall:null;if(w)s.hold={nx:w.nx,ny:w.ny,t:0}}
   if(s.hold){const h=s.hold,gap=h.nx>0?Q.x2-p.x:h.nx<0?p.x-Q.x:h.ny>0?Q.y2-p.y:p.y-Q.y;h.t+=dt;
    if(mag>.05&&Math.cos(p.a)*h.nx+Math.sin(p.a)*h.ny<.1){if(h.t>.3){s.v=58;s.push=.9;sfx.slosh(1);Waves.push(p.x,p.y,15,-1.4)}s.hold=null}
    else{if(mag<.05||s.al>.3)p.a+=clamp(angDiff(Math.atan2(h.ny,h.nx),p.a),-dt*3,dt*3);p.x+=h.nx*(gap-8)*dt*2.5;p.y+=h.ny*(gap-8)*dt*2.5}}
   s.push=Math.max(0,(s.push||0)-dt);
   const tired=st.sta<=1||p.puffT,fast=run&&!tired,vt=mag<.05||s.hold?0:kind==='breast'?(fast?25:mag<.55?12+mag*16:20):kind==='back'?(fast?34:26):fast?36+st.fit*.07:28;
   s.hard=toward(s.hard,fast?1:0,3,dt);const room=front-22*s.prone,turned=vt*clamp(.4+.6*s.al,.25,1),goal=room<14?Math.min(turned,Math.max(0,room)*2):turned;s.v+=(goal-s.v)*(goal>s.v?1.5:s.push?.55:goal<vt?4:1)*dt;
   s.prone=slide(s.prone,mag>.05&&!s.hold&&front>17||s.v>14&&front>22?1:0,dt*(mag>.05?2.1:1.35));s.flat=s.prone;s.pitch=.13+s.prone*1.39;
   advance(s,dt,kind,Math.max(s.v,vt*.75));const f=s.ph-Math.floor(s.ph),surge=1+s.prone*(kind==='breast'?.55*Math.cos((f-.3)*12.566)*.6+.18*Math.cos((f-.72)*6.283):.09*Math.cos((f-.47)*12.566));
   const v=s.v*Math.max(.2,surge);p.x+=Math.cos(p.a)*v*dt;p.y+=Math.sin(p.a)*v*dt;keepIn(s);
   const yT=upright()+(flat()-upright())*s.prone+clamp(Waves.at(p.x,p.y),-1,1.4)*.6;s.vy+=((yT-s.y)*42-s.vy*9)*dt;s.y+=s.vy*dt;
   if(s.y-pivot()<poolFloorAt(p.x,p.y)&&s.prone<.3&&D>=chin())s.y=poolFloorAt(p.x,p.y)+pivot();
   wake(s,dt,kind);lengths(s,dt,v);
   // stop where you can stand and your feet find the floor
   s.still=mag<.05&&!s.hold&&s.v<9?s.still+dt:0;if(D<chin()&&(s.still>.35||D<15&&s.v<40||D<9)){const y0=s.y;mode_(s,'wade');s.rise=pivot()-(y0-poolFloorAt(p.x,p.y))}},
  // standing or walking on the bottom
  wade(s,dt,mag,run){s.air=1;s.flat=0;s.hold=null;const D=Math.max(0,poolDepthAt(p.x,p.y)),drag=clamp(D/24,0,1),vt=mag*(D<4?70:90*(1-.68*drag))*(run?1.15:1);
   p.vx=toward(p.vx||0,Math.cos(p.a)*vt,mag?4:5,dt);p.vy=toward(p.vy||0,Math.sin(p.a)*vt,mag?4:5,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;s.v=Math.hypot(p.vx,p.vy);
   // the steps are the open side; everywhere else the wall stops you
   const open=Math.abs(p.y-Q.cy)<=Q.stepHalf-6;p.x=clamp(p.x,open?-1e9:Q.x+7,Q.x2-7);p.y=clamp(p.y,Q.y+7,Q.y2-7);if(p.x<Q.x+7&&!open)p.x=Q.x+7;
   if(!inPool(p.x,p.y)){leave();p.z=Q.top-3;sprayAt('d',p.x,p.y,8,8,10,10);return}
   const fl=poolFloorAt(p.x,p.y);s.rise=Math.max(0,(s.rise||0)-dt*26);const z=fl-s.rise;p.z=toward(Number.isFinite(p.z)?p.z:z,z,s.rise>0?30:10,dt);s.y=p.z+pivot();s.pitch=.08;
   if(D>3&&s.v>8){Waves.push(p.x+p.vx*.12,p.y+p.vy*.12,9,dt*s.v*.09);Waves.push(p.x-p.vx*.1,p.y-p.vy*.1,9,-dt*s.v*.09);s.slosh=(s.slosh||0)+dt*s.v;if(s.slosh>26){s.slosh=0;sfx.slosh(s.v/60);if(D<14)sprayAt('d',p.x,p.y,LVL+.5,3,9,20)}}
   // keep going where it's waist deep and you lean in and swim
   s.go=mag>.55&&D>=19?s.go+dt*(run?4:1):0;
   if(D>chin()||s.go>.7){const v=s.v;mode_(s,'swim');s.v=Math.max(v,D>chin()?v:26);s.prone=.15;s.vy=0;s.push=.4;Waves.push(p.x,p.y,13,-1.2)}},
  // over the side: hands on the edge, press up, a foot on the deck, stand
  climb(s,dt){const c=s.climb,u=clamp(s.mt/c.T,0,1),al=ease(u,0,.3);c.x=c.x0+(c.x1-c.x0)*al;c.y=c.yy0+(c.y1-c.yy0)*al;const e=ease(u,.12,.5),k=ease(u,.5,.78),f=ease(u,.72,1),PY=pivot(),top=Q.top;
   const out=-8+e*4.5+k*7.5+f*14,y=c.y0+(top+10.5-c.y0)*e+(k-f)*1.5+(top+PY-top-10.5)*f;p.x=c.x+c.nx*out;p.y=c.y+c.ny*out;p.a=c.a;s.y=y-1.6*hump2(u,0,.16);s.pitch=.05+.32*e+.55*k-.92*f;s.u=u;s.flat=0;
   if(Math.random()<dt*30*(1-u))sprayAt('d',p.x+R(-4,4),p.y+R(-4,4),s.y+R(-8,4),1,3,2);
   if(u>=1){p.x=c.x+c.nx*17;p.y=c.y+c.ny*17;leave();p.z=top;collide(p,8);p.vx=p.vy=0}}};
 const ease=(u,a,b)=>{u=clamp((u-a)/(b-a),0,1);return u*u*(3-2*u)},hump2=(u,a,b)=>u<=a||u>=b?0:Math.sin((u-a)/(b-a)*Math.PI);
 function surface(s){const need=1-s.air;Waves.push(p.x,p.y,13,2.2);Waves.froth(p.x,p.y,14,.5);sprayAt('d',p.x+Math.cos(p.a)*8*(s.flat||0),p.y+Math.sin(p.a)*8*(s.flat||0),LVL+2,12,16,34);sfx.splash(.12);if(need>.2)sfx.gasp();if(need>.55)say(p,'*gasp*',1.1)}
 // move through the stroke at the pace of the water going past, and mark each hand and breath
 function advance(s,dt,kind,v){const was=s.ph;s.ph+=dt*v/(LEN[kind]*(1-.1*s.hard));
  if(s.m!=='swim'||s.prone<.6||s.push>.25)return;const at=(f,r)=>[p.x+Math.cos(p.a)*f-Math.sin(p.a)*r,p.y+Math.sin(p.a)*f+Math.cos(p.a)*r],hit=(ph)=>Math.floor(s.ph-ph)>Math.floor(was-ph),hv=.4+.6*s.hard;
  if(kind!=='breast'){const flip=kind==='back'?-1:1;for(const[o,r]of[[0,1],[.5,-1]]){
    if(hit(o)){const[x,y]=at(17,r*4*flip);sfx.stroke(hv);Waves.push(x,y,8,-1.5-1.6*hv);Waves.froth(x,y,8,.4+.35*hv);sprayAt('d',x,y,LVL+.6,6+Math.round(9*hv),12,22+16*hv,Math.cos(p.a)*10,Math.sin(p.a)*10);sprayAt('b',x,y,LVL-3,4,5,0)}
    if(hit(o+.7)){const[x,y]=at(-3,r*5.5*flip);Waves.push(x,y,8,1.5);Waves.froth(x,y,8,.25);sprayAt('d',x,y,LVL+.8,6+Math.round(5*hv),6,24,Math.cos(p.a)*16,Math.sin(p.a)*16)}}
   for(let i=0;i<6;i++)if(hit(i/6)){const[x,y]=at(-19,(i%2?1:-1)*1.8);Waves.push(x,y,8,-.9-.9*hv);Waves.froth(x,y,9,.32+.34*hv);sprayAt('d',x,y,LVL+.5,3+Math.round(7*hv),9,18+20*hv,Math.cos(p.a)*8,Math.sin(p.a)*8)}
   if(kind==='crawl'&&Stroke.breath(s.ph)&&!Stroke.breath(was))sfx.gasp()}
  else{if(hit(.22)){const[x,y]=at(12,0);Waves.push(x,y,11,1.2);sfx.stroke(.3)}if(hit(.36))sfx.gasp();if(hit(.62)){const[x,y]=at(-15,0);Waves.push(x,y,12,-1.5);Waves.froth(x,y,8,.12);sfx.slosh(.6)}if(hit(.5)){const[x,y]=at(13,0);Waves.froth(x,y,8,.15)}}}
 // the body itself pushes water up in front and leaves a hollow behind it
 function wake(s,dt,kind){const c=Math.cos(p.a),n=Math.sin(p.a),k=s.v*dt;if(s.v>5&&s.prone>.3){Waves.push(p.x+c*15,p.y+n*15,8,k*.1);Waves.push(p.x-c*6,p.y-n*6,10,-k*.05);if(Math.random()<dt*s.v*.2)Waves.froth(p.x+c*R(-22,8)-n*R(-6,6),p.y+n*R(-22,8)+c*R(-6,6),6,.06+.1*s.hard)}
  else if(s.prone<.6&&Math.random()<dt*3)Waves.push(p.x+R(-9,9),p.y+R(-9,9),9,R(-.5,.3))}
 // effort, and a time for each 25 m from end to end
 function lengths(s,dt,v){s.lt+=dt;s.dist+=v*dt;if(s.dist>=100){s.dist-=100;addSt({fit:.06,hp:.06,en:-.16,hun:-.1})}
  const e=p.x<Q.x+32?-1:p.x>Q.x2-32?1:0;if(!e)return;if(s.end!==-e){if(!s.end||s.v<9){s.end=e;s.lt=0}return}
  const t=s.lt;s.end=e;s.lt=0;if(t<90){const best=save.swim25;if(!best||t<best){save.swim25=Math.round(t*10)/10;persist()}toast('25 m in '+t.toFixed(1)+' s'+(best?t<best?'. Your best yet!':'. Your best is '+best.toFixed(1)+' s.':'.'))}}
 function effort(s,dt,mag){const mxS=staminaMax();if(st.sta===undefined)st.sta=mxS;const work=s.m==='swim'||s.m==='under'?s.hard>.5&&s.v>12:false;
  if(work){st.sta=Math.max(0,st.sta-dt*9*(1-st.fit/320));p.breath=Math.min(1,(p.breath||0)+dt*.2)}else{st.sta=Math.min(mxS,st.sta+dt*(mag?5:10));p.breath=Math.max(0,(p.breath||0)-dt*.07)}
  if(st.sta<=0&&!p.puffT){p.puffT=4;toast('Out of breath. Swim easy for a bit.')}if(p.puffT)p.puffT=Math.max(0,p.puffT-dt)}
 // which poses the body is in right now; each fades in and out so one flows into the next
 function weights(s,dt,mag){const T={},pr=s.prone;
  if(s.m==='swim'){const k=mag>.05&&mag<.55?'breast':s.stroke;if(s.hold)T.hold=1;else{T.tread=1-pr;if(s.push>.2)T.glide=pr;else T[k]=pr}}
  else if(s.m==='under'){if(s.goal==='glide'||s.v>42)T.glide=1;else if(s.v<6)T.under=.25,T.tread=.5;else if(s.hard)T.dolphin=1;else T.under=1}
  else if(s.m==='air')T[s.kind==='dive'?'glide':'drop']=1;else if(s.m==='sink')T[s.vy>-6?'tread':'drop']=1;else if(s.m==='wade')T.tread=1;else T[s.u>.62?'stand':'hold']=1;
  const r=dt*(s.m==='air'?6:s.m==='climb'?4.5:3.2);for(const k in Object.assign({},s.w,T))s.w[k]=slide(s.w[k]||0,T[k]||0,r)}

 /* what the rest of the game calls */
 // one frame of moving in or into the water. Returns false when you're on dry land.
 function step(dt,mag,run,al){if(!p.sw){if(p.veh||p.ins||!inPool(p.x,p.y))return false;enter()}
  let s=p.sw;if(s.m!=='climb'&&!inPool(p.x,p.y,12)){leave();return false}
  s.t+=dt;s.mt+=dt;s.al=al===undefined?1:al;DO[s.m](s,dt,mag,run);effort(s,dt,mag);weights(s,dt,mag);
  if(p.sw&&s.m!=='wade'){p.z=s.y-pivot();p.vx=Math.cos(p.a)*s.v;p.vy=Math.sin(p.a)*s.v}p.vz=0;p.land=0;if(p.sw)p.step+=dt*s.v*.05;return true}
 const turn=()=>{const s=p.sw;return!s?9:s.m==='air'||s.m==='climb'||s.m==='sink'?0:s.m==='wade'?5:s.m==='under'?2.6:s.hold?6:5-2.7*s.prone};
 function jump(){const s=p.sw;if(!s)return;if(s.m==='under'){s.goal=s.goal==='up'?'down':'up';return}
  if(s.m!=='swim'&&s.m!=='wade')return;if(poolDepthAt(p.x,p.y)<19){toast('Too shallow to dive here');return}if(s.air<.25){toast('Catch your breath first');return}
  const v=s.v;mode_(s,'under');s.goal='down';s.hold=null;s.v=Math.max(v,16);s.vy=-10;s.pitch=Math.max(s.pitch,1.2);sfx.splash(.18);sfx.bubbles(5);sprayAt('d',p.x,p.y,LVL+1,10,14,34);sprayAt('b',p.x,p.y,LVL-6,14,8,0);Waves.push(p.x,p.y,14,-2.6);Waves.froth(p.x,p.y,13,.5)}
 function climbOut(w){const s=p.sw,y0=s.y;mode_(s,'climb');s.hold=null;s.v=0;s.climb={x:w.x,y:w.y,nx:w.nx,ny:w.ny,a:Math.atan2(w.ny,w.nx),y0:Math.max(y0,LVL-12),T:1.75};const c=s.climb,o=gapAt(w)||0,lx=clamp(p.x,Q.x+12,Q.x2-12),ly=clamp(p.y,Q.y+12,Q.y2-12);c.x=c.x0=w.nx?w.x:lx;c.y=c.yy0=w.ny?w.y:ly;c.x1=w.nx?w.x:lx+o;c.y1=w.ny?w.y:ly+o;sfx.slosh(1);Waves.push(p.x,p.y,14,-1.8)}
 // what the E / USE button does in and around the pool
 function action(){const s=p.sw;if(!s){const e=deckEdge();return e?e.deep?{l:'Dive in',b:'DIVE IN',fn:()=>goIn(e)}:{l:'Jump in',b:'JUMP IN',fn:()=>goIn(e)}:null}
  if(s.m!=='swim'&&s.m!=='wade')return null;const w=side(p.x,p.y);if(w.d<18&&poolDepthAt(p.x,p.y)>8&&!(onSteps(p.x,p.y)&&w.nx<0)&&gapAt(w)!==null)return{l:'Climb out',b:'OUT',fn:()=>climbOut(w)};
  const nx=STROKES[(STROKES.indexOf(s.stroke)+1)%STROKES.length];return{l:'Change to '+NAME[nx].toLowerCase(),b:'STYLE',quiet:s.m==='wade'||s.t-(s.told||0)>7,fn:()=>{s.stroke=save.stroke=nx;s.told=s.t;persist();toast(NAME[nx])}}}
 // the nearest place along this wall with room to stand (a starting block or a lounger can be in the way): how far to shift, or null
 function gapAt(w){for(const o of[0,6,-6,12,-12,18,-18,24,-24]){const x=w.nx?w.x:clamp(p.x,Q.x+12,Q.x2-12)+o,y=w.ny?w.y:clamp(p.y,Q.y+12,Q.y2-12)+o;if((w.nx?y>Q.y+8&&y<Q.y2-8:x>Q.x+8&&x<Q.x2-8)&&free(x+w.nx*17,y+w.ny*17,6))return o}return null}
 function label(){const s=p.sw;return!s?null:s.m==='under'?s.goal==='up'?'DOWN':'UP':'DIVE'}
 return{step,enter,leave,turn,jump,action,label,deckEdge,goIn,climbOut,pivot,NAME,STROKES,airTime,side,ahead,upright,flat,chin,get on(){return!!p.sw}}})();
// every frame, in the pool or not: the water settles, rain dimples it and drops fall back
function poolTick(dt){const o=player.veh||player,near=inPool(o.x,o.y,1400);if(near&&wx.rain>.05&&!player.ins){const n=wx.rain*90*dt;for(let i=0;i<n||Math.random()<n-i;i++){Waves.push(R(POOL.x,POOL.x2),R(POOL.y,POOL.y2),6,-R(.12,.4));if(i>6)break}}
 Waves.step(dt);sprayUpdate(dt);
 // back into your clothes once you leave the poolside
 if(player.swimwear&&!player.sw&&(!inPool(player.x,player.y,POOL.deck+30)||player.veh||player.ins)){player.swimwear=0;if(typeof wearSwim==='function')wearSwim()}}
