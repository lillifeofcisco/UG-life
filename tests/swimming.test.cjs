// The swimming pool: its depth, who may go in, every way in and out, the strokes, breath, the water's movement
// and swimwear. Runs without a browser; tests/swimming-3d.test.cjs checks the picture.
const test=require('node:test'),assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');
const same=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m); // arrays from the game's own world
const HELP=`peds.length=0;veh.length=0;v3='ready';view='tp';
function hold(sec,k,fn){for(const q in keys)keys[q]=false;for(const q of k||[])keys[q]=true;const n=Math.round(sec*60);for(let i=0;i<n;i++){update(1/60);if(fn&&fn()===true)return i/60}return -1}
function put(x,y,a){Swim.leave();player.x=POOL.x+x;player.y=POOL.y+y;player.a=cam3.yaw=a;player.vx=player.vy=player.vz=0;player.pose=player.act=null;player.z=surfaceHeightAt(player.x,player.y)}
function afloat(x,y,a,o){put(x,y,a);Swim.enter();Object.assign(player.sw,{m:'swim',y:Swim.upright(),vy:0,t:1,mt:1},o||{})}`;
const game=o=>{const g=loadGame(Object.assign({save:{money:80,done:[]}},o||{}));const run=g.run;run(HELP);g.run=code=>run('{'+code+'}');return g};

test('the pool is 25 m by 12.5 m, with steps, a shallow end you can stand in and a deep end you cannot',()=>{
 const g=game(),r=g.run(`({w:POOL.w/20,h:POOL.h/20,water:POOL.water<POOL.top,steps:[1,2,3,4,5].map(i=>poolDepthAt(POOL.x+(i-.5)*POOL.stepD,POOL.cy)),beside:poolDepthAt(POOL.x+5,POOL.y+20),shallow:poolDepthAt(POOL.x+100,POOL.y+60),deep:poolDepthAt(POOL.x2-30,POOL.y+60),chin:Swim.chin(),deck:surfaceHeightAt(POOL.x-20,POOL.cy),drop:surfaceHeightAt(POOL.x2-30,POOL.cy)})`);
 assert.equal(r.w,25);assert.equal(r.h,12.5);assert.ok(r.water,'the water lies below the deck');
 for(let i=1;i<r.steps.length;i++)assert.ok(r.steps[i]>r.steps[i-1],'each step is deeper: '+r.steps);
 assert.ok(r.steps[0]<5&&r.beside>20,'steps only in the middle of the wall');
 assert.ok(r.shallow<r.chin&&r.deep>r.chin*1.8,'stand in the shallow end, swim in the deep end');
 assert.ok(Math.abs(r.deck-1.3)<.01&&r.drop<-50)});

test('only you can go in: other people and cars are kept out',()=>{
 const g=game(),r=g.run(`const o={x:POOL.x2-3,y:POOL.cy};for(let i=0;i<30;i++){o.x-=1;collide(o,7)}
  const me={x:POOL.x2+8,y:POOL.cy+20,wet:true};me.x-=40;collide(me,7);({other:inPool(o.x,o.y),me:inPool(me.x,me.y),spots:SPOTS.filter(s=>inPool(s.x,s.y)).length,trees:trees.filter(t=>inPool(t.x,t.y,POOL.deck-4)).length})`);
 assert.equal(r.other,false,'someone walking into the pool is stopped at the edge');assert.equal(r.me,true);assert.equal(r.spots,0);assert.equal(r.trees,0,'no trees on the poolside')});

test('walk down the steps, wade, and start swimming by yourself when it gets deep',()=>{
 const g=game(),r=g.run(`put(-30,POOL.h/2,0);const seen=[],zs=[];let lastX=player.x,back=0;hold(9,['w'],()=>{const m=player.sw?player.sw.m:'land';if(seen[seen.length-1]!==m)seen.push(m);if(m==='wade')zs.push(player.z);if(player.x<lastX-.5)back++;lastX=player.x});({seen,zs,back,x:player.x-POOL.x,prone:player.sw.prone,suit:player.swimwear})`);
 same(r.seen,['land','wade','swim']);assert.equal(r.back,0,'never thrown backwards');
 for(let i=1;i<r.zs.length;i++)assert.ok(Math.abs(r.zs[i]-r.zs[i-1])<1.5,'feet follow the steps smoothly');
 assert.ok(r.prone>.95,'lying flat');assert.ok(r.x>100);assert.ok(r.suit,'in swimwear')});

