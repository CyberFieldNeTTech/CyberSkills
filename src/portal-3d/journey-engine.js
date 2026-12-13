const portalBase=import.meta.env.BASE_URL+'portal-3d/';
// Approved three-portal WebGL renderer, extracted from the experimental journey.
export function mountPortalJourney(layers,timeline){
const abort=new AbortController(),cleanups=[],wakeups=[];let disposed=false;
const yieldFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
const idle=()=>new Promise(resolve=>{if('requestIdleCallback' in window)window.requestIdleCallback(resolve,{timeout:160});else setTimeout(resolve,32);});
async function init0(layer,stage){
const el=layer,card=layer.querySelector('[data-role="card"]'),depth=layer.querySelector('[data-role="depth"]'),err=layer.querySelector('[data-role="error"]');
const fallback=layer.querySelector('[data-role="clean-fallback"]');
const requestedMode='approved'||'approved';
const approvedSource=portalBase+"module-01-core-gateway-clean-separated.svg?v=dc61e82a";
if(('approved'||'refined')==='clean')fallback.style.display='block';
if(requestedMode!=='clean'){fallback.src=requestedMode==='approved'?approvedSource:'https://raw.githubusercontent.com/CyberFieldNeTTech/CyberSkills/main/src/assets/curriculum/module-01-core-gateway.svg';fallback.style.display='block';}
// Approved mode reveals only the ready animated scene, never the mismatched static artwork.
if(requestedMode==='approved'){fallback.style.display='block';el.dataset.loading='true';}
try{
const T=await import('three');if(disposed)return;
const scene=new T.Scene();scene.fog=new T.Fog('#F1F6F4',10,42);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);el.prepend(renderer.domElement);cleanups.push(()=>{const geometries=new Set(),materials=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material);});geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());renderer.renderLists.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();});if(requestedMode==='approved')renderer.domElement.style.visibility='hidden';
const camera=new T.PerspectiveCamera(42,1,.1,100);
// Preserve the approved SVG; split its rasterization into complementary depth bands.
const source='https://raw.githubusercontent.com/CyberFieldNeTTech/CyberSkills/main/src/assets/curriculum/module-01-core-gateway.svg';
const mode='approved'||"approved";
const approvedMode=mode==="approved";
const detailMode=mode==="detail";
const refinedMode=mode==="refined";
const cleanMode=mode==="clean";




const response=await fetch(approvedMode?approvedSource:cleanMode?portalBase+"portal-clean.svg?v=3":source);if(!response.ok)throw new Error('Portal SVG '+response.status);
const xml=await response.text();
await yieldFrame();if(disposed)return;const doc=new DOMParser().parseFromString(xml,'image/svg+xml');await yieldFrame();if(disposed)return;
if(doc.querySelector('parsererror'))throw new Error('Invalid SVG');
const arcSpecs=[
 {r:324,a:-2.536,b:-2.076,w:3.1},
 {r:455.6,a:-2.876,b:-2.525,w:3.5},
 {r:467.8,a:-.428,b:-.325,w:3.0},
 {r:162.2,a:-2.241,b:-1.442,w:2.4},
 {r:201.4,a:-.858,b:-.413,w:2.8},
 {r:286.2,a:2.62,b:2.831,w:2.8},
 {r:415.1,a:.478,b:.915,w:3.4},
 {r:488.9,a:1.772,b:2.112,w:3.6},
 {r:499,a:-1.428,b:-1.007,w:3.4}
];
if(approvedMode){
 const coralGroup=doc.querySelector('#coral');
 if(!coralGroup)throw new Error('Original coral group missing');
 let removed=0;
 for(const p of Array.from(coralGroup.querySelectorAll('path'))){
  const pts=Array.from((p.getAttribute('d')||'').matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1]-627,+m[2]-627]);
  if(pts.length<3)continue;
  const hit=arcSpecs.some(a=>{
   // Match the narrow annular segment in the actual source coordinates.
   // Keep leader lines, square markers and other independent technical symbols.
   let inside=0;
   for(const [x,y] of pts){const rr=Math.hypot(x,y),theta=Math.atan2(y,x);if(Math.abs(rr-a.r)<12&&theta>=a.a-.035&&theta<=a.b+.035)inside++;}
   return inside/pts.length>.93;
  });
  if(hit){p.remove();removed++;}
 }
 if(!removed)throw new Error('No source arc contours matched');
 console.info('Replaced source arc fragments:',removed);
}
if(approvedMode){
 for(const g of Array.from(doc.querySelectorAll('g[opacity]'))){
  const children=Array.from(g.children);
  if(!children.length||children.some(p=>p.localName!=='path'||p.hasAttribute('fill')||p.hasAttribute('opacity')||p.hasAttribute('transform')))continue;
  const p=doc.createElementNS(doc.documentElement.namespaceURI,'path');
  p.setAttribute('id',g.id+'-render');
  p.setAttribute('opacity',g.getAttribute('opacity'));
  p.setAttribute('d',children.map(p=>p.getAttribute('d')).join(''));
  g.removeAttribute('opacity');g.replaceChildren(p);
 }
}
const paths=Array.from(doc.querySelectorAll('path'));
// Refine the original traced contours in place. Preserve each tonal layer,
// architecture, original positions and holes; simplify only subpixel irregularities.
if(refinedMode){
 const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(!l)return d2(p,a);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2;};
 function simplify(points,tol){
  if(points.length<=3)return points;
  const keep=new Uint8Array(points.length);keep[0]=keep[points.length-1]=1;
  const stack=[[0,points.length-1]];
  while(stack.length){const [a,b]=stack.pop();let max=tol*tol,k=-1;for(let i=a+1;i<b;i++){const v=dist(points[i],points[a],points[b]);if(v>max){max=v;k=i}}if(k>=0){keep[k]=1;stack.push([a,k],[k,b]);}}
  return points.filter((_,i)=>keep[i]);
 }
 const num='[-+]?(?:[0-9]*\\.[0-9]+|[0-9]+)(?:[eE][-+]?[0-9]+)?';
 const pair=new RegExp('[ML]\\s*('+num+')[ ,]+('+num+')','g');
 const fmt=n=>Number(n.toFixed(2));
 let count=0;
 for(const path of paths){
  const original=path.getAttribute('d')||'';
  if(!/^[MLZmlz0-9., +\-\s]+$/.test(original))continue;
  const tone=Number(path.getAttribute('opacity')||1),accent=path.id.startsWith('coral');
  const tolerance=accent?.38:tone>=.2?.48:.65;
  const contours=original.match(/M[^M]*?Z/g)||[];
  if(!contours.length)continue;
  const output=[];
  for(const part of contours){
   const pts=Array.from(part.matchAll(pair),m=>[Number(m[1]),Number(m[2])]);
   if(pts.length<3){output.push(part);continue;}
   if(d2(pts[0],pts[pts.length-1])<1e-8)pts.pop();
   if(pts.length<3){output.push(part);continue;}
   let area=0,perimeter=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1];perimeter+=Math.sqrt(d2(a,b));}
   // Only discard subpixel speckles in the faintest shading; retain annotation marks.
   if(!accent&&tone<.08&&Math.abs(area)/2<.35&&perimeter<4)continue;
   if(pts.length<7||perimeter<12){output.push(part);continue;}
   // Split closed polygons into two open chains to avoid collapsing thin arcs.
   let split=1,max=0;for(let i=1;i<pts.length;i++){const v=d2(pts[0],pts[i]);if(v>max){max=v;split=i}}
   const t=Math.min(tolerance,Math.max(.15,Math.abs(area)/Math.max(perimeter,1)*.18));
   const a=simplify(pts.slice(0,split+1),t),b=simplify(pts.slice(split).concat([pts[0]]),t);
   const p=a.concat(b.slice(1,-1));
   if(p.length<3){output.push(part);continue;}
   let newArea=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];newArea+=u[0]*v[1]-v[0]*u[1]}
   if(Math.sign(newArea)!==Math.sign(area)||Math.abs(newArea-area)>Math.max(1,Math.abs(area)*.08)){output.push(part);continue;}
   output.push('M'+p.map(v=>fmt(v[0])+' '+fmt(v[1])).join('L')+'Z');
  }
  if(output.length){path.setAttribute('d',output.join(''));count++;}
 }
 console.info('Refined original tonal paths:',count);
}


if(detailMode){
 // The two visible dark contour fragments in the upper-left arch are
 // reconstructed from the measured original endpoints. Do not edit coral or other sectors.
 const root=doc.documentElement, ns=root.namespaceURI;
 const targets=[
  {x0:244,y0:216,x1:367,y1:344,d:'M248 340 Q295 270 364 219',w:2.8}
 ];
 // Remove only connected tonal contours matching the measured detail bounds.
 let removed=0;
 for(const p of paths){
  if(!p.id.startsWith('blueprint-tone-'))continue;
  const d=p.getAttribute('d')||'',parts=d.match(/M[^M]*?Z/g)||[];
  if(!parts.length)continue;
  const kept=parts.filter(part=>{
   const coords=Array.from(part.matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1],+m[2]]);
   if(coords.length<5)return true;
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
   for(const [x,y] of coords){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
   const hit=targets.some(t=>x0>=t.x0-3&&y0>=t.y0-3&&x1<=t.x1+3&&y1<=t.y1+3&&x1-x0>48&&y1-y0>48);
   if(hit)removed++;return !hit;
  });
  p.setAttribute('d',kept.join(''));
 }
 // Build smooth filled outlines along quadratic curves, compatible with SVGLoader.
 for(let i=0;i<targets.length;i++){
  const t=targets[i],nums=t.d.match(/[0-9.]+/g).map(Number);
  const [x0,y0,cx,cy,x1,y1]=nums, left=[],right=[];
  for(let k=0;k<=100;k++){
   const u=k/100,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1;
   const dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),len=Math.hypot(dx,dy),nx=-dy/len*t.w/2,ny=dx/len*t.w/2;
   left.push([x+nx,y+ny]);right.push([x-nx,y-ny]);
  }
  const p=doc.createElementNS(ns,'path');p.setAttribute('id','detail-clean-'+i);p.setAttribute('fill','#172B36');p.setAttribute('opacity','.90');p.setAttribute('d','M'+left.concat(right.reverse()).map(v=>v.map(n=>n.toFixed(3)).join(' ')).join('L')+'Z');root.appendChild(p);
 }
 console.info('Targeted contour replacement:',removed);
}

