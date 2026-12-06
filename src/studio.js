import * as T from '../vendor/three/three.module.js';
import {OrbitControls} from '../vendor/three/OrbitControls.js';

export function studio(host){
  const scene=new T.Scene();
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.localClippingEnabled=true;
  renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const camera=new T.PerspectiveCamera(36,1,.1,80);
  const dom=renderer.domElement;host.append(dom);
  dom.setAttribute('aria-label','3D library preview');
  const controls=new OrbitControls(camera,dom);
  controls.enablePan=false;controls.touches.TWO=T.TOUCH.DOLLY_ROTATE;controls.enableDamping=true;
  controls.minPolarAngle=.36;controls.maxPolarAngle=Math.PI*.49;
  controls.minDistance=7;controls.maxDistance=32;
  const hemi=new T.HemisphereLight('#fff1dc','#817372',2.2);scene.add(hemi);
  const key=new T.DirectionalLight('#fff3df',2.3);key.position.set(-4,9,5);scene.add(key);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.25,far:22});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.028;key.shadow.bias=-.00015;key.shadow.radius=2;
  const rim=new T.DirectionalLight('#ffe4cd',.75);rim.position.set(3,5,-5);scene.add(rim);
  function reset(){
    controls.target.set(0,1.93,0);
    const distance=Math.max(14.6,17.2/camera.aspect);
    camera.position.set(distance*.29,1.93+distance*.245,distance*.93);
    controls.update();
  }
  let aspect;
  const observer=new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    if(!aspect||Math.abs(aspect-camera.aspect)>.35)reset();
    aspect=camera.aspect;
  });observer.observe(host);
  const raycaster=new T.Raycaster(), cursor=new T.Vector2();
  function hit(event,objects){
    const bounds=dom.getBoundingClientRect();
    cursor.set(2*(event.clientX-bounds.left)/bounds.width-1,1-2*(event.clientY-bounds.top)/bounds.height);
    raycaster.setFromCamera(cursor,camera);
    return raycaster.intersectObjects(objects,true).some(hit=>hit.object.visible);
  }
  function light(config,dusk){
    renderer.toneMappingExposure=config.exposure*(dusk?.78:1);
    hemi.color.set(dusk?'#b8c2fa':config.sky);hemi.intensity=dusk?1.12:1.75;
    key.color.set(dusk?'#c2baf4':config.sky);key.intensity=dusk?1.28:2.05;
    rim.intensity=dusk?.36:.74;
  }
  function dispose(){
    renderer.setAnimationLoop(null);observer.disconnect();controls.dispose();renderer.dispose();renderer.forceContextLoss();dom.remove();
  }
  return {scene,renderer,dom,controls,camera,reset,hit,light,dispose,render(){controls.update();renderer.render(scene,camera);}};
}
