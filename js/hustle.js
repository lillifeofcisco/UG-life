// The hustle: buy mobile data in bulk on the phone and sell it to students around campus.
//
// Students who want data show a green sign with how many GB they need. You choose the price:
// fair, high, or a friend price, and some ask to pay later. Every hall remembers how you treat
// its students, and loyal halls send phone orders. Selling is not allowed on campus, so a guard
// who sees it gives you a star (js/security.js). It all starts when you first buy data.

const PACKS=[{gb:5,p:20},{gb:20,p:70},{gb:50,p:160,sim:1}];
const UPG={shoes:{n:'Running shoes',p:90,d:'Run 12% faster. Handy when security comes'},sim:{n:'Reseller SIM',p:150,d:'Hold 60 GB instead of 20, and buy the 50 GB pack'}};
const RANKS=[[0,'Beginner'],[60,'Side hustler'],[200,'Supplier'],[500,'The Plug'],[1200,'Data boss']];
const GB_FAIR=6;
// what makes some halls different. The rest pay the normal price
const HABIT={commonwealth:{d:'Pays 30% more after 6 PM',mul:()=>tod()>=18*60||tod()<4*60?1.3:1},
 volta:{d:'Buys big bundles for the whole room',gb:[4,6,8],mul:()=>.95},
 akuafo:{d:'Wants it cheap, but gets loyal twice as fast',loy:2,mul:()=>.85}};
// how likely each kind of student is to pay you back
const TRUST={studious:.92,shy:.92,friendly:.85,sporty:.78,hustler:.6,party:.5};

function HS(){const h=st.hs,d={on:0,hint:0,gb:0,cost:0,sold:0,profit:0,best:0,day:-1,dayP:0,dayN:0,shoes:0,sim:0,next:0};
 for(const k in d)if(typeof h[k]!=='number'||!isFinite(h[k]))h[k]=d[k];
 if(!h.loyal||typeof h.loyal!=='object'||Array.isArray(h.loyal))h.loyal={};if(!Array.isArray(h.owe))h.owe=[];if(h.order===undefined)h.order=null;
 if(h.day!==dayN()){h.day=dayN();h.dayP=0;h.dayN=0}return h}
const gbCap=()=>HS().sim?60:20,half=v=>Math.round(v*2)/2;
const loyal=k=>HS().loyal[k]||0;
function addLoyal(k,d){const h=HABIT[k];HS().loyal[k]=cl(loyal(k)+(d>0&&h&&h.loy||1)*d)}
const loyalName=v=>v>=75?'Loyal':v>=45?'Regulars':v>=20?'Know you':'New';
const rankOf=p=>{let r=0;RANKS.forEach((x,i)=>{if(p>=x[0])r=i});return r};
const hallMul=k=>HABIT[k]?HABIT[k].mul():1;

/* ---------- stock ---------- */
function buyData(i){const h=HS(),k=PACKS[i];if(!k)return;if(k.sim&&!h.sim)return toast('You need the Reseller SIM for that pack');
 if(h.gb+k.gb>gbCap())return toast('Your SIM holds '+gbCap()+' GB. Sell some first');if(!pay(k.p,'Data stock '+k.gb+' GB'))return;
 h.gb+=k.gb;h.cost+=k.p;if(!h.on){h.on=1;h.next=gameMin+40;hustleWants(true);setTimeout(()=>toast('Look for students with a green sign. Don\'t let security see you sell!'),1200)}
 persist();drawPhone();toast('You bought '+k.gb+' GB. You have '+h.gb+' GB to sell')}
function buyUpgrade(k){const h=HS(),u=UPG[k];if(!u||h[k])return;if(!pay(u.p,u.n))return;h[k]=1;persist();drawPhone();sfx.win();toast(u.n+': '+u.d)}
// a sale: the profit is what they paid less what that data cost you
function soldGb(gb,amt){const h=HS(),c=h.gb?h.cost/h.gb*gb:0,r=rankOf(h.profit);h.gb-=gb;h.cost=h.gb?Math.max(0,h.cost-c):0;h.sold+=gb;h.dayN++;hustleEarn(amt-c,r)}
function hustleEarn(p,r0){const h=HS();h.profit+=p;h.dayP+=p;h.best=Math.max(h.best,h.dayP);const r=rankOf(h.profit);
 if(r>r0){setTimeout(()=>{banner(RANKS[r][1]+'!','Total profit '+fmtM(h.profit));sfx.win()},700)}persist()}