test('swim to the far wall, hold on, climb out, and stand on the deck in your own clothes again after leaving',()=>{
 const g=game(),r=g.run(`afloat(300,60,0,{prone:1,v:26});const xs=[];const t=hold(20,['w'],()=>{xs.push(player.x);return !!player.sw.hold});hold(.8,[]);const at=interactNow();useE();const modes=[];hold(2.6,[],()=>{modes.push(player.sw?player.sw.m:'land')});
  const out={t,max:Math.max(...xs)-POOL.x,l:at&&at.l,modes:[...new Set(modes)],deck:!inPool(player.x,player.y)&&Math.abs(player.z-POOL.top)<.2,x:player.x-POOL.x2,suit:player.swimwear};put(700,300,0);hold(.5,[]);out.after=!!player.swimwear;out`);
 assert.ok(r.t>0,'took hold of the wall');assert.ok(r.max<500,'never through the wall');assert.equal(r.l,'Climb out');
 same(r.modes,['climb','land']);assert.ok(r.deck,'standing on the deck');assert.ok(r.x>8&&r.x<40);assert.ok(r.suit);assert.equal(r.after,false,'changed back away from the pool')});

test('dive in where it is deep, jump in where it is shallow',()=>{
 const g=game(),r=g.run(`put(518,42,Math.PI);const a=interactNow();useE();const s1=[];hold(6,['w'],()=>{const m=player.sw?player.sw.m+(player.sw.kind?':'+player.sw.kind:''):'land';if(s1[s1.length-1]!==m)s1.push(m)});
  put(100,-14,Math.PI/2);const b=interactNow();useE();const s2=[];let low=0;hold(4,[],()=>{const m=player.sw?player.sw.m+(player.sw.kind?':'+player.sw.kind:''):'land';if(s2[s2.length-1]!==m)s2.push(m);if(player.sw&&player.sw.m!=='air')low=Math.min(low,player.z-poolFloorAt(player.x,player.y))});({a:a.l,b:b.l,s1,s2,low})`);
 assert.equal(r.a,'Dive in');assert.equal(r.b,'Jump in');
 same(r.s1,['land','air:dive','under:dive','swim:dive'],'head first, a glide, then swimming');
 same(r.s2.filter(m=>m!=='swim:drop'),['land','air:drop','sink:drop','wade:drop'],'feet first, then standing');assert.ok(r.low>-6,'feet stay on the floor: '+r.low)});

test('running off the edge never leaves you standing on water',()=>{
 for(const[x,y,a]of[[250,-40,1.571],[250,290,-1.571],[540,125,3.1416],[-40,30,0]]){const g=game(),r=g.run(`put(${x},${y},${a});let bad=0,inn=0;hold(3,['w','shift'],()=>{if(inPool(player.x,player.y,-4)){inn++;if(!player.sw)bad++}});({bad,inn})`);assert.ok(r.inn>20,'went in');assert.equal(r.bad,0)}});

test('under water you hold your breath, come up in time, and JUMP brings you up sooner',()=>{
 const g=game(),r=g.run(`afloat(420,125,Math.PI);tryJump();let deep=0;const up=hold(60,[],()=>{deep=Math.min(deep,player.sw.y);return player.sw.m==='swim'});const air=Swim.airTime(),hp=st.hp;
  afloat(420,125,Math.PI);tryJump();hold(2.5,[]);const l1=Swim.label();tryJump();const l2=Swim.label(),quick=hold(10,[],()=>player.sw.m==='swim');({up,air,deep:deep-POOL.water,floor:-poolDepthAt(player.x,player.y),l1,l2,quick,hp})`);
 assert.ok(r.up>r.air&&r.up<r.air+6,'came up when the air ran out: '+r.up+' of '+r.air);assert.ok(r.deep<-35&&r.deep>r.floor+4,'near the floor, not through it');
 assert.equal(r.l1,'UP');assert.equal(r.l2,'DOWN');assert.ok(r.quick>0&&r.quick<4);assert.ok(r.hp>80,'nobody drowns');
 assert.ok(g.toasts.some(t=>/Out of breath/.test(t)))});

