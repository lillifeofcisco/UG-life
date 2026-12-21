// Interactions (js/interact.js): timed actions, going in and out of buildings, sitting,
// the bag, buying and eating food, the mall till, the ATM, phone battery and charging.
// Run from the repo: node tests/interact.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

test('doAct runs for its duration, locks the player, then calls back',()=>{
 const g=loadGame();
 g.run('globalThis.__done=0;doAct("wait",1,{fn:()=>__done++})');
 assert.ok(g.run('busy()'));
 g.run('actTick(.5)');
 assert.equal(g.run('__done'),0);
 g.run('actTick(.6)');
 assert.equal(g.run('__done'),1);
 assert.ok(!g.run('busy()'));
 g.run('doAct("look",1,{lock:false})');
 assert.ok(!g.run('busy()'),'unlocked actions do not block input');
});

test('a chained action is not cut short by the one that started it',()=>{
 const g=loadGame();
 g.run('doAct("a",.2,{fn:()=>doAct("b",.5)});actTick(.3)');
 assert.equal(g.run('player.act&&player.act.k'),'b');
});

test('going into a hall and back out lands you outside its door',()=>{
 const g=loadGame();
 const d=g.run('DOORS.akuafo');
 assert.ok(d,'Akuafo has a door');
 g.run('player.x=DOORS.akuafo.ox;player.y=DOORS.akuafo.oy');
 const a=g.run('interactNow()');
 assert.match(a.l,/Open the door/);
 g.run('interactNow().fn()');g.settle();
 assert.equal(g.run('player.ins&&player.ins.k'),'akuafo');
 assert.equal(g.run('player.ins.t'),'hall');
 assert.ok(g.run('inRoom(player.x,player.y)===IN.hall'));
 g.run('player.x=IN.hall.exit.x;player.y=IN.hall.exit.y');
 assert.equal(g.run('interactNow().l'),'Go outside');
 g.run('interactNow().fn()');g.settle();
 assert.equal(g.run('player.ins'),null);
 assert.ok(g.run('Math.hypot(player.x-DOORS.akuafo.ox,player.y-DOORS.akuafo.oy)<30'));
 assert.equal(g.run('player.z'),0);
});

test('the hall stairs rise step by step to the upstairs floor',()=>{
 const g=loadGame();
 const u=g.run('IN.hall.L.up'),o=g.run('IN.hall.o');
 const x=o.x+u.sx+u.sw/2;
 const zs=[];for(let y=u.sy0;y>=u.sy1;y-=8)zs.push(g.run(`zAt(${x},${o.y+y})`));
 for(let i=1;i<zs.length;i++)assert.ok(zs[i]>=zs[i-1],'never steps down while climbing');
 assert.ok(zs[0]<=u.z/12+1e-9);
 assert.equal(zs[zs.length-1],u.z);
 assert.equal(g.run(`zAt(${x},${o.y+u.y-10})`),u.z,'upstairs floor height');
});

test('you cannot walk off the upstairs landing except by the stairs',()=>{
 const g=loadGame();
 const u=g.run('IN.hall.L.up'),o=g.run('IN.hall.o');
 g.run(`player.ins={t:"hall",k:"volta",door:DOORS.volta};globalThis.__o={x:${o.x+100},y:${o.y+u.y+20},z:40};inCollide(__o,8)`);
 assert.ok(g.run('__o.y')<=o.y+u.y-2,'pushed back onto the landing');
});

test('sitting takes the seat, standing frees it, and resting restores energy',()=>{
 const g=loadGame();
 g.run('const b=benches[0],q=seatSpot(b);player.x=q.x;player.y=q.y+4');
 assert.ok(g.run('nearSeat()===benches[0]'));
 g.run('sitDown(benches[0])');g.settle();
 assert.equal(g.run('player.pose'),'sit');
 assert.ok(g.run('benches[0].occ===player'));
 g.run('st.en=20;seatTick(60)');
 assert.ok(Math.abs(g.run('st.en')-28)<1e-9,'8 energy a minute while seated');
 g.run('standUp()');
 assert.equal(g.run('player.pose'),null);
 assert.equal(g.run('benches[0].occ'),null);
});

test('a seat someone else is using is not offered',()=>{
 const g=loadGame();
 g.run('const b=benches[0],q=seatSpot(b);player.x=q.x;player.y=q.y;b.occ={}');
 assert.ok(g.run('nearSeat()!==benches[0]'));
});

test('bag size depends on the bag you chose',()=>{
 const g=loadGame();
 const cap=b=>g.run('save.look=Object.assign({},playerLook(),{bag:"'+b+'"});bagCap()');
 assert.equal(cap('backpack'),8);
 assert.equal(cap('none'),2);
 g.run('save.look=Object.assign({},playerLook(),{bag:"none"});st.inv=[]');
 assert.ok(g.run('addItem({n:"A"})'));
 assert.ok(g.run('addItem({n:"B"})'));
 assert.ok(!g.run('addItem({n:"C"})'),'a full bag refuses');
 assert.equal(g.run('st.inv.length'),2);
 assert.match(g.lastToast(),/bag is full/);
});

test('buying food pays the vendor, then eating it fills you up and passes time',()=>{
 const g=loadGame();
 g.run('save.money=50;st.hun=20;st.inv=[]');
 const t=g.run('gameMin');
 g.run('buy("bush","Jollof and chicken",35,60,5)');g.settle();
 assert.equal(g.run('save.money'),15);
 assert.equal(g.run('player.hold&&player.hold.n'),'Jollof and chicken');
 assert.equal(g.run('mode'),'actCard','asks to eat now or bag it');
 g.run('player.x=-5000;player.y=-5000;pickOpt(0)');g.settle();
 assert.ok(g.run('st.hun')>=79,'60 hunger from the meal');
 assert.equal(g.run('player.hold'),null);
 assert.equal(g.run('gameMin'),t+6,'eating takes six game minutes');
 assert.ok(g.run('st.rel.dede')>30,'the vendor likes you a bit more');
});

