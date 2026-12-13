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
 function draw(frames,finale=0){
  const projected=frames.map(f=>{v.set(f.x,f.y,f.z).project(camera);return {x:(v.x+1)*960,y:(1-v.y)*501,scale:1400/(1400-f.z)};});
  if(disposed||frames.length!==8)return projected;
  links.forEach(([a,b],i)=>{
   const p=frames[a],q=frames[b],{l,marker}=lines[i];l.visible=p.visible&&q.visible&&finale<.995;marker.visible=l.visible;
   if(!l.visible)return;
   const mid=(p.x+q.x)/2,depth=(p.z+q.z)/2;
   const attr=l.geometry.attributes.position;
   attr.setXYZ(0,p.x,p.y,p.z);attr.setXYZ(1,mid,p.y,depth);attr.setXYZ(2,mid,q.y,depth);attr.setXYZ(3,q.x,q.y,q.z);attr.needsUpdate=true;
   l.material.opacity=.48*(1-finale);marker.material.opacity=.85*(1-finale);
   marker.position.set(mid,(p.y+q.y)/2,depth);
  });
  renderer.render(scene,camera);return projected;
 }
 queueMicrotask(()=>{if(!disposed)onReady();});
 return {draw,dispose(){disposed=true;lines.forEach(({l,marker})=>{l.geometry.dispose();l.material.dispose();marker.geometry.dispose();marker.material.dispose();});renderer.dispose();}};
}