/* ---------- who wants data ---------- */
let hsT=0;
function hustleWants(force){const per=Math.floor(gameMin/180);for(const p of peds){if(p.named||p.lect||p.fixed||p.guard)continue;if(p.wantK===per&&!force)continue;p.wantK=per;
  const H=HABIT[p.home];p.want=Math.random()<.42+loyal(p.home)/500?{gb:pick(H&&H.gb||[1,2,2,3,3,5]),later:Math.random()<.22}:null}}
const wantsData=p=>!!(st&&HS().on&&p.want&&!p.need&&!p.fight&&!p.follow&&!p.hold);
function buyers(){if(!st||!HS().on||player.ins||SEC.w)return[];const o=player.veh||player;return peds.filter(p=>p.want&&!p.hidden&&!p.need&&p.state!=='fallen'&&Math.abs(p.x-o.x)<650&&Math.abs(p.y-o.y)<650&&wantsData(p))}
function buyerNear(){if(player.veh||player.ins||player.sw||mode!=='play'||!st||!HS().on)return null;const s=nearSpot();if(s&&s.kind==='order')return null;
 let best=null,bd=50;for(const p of buyers()){const d=dist(p,player);if(d<bd){bd=d;best=p}}return best}
function buyerMark(x,y,gb){const t=gb+' GB';ctx.font='900 12px Nunito,sans-serif';const w=ctx.measureText(t).width+14;ctx.fillStyle='#15803d';rr(x-w/2,y-10,w,20,8);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+.5)}

/* ---------- a sale ---------- */
function sellCard(p){const h=HS(),w=p.want,hall=BK[p.home]?BK[p.home].s:'campus',fair=half(w.gb*GB_FAIR*hallMul(p.home)),high=half(fair*1.35),low=half(fair*.8);
 if(SEC.w){say(p,'Security is chasing you! Not now.',2);return}
 p.mem.met=1;const chat={t:'Just say hello',alt:1,fn:()=>talkTo(p,1)};
 if(h.gb<w.gb)return card(p.name+' wants '+w.gb+' GB','You only have '+h.gb+' GB. Buy more in the Hustle app.',[{t:'Open the Hustle app',fn:()=>openPhone('hustle')},chat],'#0d9488');
 const seen=secWatching(),info=TRAITS[p.trait].d+' from '+hall+' · '+loyalName(loyal(p.home))+(HABIT[p.home]?' · '+HABIT[p.home].d:'')+'.'+(seen?' ⚠️ A guard is watching you right now!':'');
 const cost=h.cost/h.gb*w.gb,pr=v=>'Profit '+fmtM(v-cost);
 if(w.later)return card(p.name+' wants '+w.gb+' GB','"Chale, my MoMo is empty. I go pay you later today?" '+info,[
  {t:'Give it on credit  '+fmtM(half(fair*1.2)),d:pr(half(fair*1.2))+', if they pay',fn:()=>sellOn(p,half(fair*1.2))},
  {t:'Sorry, cash only',d:'They look for someone else',fn:()=>{p.want=null;say(p,'Ok, no wahala.',1.8)}},chat],'#0d9488');
 card(p.name+' wants '+w.gb+' GB',info+' You have '+h.gb+' GB.',[
  {t:'Fair price  '+fmtM(fair),d:pr(fair)+' · always accepted',fn:()=>sellTo(p,fair,3)},
  {t:'Push for  '+fmtM(high),d:pr(high)+' · they may refuse',fn:()=>pushPrice(p,fair,high)},
  {t:'Friend price  '+fmtM(low),d:pr(low)+' · the hall will like you more',fn:()=>sellTo(p,low,8)},chat],'#0d9488')}