const isCoral=p=>{const f=p.getAttribute('fill')||p.closest('[fill]')?.getAttribute('fill')||'';const m=f.match(/^#([0-9a-f]{6})$/i);if(!m)return false;const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;return r>g+18&&r>b+18;};
const vectorMode=!approvedMode&&mode!=='texture';
const coral=paths.filter(isCoral);
const ownOpacity=p=>Number(p.getAttribute('opacity')||p.closest('g[opacity]')?.getAttribute('opacity')||1);
const strong=p=>cleanMode||isCoral(p)||ownOpacity(p)>=.20;
const vectorDoc=vectorMode?doc.cloneNode(true):null;
Array.from(vectorDoc?.querySelectorAll('path')??[]).filter(p=>!strong(p)||(approvedMode&&isCoral(p))).forEach(p=>p.remove());
const baseDoc=doc.cloneNode(true),accentDoc=doc.cloneNode(true);
Array.from(baseDoc.querySelectorAll('path')).filter(p=>vectorMode?strong(p):isCoral(p)).forEach(p=>p.remove());
Array.from(accentDoc.querySelectorAll('path')).filter(p=>!isCoral(p)).forEach(p=>p.remove());
const N=2048;
async function raster(d){const blob=new Blob([new XMLSerializer().serializeToString(d)],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(img,0,0,N,N);return c;}finally{URL.revokeObjectURL(url);}}
const base=cleanMode?null:await raster(baseDoc),accent=(!vectorMode||approvedMode)&&coral.length?await raster(accentDoc):null;
if(approvedMode&&!accent)throw new Error('Orange layer missing from approved SVG');
const portal=new T.Group();scene.add(portal);scene.fog=null;
const bands=[{lo:0,hi:.25,z:-5.5},{lo:.25,hi:.43,z:-3.6},{lo:.43,hi:.64,z:-1.9},{lo:.64,hi:.82,z:-.8},{lo:.82,hi:1.5,z:0}];
const layers=[],signals=[],signalClocks=[],movingArcs=[],idleArchitecture=[],idleLines=[];
const sharedTextures=new Map();
function bandTexture(source,band){
 let tex=sharedTextures.get(source);
 if(!tex){tex=new T.CanvasTexture(source);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());sharedTextures.set(source,tex);cleanups.push(()=>tex.dispose());}
 return tex;
}
function maskBand(material,band){
 material.onBeforeCompile=shader=>{
  shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
  shader.fragmentShader='uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`float r=length(vMapUv-vec2(0.5))*2.0;
 float lo=bandLo==0.0?1.0:clamp((r-bandLo+0.025)/0.05,0.0,1.0);
 float hi=bandHi>=1.5?1.0:1.0-clamp((r-bandHi+0.025)/0.05,0.0,1.0);
 diffuseColor.a*=lo*hi;
 #include <alphatest_fragment>`);
 };
 material.customProgramCacheKey=()=> 'shared-portal-radial-mask-v1';
}
for(const band of bands){await yieldFrame();if(disposed)return;const group=new T.Group();group.position.z=band.z;portal.add(group);const geom=new T.PlaneGeometry(1,1);const make=(src,order)=>{const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:bandTexture(src,band),transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false}));maskBand(mesh.material,band);mesh.renderOrder=order;group.add(mesh);return mesh;};if(base){const m=make(base,10+layers.length*(vectorMode?100:2));if(approvedMode){idleArchitecture.push({mesh:m,band:layers.length});if(layers.length<3)idleLines.push({mesh:m,opacity:1,phase:layers.length*.6});}}if(accent){const i=layers.length;const a=make(accent,11+i*2);signals.push(a);if(approvedMode){a.userData.baseOpacity=1;}}layers.push(group);}
// High-contrast traced contours become actual triangle geometry; low-opacity shading remains a texture.
if(vectorMode){
 const {SVGLoader}=await import('three/addons/loaders/SVGLoader.js');
 const parsed=new SVGLoader().parse(new XMLSerializer().serializeToString(vectorDoc));
 const built=[];
 const {mergeGeometries}=cleanMode?await import('three/addons/utils/BufferGeometryUtils.js'):{mergeGeometries:null};
 for(const p of parsed.paths){
  const style=p.userData.style;
  const node=p.userData.node;
  if(approvedMode&&style.fill==='none'&&style.stroke&&style.stroke!=='none'){
   const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.strokeOpacity??1);
   for(const sub of p.subPaths){
    const geo=SVGLoader.pointsToStroke(sub.getPoints(128),style);
    if(!geo)continue;
    geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);geo.computeBoundingSphere();
    built.push({geo,color:new T.Color(style.stroke),opacity,coral:false,repaired:true});
   }
   continue;
  }
  if(style.fill==='none')continue;
  const shapes=SVGLoader.createShapes(p);
  if(!shapes.length)continue;
  const geo=new T.ShapeGeometry(shapes,1);
  geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);
  geo.computeBoundingSphere();
  const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.fillOpacity??1);
  built.push({geo,color:p.color.clone(),opacity,coral:node?.id?.startsWith('coral-')||false});
  if(built.length% (approvedMode?24:cleanMode?100:1)===0)await new Promise(resolve=>requestAnimationFrame(resolve));
 }
 if(cleanMode){
  const buckets=new Map();
  for(const item of built){
   const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2;
   let i=bands.findIndex(band=>r>=band.lo&&r<band.hi);if(i<0)i=bands.length-1;
   const key=i+'/'+item.color.getHexString()+'/'+item.opacity+'/'+item.coral;
   if(!buckets.has(key))buckets.set(key,{...item,i,geos:[]});
   buckets.get(key).geos.push(item.geo);
  }
  let order=0;
  for(const batch of buckets.values()){
   const geo=batch.geos.length===1?batch.geos[0]:mergeGeometries(batch.geos);
   if(!geo)throw new Error('Vector geometry merge failed');
   const mat=new T.MeshBasicMaterial({color:batch.color,opacity:batch.opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   const mesh=new T.Mesh(geo,mat);mesh.renderOrder=10+order++;layers[batch.i].add(mesh);
   if(batch.coral){mesh.userData.baseOpacity=batch.opacity;signals.push(mesh);}
   if(batch.geos.length>1)batch.geos.forEach(g=>g.dispose());
  }
  if(!order)throw new Error('No vector geometry');
 } else {
 if(approvedMode&&!built.some(item=>item.repaired))throw new Error('Approved arc stroke missing');
 for(let i=0;i<bands.length;i++){
  const band=bands[i];
  for(let j=0;j<built.length;j++){
   const item=built[j];
   if(cleanMode){const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2,rr=b.radius*2;if(r+rr<band.lo-.025||r-rr>band.hi+.025)continue;}
   const opacity=approvedMode&&!item.coral&&!item.repaired?Math.min(1,item.opacity*1.12):item.opacity;
   const mat=new T.MeshBasicMaterial({color:item.color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   mat.onBeforeCompile=shader=>{
    shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
    
    shader.vertexShader='varying vec2 vPortalPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPortalPosition=position.xy;');
    shader.fragmentShader='varying vec2 vPortalPosition; uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','float r=length(vPortalPosition)*2.0; float a=(bandLo==0.0?1.0:smoothstep(bandLo-0.025,bandLo+0.025,r))*(bandHi>=1.5?1.0:1.0-smoothstep(bandHi-0.025,bandHi+0.025,r)); diffuseColor.a*=a; if(diffuseColor.a<0.0001)discard;\n#include <alphatest_fragment>');

   };
   mat.customProgramCacheKey=()=> 'portal-vector-band-v2-'+i+(approvedMode&&item.coral?'-signal':'');
   const mesh=new T.Mesh(item.geo,mat);mesh.renderOrder=10+i*(cleanMode?10000:100)+j+1;layers[i].add(mesh);
   if(approvedMode&&!item.coral){idleArchitecture.push({mesh,band:i});if(!item.repaired&&opacity<.55)idleLines.push({mesh,opacity,phase:j*.73});}
   if(item.coral){mesh.userData.baseOpacity=item.opacity;signals.push(mesh);}
  }
 }
 }
}
if(approvedMode){
 // Add six shorter accents on already validated circular rails.
 // Append only after the source SVG cleanup to preserve its technical markers.
 arcSpecs.push(
  {r:201.4,a:0,b:.30,w:2.8},
  {r:324,a:0,b:.24,w:3.1},
  {r:415.1,a:0,b:.32,w:3.4},
  {r:467.8,a:0,b:.28,w:3.0},
  {r:488.9,a:0,b:.22,w:3.6},
  {r:499,a:0,b:.35,w:3.4}
 );
 // Distribute four, five and six accents uniformly in their respective groups.
 // Every physical rail has one angular velocity and evenly spaced accents.
 const arcMotion=new Map(),rails=new Map();
 arcSpecs.forEach((a,index)=>{if(!rails.has(a.r))rails.set(a.r,[]);rails.get(a.r).push(index);});
 for(const [radius,indices] of rails){
  const inner=radius<350,middle=radius>=350&&radius<470;
  const speed=2*Math.PI/(inner?13:middle?19:28),direction=middle?-1:1;
  const first=arcSpecs[indices[0]],phase=-(first.a+first.b)/2;
  indices.forEach((index,slot)=>arcMotion.set(index,{
   speed,direction,center:phase+slot*2*Math.PI/indices.length
  }));
 }
 if(arcMotion.size!==arcSpecs.length)throw new Error('Unbalanced arc groups');
 for(let k=0;k<arcSpecs.length;k++){
  const a=arcSpecs[k],normalized=a.r/627;
  let i=bands.findIndex(b=>normalized>=b.lo&&normalized<b.hi);if(i<0)i=bands.length-1;
  // RingGeometry is continuous, unmasked and retains uniform width for the full rotation.
  const motion=arcMotion.get(k),span=a.b-a.a;
  const geometry=new T.RingGeometry((a.r-a.w/2)/1254,(a.r+a.w/2)/1254,192,1,motion.center-span/2,span);
  const material=new T.MeshBasicMaterial({color:0xDB7053,opacity:.94,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geometry,material);
  // Draw before dark architecture in its depth band, rather than overlaying all foreground elements.
  mesh.renderOrder=12+i*2;
  mesh.userData.baseOpacity=.94;
  mesh.userData.angularSpeed=motion.speed;
  mesh.userData.direction=motion.direction;
  // At a feathered band boundary the architectural rail is shared by two depth planes.
  // Place the continuous arc at their weighted perspective depth, not abruptly on one plane.
  let parent=layers[i];
  for(let j=0;j<bands.length-1;j++){
   const edge=bands[j].hi, feather=.025;
   if(Math.abs(normalized-edge)>=feather)continue;
   const t=Math.max(0,Math.min(1,(normalized-edge+feather)/(2*feather)));
   const weight=t*t*(3-2*t);
   parent=new T.Group();
   // Harmonic interpolation matches the blended projected radii during the camera flight.
   parent.userData.arcBoundary={near:bands[j+1].z,far:bands[j].z,weight};
   portal.add(parent);
   break;
  }
  parent.add(mesh);movingArcs.push(mesh);
 }
 if(movingArcs.length!==arcSpecs.length)throw new Error('Independent arc count mismatch');
}
function alignBoundaryArcs(cameraZ){
 for(const mesh of movingArcs){
  const g=mesh.parent, b=g.userData.arcBoundary;if(!b)continue;
  const near=(startZ-b.near)/(cameraZ-b.near),far=(startZ-b.far)/(cameraZ-b.far);
  const projected=far*(1-b.weight)+near*b.weight;
  const z=Math.abs(projected-1)<1e-8?b.far*(1-b.weight)+b.near*b.weight:(projected*cameraZ-startZ)/(projected-1);
  g.position.z=z;
  const h=el.clientHeight,w=el.clientWidth,size=Math.min(720,w-48,h-130);
  const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;
  g.scale.setScalar(unit*(startZ-z));
 }
}
function animateIdle(t,p){
 const weight=media.matches?0:1-ease(p/.16);
 for(const {mesh,band} of idleArchitecture){
  // Architecture only: leave every orange rail and its depth parent untouched.
  mesh.rotation.z=band===4?weight*.035*Math.sin(t*.19):0;
  const pulse=band<3?1+weight*(band===0?.004:.0025)*Math.sin(t*.85+band*.6):1;
  mesh.scale.set(pulse,pulse,1);
  mesh.position.z=band===0?weight*.012*Math.sin(t*.65):0;
 }
 for(const {mesh,opacity,phase} of idleLines)mesh.material.opacity=opacity*(1-weight*.10*(.5+.5*Math.sin(t*.8+phase)));
}
let startZ=9,progress=0,last=0,raf=0,arcTime=0,revealTime=null;const media=matchMedia('(prefers-reduced-motion: reduce)');const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const size=Math.min(720,w-48,h-130);startZ=9;const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;layers.forEach(g=>g.scale.setScalar(unit*(startZ-g.position.z)));}
function wake(){if(!disposed&&!raf&&!document.hidden&&timeline(stage).visible)raf=requestAnimationFrame(draw);}
function draw(now){raf=0;if(disposed)return;const state=timeline(stage);if(document.hidden||!state.visible){last=0;return;}raf=requestAnimationFrame(draw);const dt=last?Math.min(50,now-last):16;last=now;progress=state.local;const p=progress,flight=ease(p/.66),entry=state.entry??1,exit=state.exit??0;const approach=(1-entry)*24;camera.position.set(0,0,startZ+approach-7.1*flight-1.55*exit);camera.lookAt(0,0,camera.position.z-1);if(approvedMode)alignBoundaryArcs(camera.position.z);const fade=entry*(1-(approvedMode?.93:1)*ease((p-.48)/.25))*(1-exit);renderer.domElement.style.opacity=String(fade*(approvedMode&&!media.matches?ease((now-(revealTime??(now-360)))/360):1));if(!media.matches){if(approvedMode){arcTime+=dt*.001;movingArcs.forEach(g=>{g.rotation.z=(g.rotation.z+dt*.001*g.userData.angularSpeed*g.userData.direction*(1-.92*ease((p-.5)/.22)))%(Math.PI*2);g.material.opacity=(g.userData.baseOpacity??1);});}else signals.forEach((g,i)=>{g.material.opacity=(g.userData.baseOpacity??1)*(.83+.17*Math.sin(now*.0014-i*.15));});}else movingArcs.forEach(g=>{g.rotation.z=0;});if(approvedMode)animateIdle(arcTime,p);renderer.render(scene,camera);if(revealTime===null){revealTime=now-360;delete el.dataset.loading;renderer.domElement.style.visibility='visible';layer.dataset.ready='true';}fallback.style.display='none';}
if(disposed)return;resize();if(approvedMode){camera.position.set(0,0,startZ);camera.lookAt(0,0,0);alignBoundaryArcs(startZ);await yieldFrame();if(disposed)return;await renderer.compileAsync(scene,camera);if(disposed)return;for(const tex of sharedTextures.values()){await yieldFrame();if(disposed)return;renderer.initTexture(tex);}}addEventListener('resize',resize,{signal:abort.signal});wakeups.push(wake);wake();cleanups.push(()=>cancelAnimationFrame(raf));await yieldFrame();
}catch(e){if(disposed)return;layer.dataset.ready='error';delete el.dataset.loading;if(requestedMode==='approved')fallback.style.display='block';err.hidden=false;err.textContent='WebGL: '+String(e);}

}
async function init1(layer,stage){
const el=layer,card=layer.querySelector('[data-role="card"]'),depth=layer.querySelector('[data-role="depth"]'),err=layer.querySelector('[data-role="error"]');
const fallback=layer.querySelector('[data-role="clean-fallback"]');
const requestedMode='approved'||'approved';
const approvedSource=portalBase+"module-02-identity-vault.svg?v=70d37f2c";
if(('approved'||'refined')==='clean')fallback.style.display='block';
if(requestedMode!=='clean'){fallback.src=requestedMode==='approved'?approvedSource:portalBase+"module-02-identity-vault.svg?v=70d37f2c";fallback.style.display='block';}
// Approved mode reveals only the ready animated scene, never the mismatched static artwork.
if(requestedMode==='approved'){fallback.style.display='block';el.dataset.loading='true';}
try{
const T=await import('three');if(disposed)return;
const scene=new T.Scene();scene.fog=new T.Fog('#F1F6F4',10,42);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);el.prepend(renderer.domElement);cleanups.push(()=>{const geometries=new Set(),materials=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material);});geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());renderer.renderLists.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();});if(requestedMode==='approved')renderer.domElement.style.visibility='hidden';
const camera=new T.PerspectiveCamera(42,1,.1,100);
// Preserve the approved SVG; split its rasterization into complementary depth bands.
const source=portalBase+"module-02-identity-vault.svg?v=70d37f2c";
const mode='approved'||"approved";
const approvedMode=mode==="approved";
const detailMode=mode==="detail";
const refinedMode=mode==="refined";
const cleanMode=mode==="clean";




