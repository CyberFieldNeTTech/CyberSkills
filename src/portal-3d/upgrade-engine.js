import * as THREE from 'three';
export function mountUpgradeFlow(canvas,_url,onReady){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(1);renderer.setSize(1920,1002,false);renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(2*Math.atan(501/1400)*180/Math.PI,1920/1002,1,10000);
 camera.position.set(0,0,1400);camera.updateMatrixWorld();
 let disposed=false;
 const links=[[0,1],[1,2],[0,3],[1,4],[3,4],[3,5],[4,6],[5,6],[6,7]];
 const lines=links.map(()=>{
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));
  const m=new THREE.LineBasicMaterial({color:0x607986,transparent:true,opacity:.48,depthTest:false});
  const l=new THREE.Line(g,m);l.frustumCulled=false;scene.add(l);
  const marker=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({color:0xDB7053,transparent:true,opacity:.85,depthTest:false}));scene.add(marker);
  return {l,marker};
 });
 const v=new THREE.Vector3();
 function draw(frames,finale=0,cam={x:0,y:0,z:1400}){
  camera.position.set(cam.x,cam.y,cam.z);camera.updateMatrixWorld();
  const projected=frames.map(f=>{v.set(f.x,f.y,f.z).project(camera);return {x:(v.x+1)*960,y:(1-v.y)*501,scale:f.scale};});
  if(disposed||frames.length!==8)return projected;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  links.forEach(([a,b],i)=>{
   const p=frames[a],q=frames[b],A=projected[a],B=projected[b],{l,marker}=lines[i];
   const dx=B.x-A.x,dy=B.y-A.y;
   const distance=Math.hypot(dx,dy);
   // End the route on the real rectangular boundaries of both cards.
   const ax=Math.abs(dx),ay=Math.abs(dy);
   const edgeA=Math.min(ax>0?160*A.scale/ax:Infinity,ay>0?200*A.scale/ay:Infinity);
   const edgeB=Math.min(ax>0?160*B.scale/ax:Infinity,ay>0?200*B.scale/ay:Infinity);
   const strength=Math.min(p.opacity,q.opacity)*(1-finale)*(1-smooth((distance-650)/350));
   const gap=1-edgeA-edgeB;
   l.visible=p.visible&&q.visible&&strength>.005&&gap>.035;marker.visible=l.visible;
   if(!l.visible)return;
   const x1=A.x+dx*edgeA,y1=A.y+dy*edgeA,x2=B.x-dx*edgeB,y2=B.y-dy*edgeB;
   // Retract smoothly as the connection loses strength, instead of trailing beyond the viewport.
   const retract=smooth(Math.min(p.opacity,q.opacity));
   const mx=(x1+x2)/2,my=(y1+y2)/2;
   const sx=mx+(x1-mx)*retract,sy=my+(y1-my)*retract;
   const ex=mx+(x2-mx)*retract,ey=my+(y2-my)*retract;
   const points=[[sx,sy],[mx,sy],[mx,ey],[ex,ey]];
   const attr=l.geometry.attributes.position;
   points.forEach(([x,y],j)=>attr.setXYZ(j,cam.x+x-960,cam.y+501-y,cam.z-1400));
   attr.needsUpdate=true;
   l.material.opacity=.48*strength;marker.material.opacity=.85*strength;
   marker.position.set(cam.x+mx-960,cam.y+501-my,cam.z-1400);
  });
  renderer.render(scene,camera);return projected;
 }
 queueMicrotask(()=>{if(!disposed)onReady();});
 return {draw,dispose(){disposed=true;lines.forEach(({l,marker})=>{l.geometry.dispose();l.material.dispose();marker.geometry.dispose();marker.material.dispose();});renderer.dispose();}};
}
