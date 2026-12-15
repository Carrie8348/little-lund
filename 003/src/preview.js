import {layout,hitObject,gestures} from './hotspots.js';
import {stories,sources} from './stories.js';
import {audioEngine} from './sound.js';
import {animateHome} from './motion.js';
import {framing} from './framing.js';
import * as T from '../vendor/three/three.module.js';
import {OrbitControls} from '../vendor/three/OrbitControls.js';
import {makeHome} from './homes.js';
const $=s=>document.querySelector(s),canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,110),controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=1.54;controls.minDistance=2;controls.maxDistance=120
controls.enablePan=true
const sun=new T.DirectionalLight(0xffebce,2.1)
sun.position.set(-5,9,6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:32})
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.023
scene.add(sun,new T.HemisphereLight(0xfff9ef,0xffdaca,1.67))
const shadow=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.16}))
shadow.rotation.x=-Math.PI/2;shadow.position.y=-.55;shadow.receiveShadow=true;scene.add(shadow)
const homes=[makeHome(false),makeHome(true)],tabs=[...document.querySelectorAll('nav button')]
let index=0,p=0,goal=0,raf,dirty=true
const picker=$('#room')
const views=[
 [['Storage',-4,0,2.9],['Kitchen',-1.49,0,2.32],['Shared room',2.52,0,5.84],['Spinning wheel',-4,0,2.49,.22,.76]],
 [['Bedroom',-5.92,0,3.38],['Förmak',-2.07,0,4.35],['Dining room',2.26,0,4.34],['Entrance',6,0,3.21],['Music room',-5.55,1,4.06],['Great hall',-1.03,1,5.05],['Library',3.92,1,5.12],['Piano',-5.36,1,2.38,-.55,.97],['Writing desk',4.09,1,2.24,-1.46,.94]]
]
let focus=null,detail=null
const sound=globalThis.lundViewer?.audio||audioEngine(),motion=homes.map(animateHome)
const marks=$('#marks'),guide=$('#guide'),note=$('#note'),soundBtn=$('#sound'),actions=$('#actions')
let touchCount=0,preventTapUntil=0
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&++touchCount>1)preventTapUntil=performance.now()+650},true)
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{if(e.pointerType==='touch'){if(touchCount>1)preventTapUntil=performance.now()+380;touchCount=Math.max(0,touchCount-1)}},true)
let ready=false,started=0,stamp=0,lastPaint=-1,objects=[],refresh=0,markersDirty=true
function muteLabel(){
 soundBtn.textContent=sound.muted?'Sound off':'Sound on'
 soundBtn.setAttribute('aria-pressed',String(!sound.muted))
}
muteLabel()
soundBtn.onclick=()=>{sound.toggle(motion[index].id,stamp);muteLabel()}
function hideNote(){note.hidden=true;$('#hint').hidden=false;actions.value=''}
function clearActivity(){
 ready=false;motion[index].stop();sound.close();guide.hidden=note.hidden=actions.hidden=marks.hidden=true
 $('#hint').hidden=false;$('#hint').className='';$('#action').className=''
 $('h2').hidden=false;stamp=0;objects=[];draw()
}
const viewsByAction={spin:'Spinning wheel',piano:'Piano',cook:'Kitchen',fire:'Shared room',lamp:'Shared room',coffee:'Förmak',book:'Writing desk',clock:'Förmak',evening:'Great hall'}
function play(id,fromMenu=false){
 if(!ready||touchCount>1||performance.now()<preventTapUntil||motion[index].id===id)return
 const row=stories[index].find(v=>v[0]===id);if(!row)return
 sound.unlock()
 if(fromMenu&&!tracking){
  picker.value=viewsByAction[id]||'';picker.onchange()
  detail=id;view()
 }
 guide.hidden=true;$('#hint').hidden=true
 note.hidden=false;actions.value=''
 $('#subject').textContent=row[1];$('#fact').textContent=row[2];$('#interpret').textContent=row[3]
 $('#ref').href=sources[id==='clock'?2:index];$('#ref').textContent=id==='clock'?'Kulturen 1978 ↗':'Kulturen ↗'
 motion[index].start(id);sound.play(id);stamp=0;started=performance.now();lastPaint=-1;draw()
}
function welcome(){
 ready=true;picker.hidden=false;marks.hidden=false;guide.hidden=false;actions.hidden=false
 $('h2').hidden=true;$('#action').className='secondary'
 $('#hint').className='intro';$('#hint').textContent=index?'Try the keys upstairs, then follow the gold dots.':'Start with the wheel, then follow the gold dots.'
 $('#first').textContent=stories[index][0][1]
 actions.innerHTML='<option value="">All activities</option>'+stories[index].map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')
 marks.innerHTML=Array.from({length:5},(_,i)=>'<button hidden class="dot" id="dot'+i+'"><i></i></button>').join('')
 sound.open(index);draw()
}
function place(cameraView=camera){
 const {root}=homes[index]
 objects=layout(root,motion[index].spots,cameraView,canvas.clientWidth,canvas.clientHeight)
 for(let i=0;i<5;i++){
  const m=$('#dot'+i),pt=objects[i];m.hidden=!pt
  if(!pt)continue
  m.style.left=pt.x+'px';m.style.top=pt.y+'px'
  m.style.setProperty('--line',Math.hypot(pt.dx,pt.dy)+'px');m.style.setProperty('--ang',Math.atan2(pt.dy,pt.dx)+'rad')
  m.setAttribute('aria-label',stories[index].find(r=>r[0]===pt.id)[1])
  m.onclick=()=>play(pt.id)
 }
}
$('#first').onclick=()=>play(stories[index][0][0],true)
$('#skip').onclick=()=>{guide.hidden=true;$('#hint').textContent='Tap a person, object or gold dot to explore.'}
$('#dismiss').onclick=()=>{hideNote();$('#hint').textContent='Tap a person, object or gold dot to explore.'}
actions.onchange=()=>{if(actions.value)play(actions.value,true)}
gestures(canvas,(x,y)=>{if(ready)play(hitObject(homes[index].root,motion[index].spots,tracking?.camera||camera,x,y))})
function suspend(){motion[index].stop();sound.close();draw()}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend()
 else if(ready)sound.open(index)
})
globalThis.addEventListener?.('pagehide',()=>{suspend();sound.dispose()})
let idleAt=-1
function animateFrame(now){
 if(ready&&now>idleAt&&!document.hidden){motion[index].idle(now/1000);idleAt=now+100;dirty=true}
 const a=motion[index]
 if(ready&&a.id&&now-lastPaint>29){
  lastPaint=now
  stamp=sound.elapsed(Math.max(0,(now-started)/1000))
  if(!a.sample(stamp)){sound.stop();stamp=0;markersDirty=true}
  dirty=true
 }
}