const response=await fetch(approvedMode?approvedSource:source);if(!response.ok)throw new Error('Portal SVG '+response.status);
const xml=await response.text();
await yieldFrame();if(disposed)return;const doc=new DOMParser().parseFromString(xml,'image/svg+xml');await yieldFrame();if(disposed)return;
if(doc.querySelector('parsererror'))throw new Error('Invalid SVG');
const arcSpecs=[
 {r:499,a:-1.43,b:-1.00,w:3.4},
 {r:456,a:-2.88,b:-2.53,w:3.5},
 {r:467.8,a:-.43,b:-.32,w:3.0},
 {r:415.1,a:.48,b:.92,w:3.4},
 {r:488.9,a:1.77,b:2.11,w:3.6}
];
if(approvedMode){
 const coralGroup=doc.querySelector('#coral');
 if(!coralGroup)throw new Error('Original coral group missing');
 let removed=0;
 for(const p of coralGroup.querySelectorAll('path')){
  const parts=(p.getAttribute('d')||'').match(/M[^M]*?Z/g)||[];
  const kept=parts.filter(part=>{
   const pts=Array.from(part.matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1]-627,+m[2]-627]);
   if(pts.length<3)return true;
   const hit=arcSpecs.some(a=>pts.filter(([x,y])=>Math.abs(Math.hypot(x,y)-a.r)<15&&Math.atan2(y,x)>=a.a-.045&&Math.atan2(y,x)<=a.b+.045).length/pts.length>.93);
   if(hit)removed++;return !hit;
  });
  p.setAttribute('d',kept.join(''));
 }
 if(!removed)console.warn('No outer contours matched; retaining source contours');
}
if(approvedMode){
 for(const g of Array.from(doc.querySelectorAll('g[opacity]'))){
  const children=Array.from(g.children);
  if(!children.length||children.some(p=>p.localName!=='path'||p.hasAttribute('fill')||p.hasAttribute('opacity')||p.hasAttribute('transform')))continue;
  const p=doc.createElementNS(doc.documentElement.namespaceURI,'path');
  p.setAttribute('id',g.id+'-render');
  p.setAttribute('opacity',g.getAttribute('opacity'));
  p.setAttribute('d',children.map(p=>p.getAttribute('d')).join(''));
  g.removeAttribute('opacity');g.replaceChildren(p);
 }
}
const paths=Array.from(doc.querySelectorAll('path'));
// Refine the original traced contours in place. Preserve each tonal layer,
// architecture, original positions and holes; simplify only subpixel irregularities.
if(refinedMode){
 const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(!l)return d2(p,a);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2;};
 function simplify(points,tol){
  if(points.length<=3)return points;
  const keep=new Uint8Array(points.length);keep[0]=keep[points.length-1]=1;
  const stack=[[0,points.length-1]];
  while(stack.length){const [a,b]=stack.pop();let max=tol*tol,k=-1;for(let i=a+1;i<b;i++){const v=dist(points[i],points[a],points[b]);if(v>max){max=v;k=i}}if(k>=0){keep[k]=1;stack.push([a,k],[k,b]);}}
  return points.filter((_,i)=>keep[i]);
 }
 const num='[-+]?(?:[0-9]*\\.[0-9]+|[0-9]+)(?:[eE][-+]?[0-9]+)?';
 const pair=new RegExp('[ML]\\s*('+num+')[ ,]+('+num+')','g');
 const fmt=n=>Number(n.toFixed(2));
 let count=0;
 for(const path of paths){
  const original=path.getAttribute('d')||'';
  if(!/^[MLZmlz0-9., +\-\s]+$/.test(original))continue;
  const tone=Number(path.getAttribute('opacity')||1),accent=path.id.startsWith('coral');
  const tolerance=accent?.38:tone>=.2?.48:.65;
  const contours=original.match(/M[^M]*?Z/g)||[];
  if(!contours.length)continue;
  const output=[];
  for(const part of contours){
   const pts=Array.from(part.matchAll(pair),m=>[Number(m[1]),Number(m[2])]);
   if(pts.length<3){output.push(part);continue;}
   if(d2(pts[0],pts[pts.length-1])<1e-8)pts.pop();
   if(pts.length<3){output.push(part);continue;}
   let area=0,perimeter=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1];perimeter+=Math.sqrt(d2(a,b));}
   // Only discard subpixel speckles in the faintest shading; retain annotation marks.
   if(!accent&&tone<.08&&Math.abs(area)/2<.35&&perimeter<4)continue;
   if(pts.length<7||perimeter<12){output.push(part);continue;}
   // Split closed polygons into two open chains to avoid collapsing thin arcs.
   let split=1,max=0;for(let i=1;i<pts.length;i++){const v=d2(pts[0],pts[i]);if(v>max){max=v;split=i}}
   const t=Math.min(tolerance,Math.max(.15,Math.abs(area)/Math.max(perimeter,1)*.18));
   const a=simplify(pts.slice(0,split+1),t),b=simplify(pts.slice(split).concat([pts[0]]),t);
   const p=a.concat(b.slice(1,-1));
   if(p.length<3){output.push(part);continue;}
   let newArea=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];newArea+=u[0]*v[1]-v[0]*u[1]}
   if(Math.sign(newArea)!==Math.sign(area)||Math.abs(newArea-area)>Math.max(1,Math.abs(area)*.08)){output.push(part);continue;}
   output.push('M'+p.map(v=>fmt(v[0])+' '+fmt(v[1])).join('L')+'Z');
  }
  if(output.length){path.setAttribute('d',output.join(''));count++;}
 }
 console.info('Refined original tonal paths:',count);
}


