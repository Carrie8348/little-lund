import * as T from 'three';
import {MindARThree} from './vendor/mindar-image-three.prod.js';
import {a as Compiler} from './vendor/controller-mGt1s8dJ.js';
import {cardPitch,approachCardPitch,cardClearance} from './card-pose.js';
import {createSoundscape} from './soundscape.js';
import {miniature} from '../src/miniature.js';
import {seasons,lundSeason} from '../src/seasons.js';

const byId=id=>document.getElementById(id);
const intro=byId('intro'), experience=byId('experience'), host=byId('camera');
const start=byId('start'), exit=byId('exit'), status=byId('status'), guide=byId('guide');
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
  if(session===s) sound.update(s.tracked,s.exhibit.sequence.stage==='awake');
}
const ray=new T.Raycaster(), cursor=new T.Vector2();

function guidance(s){
  if(session!==s)return;
  guide.hidden=s.tracked;
  status.textContent=s.starting?'Opening the camera…':!s.tracked
    ?(s.seen?'Bring the postcard back into view.':'Point at the front of your postcard.')
    :s.exhibit.sequence.stage==='sleeping'?'Tap the library to wake it up.':'';
}
function select(s,season,snap=false){
  s.exhibit.select(season,snap||reduced.matches);
  sound.select(season);
  const config=seasons[season];
  s.ar.renderer.toneMappingExposure=config.exposure;
  s.hemi.color.set(config.sky);s.key.color.set(config.sky);
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(season===button.dataset.season)));
}
function createSession(data,aspect){
  const ar=new MindARThree({container:host,maxTrack:1,
    uiLoading:'no',uiScanning:'no',uiError:'no',warmupTolerance:4,missTolerance:4});
  ar.targetBytes=data;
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
  const s={ar,anchor,hemi,key,seen:false,tracked:false,starting:true,last:undefined,returning:0};
  const exhibit=miniature(stage=>{
    guidance(s);
    syncSound(s);
    if(stage==='emergence'&&!s.emergeSound){
      s.emergeSound=true;sound.cue('emerge');
    }
    if(stage==='awake')sound.cue('wake');
  });s.exhibit=exhibit;
  const mount=new T.Group();
  // The miniature pivots inside the tracked anchor, around the card's horizontal axis.
  const base=new T.Box3().setFromObject(exhibit.root.children[0]).min;
  const eye=new T.Vector3();
  s.positionMount=(dt,snap)=>{
    camera.getWorldPosition(eye);
    anchor.group.worldToLocal(eye);
    const target=cardPitch(eye);
    const pitch=snap?target:approachCardPitch(mount.rotation.x,target,dt);
    mount.rotation.x=pitch;
    mount.position.z=cardClearance(pitch,scale,base);
  };
  const scale=Math.min(.078,.86/(6.53*aspect));
  Object.assign(key.shadow.camera,{left:-7*scale,right:7*scale,top:7*scale,bottom:-7*scale,near:.25*scale,far:22*scale});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.028*scale;key.shadow.bias=-.00015;key.shadow.radius=2;
  mount.scale.setScalar(scale);
  anchor.group.add(mount);
  mount.add(exhibit.root,hemi,key,key.target,rim,rim.target);
  select(s,lundSeason(),true);
  anchor.onTargetFound=()=>{
    s.tracked=true;s.last=undefined;
    s.positionMount(0,true);
    sound.recover();
    syncSound(s);
    if(!s.seen){
      s.seen=true;
      sound.cue('recognize');
      exhibit.sequence.replay(reduced.matches);
    }
    else if(!reduced.matches){s.returning=.001;exhibit.root.scale.setScalar(.91);}
    guidance(s);
  };
  anchor.onTargetLost=()=>{s.tracked=false;s.last=undefined;syncSound(s);guidance(s);};
  renderer.domElement.addEventListener('click',event=>{
    sound.unlock();
    if(!s.tracked||exhibit.sequence.stage!=='sleeping')return;
    const r=renderer.domElement.getBoundingClientRect();
    cursor.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
    ray.setFromCamera(cursor,camera);
    if(ray.intersectObject(exhibit.foundation,true).some(hit=>{
      for(let object=hit.object;object;object=object.parent)if(!object.visible)return false;
      return true;
    }))exhibit.sequence.wake();
  });
  return s;
}
async function run(){
  if(session||start.disabled)return;
  if(!navigator.mediaDevices?.getUserMedia){
    byId('error').textContent='Camera access needs HTTPS or localhost in a supported browser.';
    return;
  }
  sound.unlock();
  start.disabled=true;
  let s;
  try{
    const response=await fetch('./assets/targets.mind');
    if(!response.ok)throw new Error('Target unavailable');
    const data=await response.arrayBuffer();
    const [target]=new Compiler().importData(data);
    if(!target)throw new Error('Invalid target');
    intro.hidden=true;experience.hidden=false;byId('seasons').hidden=false;
    s=createSession(data,target.targetImage.width/target.targetImage.height);
    session=s;guidance(s);
    await s.ar.start();
    if(session!==s)return;
    sound.recover();
    s.starting=false;guidance(s);
    const {renderer,scene,camera}=s.ar;
    renderer.setAnimationLoop(time=>{
      if(s.tracked){
        const dt=s.last===undefined?0:Math.min(.05,(time-s.last)/1000);
        s.last=time;
        s.positionMount(dt,reduced.matches);
        if(s.returning){
          s.returning+=dt;
          s.exhibit.root.scale.setScalar(.91+.09*Math.min(1,s.returning/.23));
          if(s.returning>=.23)s.returning=0;
        }
        s.anchor.group.updateMatrixWorld(true);
        s.exhibit.update(dt,reduced.matches,s.exhibit.root.matrixWorld);
      }
      renderer.render(scene,camera);
    });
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
    s.ar.dispose();
  }
  host.replaceChildren();intro.hidden=false;experience.hidden=true;start.disabled=false;
  byId('error').textContent=message||'Allow camera access, then point your camera at the front of the postcard.';
}
start.addEventListener('click',run);
exit.addEventListener('click',()=>close());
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
