// Keeps the 3D view light, above all on phones. The campus is far bigger than what you can see at once,
// so the big shapes that covered all of it (trees, lamps, roads, walls) are cut into squares and only the
// squares in front of you and inside the haze are drawn. Trees far away use a simpler crown.

/* ---------- the three graphics settings ---------- */
//   fog: how far you see; small: how far little things (benches, stalls, signs) are drawn; cars and people: how far they are drawn
//   plates: how far number plates and TAXI boards are drawn
//   shadow: size of the shadow picture (0 for none); every: draw shadows once in so many frames
const GFX={high:{n:'High',px:1.6,fog:3400,small:2600,cars:1500,plates:700,people:900,shadow:2048,every:1},
 medium:{n:'Medium',px:1.5,fog:2600,small:1300,cars:1100,plates:320,people:700,shadow:1024,every:2},
 low:{n:'Low',px:1,fog:1500,small:900,cars:800,plates:220,people:520,shadow:0,every:1}};
const gfxOf=()=>GFX[gfx]||GFX.high;
const GFX_NEXT={high:'medium',medium:'low',low:'high'};
let shadowTurn=0;
// shadow settings for the chosen graphics
function shadowSetup(){const q=gfxOf(),S=R3.shadowMap,on=q.shadow>0;S.enabled=on;S.type=gfx==='high'?T.PCFSoftShadowMap:T.PCFShadowMap;S.autoUpdate=q.every===1;S.needsUpdate=true;sunL.castShadow=on;
 if(on&&sunL.shadow.mapSize.x!==q.shadow){sunL.shadow.mapSize.set(q.shadow,q.shadow);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}}}

/* ---------- cutting big shapes into squares ---------- */
const CHUNKS=[]; // {m, x, y, z, r, small, near, far}: what gardenLod's cousin below shows and hides
const TREE_CELL=900,LAND_CELL=1800,FAR_TREE=450;
const cellKey=(x,z,c)=>Math.floor(x/c)+','+Math.floor(z/c);
// the same picture data with its own bounding sphere, so nothing is copied to the graphics chip twice
function sameGeo(g,sphere){const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);if(g.index)o.setIndex(g.index);o.boundingSphere=sphere;return o}
function likeMesh(m,from){m.name=from.name;m.castShadow=from.castShadow;m.receiveShadow=from.receiveShadow;m.renderOrder=from.renderOrder;m.frustumCulled=true;m.matrixAutoUpdate=false;if(from.customDepthMaterial)m.customDepthMaterial=from.customDepthMaterial;return m}
function noteChunk(m,s,o){CHUNKS.push(Object.assign({m,x:s.center.x,y:s.center.y,z:s.center.z,r:s.radius},o))}
// many copies of one shape: sort the copies into squares. farGeo is a simpler shape for squares far away
function splitCopies(im,cell,farGeo){const by=new Map(),M=new T.Matrix4(),box=new T.Box3(),G=new T.Group(),src=im.instanceMatrix.array,col=im.instanceColor&&im.instanceColor.array;
 G.name=im.name;G.visible=im.visible;G.material=im.material;if(!im.geometry.boundingSphere)im.geometry.computeBoundingSphere();
 for(let i=0;i<im.count;i++){const k=cellKey(src[i*16+12],src[i*16+14],cell);let l=by.get(k);if(!l)by.set(k,l=[]);l.push(i)}
 for(const l of by.values()){const s=new T.Sphere(),mat=new Float32Array(l.length*16),cl=col?new Float32Array(l.length*3):null;box.makeEmpty();
  l.forEach((i,j)=>{for(let k=0;k<16;k++)mat[j*16+k]=src[i*16+k];if(cl)for(let k=0;k<3;k++)cl[j*3+k]=col[i*3+k];
   s.copy(im.geometry.boundingSphere).applyMatrix4(M.fromArray(src,i*16));box.expandByPoint(s.center.clone().addScalar(s.radius)).expandByPoint(s.center.clone().addScalar(-s.radius))});
  box.getBoundingSphere(s);s.radius+=8; // room for the wind
  const m=likeMesh(new T.InstancedMesh(sameGeo(im.geometry,s),im.material,0),im);m.count=l.length;m.instanceMatrix=new T.InstancedBufferAttribute(mat,16);if(cl)m.instanceColor=new T.InstancedBufferAttribute(cl,3);
  G.add(m);noteChunk(m,s,farGeo?{near:m.geometry,far:sameGeo(farGeo,s)}:{})}
 im.parent.add(G);im.parent.remove(im);return G}