if(detailMode){
 // The two visible dark contour fragments in the upper-left arch are
 // reconstructed from the measured original endpoints. Do not edit coral or other sectors.
 const root=doc.documentElement, ns=root.namespaceURI;
 const targets=[
  {x0:244,y0:216,x1:367,y1:344,d:'M248 340 Q295 270 364 219',w:2.8}
 ];
 // Remove only connected tonal contours matching the measured detail bounds.
 let removed=0;
 for(const p of paths){
  if(!p.id.startsWith('blueprint-tone-'))continue;
  const d=p.getAttribute('d')||'',parts=d.match(/M[^M]*?Z/g)||[];
  if(!parts.length)continue;
  const kept=parts.filter(part=>{
   const coords=Array.from(part.matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1],+m[2]]);
   if(coords.length<5)return true;
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
   for(const [x,y] of coords){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
   const hit=targets.some(t=>x0>=t.x0-3&&y0>=t.y0-3&&x1<=t.x1+3&&y1<=t.y1+3&&x1-x0>48&&y1-y0>48);
   if(hit)removed++;return !hit;
  });
  p.setAttribute('d',kept.join(''));
 }
 // Build smooth filled outlines along quadratic curves, compatible with SVGLoader.
 for(let i=0;i<targets.length;i++){
  const t=targets[i],nums=t.d.match(/[0-9.]+/g).map(Number);
  const [x0,y0,cx,cy,x1,y1]=nums, left=[],right=[];
  for(let k=0;k<=100;k++){
   const u=k/100,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1;
   const dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),len=Math.hypot(dx,dy),nx=-dy/len*t.w/2,ny=dx/len*t.w/2;
   left.push([x+nx,y+ny]);right.push([x-nx,y-ny]);
  }
  const p=doc.createElementNS(ns,'path');p.setAttribute('id','detail-clean-'+i);p.setAttribute('fill','#172B36');p.setAttribute('opacity','.90');p.setAttribute('d','M'+left.concat(right.reverse()).map(v=>v.map(n=>n.toFixed(3)).join(' ')).join('L')+'Z');root.appendChild(p);
 }
 console.info('Targeted contour replacement:',removed);
}