function pushPrice(p,fair,high){const pr=clamp(.4+loyal(p.home)/300+st.rep/500+(p.trait==='party'?.12:p.trait==='hustler'?-.15:0),.1,.85);
 if(Math.random()<pr)return sellTo(p,high,1);
 const last=half(fair*.9);addLoyal(p.home,-2);
 card(p.name+' shakes their head','"'+pick(['Ei, that is too much!','Chale, MTN itself is cheaper!','Do you think I am a fresher?'])+' '+fmtM(last)+', last price."',[{t:'Take '+fmtM(last),fn:()=>sellTo(p,last,1)}],'#0d9488',()=>{p.want=null;say(p,'I\'ll find somebody else.',1.8)},'Let them go')}
function sellTo(p,amt,loy){const gb=p.want.gb;p.want=null;p.rel=cl(p.rel+4);addLoyal(p.home,loy);rememberPed(p);cash(amt,null,'Sold '+gb+' GB to '+p.name);soldGb(gb,amt);say(p,pick(['It has entered! Thanks.','Sharp! You be correct.','Nice one, my plug!']),2.2);
 toast('Sold '+gb+' GB. Profit today '+fmtM(HS().dayP));afterSale()}
function sellOn(p,amt){const h=HS(),gb=p.want.gb;p.want=null;h.owe.push({n:p.name,home:p.home,amt,due:gameMin+90+Math.random()*60,ok:Math.random()<clamp((TRUST[p.trait]||.8)+loyal(p.home)/400,0,.97)?1:0});
 addLoyal(p.home,4);rememberPed(p);soldGb(gb,0);say(p,'God bless you! I\'ll send it.',2.2);toast(p.name+' owes you '+fmtM(amt));afterSale()}
// was anybody watching? The more you sell without being seen, the more likely somebody reports you
function afterSale(){if(secWatching())return offence(1,'You were seen selling data.');
 if(Math.random()<Math.min(.6,SEC.heat*.15))offence(1,'Somebody reported you for selling data.',1);else SEC.heat++}

/* ---------- phone orders from halls that know you ---------- */
const orderOpen=()=>{const o=st&&HS().order;return!!(o&&!o.ok)};
function newOrder(){const h=HS(),ks=PHALLS.filter(k=>P[k]&&dist(P[k],player)<3600&&dist(P[k],player)>350);if(!ks.length)return;
 const pool=[];for(const k of ks)for(let i=0;i<1+Math.floor(loyal(k)/15);i++)pool.push(k);
 const k=pick(pool),gb=pick(HABIT[k]&&HABIT[k].gb||[3,4,5,6]),d=dist(P[k],player);
 h.order={k,gb,p:half(gb*GB_FAIR*hallMul(k)*1.35),until:gameMin+25+d/85,ok:0};
 notify('Hustle',BK[k].s+' wants '+gb+' GB for '+fmtM(h.order.p)+'. Tap here or open the Hustle app.')}
function takeOrder(){const o=HS().order;if(!o||o.ok)return;o.ok=1;const p=P[o.k];st.wp={x:p.x,y:p.y,n:BK[o.k].s};persist();closePhone();toast('Take '+o.gb+' GB to '+BK[o.k].s+' before '+hm(o.until))}
spotFns.push(()=>{const o=HS().order;if(!o||!o.ok)return null;const p=P[o.k];return{k:'order',kind:'order',label:'Deliver '+o.gb+' GB to '+BK[o.k].s,x:p.x,y:p.y,r:75,use:giveOrder}});
function giveOrder(){const h=HS(),o=h.order;if(!o)return;if(SEC.w)return toast('Lose security first. The students are hiding from them too');if(h.gb<o.gb)return card('Order for '+BK[o.k].s,'They want '+o.gb+' GB and you have '+h.gb+' GB.',[{t:'Open the Hustle app',fn:()=>openPhone('hustle')}],'#0d9488');
 h.order=null;h.next=gameMin+20+Math.random()*20;st.wp=null;addLoyal(o.k,6);cash(o.p,null,'Order from '+BK[o.k].s);soldGb(o.gb,o.p);banner('Delivered!',BK[o.k].s+' paid '+fmtM(o.p));afterSale()}