test('a swimmer can never leave the water through a wall or the floor, whatever they do',()=>{
 const g=game({seed:77}),r=g.run(`afloat(250,125,0);let bad='',n=0;const K=['w','a','s','d','shift'];for(let i=0;i<90&&!bad;i++){cam3.yaw=Math.random()*6.28;const k=K.filter(()=>Math.random()<.4);if(Math.random()<.4)tryJump();
   hold(.6,k,()=>{n++;const s=player.sw;if(![player.x,player.y,player.z].every(Number.isFinite))bad='NaN';if(s&&s.m!=='climb'&&s.m!=='wade'&&!inPool(player.x,player.y))bad='out '+s.m;if(s&&s.m==='under'&&s.y<poolFloorAt(player.x,player.y)+3)bad='floor'})}({bad,n})`);
 assert.equal(r.bad,'');assert.ok(r.n>3000)});

test('real speeds: an easy crawl near 1.4 m a second, faster when you go hard, slower breaststroke',()=>{
 const g=game(),v=g.run(`const sp=(k,keys)=>{save.stroke=k;st.sta=100;afloat(60,60,0,{prone:1,v:24,stroke:k});hold(3,keys);const x=player.x,p=player.sw.ph;hold(5,keys);return{v:(player.x-x)/5/20,c:(player.sw.ph-p)/5*60}};({crawl:sp('crawl',['w']),fast:sp('crawl',['w','shift']),breast:sp('breast',['w']),back:sp('back',['w'])})`);
 assert.ok(v.crawl.v>1.2&&v.crawl.v<1.6,'crawl '+v.crawl.v);assert.ok(v.fast.v>v.crawl.v+.25&&v.fast.v<2.1,'fast '+v.fast.v);assert.ok(v.breast.v<v.crawl.v&&v.breast.v>.7);assert.ok(v.back.v<=v.crawl.v);
 for(const k of['crawl','fast'])assert.ok(v[k].c>25&&v[k].c<56,k+' arm cycles a minute: '+v[k].c)});

test('front crawl looks like front crawl: arms take turns, pull under water, recover over it, and the body rolls',()=>{
 const g=game(),r=g.run(`const s={stroke:'crawl',ph:0,t:0,prone:1,pitch:1.5,hard:0,w:{crawl:1}},o=Stroke.blank(),out=[];for(let i=0;i<300;i++){s.ph=i/100;s.t=i/60;Stroke.mix(s,o);out.push(Object.assign({},o))}out`);
 const above=k=>r.map(o=>-o[k]-1.5>0),R=above('rx'),L=above('lx');
 const share=a=>a.filter(Boolean).length/a.length;for(const a of[R,L])assert.ok(share(a)>.15&&share(a)<.4,'a third or less of the cycle over the water: '+share(a));
 assert.equal(R.filter((v,i)=>v&&L[i]).length,0,'never both arms in the air');
 const roll=r.map(o=>o.roll+o.chest),deg=(Math.max(...roll)-Math.min(...roll))*57.3;assert.ok(deg>60&&deg<100,'shoulders roll '+deg);
 const deepest=Math.max(...r.map(o=>o.rx));assert.ok(deepest>9&&deepest<17,'the hand pulls deep under the body');
 const j=k=>Math.max(...r.map((o,i)=>i?Math.abs(o[k]-r[i-1][k]):0));for(const k of['rx','ry','rz','lx','ly','lz'])assert.ok(j(k)<1.2,k+' never jumps: '+j(k));
 for(const o of r)for(const k in o)assert.ok(Number.isFinite(o[k]),k);
 const br=[...Array(6)].map((_,k)=>Math.sign(g.run('Stroke.breath('+(.8+k*1.5)+')')));assert.deepEqual(br,[1,-1,1,-1,1,-1],'breathes to alternate sides')});