const isCoral=p=>{const f=p.getAttribute('fill')||p.closest('[fill]')?.getAttribute('fill')||'';const m=f.match(/^#([0-9a-f]{6})$/i);if(!m)return false;const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;return r>g+18&&r>b+18;};
const vectorMode=!approvedMode&&mode!=='texture';
const coral=paths.filter(isCoral);
const ownOpacity=p=>Number(p.getAttribute('opacity')||p.closest('g[opacity]')?.getAttribute('opacity')||1);
const strong=p=>cleanMode||isCoral(p)||ownOpacity(p)>=.20;
const vectorDoc=vectorMode?doc.cloneNode(true):null;
Array.from(vectorDoc?.querySelectorAll('path')??[]).filter(p=>!strong(p)||(approvedMode&&isCoral(p))).forEach(p=>p.remove());
const baseDoc=doc.cloneNode(true),accentDoc=doc.cloneNode(true);
Array.from(baseDoc.querySelectorAll('path')).filter(p=>!p.closest('defs')&&(vectorMode?strong(p):isCoral(p))).forEach(p=>p.remove());
Array.from(accentDoc.querySelectorAll('path')).filter(p=>!p.closest('defs')&&!isCoral(p)).forEach(p=>p.remove());if(approvedMode){accentDoc.querySelector('#module-labels')?.remove();const defs=accentDoc.querySelector('defs');if(defs){/* original clip definition stays in base */} }
const N=2048;
async function raster(d){const blob=new Blob([new XMLSerializer().serializeToString(d)],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(img,0,0,N,N);return c;}finally{URL.revokeObjectURL(url);}}
const base=cleanMode?null:await raster(baseDoc).catch(e=>{throw new Error('Base SVG raster: '+e.message)}),accent=(!vectorMode||approvedMode)&&coral.length?await raster(accentDoc).catch(e=>{throw new Error('Accent SVG raster: '+e.message)}):null;
if(approvedMode&&!accent)throw new Error('Orange layer missing from approved SVG');
const portal=new T.Group();scene.add(portal);scene.fog=null;
const bands=[{lo:0,hi:.25,z:-5.5},{lo:.25,hi:.43,z:-3.6},{lo:.43,hi:.64,z:-1.9},{lo:.64,hi:.82,z:-.8},{lo:.82,hi:1.5,z:0}];
const layers=[],signals=[],signalClocks=[],movingArcs=[],idleArchitecture=[],idleLines=[];
const sharedTextures=new Map();
function bandTexture(source,band){
 let tex=sharedTextures.get(source);
 if(!tex){tex=new T.CanvasTexture(source);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());sharedTextures.set(source,tex);cleanups.push(()=>tex.dispose());}
 return tex;
}
function maskBand(material,band){
 material.onBeforeCompile=shader=>{
  shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
  shader.fragmentShader='uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`float r=length(vMapUv-vec2(0.5))*2.0;
 float lo=bandLo==0.0?1.0:clamp((r-bandLo+0.025)/0.05,0.0,1.0);
 float hi=bandHi>=1.5?1.0:1.0-clamp((r-bandHi+0.025)/0.05,0.0,1.0);
 diffuseColor.a*=lo*hi;
 #include <alphatest_fragment>`);
 };
 material.customProgramCacheKey=()=> 'shared-portal-radial-mask-v1';
}
for(const band of bands){await yieldFrame();if(disposed)return;const group=new T.Group();group.position.z=band.z;portal.add(group);const geom=new T.PlaneGeometry(1,1);const make=(src,order)=>{const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:bandTexture(src,band),transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false}));maskBand(mesh.material,band);mesh.renderOrder=order;group.add(mesh);return mesh;};if(base){const m=make(base,10+layers.length*(vectorMode?100:2));if(approvedMode){idleArchitecture.push({mesh:m,band:layers.length});if(layers.length<3)idleLines.push({mesh:m,opacity:1,phase:layers.length*.6});}}if(accent){const i=layers.length;const a=make(accent,11+i*2);signals.push(a);if(approvedMode){a.userData.baseOpacity=1;}}layers.push(group);}
// High-contrast traced contours become actual triangle geometry; low-opacity shading remains a texture.
if(vectorMode){
 const {SVGLoader}=await import('three/addons/loaders/SVGLoader.js');
 const parsed=new SVGLoader().parse(new XMLSerializer().serializeToString(vectorDoc));
 const built=[];
 const {mergeGeometries}=cleanMode?await import('three/addons/utils/BufferGeometryUtils.js'):{mergeGeometries:null};
 for(const p of parsed.paths){
  const style=p.userData.style;
  const node=p.userData.node;
  if(approvedMode&&style.fill==='none'&&style.stroke&&style.stroke!=='none'){
   const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.strokeOpacity??1);
   for(const sub of p.subPaths){
    const geo=SVGLoader.pointsToStroke(sub.getPoints(128),style);
    if(!geo)continue;
    geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);geo.computeBoundingSphere();
    built.push({geo,color:new T.Color(style.stroke),opacity,coral:false,repaired:true});
   }
   continue;
  }
  if(style.fill==='none')continue;
  const shapes=SVGLoader.createShapes(p);
  if(!shapes.length)continue;
  const geo=new T.ShapeGeometry(shapes,1);
  geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);
  geo.computeBoundingSphere();
  const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.fillOpacity??1);
  built.push({geo,color:p.color.clone(),opacity,coral:node?.id?.startsWith('coral-')||false});
  if(built.length% (approvedMode?24:cleanMode?100:1)===0)await new Promise(resolve=>requestAnimationFrame(resolve));
 }
 if(cleanMode){
  const buckets=new Map();
  for(const item of built){
   const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2;
   let i=bands.findIndex(band=>r>=band.lo&&r<band.hi);if(i<0)i=bands.length-1;
   const key=i+'/'+item.color.getHexString()+'/'+item.opacity+'/'+item.coral;
   if(!buckets.has(key))buckets.set(key,{...item,i,geos:[]});
   buckets.get(key).geos.push(item.geo);
  }
  let order=0;
  for(const batch of buckets.values()){
   const geo=batch.geos.length===1?batch.geos[0]:mergeGeometries(batch.geos);
   if(!geo)throw new Error('Vector geometry merge failed');
   const mat=new T.MeshBasicMaterial({color:batch.color,opacity:batch.opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   const mesh=new T.Mesh(geo,mat);mesh.renderOrder=10+order++;layers[batch.i].add(mesh);
   if(batch.coral){mesh.userData.baseOpacity=batch.opacity;signals.push(mesh);}
   if(batch.geos.length>1)batch.geos.forEach(g=>g.dispose());
  }
  if(!order)throw new Error('No vector geometry');
 } else {
 if(approvedMode&&!built.some(item=>item.repaired))throw new Error('Approved arc stroke missing');
 for(let i=0;i<bands.length;i++){
  const band=bands[i];
  for(let j=0;j<built.length;j++){
   const item=built[j];
   if(cleanMode){const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2,rr=b.radius*2;if(r+rr<band.lo-.025||r-rr>band.hi+.025)continue;}
   const opacity=approvedMode&&!item.coral&&!item.repaired?Math.min(1,item.opacity*1.12):item.opacity;
   const mat=new T.MeshBasicMaterial({color:item.color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   mat.onBeforeCompile=shader=>{
    shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
    
    shader.vertexShader='varying vec2 vPortalPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPortalPosition=position.xy;');
    shader.fragmentShader='varying vec2 vPortalPosition; uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','float r=length(vPortalPosition)*2.0; float a=(bandLo==0.0?1.0:smoothstep(bandLo-0.025,bandLo+0.025,r))*(bandHi>=1.5?1.0:1.0-smoothstep(bandHi-0.025,bandHi+0.025,r)); diffuseColor.a*=a; if(diffuseColor.a<0.0001)discard;\n#include <alphatest_fragment>');

   };
   mat.customProgramCacheKey=()=> 'portal-vector-band-v2-'+i+(approvedMode&&item.coral?'-signal':'');
   const mesh=new T.Mesh(item.geo,mat);mesh.renderOrder=10+i*(cleanMode?10000:100)+j+1;layers[i].add(mesh);
   if(approvedMode&&!item.coral){idleArchitecture.push({mesh,band:i});if(!item.repaired&&opacity<.55)idleLines.push({mesh,opacity,phase:j*.73});}
   if(item.coral){mesh.userData.baseOpacity=item.opacity;signals.push(mesh);}
  }
 }
 }
}
if(approvedMode){
 // The original inner vault is angular, not circular. Keep its contours intact.
 arcSpecs.push(
  {r:415.1,a:0,b:.23,w:3.4},
  {r:456,a:0,b:.28,w:3.5},
  {r:467.8,a:0,b:.25,w:3},
  {r:488.9,a:0,b:.30,w:3.6},
  {r:499,a:0,b:.24,w:3.4}
 );
 // Every physical rail has one angular velocity and evenly spaced accents.
 const arcMotion=new Map(),rails=new Map();
 arcSpecs.forEach((a,index)=>{if(!rails.has(a.r))rails.set(a.r,[]);rails.get(a.r).push(index);});
 for(const [radius,indices] of rails){
  const inner=radius<350,middle=radius>=350&&radius<470;
  const speed=2*Math.PI/(inner?13:middle?19:28),direction=middle?-1:1;
  const first=arcSpecs[indices[0]],phase=-(first.a+first.b)/2;
  indices.forEach((index,slot)=>arcMotion.set(index,{
   speed,direction,center:phase+slot*2*Math.PI/indices.length
  }));
 }
 if(arcMotion.size!==arcSpecs.length)throw new Error('Unbalanced arc groups');
 for(let k=0;k<arcSpecs.length;k++){
  const a=arcSpecs[k],normalized=a.r/627;
  let i=bands.findIndex(b=>normalized>=b.lo&&normalized<b.hi);if(i<0)i=bands.length-1;
  // RingGeometry is continuous, unmasked and retains uniform width for the full rotation.
  const motion=arcMotion.get(k),span=a.b-a.a;
  const geometry=new T.RingGeometry((a.r-a.w/2)/1254,(a.r+a.w/2)/1254,192,1,motion.center-span/2,span);
  const material=new T.MeshBasicMaterial({color:0xDB7053,opacity:.94,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geometry,material);
  // Draw before dark architecture in its depth band, rather than overlaying all foreground elements.
  mesh.renderOrder=12+i*2;
  mesh.userData.baseOpacity=.94;
  mesh.userData.angularSpeed=motion.speed;
  mesh.userData.direction=motion.direction;
  // At a feathered band boundary the architectural rail is shared by two depth planes.
  // Place the continuous arc at their weighted perspective depth, not abruptly on one plane.
  let parent=layers[i];
  for(let j=0;j<bands.length-1;j++){
   const edge=bands[j].hi, feather=.025;
   if(Math.abs(normalized-edge)>=feather)continue;
   const t=Math.max(0,Math.min(1,(normalized-edge+feather)/(2*feather)));
   const weight=t*t*(3-2*t);
   parent=new T.Group();
   // Harmonic interpolation matches the blended projected radii during the camera flight.
   parent.userData.arcBoundary={near:bands[j+1].z,far:bands[j].z,weight};
   portal.add(parent);
   break;
  }
  parent.add(mesh);movingArcs.push(mesh);
 }
 if(movingArcs.length!==arcSpecs.length)throw new Error('Independent arc count mismatch');
}
function alignBoundaryArcs(cameraZ){
 for(const mesh of movingArcs){
  const g=mesh.parent, b=g.userData.arcBoundary;if(!b)continue;
  const near=(startZ-b.near)/(cameraZ-b.near),far=(startZ-b.far)/(cameraZ-b.far);
  const projected=far*(1-b.weight)+near*b.weight;
  const z=Math.abs(projected-1)<1e-8?b.far*(1-b.weight)+b.near*b.weight:(projected*cameraZ-startZ)/(projected-1);
  g.position.z=z;
  const h=el.clientHeight,w=el.clientWidth,size=Math.min(720,w-48,h-130);
  const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;
  g.scale.setScalar(unit*(startZ-z));
 }
}
function animateIdle(t,p){
 const weight=media.matches?0:1-ease(p/.16);
 for(const {mesh,band} of idleArchitecture){
  // Architecture only: leave every orange rail and its depth parent untouched.
  mesh.rotation.z=0;
  const pulse=1;
  mesh.scale.set(pulse,pulse,1);
  mesh.position.z=0;
 }
 for(const {mesh,opacity,phase} of idleLines)mesh.material.opacity=opacity*(1-weight*.10*(.5+.5*Math.sin(t*.8+phase)));
}
let startZ=9,progress=0,last=0,raf=0,arcTime=0,revealTime=null;const media=matchMedia('(prefers-reduced-motion: reduce)');const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const size=Math.min(720,w-48,h-130);startZ=9;const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;layers.forEach(g=>g.scale.setScalar(unit*(startZ-g.position.z)));}
function wake(){if(!disposed&&!raf&&!document.hidden&&timeline(stage).visible)raf=requestAnimationFrame(draw);}
function draw(now){raf=0;if(disposed)return;const state=timeline(stage);if(document.hidden||!state.visible){last=0;return;}raf=requestAnimationFrame(draw);const dt=last?Math.min(50,now-last):16;last=now;progress=state.local;const p=progress,flight=ease(p/.66),entry=state.entry??1,exit=state.exit??0;const approach=(1-entry)*24;camera.position.set(0,0,startZ+approach-7.1*flight-1.55*exit);camera.lookAt(0,0,camera.position.z-1);if(approvedMode)alignBoundaryArcs(camera.position.z);const fade=entry*(1-(approvedMode?.93:1)*ease((p-.48)/.25))*(1-exit);renderer.domElement.style.opacity=String(fade*(approvedMode&&!media.matches?ease((now-(revealTime??(now-360)))/360):1));if(!media.matches){if(approvedMode){arcTime+=dt*.001;movingArcs.forEach(g=>{g.rotation.z=(g.rotation.z+dt*.001*g.userData.angularSpeed*g.userData.direction*(1-.92*ease((p-.5)/.22)))%(Math.PI*2);g.material.opacity=(g.userData.baseOpacity??1);});}else signals.forEach((g,i)=>{g.material.opacity=(g.userData.baseOpacity??1)*(.83+.17*Math.sin(now*.0014-i*.15));});}else movingArcs.forEach(g=>{g.rotation.z=0;});if(approvedMode){animateIdle(arcTime,p);for(const g of signals)g.material.opacity=media.matches?1:1-.09*(.5+.5*Math.sin(arcTime*1.1));}renderer.render(scene,camera);if(revealTime===null){revealTime=now-360;delete el.dataset.loading;renderer.domElement.style.visibility='visible';layer.dataset.ready='true';}fallback.style.display='none';}
if(disposed)return;resize();if(approvedMode){camera.position.set(0,0,startZ);camera.lookAt(0,0,0);alignBoundaryArcs(startZ);await yieldFrame();if(disposed)return;await renderer.compileAsync(scene,camera);if(disposed)return;for(const tex of sharedTextures.values()){await yieldFrame();if(disposed)return;renderer.initTexture(tex);}}addEventListener('resize',resize,{signal:abort.signal});wakeups.push(wake);wake();cleanups.push(()=>cancelAnimationFrame(raf));await yieldFrame();
}catch(e){if(disposed)return;layer.dataset.ready='error';delete el.dataset.loading;if(requestedMode==='approved')fallback.style.display='block';err.hidden=false;err.textContent='WebGL: '+String(e);}

}
async function init2(layer,stage){
const el=layer,card=layer.querySelector('[data-role="card"]'),depth=layer.querySelector('[data-role="depth"]'),err=layer.querySelector('[data-role="error"]');
const fallback=layer.querySelector('[data-role="clean-fallback"]');
const requestedMode='approved';
const approvedSource=portalBase+"module-03-network-mesh-v3.svg?v=e8d74999";
if(('approved'||'refined')==='clean')fallback.style.display='block';
if(requestedMode!=='clean'){fallback.src=requestedMode==='approved'?approvedSource:portalBase+"module-03-network-mesh-v3.svg?v=e8d74999";fallback.style.display='block';}
// Approved mode reveals only the ready animated scene, never the mismatched static artwork.
if(requestedMode==='approved'){fallback.style.display='block';el.dataset.loading='true';}
try{
const T=await import('three');if(disposed)return;
const scene=new T.Scene();scene.fog=new T.Fog('#F1F6F4',10,42);
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);el.prepend(renderer.domElement);cleanups.push(()=>{const geometries=new Set(),materials=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material);});geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());renderer.renderLists.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();});if(requestedMode==='approved')renderer.domElement.style.visibility='hidden';
const camera=new T.PerspectiveCamera(42,1,.1,100);
// Preserve the approved SVG; split its rasterization into complementary depth bands.
const source=portalBase+"module-03-network-mesh-v3.svg?v=e8d74999";
const mode="approved";
const approvedMode=mode==="approved";
const detailMode=mode==="detail";
const refinedMode=mode==="refined";
const cleanMode=mode==="clean";




