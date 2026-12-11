import * as T from '../vendor/three/three.module.js';
import {OrbitControls} from '../vendor/three/OrbitControls.js';
import {createCathedral} from './cathedral.js';
import {createTimeExperience,times} from './time.js';
import {createAudio} from './audio.js';
import {createClock,performanceSeconds} from './clock.js';
import {createEntrance} from './entrance.js';

export function start(host,arMode){
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(35,1,.1,100);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.04;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0,0);
  host.append(renderer.domElement);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Lund Cathedral miniature. Tap a tower to ring the bells. Arrow keys rotate. Plus and minus zoom.');
  canvas.tabIndex=0;
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;
  controls.enableDamping=true;
  controls.touches.TWO=T.TOUCH.DOLLY_ROTATE;
  controls.minPolarAngle=.22;
  controls.maxPolarAngle=Math.PI*.493;
  controls.minDistance=5.8;
  controls.maxDistance=62;

  const hemi=new T.HemisphereLight('#fff8eb','#9c8b7b',1.72);
  scene.add(hemi);
  const key=new T.DirectionalLight('#fff2dc',2.45);
  key.position.set(-6,13,7);
  key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-10,right:10,top:11,bottom:-11,near:.5,far:34});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.0002;
  key.shadow.normalBias=.023;
  scene.add(key);
  const fill=new T.DirectionalLight('#f0edff',.82);
  fill.position.set(6,7,-8);
  scene.add(fill);
  const cathedral=createCathedral();
  scene.add(cathedral);
  const experience=createTimeExperience(cathedral);
  const entrance=createEntrance(cathedral);
  const clockScene=new T.Scene();
  const clockKey=new T.DirectionalLight('#fff0d4',2.45);
  clockKey.position.set(-4,8,7);
  const clockRim=new T.DirectionalLight('#f0b37f',1.45);
  clockRim.position.set(5,6,-5);
  clockScene.add(clockKey,clockRim,new T.HemisphereLight('#fff1dd','#7d604e',1.65));
  let timepiece;
  let discoveredAt=Infinity, viewingClock=false, transition=null, performanceStart=null;
  let savedView;
  const discovery=document.querySelector('#discovery');
  const cathedralControls=document.querySelector('#cathedral-controls');
  const clockControls=document.querySelector('#clock-controls');
  const discoverButton=document.querySelector('#discover');
  const performanceButton=document.querySelector('#perform');
  const replayButton=document.querySelector('#replay');
  const fade=document.querySelector('#portal-fade');
  const heading=document.querySelector('main h1');
  const subtitle=document.querySelector('.place');
  const cathedralLabel=canvas.getAttribute('aria-label');
  const transitionDuration=1.65;
  const audio=createAudio();
  const ringButton=document.querySelector('#ring');
  const playButton=document.querySelector('#play');
  const soundButton=document.querySelector('#sound');
  const timeButtons=[...document.querySelectorAll('[data-time]')];
  let mode='noon', dayStart=null, dayIndex=-1, ringUntil=-1, ambientAt=3, audioReady=false;
  let elapsed=performance.now()/1000,lastFrame=performance.now(),wasAvailable=false;
  const clock=()=>elapsed;
  let flightAt=clock()+3.8, scheduledBell=null;
  function enableAudio(){
    audioReady=true;
    audio.activate();
  }
  function ring(tower=0,visitor=false){
    if(arMode&&!arMode.available())return;
    const now=clock();
    if(now<ringUntil){
      if(visitor&&discoveredAt===Infinity)discoveredAt=ringUntil;
      return;
    }
    ringUntil=now+(mode==='dusk'?7.18:8.18);
    flightAt=now+14;
    ringButton.setAttribute('aria-busy','true');
    experience.ring(now,tower,mode);
    if(visitor&&discoveredAt===Infinity)discoveredAt=ringUntil;
    scheduledBell=null;
    audio.bell(mode);
  }
  function changeTime(next,now){
    mode=next;
    experience.select(mode,now);
    audio.stopAmbient();
    ambientAt=now+1.25;
    for(const button of timeButtons)button.setAttribute('aria-pressed',String(button.dataset.time===mode));
    scheduledBell=(mode==='noon'||mode==='dusk')?mode:null;
    if(scheduledBell&&now>=ringUntil){scheduledBell=null;ring();}
  }
  function stopDay(){
    dayStart=null;
    playButton.textContent='Play a Day';
    playButton.setAttribute('aria-pressed','false');
  }
  function soundUI(){
    soundButton.textContent=audio.muted?'Sound off':'Sound on';
    soundButton.setAttribute('aria-label',soundButton.textContent);
    soundButton.setAttribute('aria-pressed',String(!audio.muted));
  }
  soundUI();
  soundButton.addEventListener('click',()=>{enableAudio();audio.toggle();soundUI();});
  ringButton.addEventListener('click',()=>{enableAudio();ring(0,true);});
  for(const button of timeButtons)button.addEventListener('click',()=>{
    enableAudio();stopDay();changeTime(button.dataset.time,clock());
  });
  playButton.addEventListener('click',()=>{
    enableAudio();
    if(dayStart!==null){stopDay();return;}
    dayStart=clock();dayIndex=-1;
    playButton.textContent='Stop Day';
    playButton.setAttribute('aria-pressed','true');
  });
  function revealClock(){
    if(clock()<discoveredAt||viewingClock||transition||(arMode&&!arMode.available()))return;
    hintsSeen.add('door');
    enableAudio();
    stopDay();
    scheduledBell=null;
    audio.stopAmbient();
    savedView={position:camera.position.clone(),target:controls.target.clone(),maxDistance:controls.maxDistance};
    cathedralControls.inert=true;
    controls.enabled=false;
    transition={start:clock(),toClock:true,switched:false};
  }
  function returnToCathedral(){
    if(!viewingClock||transition||(arMode&&!arMode.available()))return;
    audio.stopClock();
    performanceStart=null;
    performanceButton.disabled=false;
    clockControls.inert=true;
    controls.enabled=false;
    transition={start:clock(),toClock:false,switched:false};
  }
  function perform(){
    if(!viewingClock||transition||(arMode&&!arMode.available()))return;
    enableAudio();
    hintsSeen.add('clock');
    performanceStart=clock();
    timepiece.update(0);
    audio.clock();
    performanceButton.disabled=true;
    replayButton.hidden=false;
  }
  discoverButton.addEventListener('click',revealClock);
  document.querySelector('#back').addEventListener('click',returnToCathedral);
  performanceButton.addEventListener('click',perform);
  replayButton.addEventListener('click',perform);
  const raycaster=new T.Raycaster(),pointer=new T.Vector2();
  function connectPicking(surface,pickCamera){
    const pointerStart=new Map();
    surface.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      if(pointerStart.size)for(const sample of pointerStart.values())sample.tap=false;
      pointerStart.set(event.pointerId,{x:event.clientX,y:event.clientY,tap:!pointerStart.size});
    });
    surface.addEventListener('pointermove',event=>{
      const start=pointerStart.get(event.pointerId);
      if(start&&Math.hypot(event.clientX-start.x,event.clientY-start.y)>7)start.tap=false;
    });
    surface.addEventListener('pointercancel',event=>pointerStart.delete(event.pointerId));
    surface.addEventListener('pointerup',event=>{
      const start=pointerStart.get(event.pointerId);
      pointerStart.delete(event.pointerId);
      if((arMode&&!arMode.available())||viewingClock||transition||!start?.tap||Math.hypot(event.clientX-start.x,event.clientY-start.y)>7)return;
      const rect=surface.getBoundingClientRect();
      pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
      raycaster.setFromCamera(pointer,pickCamera);
      const hits=raycaster.intersectObject(cathedral.getObjectByName('Cathedral architecture'),true);
      const hit=hits.find(({object})=>{
        for(let node=object;node;node=node.parent)if(!node.visible)return false;
        return true;
      });
      if(clock()>=discoveredAt&&(entrance.hitObjects.includes(hit?.object)||hit?.object.parent===entrance.doorway)){revealClock();return;}
      let node=hit?.object;
      while(node&&!experience.towerHits.includes(node))node=node.parent;
      if(node){enableAudio();ring(experience.towerHits.indexOf(node),true);}
    });
  }
  connectPicking(canvas,camera);
  document.addEventListener('visibilitychange',()=>{
    lastFrame=performance.now();
    if(document.hidden){sources.suspend();if(!arMode)stopDay();}
  });

  const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.16}));
  floor.rotation.x=-Math.PI/2;
  floor.receiveShadow=true;
  scene.add(floor);
  renderer.shadowMap.needsUpdate=true;

  const hint=document.querySelector('#context-hint');
  const hintsSeen=new Set();
  const copy={
    bells:['Let the bells ring!','Tap the towers to hear the cathedral come alive.','#ring'],
    ringing:['The bells are ringing…','Listen as the sound fades.',null],
    door:['A secret lies behind these doors.','Tap the entrance to discover a hidden wonder.','#discover'],
    clock:['Time is waiting for you.','Tap to watch the clock come to life.','#perform'],
    explore:["There's more to explore!",'No postcard needed.\nRotate, zoom and explore.','#explore']
  };
  const recommendation=document.querySelector('#recommended-action');
  const recommendedButton=document.querySelector('#recommended-button');
  let activeHint,promoted,home;
  function restoreButton(){
    if(!promoted)return;
    const focused=document.activeElement===promoted;
    home.replaceWith(promoted);
    promoted.classList.remove('has-hint');
    promoted.removeAttribute('aria-describedby');
    if(focused&&!promoted.closest('[hidden],[inert]'))promoted.focus({preventScroll:true});
    promoted=null;
  }
  hint?.querySelector('button').addEventListener('click',()=>{if(activeHint)hintsSeen.add(activeHint);});
  function updateHint(now,available){
    if(!hint)return;
    const exploreHint=arMode?.isAR()&&now>=discoveredAt+3&&!hintsSeen.has('explore')?'explore':null;
    let candidate=null;
    if(available&&(!transition||transition.switched)){
      if(viewingClock)candidate=hintsSeen.has('clock')?exploreHint:'clock';
      else if(discoveredAt===Infinity)candidate=hintsSeen.has('bells')?null:'bells';
      else if(now<discoveredAt)candidate=hintsSeen.has('ringing')?null:'ringing';
      else if(!hintsSeen.has('door'))candidate='door';
      else candidate=exploreHint;
    }
    if(candidate===activeHint)return;
    restoreButton();
    activeHint=candidate;
    hint.hidden=recommendation.hidden=!candidate;
    if(!candidate)return;
    const [title,detail,selector]=copy[candidate];
    hint.querySelector('strong').textContent=title;
    hint.querySelector('p').textContent=detail;
    hint.dataset.for=candidate;
    recommendation.classList.toggle('has-action',Boolean(selector));
    if(!selector)return;
    promoted=document.querySelector(selector);
    if(!promoted)return;
    const focused=document.activeElement===promoted;
    home=document.createComment('Original control position');
    promoted.before(home);
    recommendedButton.append(promoted);
    promoted.classList.add('has-hint');
    promoted.setAttribute('aria-describedby','context-hint');
    if(focused)promoted.focus({preventScroll:true});
  }
  const sources={cathedral,scene,clockScene,lights:[hemi,key,fill],clockLights:clockScene.children.slice(),canvas,connectPicking,
    enableAudio,reset:()=>reset(),useExplore:()=>{hintsSeen.add('explore');},suspend:()=>{
      audio.stopAmbient();audio.stopBell();audio.stopClock();wasAvailable=false;
    }};
  arMode?.bind(sources);
  let lastKey=new T.Vector3(),lastShadow=-1;
  renderer.setAnimationLoop(()=>{
    if(document.hidden)return;
    const frame=performance.now();
    arMode?.tick(frame);
    const available=!arMode||arMode.available();
    if(available)elapsed+=Math.min(.1,(frame-lastFrame)/1000);
    lastFrame=frame;
    const now=clock();
    if(!available){
      if(wasAvailable)sources.suspend();
      updateHint(now,false);
      arMode?.render(null,viewingClock);
      return;
    }
    if(!wasAvailable&&performanceStart!==null)audio.clock(now-performanceStart);
    wasAvailable=true;
    if(transition){
      const p=T.MathUtils.clamp((now-transition.start)/transitionDuration,0,1);
      const midpoint=.63;
      if(transition.toClock&&!transition.switched&&!arMode?.isAR()){
        const travel=T.MathUtils.smoothstep(p,0,midpoint);
        controls.target.copy(savedView.target).lerp(new T.Vector3(0,1.35,5.02),travel*.63);
        camera.position.copy(savedView.position).lerp(new T.Vector3(1.05,2.0,10.2),travel*.67);
      }
      fade.style.opacity=String(p<midpoint?T.MathUtils.smoothstep(p,.25,midpoint):1-T.MathUtils.smoothstep(p,midpoint,1));
      if(p>=midpoint&&!transition.switched){
        transition.switched=true;
        viewingClock=transition.toClock;
        cathedralControls.hidden=viewingClock;
        clockControls.hidden=!viewingClock;
        heading.textContent=viewingClock?'The Astronomical Clock':'The Cathedral';
        subtitle.textContent=viewingClock?'Horologium Mirabile Lundense':'Lunds domkyrka · The Bells of Time';
        canvas.setAttribute('aria-label',viewingClock?
          '3D astronomical clock. Drag or use arrow keys to rotate. Plus and minus zoom.':cathedralLabel);
        if(viewingClock){
          if(!timepiece){timepiece=createClock();clockScene.add(timepiece.root);}
          audio.stopBell();
          ringUntil=-1;
          ringButton.removeAttribute('aria-busy');
          timepiece.update(0);
          replayButton.hidden=true;
          clockControls.inert=false;
          reset();
        }else{
          controls.minDistance=5.8;
          controls.maxDistance=savedView.maxDistance;
          controls.target.copy(savedView.target);
          camera.position.copy(savedView.position);
          controls.update();
          renderer.shadowMap.needsUpdate=true;
          ambientAt=now+2.5;
          flightAt=now+3.8;
        }
      }
      if(p===1){
        transition=null;
        controls.enabled=true;
        cathedralControls.inert=false;
        clockControls.inert=false;
        (viewingClock?performanceButton:discoverButton).focus({preventScroll:true});
      }
    }
    const doorProgress=transition?.toClock&&!transition.switched?
      T.MathUtils.smoothstep((now-transition.start)/transitionDuration,0,.54):0;
    const unlocked=now>=discoveredAt;
    entrance.update(unlocked,doorProgress,now);
    discovery.hidden=!unlocked;
    ringButton.classList.toggle("after-discovery",unlocked);
    updateHint(now,!arMode?.guiding());
    if(viewingClock){
      if(performanceStart!==null){
        const elapsed=now-performanceStart;
        timepiece.update(elapsed);
        if(elapsed>=performanceSeconds){performanceStart=null;performanceButton.disabled=false;}
      }
      host.style.setProperty('--sky','#efe1c6');
      host.style.setProperty('--horizon','#bca17e');
      controls.update();
      if(!arMode?.render(timepiece.root,true))renderer.render(clockScene,camera);
      return;
    }
    if(!transition&&dayStart!==null){
      const elapsed=now-dayStart;
      const index=Math.min(3,Math.floor(elapsed/7.5));
      if(index!==dayIndex){dayIndex=index;changeTime(times[index],now);}
      if(elapsed>=30)stopDay();
    }
    if(scheduledBell===mode&&now>=ringUntil)ring();
    if(now>=ringUntil && ringButton.hasAttribute('aria-busy'))ringButton.removeAttribute('aria-busy');
    if(!transition&&mode==='noon'&&now>=flightAt){experience.launch(now);flightAt=now+17;}
    if(!transition&&audioReady&&now>=ambientAt){
      audio.ambient(mode);
      ambientAt=now+5+Math.random()*7;
    }
    const look=experience.update(now);
    host.style.setProperty('--sky','#'+look.sky.getHexString());
    host.style.setProperty('--horizon','#'+look.horizon.getHexString());
    key.color.copy(look.key);hemi.color.copy(look.hemi);fill.color.copy(look.fill);
    key.intensity=look.power;hemi.intensity=look.ambient;
    key.position.fromArray(look.position);
    if(now-lastShadow>.07&&lastKey.distanceToSquared(key.position)>.00001){
      renderer.shadowMap.needsUpdate=true;
      lastKey.copy(key.position);lastShadow=now;
    }
    controls.update();
    if(!arMode?.render(cathedral,false))renderer.render(scene,camera);
  });

  const homeDirection=new T.Vector3(Math.sin(Math.PI/6),.37,Math.cos(Math.PI/6)).normalize();
  const offset=new T.Vector3();
  function reset(){
    controls.enableDamping=false;
    controls.update();
    controls.target.set(0,viewingClock?3.46:3.0,.03);
    const distance=viewingClock?Math.max(12.9,8.65/camera.aspect):Math.max(29,25.5/camera.aspect);
    controls.minDistance=viewingClock?4.7:5.8;
    controls.maxDistance=Math.max(62,distance*1.35);
    const direction=viewingClock?new T.Vector3(.13,.058,1).normalize():homeDirection;
    camera.position.copy(direction).multiplyScalar(distance).add(controls.target);
    controls.update();
    controls.enableDamping=true;
  }
  function zoom(factor){
    if(transition)return;
    offset.copy(camera.position).sub(controls.target);
    const distance=T.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance);
    camera.position.copy(offset.setLength(distance)).add(controls.target);
    controls.update();
  }
  document.querySelector('#reset').addEventListener('click',()=>{if(!transition)reset();});
  document.querySelector('#in').addEventListener('click',()=>zoom(.83));
  document.querySelector('#out').addEventListener('click',()=>zoom(1.2));
  canvas.addEventListener('keydown',event=>{
    if(transition)return;
    if(event.key==='+'||event.key==='='||event.key==='-'){
      event.preventDefault();
      zoom(event.key==='-'?1.2:.83);
      return;
    }
    const direction={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.10],ArrowDown:[0,.10]}[event.key];
    if(!direction) return;
    event.preventDefault();
    const orbit=new T.Spherical().setFromVector3(offset.copy(camera.position).sub(controls.target));
    orbit.theta+=direction[0];
    orbit.phi=T.MathUtils.clamp(orbit.phi+direction[1],controls.minPolarAngle,controls.maxPolarAngle);
    camera.position.copy(offset.setFromSpherical(orbit)).add(controls.target);
    controls.update();
  });
  let aspect=0;
  new ResizeObserver(()=>{
    const {clientWidth:w,clientHeight:h}=host;
    if(!w||!h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    if(!aspect||Math.abs(aspect-camera.aspect)>.45) reset();
    aspect=camera.aspect;
  }).observe(host);
}

const host=document.querySelector('#studio');
try{
  if(host&&!document.body.hasAttribute("data-ar"))start(host);
}catch(error){
  console.error(error);
  const notice=document.createElement('p');
  notice.textContent='The 3D preview needs a browser with WebGL enabled.';
  host.replaceChildren(notice);
}