test('every pose gives real numbers and mixes add up',()=>{
 const g=game(),bad=g.run(`const bad=[];for(const n in Stroke.poses)for(let i=0;i<40;i++){const o=Stroke.mix({stroke:'crawl',ph:i/20,t:i/9,prone:1,pitch:1.2,hard:1,wetIn:1,w:{[n]:1}},Stroke.blank());for(const k of Stroke.KEYS)if(!Number.isFinite(o[k]))bad.push(n+'.'+k)}bad`);
 assert.deepEqual([...bad],[])});

test('the water moves when you do, ripples reach the walls, and it calms down again',()=>{
 const g=game(),r=g.run(`const top=()=>{let m=0;for(const v of Waves.h)m=Math.max(m,Math.abs(v));return m},flat0=top();Waves.push(POOL.cx,POOL.cy,16,-5);const near=Math.abs(Waves.at(POOL.cx,POOL.cy));let wall=0;for(let i=0;i<360;i++){Waves.step(1/60);wall=Math.max(wall,Math.abs(Waves.at(POOL.cx,POOL.y+2)))}
  let worst=0;for(let i=0;i<900;i++){if(i<500&&i%5===0)Waves.push(POOL.x+(i*37)%500,POOL.y+(i*53)%250,14,i%2?6:-6);Waves.step(1/60);worst=Math.max(worst,top())}for(let i=0;i<900;i++)Waves.step(1/60);({flat0,near,wall,worst,after:top(),moving:Waves.moving})`);
 assert.equal(r.flat0,0);assert.ok(r.near>2);assert.ok(r.wall>.02,'the ring reaches the side');assert.ok(Number.isFinite(r.worst)&&r.worst<=7,'never blows up');assert.equal(r.after,0,'flat again');assert.equal(r.moving,false)});

test('no phone, bag or cars while you swim, and fainting takes you out of the water',()=>{
 const g=game(),r=g.run(`afloat(300,125,0);enterExit();const inCar=!!player.veh;openPhone();const m1=mode;bagCard();const m2=mode,sp=!!nearSpot(),on=!!player.sw;faint();({inCar,m1,m2,sp,on})`);g.settle();const wet=g.run('!!player.sw||inPool(player.x,player.y)');
 assert.equal(r.inCar,false);assert.equal(r.m1,'play');assert.equal(r.m2,'play');assert.ok(g.toasts.some(t=>/bag is on the deck/.test(t)));assert.equal(r.sp,false);assert.ok(r.on);assert.equal(wet,false)});

test('changing stroke is remembered, and saves from before the pool still load',()=>{
 const g=game(),r=g.run(`afloat(300,125,0);hold(.2,[]);const was=player.sw.stroke,a=interactNow();useE();({was,b:a.b,now:player.sw.stroke,saved:save.stroke,stored:JSON.parse(localStorage.getItem('legonlife1')).stroke})`);
 assert.equal(r.was,'crawl');assert.equal(r.now,'breast');assert.equal(r.saved,'breast');assert.equal(r.stored,'breast');
 const h=game({save:{money:80,done:[],stroke:'back'}});assert.equal(h.run(`afloat(300,125,0);player.sw.stroke`),'back')});

test('swimming uses energy and builds fitness, and a 25 m length is timed',()=>{
 const g=game(),r=g.run(`st.en=80;const f=st.fit;afloat(14,60,0,{prone:1,v:20});player.sw.hold=null;const en=st.en;hold(20,['w']);({en:en-st.en,fit:st.fit-f,t:save.swim25})`);
 assert.ok(r.en>0,'costs energy');assert.ok(r.fit>0,'builds fitness');assert.ok(r.t>12&&r.t<20,'the length was timed: '+r.t);assert.ok(g.toasts.some(t=>/^25 m in/.test(t)))});
