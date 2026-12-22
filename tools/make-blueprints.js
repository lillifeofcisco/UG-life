// Prints the building blueprints (js/blueprints.js) as one page of drawings: a site plan of the
// campus, then a front view and a roof plan for every building, with the real size where we know it.
// Run with Node.js from the project folder. No package install required.
//
//   node tools/make-blueprints.js              writes Legon-Blueprints.html
//   node tools/make-blueprints.js pictures/    also puts pictures/<building key>.jpg beside each drawing
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),pics=process.argv[2]?path.resolve(process.argv[2]):null;
const read=f=>fs.readFileSync(path.join(root,'js',f),'utf8');
const blank=()=>({getContext:()=>({})});
const ctx=vm.createContext({console,document:{getElementById:blank,createElement:blank},Path2D:class{moveTo(){}lineTo(){}},Math});
const G=vm.runInContext(read('setup.js')+'\n'+read('blueprints.js')+'\n'+read('hill.js')+'\n'+read('hill-garden.js')+'\n'+read('balme.js')+'\n'+read('map.js')+`
;({roads,Z,BLUE,list:B.map(b=>({b,m:blueprint(b)}))})`,ctx);

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r1=v=>Math.round(v*10)/10;
const lum=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};

// windows of each wall finish: one bay of one storey, 128 wide and 128 high, y down
const row=(n,x0,step,y,w,h)=>Array.from({length:n},(_,i)=>[x0+i*step,y,w,h]);
const FINISH={louvre:()=>[[30,22,32,72],[66,22,32,72],[22,98,84,6]],loggia:()=>[[13,12,102,70],[20,92,7,20],[48,92,7,20],[76,92,7,20],[104,92,7,20]],pillars:()=>[[16,14,96,114]],
 ribbon:()=>row(4,2,32,30,29,54),clere:()=>[[19,41,42,44],[67,41,42,44]],classroom:()=>[...row(3,23,30,27,23,46),[0,87,128,1]],
 balcony:i=>i%2===0?[[10,10,108,66],[10,78,108,24]]:[[36,30,27,50],[65,30,27,50]],gallery:()=>[[9,12,119,72],[9,87,119,35]],
 bwin:()=>[[40,34,48,58]],bslat:()=>[[18,16,28,90],[82,16,28,90]],bhigh:()=>[[10,15,50,24],[67,15,50,24]],bgreen:()=>[[13,25,47,66],[67,25,48,66]],bsun:()=>[[6,6,34,116],[46,6,36,116],[88,6,34,116]],
 biz:()=>[[24,26,86,48],[0,110,128,1]],bronze:()=>[0,1,2].flatMap(j=>row(4,3,32,3+j*42,27,38)),
 fins:()=>row(9,8,13,12,7,54),glass:()=>[[5,5,57,81],[66,5,60,81],[5,89,57,38],[66,89,60,38]],shop:()=>[[0,8,128,20],[12,36,50,72],[66,36,50,72]]};
const normal=p=>{let x=0,y=0,z=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]};