const response=await fetch(approvedMode?approvedSource:source);if(!response.ok)throw new Error('Portal SVG '+response.status);
const xml=await response.text();
await yieldFrame();if(disposed)return;const doc=new DOMParser().parseFromString(xml,'image/svg+xml');await yieldFrame();if(disposed)return;
if(doc.querySelector('parsererror'))throw new Error('Invalid SVG');
const arcSpecs=[
 {r:499,a:-1.43,b:-1.00,w:3.4},
 {r:456,a:-2.88,b:-2.53,w:3.5},
 {r:467.8,a:-.43,b:-.32,w:3.0},
 {r:415.1,a:.48,b:.92,w:3.4},
 {r:488.9,a:1.77,b:2.11,w:3.6}
];
if(approvedMode){
 const coralGroup=doc.querySelector('#coral');
 if(!coralGroup)throw new Error('Original coral group missing');
 let removed=0;
 for(const p of coralGroup.querySelectorAll('path')){
  const parts=(p.getAttribute('d')||'').match(/M[^M]*?Z/g)||[];
  const kept=parts.filter(part=>{
   const pts=Array.from(part.matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1]-627,+m[2]-627]);
   if(pts.length<3)return true;
   const hit=arcSpecs.some(a=>pts.filter(([x,y])=>Math.abs(Math.hypot(x,y)-a.r)<15&&Math.atan2(y,x)>=a.a-.045&&Math.atan2(y,x)<=a.b+.045).length/pts.length>.93);
   if(hit)removed++;return !hit;
  });
  p.setAttribute('d',kept.join(''));
 }
 if(!removed)console.warn('No outer contours matched; retaining source contours');
}
if(approvedMode){
 for(const g of Array.from(doc.querySelectorAll('g[opacity]'))){
  const children=Array.from(g.children);
  if(!children.length||children.some(p=>p.localName!=='path'||p.hasAttribute('fill')||p.hasAttribute('opacity')||p.hasAttribute('transform')))continue;
  const p=doc.createElementNS(doc.documentElement.namespaceURI,'path');
  p.setAttribute('id',g.id+'-render');
  p.setAttribute('opacity',g.getAttribute('opacity'));
  p.setAttribute('d',children.map(p=>p.getAttribute('d')).join(''));
  g.removeAttribute('opacity');g.replaceChildren(p);
 }
}
const paths=Array.from(doc.querySelectorAll('path'));
// Refine the original traced contours in place. Preserve each tonal layer,
// architecture, original positions and holes; simplify only subpixel irregularities.
if(refinedMode){
 const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;if(!l)return d2(p,a);const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l));return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2;};
 function simplify(points,tol){
  if(points.length<=3)return points;
  const keep=new Uint8Array(points.length);keep[0]=keep[points.length-1]=1;
  const stack=[[0,points.length-1]];
  while(stack.length){const [a,b]=stack.pop();let max=tol*tol,k=-1;for(let i=a+1;i<b;i++){const v=dist(points[i],points[a],points[b]);if(v>max){max=v;k=i}}if(k>=0){keep[k]=1;stack.push([a,k],[k,b]);}}
  return points.filter((_,i)=>keep[i]);
 }
 const num='[-+]?(?:[0-9]*\\.[0-9]+|[0-9]+)(?:[eE][-+]?[0-9]+)?';
 const pair=new RegExp('[ML]\\s*('+num+')[ ,]+('+num+')','g');
 const fmt=n=>Number(n.toFixed(2));
 let count=0;
 for(const path of paths){
  const original=path.getAttribute('d')||'';
  if(!/^[MLZmlz0-9., +\-\s]+$/.test(original))continue;
  const tone=Number(path.getAttribute('opacity')||1),accent=path.id.startsWith('coral');
  const tolerance=accent?.38:tone>=.2?.48:.65;
  const contours=original.match(/M[^M]*?Z/g)||[];
  if(!contours.length)continue;
  const output=[];
  for(const part of contours){
   const pts=Array.from(part.matchAll(pair),m=>[Number(m[1]),Number(m[2])]);
   if(pts.length<3){output.push(part);continue;}
   if(d2(pts[0],pts[pts.length-1])<1e-8)pts.pop();
   if(pts.length<3){output.push(part);continue;}
   let area=0,perimeter=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1];perimeter+=Math.sqrt(d2(a,b));}
   // Only discard subpixel speckles in the faintest shading; retain annotation marks.
   if(!accent&&tone<.08&&Math.abs(area)/2<.35&&perimeter<4)continue;
   if(pts.length<7||perimeter<12){output.push(part);continue;}
   // Split closed polygons into two open chains to avoid collapsing thin arcs.
   let split=1,max=0;for(let i=1;i<pts.length;i++){const v=d2(pts[0],pts[i]);if(v>max){max=v;split=i}}
   const t=Math.min(tolerance,Math.max(.15,Math.abs(area)/Math.max(perimeter,1)*.18));
   const a=simplify(pts.slice(0,split+1),t),b=simplify(pts.slice(split).concat([pts[0]]),t);
   const p=a.concat(b.slice(1,-1));
   if(p.length<3){output.push(part);continue;}
   let newArea=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];newArea+=u[0]*v[1]-v[0]*u[1]}
   if(Math.sign(newArea)!==Math.sign(area)||Math.abs(newArea-area)>Math.max(1,Math.abs(area)*.08)){output.push(part);continue;}
   output.push('M'+p.map(v=>fmt(v[0])+' '+fmt(v[1])).join('L')+'Z');
  }
  if(output.length){path.setAttribute('d',output.join(''));count++;}
 }
 console.info('Refined original tonal paths:',count);
}


