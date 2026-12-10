import * as T from 'three';
import {MindARThree} from './vendor/mindar-image-three.prod.js';
import {a as Compiler} from './vendor/controller-mGt1s8dJ.js';
import {cardPitch,approachCardPitch,cardClearance} from './card-pose.js';
import {createSoundscape} from './soundscape.js';
import {studio} from '../src/studio.js';
import {createTrackingPose} from './tracking-pose.js';
import {miniature} from '../src/miniature.js';
import {seasons,lundSeason} from '../src/seasons.js';

const byId=id=>document.getElementById(id);
const intro=byId('intro'), experience=byId('experience'), host=byId('camera');
const start=byId('start'), exit=byId('exit'), status=byId('status'), guide=byId('guide');
const explore=byId('explore'), back=byId('back'), resetView=byId('reset-view'), exploreHost=byId('explore-view');
const exploreHint=byId('explore-hint'), gestureGuide=byId('gesture-guide');
const gesturePreference='little-lund-gesture-guide-seen';
let gesturesSeen=false;
try{gesturesSeen=localStorage.getItem(gesturePreference)==='1';}catch{}
const buttons=[...document.querySelectorAll('[data-season]')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let session=null;
const sound=createSoundscape({preferPlayback:true}), soundToggle=byId('sound');
function syncSoundToggle(){
  soundToggle.setAttribute('aria-pressed',String(sound.enabled));
  soundToggle.title=sound.enabled?'Sound on':'Sound off';
}
syncSoundToggle();
soundToggle.addEventListener('click',()=>{sound.toggle();syncSoundToggle();});
function syncSound(s){
  if(session===s) sound.update(s.mode==='explore'||s.visible,s.exhibit.sequence.stage==='awake');
}
const ray=new T.Raycaster(), cursor=new T.Vector2();

function hideExploreHint(s){
  clearTimeout(s.hintTimer);
  s.hintTimer=undefined;
  exploreHint.hidden=true;
  explore.classList.remove('has-hint');
  explore.removeAttribute('aria-describedby');
}
function canShowExploreHint(s){
  return session===s&&s.mode==='ar'&&!s.starting&&s.visible&&s.exhibit.sequence.lightsReady;
}
function scheduleExploreHint(s){
  if(s.hintShown||s.hintTimer!==undefined||!canShowExploreHint(s))return;
  s.hintTimer=setTimeout(()=>{
    s.hintTimer=undefined;
    if(!canShowExploreHint(s)||document.hidden)return;
    s.hintShown=true;
    exploreHint.hidden=false;
    explore.classList.add('has-hint');
    explore.setAttribute('aria-describedby','explore-hint-copy');
  },3000);
}
function hideGestureGuide(s){
  s.gestureCleanup?.();
  s.gestureCleanup=undefined;
  gestureGuide.classList.remove('is-visible');
  gestureGuide.setAttribute('aria-hidden','true');
}
function showGestureGuide(s,canvas){
  if(gesturesSeen)return;
  gesturesSeen=true;
  try{localStorage.setItem(gesturePreference,'1');}catch{}
  gestureGuide.classList.add('is-visible');
  gestureGuide.setAttribute('aria-hidden','false');
  const points=new Map(), listeners=new AbortController();
  const options={passive:true,signal:listeners.signal};
  canvas.addEventListener('pointerdown',event=>points.set(event.pointerId,[event.clientX,event.clientY]),options);
  canvas.addEventListener('pointermove',event=>{
    const point=points.get(event.pointerId);
    if(point&&Math.hypot(event.clientX-point[0],event.clientY-point[1])>=4)hideGestureGuide(s);
  },options);
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(name,event=>points.delete(event.pointerId),options);
  }
  canvas.addEventListener('wheel',()=>hideGestureGuide(s),options);
  const timeout=setTimeout(()=>hideGestureGuide(s),5000);
  s.gestureCleanup=()=>{clearTimeout(timeout);listeners.abort();};
}