// one big shape made of loose triangles: sort the triangles into squares
function splitShape(o,cell){const A=o.geometry.attributes,P=A.position.array,by=new Map(),G=new T.Group();G.name=o.name;G.visible=o.visible;
 for(let i=0;i<A.position.count;i+=3){const j=i*3,k=cellKey((P[j]+P[j+3]+P[j+6])/3,(P[j+2]+P[j+5]+P[j+8])/3,cell);let l=by.get(k);if(!l)by.set(k,l=[]);l.push(i)}
 for(const l of by.values()){const g=new T.BufferGeometry();
  for(const n in A){const s=A[n].itemSize,src=A[n].array,out=new src.constructor(l.length*3*s);l.forEach((i,j)=>{for(let k=0;k<3*s;k++)out[j*3*s+k]=src[i*s+k]});g.setAttribute(n,new T.BufferAttribute(out,s,A[n].normalized))}
  g.computeBoundingSphere();const m=likeMesh(new T.Mesh(g,o.material),o);G.add(m);noteChunk(m,g.boundingSphere,{})}
 o.parent.add(G);o.parent.remove(o);o.geometry.dispose();return G}
const loose=o=>o.type==='Mesh'&&o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.geometry.index&&!o.geometry.groups.length&&!Object.keys(o.geometry.morphAttributes).length;

/* ---------- once, when the 3D campus has been built ---------- */
// moving: everything the game moves, turns or hides by itself, which is left alone here
function lighten3D(){const moving=new Set([skyMesh,tgtBeam,tgtCone,puddleM,skidM,rainLines,fxPts,hood,phoneOnCharge,pRig,...misBeams,...noteMeshes,...V3a,...clouds,...labelS,...GSMALL]);
 scene.updateMatrixWorld(true);
 for(const o of scene.children.slice()){if(moving.has(o)||!o.isMesh||o.isSkinnedMesh)continue;
  if(o.isInstancedMesh){if(o.name)continue; // the hill garden sorts its own plants
   const far=o===treeCrowns?new T.IcosahedronGeometry(1.1,0):null,g=o.geometry;
   // a few thousand triangles cost less in one go than in many squares
   if((g.index?g.index.count:g.attributes.position.count)/3*o.count<15000)continue;const G=splitCopies(o,far?TREE_CELL:LAND_CELL,far);if(o===bushes)bushes=G;if(o===lampPools)lampPools=G;continue}
  if(!o.frustumCulled)continue;
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  const s=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld),still=o.matrix.equals(new T.Matrix4());
  if(still&&loose(o)&&s.radius>LAND_CELL&&o.geometry.attributes.position.count>4500){splitShape(o,LAND_CELL);continue}
  if(s.radius<LAND_CELL&&o.onBeforeRender===T.Object3D.prototype.onBeforeRender){o.matrixAutoUpdate=false;noteChunk(o,s,{small:s.radius<70})}}
 for(const o of outdoorG.children){const s=new T.Box3().setFromObject(o).getBoundingSphere(new T.Sphere());noteChunk(o,s,{small:true})}
 for(const m of vMesh.values())restWhenHidden(m);for(const k in IN)if(IN[k].g)restWhenHidden(IN[k].g);
 // get the shaders ready while the title screen shows, not the first time each thing comes into view
 shadowSetup();if(R3.debug)R3.debug.checkShaderErrors=!(typeof touchUI!=='undefined'&&touchUI);if(R3.compile)R3.compile(scene,cam)}
// people, cars and rooms you can't see don't need their joints worked out every frame
function restWhenHidden(o){o.updateMatrixWorld=function(f){if(this.visible)T.Object3D.prototype.updateMatrixWorld.call(this,f)};return o}

/* ---------- every frame ---------- */
function sceneryLod(x,z){const q=gfxOf(),fog=scene.fog.far+150;
 for(const c of CHUNKS){const d=Math.hypot(c.x-x,c.z-z)-c.r;c.m.visible=d<(c.small?Math.min(q.small,fog):fog);if(c.far&&c.m.visible){const g=d>FAR_TREE?c.far:c.near;if(c.m.geometry!==g)c.m.geometry=g}}
 if(q.every>1&&R3.shadowMap.enabled)R3.shadowMap.needsUpdate=++shadowTurn%q.every===0}
