import * as THREE from 'three';
export function mountUpgradeFlow(canvas,url,onReady){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(1);renderer.setSize(1920,1002,false);renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(2*Math.atan(501/1400)*180/Math.PI,1920/1002,1,10000);
 camera.position.set(0,0,1400);camera.updateMatrixWorld();
 let disposed=false,ready=false,last=[];
 // Original central vector composition, cropped only to exclude fixed HUD.
 const texture=new THREE.TextureLoader().load(url,()=>{if(disposed)return;ready=true;onReady();draw(last);},undefined,()=>{});
 texture.colorSpace=THREE.SRGBColorSpace;
 const geometry=new THREE.PlaneGeometry(1520,1002);
 const uv=geometry.attributes.uv;
 for(let j=0;j<uv.count;j++)uv.setXY(j,(200+uv.getX(j)*1520)/1920,uv.getY(j));
 uv.needsUpdate=true;
 const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.9,depthWrite:false,depthTest:false});
 const graph=new THREE.Mesh(geometry,material);graph.position.z=-120;scene.add(graph);
 const links=[[0,1],[1,2],[0,3],[1,4],[3,4],[3,5],[4,6],[5,6],[6,7]];
 const lines=links.map(()=>{
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12),3));
  const m=new THREE.LineBasicMaterial({color:0xAFC3CC,transparent:true,opacity:.55,depthTest:false});
  const l=new THREE.Line(g,m);l.frustumCulled=false;scene.add(l);return l;
 });
 const v=new THREE.Vector3();
 function draw(frames){
  last=frames;
  const projected=frames.map(f=>{v.set(f.x,f.y,f.z).project(camera);return {x:(v.x+1)*960,y:(1-v.y)*501,scale:1400/(1400-f.z)};});
  if(disposed||!ready||frames.length!==8)return projected;
  links.forEach(([a,b],i)=>{
   const p=frames[a],q=frames[b],l=lines[i];l.visible=p.visible&&q.visible;
   if(!l.visible)return;
   const mid=(p.x+q.x)/2,depth=(p.z+q.z)/2;
   const attr=l.geometry.attributes.position;
   attr.setXYZ(0,p.x,p.y,p.z);attr.setXYZ(1,mid,p.y,depth);attr.setXYZ(2,mid,q.y,depth);attr.setXYZ(3,q.x,q.y,q.z);attr.needsUpdate=true;
  });
  renderer.render(scene,camera);return projected;
 }
 return {draw,dispose(){disposed=true;geometry.dispose();material.dispose();texture.dispose();lines.forEach(l=>{l.geometry.dispose();l.material.dispose();});renderer.dispose();}};
}