function guidance(s){
  if(session!==s)return;
  const exploring=s.mode==='explore';
  const awake=s.exhibit.sequence.stage==='awake';
  const scanning=!exploring&&!s.starting&&!s.visible;
  if(exploring||s.starting||!s.visible)hideExploreHint(s);
  guide.hidden=exploring||s.starting;
  guide.classList.toggle('is-scanning',scanning);
  guide.setAttribute('aria-hidden',String(!scanning));
  explore.hidden=exploring||!awake||!s.seen;
  back.hidden=resetView.hidden=!exploring;
  status.textContent=exploring?(s.cameraError||''):s.starting?'Starting camera...':s.visible&&s.exhibit.sequence.stage==='sleeping'?'Tap the library to wake it up.':'';
}
function applyLight(s){
  const config=seasons[s.season];
  if(s.studio)s.studio.light(config,false);
  if(s.ar){
    s.ar.renderer.toneMappingExposure=config.exposure;
    s.cameraView.hemi.color.set(config.sky);s.cameraView.key.color.set(config.sky);
  }
}
function select(s,season,snap=false){
  s.season=season;
  s.exhibit.select(season,snap||reduced.matches);
  sound.select(season);
  applyLight(s);
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(season===button.dataset.season)));
}
function createSession(data,aspect){
  const s={data,aspect,mode:'ar',seen:false,visible:false,starting:true};
  s.exhibit=miniature(stage=>{
    guidance(s);
    syncSound(s);
    if(stage==='emergence'&&!s.emergeSound){
      s.emergeSound=true;sound.cue('emerge');
    }
    if(stage==='awake')sound.cue('wake');
  });
  select(s,lundSeason(),true);
  return s;
}