test('food you bag can be eaten later from the bag',()=>{
 const g=loadGame();
 g.run('save.money=50;st.inv=[];buy("market","Kelewele",8,22,2)');g.settle();
 const i=g.run('cardOpts.findIndex(o=>/bag/.test(o.t))');
 g.run('pickOpt('+i+')');g.settle();
 assert.equal(g.run('st.inv.length'),1);
 assert.equal(g.run('st.inv[0].n'),'Kelewele');
 g.run('st.hun=10;useItem(0)');g.settle();
 assert.equal(g.run('st.inv.length'),0);
 assert.ok(g.run('st.hun')>=31);
});

test('you cannot eat when full, but you can still drink',()=>{
 const g=loadGame();
 g.run('st.hun=99;st.inv=[{n:"Bread",h:30},{n:"Bottled water",h:2,dr:true}];useItem(0)');
 assert.equal(g.run('st.inv.length'),2);
 assert.match(g.lastToast(),/full/);
 g.run('useItem(1)');g.settle();
 assert.equal(g.run('st.inv.length'),1);
});

test('the mall till charges for what you picked and bags it',()=>{
 const g=loadGame();
 g.run('player.ins={t:"mall",k:"mall",door:DOORS.mall};save.money=100;st.inv=[];cart.length=0');
 const shelf=g.run('IN.mall.L.shelf.filter(s=>!s.k).slice(0,2)');
 for(const s of shelf){g.run(`takeShelf(IN.mall.L.shelf.find(x=>x.n===${JSON.stringify(s.n)}))`);g.settle()}
 assert.equal(g.run('cart.length'),2);
 g.run('tillCard()');
 assert.equal(g.run('mode'),'actCard');
 g.run('pickOpt(0)');g.settle();
 const total=shelf.reduce((a,s)=>a+s.p,0);
 assert.equal(g.run('save.money'),100-total);
 assert.equal(g.run('cart.length'),0);
 assert.equal(g.run('st.inv.length'),2);
});

test('the ATM moves money between bank and MoMo',()=>{
 const g=loadGame();
 g.run('save.money=60;atmUse({x:player.x+5,y:player.y})');g.settle();
 assert.equal(g.run('st.bank'),350,'a new account starts with GH₵350');
 assert.equal(g.run('mode'),'actCard');
 g.run('pickOpt(1)');g.settle(); // withdraw 100
 assert.equal(g.run('st.bank'),250);
 assert.equal(g.run('save.money'),160);
 g.run('atmUse({x:player.x+5,y:player.y})');g.settle();
 g.run('pickOpt(3)');g.settle(); // deposit 50
 assert.equal(g.run('st.bank'),300);
 assert.equal(g.run('save.money'),110);
 g.run('st.bank=20;atmUse({x:player.x+5,y:player.y})');g.settle();
 assert.ok(g.run('cardOpts[0].dis'),'cannot withdraw more than the bank holds');
});

test('the phone battery drains faster in use and dies only while open',()=>{
 const g=loadGame();
 g.run('st.bat=50;mode="play";batTick(100)');
 const idle=50-g.run('st.bat');
 g.run('st.bat=50;mode="phone";batTick(100)');
 const using=50-g.run('st.bat');
 assert.ok(using>idle*5);
 g.run('st.bat=.01;mode="phone";batTick(1)');
 assert.equal(g.run('mode'),'play');
 assert.match(g.lastToast(),/died/);
});

test('charging in your room fills the battery and you must collect the phone',()=>{
 const g=loadGame();
 g.run('player.ins={t:"hall",k:"commonwealth",door:DOORS.commonwealth};player.z=40');
 const s=g.run('sockets().find(s=>s.free&&s.z===40)');
 assert.ok(s,'your desk has a free socket');
 g.run(`player.x=${s.x};player.y=${s.y};st.bat=10;plugIn(sockets().find(s=>s.free&&s.z===40))`);g.settle();
 assert.ok(g.run('chg'));
 g.run('batTick(200)');
 assert.equal(g.run('st.bat'),100);
 assert.equal(g.run('interactNow().l'),'Pick up your phone');
 g.run('unplug()');g.settle();
 assert.equal(g.run('chg'),null);
});

test('paid sockets charge you first',()=>{
 const g=loadGame();
 g.run('player.ins={t:"hall",k:"volta",door:DOORS.volta};player.z=0;save.money=1');
 const paid=g.run('sockets().find(s=>s.price)');
 assert.equal(paid.price,2);
 g.run('plugIn(sockets().find(s=>s.price))');g.settle();
 assert.equal(g.run('chg'),null,'not enough money, so no charging');
});

test('knocking on a friend\'s door finds them in their own hall',()=>{
 const g=loadGame();
 g.run('player.ins={t:"hall",k:"volta",door:DOORS.volta};player.z=40');
 assert.equal(g.run('whoBehind(IN.hall.doors.find(d=>d.friend==="b"))'),'esi','Esi lives in Volta');
 g.run('player.ins={t:"hall",k:"commonwealth",door:DOORS.commonwealth}');
 assert.equal(g.run('whoBehind(IN.hall.doors[0])'),'mine');
});