if(detailMode){
 // The two visible dark contour fragments in the upper-left arch are
 // reconstructed from the measured original endpoints. Do not edit coral or other sectors.
 const root=doc.documentElement, ns=root.namespaceURI;
 const targets=[
  {x0:244,y0:216,x1:367,y1:344,d:'M248 340 Q295 270 364 219',w:2.8}
 ];
 // Remove only connected tonal contours matching the measured detail bounds.
 let removed=0;
 for(const p of paths){
  if(!p.id.startsWith('blueprint-tone-'))continue;
  const d=p.getAttribute('d')||'',parts=d.match(/M[^M]*?Z/g)||[];
  if(!parts.length)continue;
  const kept=parts.filter(part=>{
   const coords=Array.from(part.matchAll(/[ML](-?[0-9.]+) (-?[0-9.]+)/g),m=>[+m[1],+m[2]]);
   if(coords.length<5)return true;
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
   for(const [x,y] of coords){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
   const hit=targets.some(t=>x0>=t.x0-3&&y0>=t.y0-3&&x1<=t.x1+3&&y1<=t.y1+3&&x1-x0>48&&y1-y0>48);
   if(hit)removed++;return !hit;
  });
  p.setAttribute('d',kept.join(''));
 }
 // Build smooth filled outlines along quadratic curves, compatible with SVGLoader.
 for(let i=0;i<targets.length;i++){
  const t=targets[i],nums=t.d.match(/[0-9.]+/g).map(Number);
  const [x0,y0,cx,cy,x1,y1]=nums, left=[],right=[];
  for(let k=0;k<=100;k++){
   const u=k/100,v=1-u,x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1;
   const dx=2*v*(cx-x0)+2*u*(x1-cx),dy=2*v*(cy-y0)+2*u*(y1-cy),len=Math.hypot(dx,dy),nx=-dy/len*t.w/2,ny=dx/len*t.w/2;
   left.push([x+nx,y+ny]);right.push([x-nx,y-ny]);
  }
  const p=doc.createElementNS(ns,'path');p.setAttribute('id','detail-clean-'+i);p.setAttribute('fill','#172B36');p.setAttribute('opacity','.90');p.setAttribute('d','M'+left.concat(right.reverse()).map(v=>v.map(n=>n.toFixed(3)).join(' ')).join('L')+'Z');root.appendChild(p);
 }
 console.info('Targeted contour replacement:',removed);
}

const isCoral=p=>{const f=p.getAttribute('fill')||p.closest('[fill]')?.getAttribute('fill')||'';const m=f.match(/^#([0-9a-f]{6})$/i);if(!m)return false;const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;return r>g+18&&r>b+18;};
const vectorMode=!approvedMode&&mode!=='texture';
const coral=paths.filter(isCoral);
const ownOpacity=p=>Number(p.getAttribute('opacity')||p.closest('g[opacity]')?.getAttribute('opacity')||1);
const strong=p=>cleanMode||isCoral(p)||ownOpacity(p)>=.20;
const vectorDoc=vectorMode?doc.cloneNode(true):null;
Array.from(vectorDoc?.querySelectorAll('path')??[]).filter(p=>!strong(p)||(approvedMode&&isCoral(p))).forEach(p=>p.remove());
const baseDoc=doc.cloneNode(true),accentDoc=doc.cloneNode(true);
Array.from(baseDoc.querySelectorAll('path')).filter(p=>!p.closest('defs')&&(vectorMode?strong(p):isCoral(p))).forEach(p=>p.remove());
Array.from(accentDoc.querySelectorAll('path')).filter(p=>!p.closest('defs')&&!isCoral(p)).forEach(p=>p.remove());if(approvedMode){accentDoc.querySelector('#module-labels')?.remove();const defs=accentDoc.querySelector('defs');if(defs){/* original clip definition stays in base */} }
const N=2048;
async function raster(d){const blob=new Blob([new XMLSerializer().serializeToString(d)],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(img,0,0,N,N);return c;}finally{URL.revokeObjectURL(url);}}
const base=cleanMode?null:await raster(baseDoc).catch(e=>{throw new Error('Base SVG raster: '+e.message)}),accent=(!vectorMode||approvedMode)&&coral.length?await raster(accentDoc).catch(e=>{throw new Error('Accent SVG raster: '+e.message)}):null;
if(approvedMode&&!accent)throw new Error('Orange layer missing from approved SVG');
const portal=new T.Group();scene.add(portal);scene.fog=null;
const bands=[{lo:0,hi:.25,z:-5.5},{lo:.25,hi:.43,z:-3.6},{lo:.43,hi:.64,z:-1.9},{lo:.64,hi:.82,z:-.8},{lo:.82,hi:1.5,z:0}];
const layers=[],signals=[],signalClocks=[],movingArcs=[],idleArchitecture=[],idleLines=[];
const sharedTextures=new Map();
function bandTexture(source,band){
 let tex=sharedTextures.get(source);
 if(!tex){tex=new T.CanvasTexture(source);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());sharedTextures.set(source,tex);cleanups.push(()=>tex.dispose());}
 return tex;
}
function maskBand(material,band){
 material.onBeforeCompile=shader=>{
  shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
  shader.fragmentShader='uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`float r=length(vMapUv-vec2(0.5))*2.0;
 float lo=bandLo==0.0?1.0:clamp((r-bandLo+0.025)/0.05,0.0,1.0);
 float hi=bandHi>=1.5?1.0:1.0-clamp((r-bandHi+0.025)/0.05,0.0,1.0);
 diffuseColor.a*=lo*hi;
 #include <alphatest_fragment>`);
 };
 material.customProgramCacheKey=()=> 'shared-portal-radial-mask-v1';
}
for(const band of bands){await yieldFrame();if(disposed)return;const group=new T.Group();group.position.z=band.z;portal.add(group);const geom=new T.PlaneGeometry(1,1);const make=(src,order)=>{const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:bandTexture(src,band),transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false}));maskBand(mesh.material,band);mesh.renderOrder=order;group.add(mesh);return mesh;};if(base){const m=make(base,10+layers.length*(vectorMode?100:2));if(approvedMode){idleArchitecture.push({mesh:m,band:layers.length});if(layers.length<3)idleLines.push({mesh:m,opacity:1,phase:layers.length*.6});}}if(accent){const i=layers.length;const a=make(accent,11+i*2);signals.push(a);if(approvedMode){a.userData.baseOpacity=1;}}layers.push(group);}
// High-contrast traced contours become actual triangle geometry; low-opacity shading remains a texture.
if(vectorMode){
 const {SVGLoader}=await import('three/addons/loaders/SVGLoader.js');
 const parsed=new SVGLoader().parse(new XMLSerializer().serializeToString(vectorDoc));
 const built=[];
 const {mergeGeometries}=cleanMode?await import('three/addons/utils/BufferGeometryUtils.js'):{mergeGeometries:null};
 for(const p of parsed.paths){
  const style=p.userData.style;
  const node=p.userData.node;
  if(approvedMode&&style.fill==='none'&&style.stroke&&style.stroke!=='none'){
   const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.strokeOpacity??1);
   for(const sub of p.subPaths){
    const geo=SVGLoader.pointsToStroke(sub.getPoints(128),style);
    if(!geo)continue;
    geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);geo.computeBoundingSphere();
    built.push({geo,color:new T.Color(style.stroke),opacity,coral:false,repaired:true});
   }
   continue;
  }
  if(style.fill==='none')continue;
  const shapes=SVGLoader.createShapes(p);
  if(!shapes.length)continue;
  const geo=new T.ShapeGeometry(shapes,1);
  geo.translate(-627,-627,0);geo.scale(1/1254,-1/1254,1);
  geo.computeBoundingSphere();
  const opacity=Number(node?.getAttribute('opacity')||node?.closest('g[opacity]')?.getAttribute('opacity')||1)*Number(style.fillOpacity??1);
  built.push({geo,color:p.color.clone(),opacity,coral:node?.id?.startsWith('coral-')||false});
  if(built.length% (approvedMode?24:cleanMode?100:1)===0)await new Promise(resolve=>requestAnimationFrame(resolve));
 }
 if(cleanMode){
  const buckets=new Map();
  for(const item of built){
   const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2;
   let i=bands.findIndex(band=>r>=band.lo&&r<band.hi);if(i<0)i=bands.length-1;
   const key=i+'/'+item.color.getHexString()+'/'+item.opacity+'/'+item.coral;
   if(!buckets.has(key))buckets.set(key,{...item,i,geos:[]});
   buckets.get(key).geos.push(item.geo);
  }
  let order=0;
  for(const batch of buckets.values()){
   const geo=batch.geos.length===1?batch.geos[0]:mergeGeometries(batch.geos);
   if(!geo)throw new Error('Vector geometry merge failed');
   const mat=new T.MeshBasicMaterial({color:batch.color,opacity:batch.opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   const mesh=new T.Mesh(geo,mat);mesh.renderOrder=10+order++;layers[batch.i].add(mesh);
   if(batch.coral){mesh.userData.baseOpacity=batch.opacity;signals.push(mesh);}
   if(batch.geos.length>1)batch.geos.forEach(g=>g.dispose());
  }
  if(!order)throw new Error('No vector geometry');
 } else {
 if(approvedMode&&!built.some(item=>item.repaired))throw new Error('Approved arc stroke missing');
 for(let i=0;i<bands.length;i++){
  const band=bands[i];
  for(let j=0;j<built.length;j++){
   const item=built[j];
   if(cleanMode){const b=item.geo.boundingSphere;const r=Math.hypot(b.center.x,b.center.y)*2,rr=b.radius*2;if(r+rr<band.lo-.025||r-rr>band.hi+.025)continue;}
   const opacity=approvedMode&&!item.coral&&!item.repaired?Math.min(1,item.opacity*1.12):item.opacity;
   const mat=new T.MeshBasicMaterial({color:item.color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
   mat.onBeforeCompile=shader=>{
    shader.uniforms.bandLo={value:band.lo};shader.uniforms.bandHi={value:band.hi};
    
    shader.vertexShader='varying vec2 vPortalPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPortalPosition=position.xy;');
    shader.fragmentShader='varying vec2 vPortalPosition; uniform float bandLo; uniform float bandHi;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>','float r=length(vPortalPosition)*2.0; float a=(bandLo==0.0?1.0:smoothstep(bandLo-0.025,bandLo+0.025,r))*(bandHi>=1.5?1.0:1.0-smoothstep(bandHi-0.025,bandHi+0.025,r)); diffuseColor.a*=a; if(diffuseColor.a<0.0001)discard;\n#include <alphatest_fragment>');

   };
   mat.customProgramCacheKey=()=> 'portal-vector-band-v2-'+i+(approvedMode&&item.coral?'-signal':'');
   const mesh=new T.Mesh(item.geo,mat);mesh.renderOrder=10+i*(cleanMode?10000:100)+j+1;layers[i].add(mesh);
   if(approvedMode&&!item.coral){idleArchitecture.push({mesh,band:i});if(!item.repaired&&opacity<.55)idleLines.push({mesh,opacity,phase:j*.73});}
   if(item.coral){mesh.userData.baseOpacity=item.opacity;signals.push(mesh);}
  }
 }
 }
}
if(approvedMode){
 // The original inner network mesh is angular, not circular. Keep its contours intact.
 arcSpecs.push(
  {r:415.1,a:0,b:.23,w:3.4},
  {r:456,a:0,b:.28,w:3.5},
  {r:467.8,a:0,b:.25,w:3},
  {r:488.9,a:0,b:.30,w:3.6},
  {r:499,a:0,b:.24,w:3.4}
 );
 // Every physical rail has one angular velocity and evenly spaced accents.
 const arcMotion=new Map(),rails=new Map();
 arcSpecs.forEach((a,index)=>{if(!rails.has(a.r))rails.set(a.r,[]);rails.get(a.r).push(index);});
 for(const [radius,indices] of rails){
  const inner=radius<350,middle=radius>=350&&radius<470;
  const speed=2*Math.PI/(inner?13:middle?19:28),direction=middle?-1:1;
  const first=arcSpecs[indices[0]],phase=-(first.a+first.b)/2;
  indices.forEach((index,slot)=>arcMotion.set(index,{
   speed,direction,center:phase+slot*2*Math.PI/indices.length
  }));
 }
 if(arcMotion.size!==arcSpecs.length)throw new Error('Unbalanced arc groups');
 for(let k=0;k<arcSpecs.length;k++){
  const a=arcSpecs[k],normalized=a.r/627;
  let i=bands.findIndex(b=>normalized>=b.lo&&normalized<b.hi);if(i<0)i=bands.length-1;
  // RingGeometry is continuous, unmasked and retains uniform width for the full rotation.
  const motion=arcMotion.get(k),span=a.b-a.a;
  const geometry=new T.RingGeometry((a.r-a.w/2)/1254,(a.r+a.w/2)/1254,192,1,motion.center-span/2,span);
  const material=new T.MeshBasicMaterial({color:0xDB7053,opacity:.94,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geometry,material);
  // Draw before dark architecture in its depth band, rather than overlaying all foreground elements.
  mesh.renderOrder=12+i*2;
  mesh.userData.baseOpacity=.94;
  mesh.userData.angularSpeed=motion.speed;
  mesh.userData.direction=motion.direction;
  // At a feathered band boundary the architectural rail is shared by two depth planes.
  // Place the continuous arc at their weighted perspective depth, not abruptly on one plane.
  let parent=layers[i];
  for(let j=0;j<bands.length-1;j++){
   const edge=bands[j].hi, feather=.025;
   if(Math.abs(normalized-edge)>=feather)continue;
   const t=Math.max(0,Math.min(1,(normalized-edge+feather)/(2*feather)));
   const weight=t*t*(3-2*t);
   parent=new T.Group();
   // Harmonic interpolation matches the blended projected radii during the camera flight.
   parent.userData.arcBoundary={near:bands[j+1].z,far:bands[j].z,weight};
   portal.add(parent);
   break;
  }
  parent.add(mesh);movingArcs.push(mesh);
 }
 if(movingArcs.length!==arcSpecs.length)throw new Error('Independent arc count mismatch');
}
function alignBoundaryArcs(cameraZ){
 for(const mesh of movingArcs){
  const g=mesh.parent, b=g.userData.arcBoundary;if(!b)continue;
  const near=(startZ-b.near)/(cameraZ-b.near),far=(startZ-b.far)/(cameraZ-b.far);
  const projected=far*(1-b.weight)+near*b.weight;
  const z=Math.abs(projected-1)<1e-8?b.far*(1-b.weight)+b.near*b.weight:(projected*cameraZ-startZ)/(projected-1);
  g.position.z=z;
  const h=el.clientHeight,w=el.clientWidth,size=Math.min(720,w-48,h-130);
  const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;
  g.scale.setScalar(unit*(startZ-z));
 }
}
function animateIdle(t,p){
 const weight=media.matches?0:1-ease(p/.16);
 for(const {mesh,band} of idleArchitecture){
  // Architecture only: leave every orange rail and its depth parent untouched.
  mesh.rotation.z=0;
  const pulse=1;
  mesh.scale.set(pulse,pulse,1);
  mesh.position.z=0;
 }
 for(const {mesh,opacity,phase} of idleLines)mesh.material.opacity=opacity*(1-weight*.10*(.5+.5*Math.sin(t*.8+phase)));
}
let startZ=9,progress=0,last=0,raf=0,arcTime=0,revealTime=null;const media=matchMedia('(prefers-reduced-motion: reduce)');const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const size=Math.min(720,w-48,h-130);startZ=9;const unit=2*Math.tan(T.MathUtils.degToRad(21))*Math.max(100,size)/h;layers.forEach(g=>g.scale.setScalar(unit*(startZ-g.position.z)));}
function wake(){if(!disposed&&!raf&&!document.hidden&&timeline(stage).visible)raf=requestAnimationFrame(draw);}
function draw(now){raf=0;if(disposed)return;const state=timeline(stage);if(document.hidden||!state.visible){last=0;return;}raf=requestAnimationFrame(draw);const dt=last?Math.min(50,now-last):16;last=now;progress=state.local;const p=progress,flight=ease(p/.66),entry=state.entry??1,exit=state.exit??0;const approach=(1-entry)*24;camera.position.set(0,0,startZ+approach-7.1*flight-1.55*exit);camera.lookAt(0,0,camera.position.z-1);if(approvedMode)alignBoundaryArcs(camera.position.z);const fade=entry*(1-(approvedMode?.93:1)*ease((p-.48)/.25))*(1-exit);renderer.domElement.style.opacity=String(fade*(approvedMode&&!media.matches?ease((now-(revealTime??(now-360)))/360):1));if(!media.matches){if(approvedMode){arcTime+=dt*.001;movingArcs.forEach(g=>{g.rotation.z=(g.rotation.z+dt*.001*g.userData.angularSpeed*g.userData.direction*(1-.92*ease((p-.5)/.22)))%(Math.PI*2);g.material.opacity=(g.userData.baseOpacity??1);});}else signals.forEach((g,i)=>{g.material.opacity=(g.userData.baseOpacity??1)*(.83+.17*Math.sin(now*.0014-i*.15));});}else movingArcs.forEach(g=>{g.rotation.z=0;});if(approvedMode){animateIdle(arcTime,p);for(const g of signals)g.material.opacity=media.matches?1:1-.09*(.5+.5*Math.sin(arcTime*1.1));}renderer.render(scene,camera);if(revealTime===null){revealTime=now-360;delete el.dataset.loading;renderer.domElement.style.visibility='visible';layer.dataset.ready='true';}fallback.style.display='none';}
if(disposed)return;resize();if(approvedMode){camera.position.set(0,0,startZ);camera.lookAt(0,0,0);alignBoundaryArcs(startZ);await yieldFrame();if(disposed)return;await renderer.compileAsync(scene,camera);if(disposed)return;for(const tex of sharedTextures.values()){await yieldFrame();if(disposed)return;renderer.initTexture(tex);}}addEventListener('resize',resize,{signal:abort.signal});wakeups.push(wake);wake();cleanups.push(()=>cancelAnimationFrame(raf));await yieldFrame();
}catch(e){if(disposed)return;layer.dataset.ready='error';delete el.dataset.loading;if(requestedMode==='approved')fallback.style.display='block';err.hidden=false;err.textContent='WebGL: '+String(e);}

}

const initializers=[init0,init1,init2],started=new Set();let preparing=false,timer=0;
async function prepare(){
 if(disposed||preparing)return;
 const candidates=[0,1,2].filter(i=>!started.has(i));
 if(!candidates.length)return;
 const active=[0,1,2].find(i=>timeline(i).visible)??0;
 const index=candidates.includes(active)?active:candidates[0];
 preparing=true;started.add(index);
 try{await idle();if(!disposed)await initializers[index](layers[index],index);}
 finally{preparing=false;if(!disposed&&started.size<3)timer=setTimeout(prepare,180);}
}
timer=setTimeout(prepare,0);cleanups.push(()=>clearTimeout(timer));
const wake=()=>wakeups.forEach(fn=>fn());
document.addEventListener('visibilitychange',wake,{signal:abort.signal});
return Object.assign(()=>{disposed=true;abort.abort();cleanups.forEach(fn=>fn());},{wake});
}