function expose(){
 const root=homes[index].root
 for(let name of ['Garden','Exterior','Hens']){let part=root.getObjectByName(name);if(part)part.visible=!focus}
 for(let i=0;i<=index;i++)root.getObjectByName('Level '+i).visible=!focus||focus[2]===i
 if(!focus)root.traverse(m=>{if(m.name==='Backdrop'||m.name.startsWith('Wall '))m.visible=true})
 shadow.visible=!focus
 renderer.shadowMap.needsUpdate=true
 controls.minDistance=focus ? .42 : 2
}
function resetRoom(){detail=null;picker.value='';focus=null;expose();view();draw()}
picker.onchange=()=>{detail=null;if(ready){guide.hidden=true;if(motion[index].id){motion[index].stop();sound.stop()}hideNote();$("#hint").textContent="Tap a person, object or gold dot to explore."}focus=views[index].find(v=>v[0]===picker.value);expose();view();draw()}
function cut(){
 if(!focus)return
 let v=camera.position.clone().sub(controls.target).normalize()
 let level=homes[index].root.getObjectByName('Level '+focus[2])
 for(let part of level.children){
  const was=part.visible
  if(part.name==='Backdrop')part.visible=v.z>0
  if(part.name.startsWith('Wall ')){
   let dx=Number(part.name.slice(5))-focus[1]
   part.visible=(Math.abs(v.x)<.22||dx*v.x<0)&&v.z>-.12
  }
  if(was!==part.visible)renderer.shadowMap.needsUpdate=true

 }
}