function createCamera(s){
  const ar=new MindARThree({container:host,maxTrack:1,
    uiLoading:'no',uiScanning:'no',uiError:'no',warmupTolerance:3,missTolerance:4,
    filterMinCF:.001,filterBeta:650});
  ar.targetBytes=s.data;
  const {scene,renderer,camera}=ar, anchor=ar.addAnchor(0);
  scene.background=null;renderer.setClearColor(0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.localClippingEnabled=true;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const hemi=new T.HemisphereLight('#fff1dc','#817372',1.75);
  const key=new T.DirectionalLight('#fff3df',2.05);
  const rim=new T.DirectionalLight('#ffe4cd',.74);
  key.position.set(-4,9,5);rim.position.set(3,5,-5);
  key.castShadow=true;
  s.ar=ar;
  const exhibit=s.exhibit;
  const display=new T.Group();
  scene.add(display);
  display.visible=false;
  const pose=createTrackingPose(display);
  const mount=new T.Group();
  // The miniature pivots inside the tracked anchor, around the card's horizontal axis.
  const base=new T.Box3().setFromObject(exhibit.root.children[0]).min;
  const eye=new T.Vector3();
  function positionMount(dt,snap){
    camera.getWorldPosition(eye);
    display.worldToLocal(eye);
    const target=cardPitch(eye);
    const pitch=snap?target:approachCardPitch(mount.rotation.x,target,dt);
    mount.rotation.x=pitch;
    mount.position.z=cardClearance(pitch,scale,base);
  }
  const scale=Math.min(.078,.86/(6.53*s.aspect));
  Object.assign(key.shadow.camera,{left:-7*scale,right:7*scale,top:7*scale,bottom:-7*scale,near:.25*scale,far:22*scale});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.028*scale;key.shadow.bias=-.00015;key.shadow.radius=2;
  mount.scale.setScalar(scale);
  display.add(mount);
  mount.add(exhibit.root,hemi,key,key.target,rim,rim.target);
  let frameLast,returning=0;
  s.cameraView={hemi,key};
  applyLight(s);
  anchor.onTargetUpdate=()=>{
    if(s.ar!==ar||!anchor.visible)return;
    const now=performance.now();
    const wasVisible=display.visible&&pose.visible(now);
    pose.sample(anchor.group.matrix,now);
    if(wasVisible)return;
    display.visible=true;s.visible=true;frameLast=undefined;
    positionMount(0,true);
    sound.recover();syncSound(s);
    if(!s.seen){
      s.seen=true;
      sound.cue('recognize');
      exhibit.sequence.replay(reduced.matches);
    }else if(!reduced.matches){
      returning=.001;exhibit.root.scale.setScalar(.91);
    }
    guidance(s);
  };
  s.cameraView.render=time=>{
    if(display.visible&&!pose.visible(performance.now())){
      display.visible=false;s.visible=false;frameLast=undefined;
      syncSound(s);guidance(s);
    }
    if(display.visible){
      const dt=frameLast===undefined?0:Math.min(.05,(time-frameLast)/1000);
      frameLast=time;
      positionMount(dt,reduced.matches);
      if(returning){
        returning+=dt;
        exhibit.root.scale.setScalar(.91+.09*Math.min(1,returning/.23));
        if(returning>=.23)returning=0;
      }
      display.updateMatrixWorld(true);
      exhibit.update(dt,reduced.matches,exhibit.root.matrixWorld);
      scheduleExploreHint(s);
    }
    renderer.render(scene,camera);
  };
  renderer.domElement.addEventListener('click',event=>{
    sound.unlock();
    if(!s.visible||exhibit.sequence.stage!=='sleeping')return;
    const r=renderer.domElement.getBoundingClientRect();
    cursor.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
    ray.setFromCamera(cursor,camera);
    if(ray.intersectObject(exhibit.foundation,true).some(hit=>{
      for(let object=hit.object;object;object=object.parent)if(!object.visible)return false;
      return true;
    }))exhibit.sequence.wake();
  });
  return ar;
}

function stopCamera(s){
  const ar=s.ar;
  s.ar=s.cameraView=undefined;
  s.visible=false;
  if(ar)ar.dispose();
  host.replaceChildren();
}

async function startCamera(s){
  s.mode='ar';s.starting=true;s.cameraError='';
  hideGestureGuide(s);
  s.studio?.dispose();s.studio=undefined;
  s.exhibit.root.scale.setScalar(1);
  exploreHost.hidden=true;host.hidden=false;
  syncSound(s);guidance(s);
  const ar=createCamera(s);
  try{
    await ar.start();
    if(session!==s||s.ar!==ar)return;
    sound.recover();
    s.starting=false;guidance(s);
    ar.renderer.setAnimationLoop(s.cameraView.render);
  }catch(error){
    if(session===s&&s.ar===ar)throw error;
  }
}

function openExplore(s){
  const view=studio(exploreHost);
  s.mode='explore';s.starting=false;s.studio=view;
  stopCamera(s);
  s.exhibit.root.scale.setScalar(1);
  view.scene.add(s.exhibit.root);
  view.controls.enableDamping=!reduced.matches;
  exploreHost.hidden=false;host.hidden=true;
  applyLight(s);syncSound(s);guidance(s);
  showGestureGuide(s,view.dom);
  let last;
  view.renderer.setAnimationLoop(time=>{
    const dt=last===undefined?0:Math.min(.05,(time-last)/1000);
    last=time;
    s.exhibit.update(dt,reduced.matches);
    view.render();
  });
}

async function run(){
  if(session||start.disabled)return;
  if(!navigator.mediaDevices?.getUserMedia){
    byId('error').textContent='Camera access needs HTTPS or localhost in a supported browser.';
    return;
  }
  sound.unlock();
  start.disabled=true;
  byId('error').textContent='Starting camera...';
  let s;
  try{
    const response=await fetch('./assets/targets.mind');
    if(!response.ok)throw new Error('Target unavailable');
    const data=await response.arrayBuffer();
    const [target]=new Compiler().importData(data);
    if(!target)throw new Error('Invalid target');
    intro.hidden=true;experience.hidden=false;byId('seasons').hidden=false;
    s=createSession(data,target.targetImage.width/target.targetImage.height);
    session=s;
    await startCamera(s);
  }catch(error){
    if(s&&session!==s)return;
    close(error.message==='Target unavailable'||error.message==='Invalid target'
      ? 'The compiled postcard target is missing or invalid.'
      : 'Could not start AR. Check camera permission and availability, then try again.');
    console.error(error);
  }
}
function close(message){
  const s=session;
  session=null;
  sound.close();
  if(s){
    hideExploreHint(s);hideGestureGuide(s);
    s.studio?.dispose();
    stopCamera(s);
  }
  exploreHost.hidden=true;host.hidden=false;
  host.replaceChildren();intro.hidden=false;experience.hidden=true;start.disabled=false;
  byId('error').textContent=message||'Allow camera access, then point your camera at the front of the postcard.';
}
start.addEventListener('click',run);
explore.addEventListener('click',()=>{
  const s=session;
  if(!s||s.mode!=='ar'||s.exhibit.sequence.stage!=='awake')return;
  sound.unlock();
  try{openExplore(s);}catch(error){console.error(error);}
});
back.addEventListener('click',async()=>{
  const s=session;
  if(!s||s.mode!=='explore')return;
  sound.unlock();
  try{await startCamera(s);}catch(error){
    if(session!==s)return;
    s.cameraError='Camera unavailable. Tap Back to AR to try again.';
    try{openExplore(s);}catch(recoveryError){close(s.cameraError);console.error(recoveryError);}
    console.error(error);
  }
});
resetView.addEventListener('click',()=>session?.studio?.reset());
exit.addEventListener('click',()=>close());
byId('dismiss-explore-hint').addEventListener('click',()=>{
  if(session){hideExploreHint(session);explore.focus({preventScroll:true});}
});
buttons.forEach(button=>button.addEventListener('click',()=>{
  if(session){sound.unlock();select(session,button.dataset.season);}
}));
document.addEventListener('visibilitychange',()=>{
  if(session){
    if(!document.hidden)sound.recover();
    syncSound(session);
  }
});
window.addEventListener('pagehide',()=>close());
