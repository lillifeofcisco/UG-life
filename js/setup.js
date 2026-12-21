// Setup: the game canvases, map coordinates and small helper functions used everywhere.

const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
const night=document.createElement('canvas'),nctx=night.getContext('2d');
/* Map coordinates below are pixels on a zoom-17 Google Maps view of UG Legon
   (1 map px is about 1.5 m on the ground). Game units are 4 per map px, so the campus is as far to walk as it really is. */
const OX=20,OY=430,K=4;
const mx=x=>(x+OX)*K,my=y=>(y+OY)*K,mp=(x,y)=>({x:mx(x),y:my(y)});
const W=(1440+OX)*K,H=(1640+OY)*K,UNIT_M=.375;
// the west edge of the map: Legon Hill runs out past x = 0, so nothing east of it had to move
const WX=-2200;
let vw=0,vh=0,dpr=1;
function resize(){dpr=Math.min(window.devicePixelRatio||1,2);vw=innerWidth;vh=innerHeight;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);night.width=Math.ceil(vw/2);night.height=Math.ceil(vh/2);sizeMini();resize3D()}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const R=(a,b)=>a+rnd()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const angDiff=(t,a)=>{let d=t-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=amt<0?0:255,p=Math.abs(amt);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return `rgb(${r},${g},${b})`}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}

