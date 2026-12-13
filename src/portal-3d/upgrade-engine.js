import * as THREE from 'three';
// Card planes are projected using the same camera as the original vector bands.
// HTML text is kept out of the texture atlas for native font rendering.
export function mountUpgradeFlow(canvas,url,onReady){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true});
 renderer.setPixelRatio(1);
 renderer.setSize(1920,1002,false);
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(2*Math.atan(501/1400)*180/Math.PI,1920/1002,1,10000);
 camera.position.set(0,0,1400);
 const bands=[[0,632],[632,1072],[1072,1552]];
 let disposed=false,ready=false,last=[];
 const texture=new THREE.TextureLoader().load(url,()=>{if(disposed)return;ready=true;onReady();draw(last);},undefined,()=>{});
 texture.colorSpace=THREE.SRGBColorSpace;
 const planes=bands.map(([start,end],i)=>{
  const geometry=new THREE.PlaneGeometry(1520,end-start);
  const uv=geometry.attributes.uv;
  for(let j=0;j<uv.count;j++){
   uv.setXY(j,(200+uv.getX(j)*1520)/1920,1-(end-uv.getY(j)*(end-start))/1552);
  }
  uv.needsUpdate=true;
  const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:0,depthWrite:false,depthTest:false});
  const mesh=new THREE.Mesh(geometry,material);mesh.renderOrder=3-i;scene.add(mesh);return mesh;
 });
 function draw(frames){
  last=frames;if(disposed||!ready||frames.length!==3)return;
  planes.forEach((mesh,i)=>{const f=frames[i];mesh.position.set(0,f.y,f.z);mesh.material.opacity=f.alpha;mesh.visible=f.alpha>.002;});
  renderer.render(scene,camera);
 }
 return {draw,dispose(){disposed=true;planes.forEach(mesh=>{mesh.geometry.dispose();mesh.material.dispose();});texture.dispose();renderer.dispose();}};
}