// Draws the faces that look towards us, far ones first, so near walls cover what is behind them.
// top: look down on the roof; otherwise look straight at the front door.
function view(m,top){
 const at=top?q=>[q[0],q[2]]:q=>[q[0],-q[1]],near=top?1:2,L=[];
 for(const f of m.F){const n=normal(f.p);if(n[near]<.03)continue;const P=f.p.map(at),xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  if((bb[2]-bb[0])*(bb[3]-bb[1])<2.5)continue;
  const kind=f.m==='tile'||f.m==='metal'?'r':f.m==='flat'?'f':top&&f.p[0][1]<1&&f.c!=='#cfc6b4'?'g':FINISH[f.m]?'w':lum(f.c)<.42?'d':'w';
  L.push({f,P,bb,kind,z:f.p.reduce((s,q)=>s+q[near],0)/f.p.length})}
 L.sort((a,b)=>a.z-b.z);
 const out=[],poly=P=>'M'+P.map(q=>r1(q[0])+' '+r1(q[1])).join('L')+'z';let grp=null;
 const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 const put=(k,d,bb)=>{if(!grp||grp.k!==k||grp.bb.some(q=>hit(q,bb))){grp={k,d:'',bb:[]};out.push(grp)}grp.d+=d;grp.bb.push(bb)};
 for(const e of L){put(e.kind,poly(e.P),e.bb);
  if(!top&&FINISH[e.f.m]&&e.f.uv){const[p0,p1,,p3]=e.f.p.map(at),u=e.f.uv,u0=u[0][0],v0=u[0][1],du=u[1][0]-u0,dv=u[3][1]-v0;let d='';
   const pt=(a,b)=>{const s=(a-u0)/du,t=(b-v0)/dv;return[p0[0]+(p1[0]-p0[0])*s+(p3[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*s+(p3[1]-p0[1])*t]};
   for(let j=v0;j<v0+dv-.01;j++)for(let i=u0;i<u0+du-.01;i++)for(const[x,y,w,h]of FINISH[e.f.m]((i%4)+(j%4)*4)){const a=pt(i+x/128,j+1-(y+h)/128),b=pt(i+(x+w)/128,j+1-y/128);d+=`M${r1(a[0])} ${r1(a[1])}H${r1(b[0])}V${r1(b[1])}H${r1(a[0])}z`}
   if(d)put('d',d,e.bb)}}
 const all=L.map(e=>e.bb);return{svg:out.map(g=>`<path class="${g.k}" d="${g.d}"/>`).join(''),box:[Math.min(...all.map(b=>b[0])),Math.min(...all.map(b=>b[1])),Math.max(...all.map(b=>b[2])),Math.max(...all.map(b=>b[3]))]}}

// an arrowed measuring line with its length in metres
const dim=(x0,y0,x1,y1,t,fs)=>{const v=x0===x1,k=fs*.35,mx=(x0+x1)/2,my=(y0+y1)/2,w=t.length*fs*.29;
 return`<g class="m">`+(v?`<path d="M${x0-k} ${y0}H${x0+k}M${x0-k} ${y1}H${x0+k}M${x0} ${y0}V${my-fs}M${x0} ${my+fs}V${y1}"/><text x="${r1(x0)}" y="${r1(my)}" font-size="${r1(fs)}">${t}</text>`:
  `<path d="M${x0} ${y0-k}V${y0+k}M${x1} ${y0-k}V${y0+k}M${x0} ${y0}H${r1(mx-w)}M${r1(mx+w)} ${y0}H${x1}"/><text x="${r1(mx)}" y="${r1(y0)}" font-size="${r1(fs)}">${t}</text>`)+'</g>'};
function front(m){const v=view(m,false),W0=v.box[2]-v.box[0],top=-v.box[1],w=Math.max(W0*1.12,(top+24)*1.5),x0=(v.box[0]+v.box[2])/2-w/2,h=Math.max(top+24,w*.34),px=m.ex+22;
 const door=`<path class="d" d="M${r1(m.ex-10)} 0V${-r1(m.dh)}H${r1(m.ex+10)}V0zM${r1(m.ex)} 0V${-r1(m.dh)}"/>`;
 // a student beside the door, for size
 const man=`<path class="p" d="M${px-3} 0V-15H${px-5}V-27H${px+5}V-15H${px+3}V0H${px+.6}V-13H${px-.6}V0z"/><circle class="p" cx="${px}" cy="-31" r="3.4"/>`;
 return`<svg class="front" viewBox="${r1(x0)} ${r1(-h+12)} ${r1(w)} ${r1(h)}" role="img" aria-label="Front view">${v.svg}${door}${man}<path class="k" d="M${r1(x0)} 0H${r1(x0+w)}"/></svg>`}
function plan(m,real){const v=view(m,true),b=v.box,w=b[2]-b[0],h=b[3]-b[1],s=Math.max(w,h),fs=s*.075,g=s*.09,X=-m.W/2,Y=m.W/2;
 const d=real?dim(r1(X),r1(b[3]+g),r1(Y),r1(b[3]+g),real[0]+' m',fs)+dim(r1(b[2]+g),r1(-m.D),r1(b[2]+g),0,real[1]+' m',fs):'',pr=real?g*2.1:g*.6,pb=real?g*2:g*1.2,a=s*.035;
 return`<svg class="plan" viewBox="${r1(b[0]-g*.6)} ${r1(b[1]-g*.6)} ${r1(w+g*.6+pr)} ${r1(h+g*.6+pb)}" role="img" aria-label="Roof plan">${v.svg}<path class="a" d="M${r1(m.ex)} ${r1(m.dz)}l${r1(a)} ${r1(a*1.7)}h${r1(-2*a)}z"/>${d}</svg>`}

// which section each building is printed in
const NEW=['ugbs','ugbsgrad','limann','kwapong','sey','aka','nblock'],HALLS=['commonwealth','volta','legon','akuafo','sarbah','jubilee','ish','pent','au','evandy','bani','empire','vikings','guest'];
const TOWN=['mall','hospital','police','fuel','ecobank','cedi','bush','basic','mosque','medical','ugcs'];
const keys=G.list.map(e=>e.b.k),SECT=[['new','New on the map',NEW],['halls','Halls and hostels',HALLS],['teach','Teaching, libraries and offices',keys.filter(k=>![...NEW,...HALLS,...TOWN].includes(k))],['town','Shops, food and services',TOWN]];
const SRC={photo:'Drawn from photos',map:'Outline from maps',style:'Campus house style'},by=Object.fromEntries(G.list.map(e=>[e.b.k,e])),count=k=>G.list.filter(e=>G.BLUE[e.b.k].src===k).length;
// the game's plots are squeezed to fit its map. Measuring lines only go on a plan whose shape is close to the real one
const true2=(m,r)=>{const q=(m.W/m.D)/(r[0]/r[1]);return q<1.4&&q>1/1.4};
const sheet=k=>{const{b,m}=by[k],d=G.BLUE[k],ok=d.real&&true2(m,d.real),size=!d.real?'real size not measured':`really about ${d.real[0]} by ${d.real[1]} metres`+(ok?'':', and a different shape of plot from the game’s'),pic=pics&&fs.existsSync(path.join(pics,k+'.jpg'))?`<img alt="${esc(b.n)} in the game" src="data:image/jpeg;base64,${fs.readFileSync(path.join(pics,k+'.jpg')).toString('base64')}">`:'';
 return`<article id="${k}" data-s="${d.src}"><h3>${esc(b.n)}</h3>${front(m)}<div class="two">${plan(m,ok?d.real:null)}${pic}</div><p>${esc(d.note)}.</p><p class="tag ${d.src}">${SRC[d.src]}, ${size}</p></article>`};

// the site plan, straight from the game's own map
const line=r=>'M'+r.pts.map(q=>Math.round(q.x)+' '+Math.round(q.y)).join('L')+(r.loop?'z':'');
const site=()=>{const roofs=G.list.map(({b})=>{const n=NEW.includes(b.k);return`<a href="#${b.k}"><title>${esc(b.n)}</title><rect class="${n?'n':'b'}" x="${Math.round(b.x)}" y="${Math.round(b.y)}" width="${Math.round(b.w)}" height="${Math.round(b.h)}"/></a>`}).join('');
 const lab=(k,t,dx,dy,a)=>{const b=by[k].b;return`<text x="${Math.round(b.x+b.w/2+dx)}" y="${Math.round(b.y+b.h/2+dy)}" text-anchor="${a||'middle'}">${t}</text>`};
 const xs=G.list.map(e=>e.b.x),x0=Math.min(...xs)-160,x1=Math.max(...G.list.map(e=>e.b.x+e.b.w))+200,y1=Math.max(...G.list.map(e=>e.b.y+e.b.h))+230;
 return`<svg id="site" viewBox="${Math.round(x0)} 60 ${Math.round(x1-x0)} ${Math.round(y1-60)}" role="img" aria-label="Site plan of the campus as the game draws it"><g class="rd">${G.roads.map(r=>`<path d="${line(r)}" stroke-width="${Math.round(r.w)}"/>`).join('')}</g>${G.Z.map(z=>`<rect class="z" x="${Math.round(z.x)}" y="${Math.round(z.y)}" width="${Math.round(z.w)}" height="${Math.round(z.h)}"/>`).join('')}${roofs}<g class="t">${lab('nblock','New N Block',0,-120)}${lab('greatHall','Great Hall',-60,-420)}${lab('balme','Balme',0,250)}${lab('jqb','JQB',170,50,'start')}<text x="${Math.round((by.aka.b.x+by.limann.b.x+by.limann.b.w)/2)}" y="${Math.round(by.aka.b.y+by.aka.b.h+165)}" text-anchor="middle">Diaspora halls</text></g></svg>`};

const LINKS=[['Wikimedia Commons, University of Ghana','https://commons.wikimedia.org/wiki/Category:University_of_Ghana'],['Wikimedia Commons, Balme Library','https://commons.wikimedia.org/wiki/Category:Balme_Library'],['Wikimedia Commons, Commonwealth Hall','https://commons.wikimedia.org/wiki/Category:Commonwealth_Hall_Legon'],['OpenStreetMap, © OpenStreetMap contributors','https://www.openstreetmap.org/#map=16/5.6500/-0.1870'],['University of Ghana, halls of residence','https://www.ug.edu.gh/students/node/89'],['ModernGhana, three new students halls','https://www.modernghana.com/news/338904/university-of-ghana-inaugurates-three-new-students-halls.html'],['ModernGhana, hall named after Elizabeth Frances Sey','https://www.modernghana.com/news/372972/university-of-ghana-inaugurates-hall-in-honour-of-first-fema.html'],['UGEL, Hilla Limann Hall','https://ugel.com.gh/project/hilla-liman-hall/']];
const page=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Legon campus blueprints</title>
<meta name="claude:search" content="Blueprint drawings of the University of Ghana, Legon buildings in the game Legon Life. A clickable site plan, then a front view, roof plan, real size and in-game picture for each of ${G.list.length} buildings, white lines on blueprint blue. Can be filtered by how each drawing was sourced. Also: architectural drawings, elevations, floor plans, campus map.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600&family=Saira:wght@400;500&display=swap">
<style>
:root{color-scheme:dark;--bg:#0d3f78;--deep:#0a3262;--wall:#14508f;--roof:#2a69ab;--line:#e9f3ff;--soft:#b9d4f1;--hot:#ffd45c}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--line);font:16px/1.55 Saira,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Saira Condensed","Arial Narrow",sans-serif;font-weight:600;line-height:1.05;margin:0;text-wrap:balance}h1{font-size:clamp(38px,5vw,52px)}h2{font-size:32px}h3{font-size:24px}p{margin:0;max-width:66ch}a{color:inherit}
header,section,footer{padding-inline:max(5vw,16px)}header>*,section>*,footer>*{max-width:1240px;margin-inline:auto}
header{background:var(--deep);padding-block:28px}.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:32px;align-items:center}.hero>div{display:grid;gap:18px}
#site{width:100%;max-height:78vh}.rd path{fill:none;stroke:#3f7ab8;stroke-linejoin:round;stroke-linecap:round}.z{fill:none;stroke:#7fb0e2;stroke-width:5;stroke-dasharray:18 12}.b,.n{stroke:var(--line);stroke-width:6;fill:var(--roof)}.n{fill:var(--hot);stroke:var(--hot)}#site a:hover rect,#site a:focus rect{fill:#fff}#site text{fill:var(--line);font:600 150px "Saira Condensed","Arial Narrow",sans-serif;paint-order:stroke;stroke:var(--deep);stroke-width:30px;stroke-linejoin:round}
fieldset{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}legend{padding:0 0 8px}label{display:flex;align-items:center;min-height:44px;padding:0 14px;border:1.5px solid var(--soft);cursor:pointer}label:has(:checked){background:var(--line);color:var(--deep);border-color:var(--line)}label:has(:focus-visible){outline:3px solid var(--hot);outline-offset:2px}input{position:absolute;opacity:0}
section{padding-block:36px}section>h2{padding-bottom:18px}.sheets{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,440px),1fr));gap:28px}
article{display:flex;flex-direction:column;gap:12px;border:1.5px solid var(--soft);outline:1px solid #4d86c2;outline-offset:-7px;padding:20px}article:target{border-color:var(--hot);outline-color:var(--hot)}article[hidden]{display:none}
svg{display:block}.front{width:100%;margin-block:auto}.two{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:center}.plan{width:100%;aspect-ratio:1}.two img{width:100%;aspect-ratio:1;object-fit:cover}
article path{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke;stroke-linejoin:round}.w{fill:var(--wall)}.r{fill:var(--roof)}.f{fill:#1d5a9b}article .g{fill:#0f4681;stroke:#6fa3d8}article .d{fill:var(--deep);stroke-width:.7}article .p,article .a{fill:var(--hot);stroke:none}article .k{stroke-width:2.5}article .m path{fill:none;stroke:var(--hot)}.m text{fill:var(--hot);text-anchor:middle;dominant-baseline:central;font-family:"Saira Condensed","Arial Narrow",sans-serif;font-weight:500}
@media(min-width:1010px){.last{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:12px 40px}.last h3{grid-column:1/-1}.last .two{grid-row:2/5;grid-column:2}.last>p{grid-column:1}}
.tag{font-size:15px;color:var(--soft)}footer{background:var(--deep);padding-block:36px;display:grid;gap:18px}ul{margin:0;padding-left:20px}li{padding-block:4px;overflow-wrap:anywhere}
@media(max-width:760px){.hero{grid-template-columns:minmax(0,1fr)}#site text{font-size:210px}#site{max-height:70vh}article{padding:16px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<header><div class="hero"><div><h1>Legon campus blueprints</h1><p>The ${G.list.length} buildings the game is built from, each drawn from its front and from above. Yellow on the plan is new: the four Diaspora halls and the New N Block. Tap a building to see its sheet.</p>
<p>The student beside each door shows the size. Lengths in yellow are the real ones in metres. The game keeps heights life-size but squeezes distances to fit its map, so many buildings are narrower here than in real life, and some stand on a plot of a different shape. Their sheets say so.</p>
<fieldset><legend>Show buildings by how they were drawn</legend>${[['all','All '+G.list.length],['photo','Photos '+count('photo')],['map','Maps '+count('map')],['style','House style '+count('style')]].map(([v,t],i)=>`<label><input type="radio" name="s" id="s-${v}" value="${v}"${i?'':' checked'}>${t}</label>`).join('')}</fieldset></div>${site()}</div></header>
<main>${SECT.map(([id,t,ks])=>`<section id="sec-${id}"><h2>${t}</h2><div class="sheets">${ks.filter(k=>by[k]).map(sheet).join('')}</div></section>`).join('')}</main>
<footer><h2>How far to trust each drawing</h2><p><b>Photos:</b> the front follows photographs of the real building, and the outline follows the map. <b>Maps:</b> the outline and roof follow OpenStreetMap and satellite views, but the front is a best guess in the style of its neighbours. <b>House style:</b> no clear photo turned up, so the building follows the usual Legon look. A photo of any of these would let it be drawn properly.</p>
<h2>Sources</h2><ul>${LINKS.map(([t,u])=>`<li><a href="${u}">${esc(t)}</a></li>`).join('')}<li>Google Maps and Bing Maps satellite views, for outlines and roofs</li></ul></footer>
<script>{const cards=[...document.querySelectorAll('article')],pick=v=>{for(const c of cards)c.hidden=v!=='all'&&c.dataset.s!==v;for(const s of document.querySelectorAll('main section')){const on=[...s.querySelectorAll('article')].filter(c=>!c.hidden);s.hidden=!on.length;on.forEach((c,i)=>c.classList.toggle('last',i%2===0&&i===on.length-1))}};pick('all');
document.querySelector('fieldset').addEventListener('change',e=>pick(e.target.value));
document.getElementById('site').addEventListener('click',e=>{if(e.target.closest('a')){document.getElementById('s-all').checked=true;pick('all')}})}</script></body></html>`;
const file=path.join(root,'Legon-Blueprints.html');fs.writeFileSync(file,page);
console.log(path.basename(file)+': '+G.list.length+' buildings, '+Math.round(page.length/1024)+' KB'+(pics?'':' (no pictures)'));