/* ---------- over time ---------- */
let hsPlay=0;
function hustleTick(dt){const h=HS();hsPlay+=dt;
 if(!h.on){if(!h.hint&&hsPlay>25&&!mis){h.hint=1;msg('Kojo','Chale, students dey look for data all over campus. Open the Hustle app on your phone, buy some and sell am. But make security no see you!')}return}
 hsT-=dt;if(hsT>0)return;hsT=1;hustleWants();
 for(const d of h.owe.filter(d=>gameMin>=d.due)){h.owe.splice(h.owe.indexOf(d),1);
  if(d.ok){const r=rankOf(h.profit);cash(d.amt,null,d.n+' paid you back');hustleEarn(d.amt,r);notify('MoMo',d.n+' sent you '+fmtM(d.amt)+' for the data.')}else{addLoyal(d.home,-3);notify(d.n,pick(['Chale, things are hard. Next month, please.','This number is currently switched off.','Which data? I don\'t remember oo.']))}}
 const o=h.order;if(o&&gameMin>o.until){h.order=null;h.next=gameMin+25;if(o.ok){addLoyal(o.k,-5);st.wp=null;toast('Too late. '+BK[o.k].s+' bought data from somebody else')}}
 const t=tod();if(!h.order&&h.sold>=4&&gameMin>=h.next&&!mis&&!SEC.w&&t>7*60&&t<23*60){h.next=gameMin+45;newOrder()}}

/* ---------- the Hustle app ---------- */
function vHustle(){const h=HS(),r=rankOf(h.profit),nx=RANKS[r+1],o=h.order;
 let s=`<div class="pbig"><small>${esc(RANKS[r][1])} · profit today</small><b>${fmtM(h.dayP)}</b><small>Best day ${fmtM(h.best)} · total ${fmtM(h.profit)}${nx?' · '+fmtM(nx[0]-h.profit)+' to '+esc(nx[1]):''}</small></div>`;
 if(!h.on)s+='<p class="pmuted">Buy data in bulk here, then sell it to students with a green sign over their heads. You choose the price. Selling is not allowed on campus, so watch out for security.</p>';
 if(o)s+=row(esc(BK[o.k].s)+' wants '+o.gb+' GB',fmtM(o.p)+' · before '+hm(o.until),o.ok?'<em class="pos">Accepted</em>':pbtn('Accept','takeOrder'));
 s+=`<div class="prow"><div><b>${h.gb} GB to sell</b>${bar(h.gb/gbCap()*100,'#2dd4bf')}<small>Your SIM holds ${gbCap()} GB · MoMo ${fmtM(save.money)}</small></div></div><h4>Buy stock</h4>`+
 PACKS.map((k,i)=>k.sim&&!h.sim?'':row(k.gb+' GB · '+fmtM(k.p),fmtM(k.p/k.gb)+' per GB. A fair price is about '+fmtM(GB_FAIR),pbtn('Buy','buyData',i,save.money<k.p||h.gb+k.gb>gbCap()?'off':''))).join('')+
 '<h4>Upgrades</h4>'+Object.entries(UPG).map(([k,u])=>row(esc(u.n)+' · '+fmtM(u.p),esc(u.d),h[k]?'<em class="pos">Yours</em>':pbtn('Buy','hsUp',k,save.money<u.p?'off':''))).join('');
 if(h.owe.length)s+='<h4>They owe you</h4>'+h.owe.map(d=>row(esc(d.n)+' · '+fmtM(d.amt),'Promised by '+hm(d.due))).join('');
 const ks=[...new Set([...Object.keys(HABIT),...Object.keys(h.loyal).filter(k=>BK[k]&&h.loyal[k]>0)])].sort((a,b)=>loyal(b)-loyal(a));
 return s+'<h4>Your halls</h4>'+ks.map(k=>`<div class="prow"><div><b>${esc(BK[k].s)} · ${loyalName(loyal(k))}</b>${bar(loyal(k),'#2dd4bf')}${HABIT[k]?`<small>${esc(HABIT[k].d)}</small>`:''}</div></div>`).join('')}