function view(){
 if(focus&&focus[0]==='Writing desk'){
  controls.target.set(2.28,2.62,-.91)
  camera.position.set(2.921,3.126,-.517)
  camera.zoom=Math.min(1,Math.max(.49,camera.aspect*.83));camera.updateProjectionMatrix();controls.update();return
 }
 camera.zoom=1;camera.updateProjectionMatrix()
 if(focus&&['Piano','Spinning wheel'].includes(focus[0])){
  const [x,y,z,side]=focus[0]==='Piano'?[-5.31,1,-.28,-1.04]:[-4.03,.79,.01,-.92]
  let unit=index?.56:.7
  controls.target.set(x*unit,index?2.0748+y*unit:.2268+y*unit,z*unit)
  camera.position.copy(controls.target).addScaledVector(new T.Vector3(side,.64,1).normalize(),unit*Math.max(3.84,3.54/camera.aspect))
  controls.update();return
 }
 if(focus&&detail==='fire'){
  controls.target.set(.227,.631,-.757)
  camera.position.copy(controls.target).addScaledVector(new T.Vector3(.685,.25,1).normalize(),Math.max(2.167,1.975/camera.aspect))
  controls.update();return
 }
 if(focus){
  const [,x,level,width,z=0,y=index?1.28:.97]=focus,unit=index?.56:.7
  controls.target.set(x*unit,(.28+level*2)*(index?.91:.81)+y*unit,z*unit)
  camera.position.copy(controls.target).addScaledVector(new T.Vector3(.076,.302,1).normalize(),unit*Math.max(width*1.93/camera.aspect+1.65,width<3?4.6:6.64))
  controls.update();return
 }
 const {target,direction,distance}=framing(index,p,camera.aspect)
 controls.target.copy(target)
 camera.position.copy(direction).multiplyScalar(distance).add(target)
 controls.update()
}
function draw(){dirty=markersDirty=true}
controls.addEventListener('change',draw)
let tracking=null
function render(now=performance.now()){
 animateFrame(now)
 if(tracking){
  if(tracking.frame(now,index)){
   renderer.render(scene,tracking.camera)
   if(ready&&now>=refresh){place(tracking.camera);refresh=now+95}
  }else renderer.clear()
  requestAnimationFrame(render);return
 }
 if(dirty){cut();renderer.render(scene,camera);dirty=false}
 if(ready&&markersDirty&&now>=refresh){place();markersDirty=false;refresh=now+125}
 requestAnimationFrame(render)
}
function resize(){
 let w=canvas.clientWidth,h=canvas.clientHeight
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();view();draw()
}
function pose(){
 homes[index].reveal(p);renderer.shadowMap.needsUpdate=true;view();draw()
}
function labels(){
 picker.hidden=true
 picker.innerHTML='<option value="">All rooms</option>'+views[index].map(([n])=>'<option>'+n+'</option>').join('')
 resetRoom()
 $('h2').textContent=index?'The Thomander Home':'Kristina’s Home'
 $('#story').textContent=index?'A home of books, music and conversation.':'A mother. Seven children. One small home.'
 $('#story').hidden=!!goal
 $('#action').textContent=goal?'Close the House':'Step Inside'
 $('#hint').textContent=(goal?['Look left for the spinning wheel and right for the hanging lamp.','Look upstairs for the library and the piano.']:['Discover how Kristina Niklasson and her children lived in rural Sweden around 1900.','Step into the world of Professor Johan Henrik Thomander and his family in 1840s Lund.'])[index]
 $('#source').href='https://www.kulturen.com/'+(index?'se-och-gora/historiska-hus/tredje-stoppet-i-sparet-hur-bodde-folk-forr-':'friluftsmuseum/bosmalatorpet')
}
tabs.forEach((tab,i)=>tab.onclick=()=>{
 clearActivity();cancelAnimationFrame(raf);resetRoom();scene.remove(homes[index].root);index=i;p=goal=0
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===i))
 scene.add(homes[i].root);labels();pose()
})
$('#reset').onclick=resetRoom
$('#action').onclick=()=>{
 clearActivity();sound.unlock();cancelAnimationFrame(raf);goal=1-goal;labels();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)sound.play(goal?'open':'shut',0,.35)
 const start=performance.now(),from=p
 function tick(now){
  let t=Math.min(1,(now-start)/(matchMedia('(prefers-reduced-motion: reduce)').matches?1:1450*Math.abs(goal-from)||1))
  p=from+(goal-from)*t*t*(3-2*t);pose()
  if(t<1)raf=requestAnimationFrame(tick);else if(goal)welcome()
 }
 raf=requestAnimationFrame(tick)
}
if(globalThis.lundViewer)Object.assign(globalThis.lundViewer,{
 guidance:()=>({ready,open:!!goal,moving:p!==goal,performing:!!motion[index].id}),
 unlock:()=>sound.unlock(),
 switchMode(next){
  suspend()
  if(p!==goal){cancelAnimationFrame(raf);p=goal;pose();if(goal)welcome()}
  tracking=next;controls.enabled=!next
  renderer.setPixelRatio(Math.min(next?1.5:2,devicePixelRatio))
  resetRoom();resize()
  if(ready&&!next)sound.open(index)
 },
 acquired(){if(ready)sound.open(index)},
 suspend,
 room(){picker.onchange()}
})
resize();tabs[0].click();new ResizeObserver(resize).observe(canvas);render()
