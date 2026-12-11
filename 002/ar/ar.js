import * as T from 'three';
import {MindARThree} from './vendor/mindar-image-three.prod.js';
import {a as Compiler} from './vendor/controller-mGt1s8dJ.js';
import {createTrackingPose} from './tracking-pose.js';
import {cardPitch,approachCardPitch,cardClearance} from './card-pose.js';
import {start} from '../src/preview.js';

const byId=id=>document.getElementById(id);
const host=byId('camera'), studio=byId('studio'), status=byId('status'), dock=byId('dock');
const landing=byId('landing'), viewer=byId('viewer'), guide=byId('guide');
const explore=byId('explore'), back=byId('back-ar'), gesture=byId('gesture-guide');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let mode='landing', pending=false, tracked=false, everSeen=false, error='', source, view, attached, gestureCleanup;
let targetRequest;
const eye=new T.Vector3(), underside=new T.Vector3(), clockBase=new T.Vector3(-1.99,0,-.55);
const descriptor=new URL('./assets/targets.mind',import.meta.url);
function target(){
  if(!targetRequest)targetRequest=fetch(descriptor).then(async response=>{
    if(!response.ok)throw Error('Target missing');
    const bytes=await response.arrayBuffer();
    const [image]=new Compiler().importData(new Uint8Array(bytes));
    const {width,height}=image.targetImage;
    if(!width||!height)throw Error('Invalid target');
    return {bytes,width,height};
  }).catch(e=>{targetRequest=null;throw e;});
  return targetRequest;
}
function guidance(){
  document.body.dataset.surface=mode;
  landing.hidden=mode!=='landing';
  viewer.hidden=mode==='landing';
  guide.hidden=mode!=='ar'||pending||tracked;
  dock.dataset.ready=String(mode==='explore'||tracked);
  explore.hidden=mode!=='ar'||!everSeen||pending;
  back.hidden=mode!=='explore';
  status.textContent=pending?'Starting camera…':error;
  status.hidden=!status.textContent;
}
function gestureGuide(){
  try{
    if(localStorage.getItem('little-lund-002-gesture'))return;
    localStorage.setItem('little-lund-002-gesture','1');
  }catch{}
  gesture.hidden=false;
  const controller=new AbortController();
  const options={signal:controller.signal,passive:true};
  const hide=()=>{clearTimeout(timer);controller.abort();gesture.hidden=true;gestureCleanup=null;};
  const timer=setTimeout(hide,5000);
  let finger;
  source.canvas.addEventListener('pointerdown',e=>{finger=[e.clientX,e.clientY];},options);
  source.canvas.addEventListener('pointermove',e=>{if(finger&&Math.hypot(e.clientX-finger[0],e.clientY-finger[1])>5)hide();},options);
  source.canvas.addEventListener('wheel',hide,options);
  gestureCleanup=hide;
}
function restore(){
  if(!attached)return;
  const {root,clock}=attached;
  (clock?source.clockScene:source.scene).add(root);
  attached=null;
}
function stopCamera(){
  const previous=view;
  view=null;tracked=false;pending=false;
  restore();
  if(previous){
    previous.copies.forEach(light=>light.shadow?.map?.dispose());
    previous.ar.dispose();
  }
  host.replaceChildren();
}
function showExplore(){
  source.enableAudio();source.useExplore();source.suspend();
  stopCamera();
  mode='explore';guidance();gestureGuide();
  requestAnimationFrame(()=>source.reset());
}
function makeCamera(data){
  const ar=new MindARThree({container:host,maxTrack:1,
    uiLoading:'no',uiScanning:'no',uiError:'no',warmupTolerance:3,missTolerance:4,
    filterMinCF:.001,filterBeta:650});
  ar.targetBytes=data.bytes;
  const {scene,renderer,camera}=ar,anchor=ar.addAnchor(0);
  renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const display=new T.Group(),mount=new T.Group(),lift=new T.Group(),lighting=new T.Group();
  scene.add(display);display.add(mount);mount.add(lift,lighting);
  display.visible=false;
  const pose=createTrackingPose(display);
  const setup={ar,display,mount,lift,lighting,pose,data,last:0,gotAt:0,first:false,profile:null,copies:[]};
  anchor.onTargetUpdate=()=>{
    if(view!==setup||!anchor.visible)return;
    const now=performance.now();
    const acquiring=!tracked||!pose.visible(now);
    pose.sample(anchor.group.matrix,now);
    if(!acquiring)return;
    setup.gotAt=now;setup.first=!everSeen;
    everSeen=true;tracked=true;display.visible=true;
    guidance();
  };
  source.connectPicking(renderer.domElement,camera);
  return setup;
}
async function startCamera(){
  source.enableAudio();source.suspend();
  gestureCleanup?.();
  stopCamera();
  mode='ar';pending=true;error='';guidance();
  const token={};startCamera.token=token;
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw Error('secure-camera');
    const data=await target();
    if(startCamera.token!==token||mode!=='ar')return;
    guide.style.setProperty('--target-aspect',data.width/data.height);
    view=makeCamera(data);
    const current=view;
    await current.ar.start();
    if(view!==current||mode!=='ar')return;
    pending=false;source.enableAudio();guidance();
  }catch(cause){
    if(startCamera.token!==token||mode!=='ar')return;
    console.warn('Cathedral camera could not start',cause);
    error=cause.message==='secure-camera'?'Camera access requires HTTPS or localhost.':
      cause.name==='NotAllowedError'?'Camera access was denied. To scan the postcard, allow camera access and choose Back to AR.':
      'Camera or image target unavailable. You can try Back to AR again.';
    showExplore();
  }
}
function tick(now){
  if(!view||pending)return;
  const {display,mount,lift,pose,ar,data}=view;
  if(tracked&&!pose.visible(now)){
    tracked=false;display.visible=false;guidance();
  }
  if(!tracked)return;
  const dt=view.last?Math.min(.065,(now-view.last)/1000):0;
  view.last=now;
  ar.camera.getWorldPosition(eye);
  display.worldToLocal(eye);
  const pitch=cardPitch(eye);
  mount.rotation.x=(dt&&!reduced.matches)?approachCardPitch(mount.rotation.x,pitch,dt):pitch;
  const clock=Boolean(attached?.clock);
  const widthRatio=data.width/data.height;
  const scale=clock?.050:Math.min(.046,.59/(13.87*widthRatio));
  mount.scale.setScalar(scale);
  mount.position.z=cardClearance(mount.rotation.x,scale,clock?clockBase:underside);
  const progress=reduced.matches?1:T.MathUtils.smoothstep(now-view.gotAt,0,view.first?760:230);
  lift.scale.setScalar(view.first?.66+.34*progress:.91+.09*progress);
  lift.position.y=view.first?-.46*(1-progress):0;
  display.updateMatrixWorld(true);
}
function render(root,clock){
  if(mode!=='ar')return false;
  if(!view||pending)return true;
  const {ar,lift,lighting}=view;
  if(root&&attached?.root!==root){
    restore();
    lift.add(root);
    attached={root,clock};
  }
  if(tracked&&root){
    const lights=clock?source.clockLights:source.lights;
    if(view.profile!==clock){
      lighting.clear();
      view.copies=lights.map(light=>{
        const copy=light.clone();
        if(copy.castShadow){
          copy.shadow.mapSize.set(1024,1024);
          copy.shadow.normalBias=.001;
          copy.shadow.bias=-.0002;
        }
        lighting.add(copy);
        if(copy.isDirectionalLight)lighting.add(copy.target);
        return copy;
      });
      view.profile=clock;
    }
    for(const [i,light] of lights.entries()){
      const copy=view.copies[i];
      copy.position.copy(light.position);copy.color.copy(light.color);copy.intensity=light.intensity;
      if(copy.castShadow){
        const scale=view.mount.scale.x,camera=copy.shadow.camera;
        Object.assign(camera,{left:-10*scale,right:10*scale,top:11*scale,bottom:-11*scale,near:.5*scale,far:34*scale});
        camera.updateProjectionMatrix();
      }
    }
  }
  ar.renderer.render(ar.scene,ar.camera);
  return true;
}
const adapter={
  bind(api){
    source=api;
    underside.copy(new T.Box3().setFromObject(api.cathedral.children[0]).min);
  },
  guiding:()=>!gesture.hidden,
  isAR:()=>mode==='ar',
  available:()=>mode==='explore'||(mode==='ar'&&!pending&&tracked),
  tick,render
};

try{
  start(studio,adapter);
  byId('start').addEventListener('click',startCamera);
  byId('try-3d').addEventListener('click',()=>{error='';showExplore();});
  explore.addEventListener('click',()=>{error='';showExplore();});
  back.addEventListener('click',startCamera);
  byId('exit').addEventListener('click',()=>{
    gestureCleanup?.();source.suspend();stopCamera();mode='landing';error='';guidance();
  });
  window.addEventListener('pagehide',()=>{
    if(mode==='ar'){source.suspend();stopCamera();mode='landing';guidance();}
  });
  guidance();
}catch(cause){
  console.error(cause);
  byId('start').disabled=true;byId('try-3d').disabled=true;
  byId('error').textContent='This experience needs a browser with WebGL enabled.';
}
