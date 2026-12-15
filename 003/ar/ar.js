import {audioEngine} from '../src/sound.js'
import * as T from 'three'
import {MindARThree} from './vendor/mindar-image-three.prod.js'
import {createTrackingPose} from './tracking-pose.js'
import {cardPitch,approachCardPitch,cardClearance} from './card-pose.js'

const $=s=>document.querySelector(s), viewer=globalThis.lundViewer={}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let session,revision=0,bytes,seen=false
const sizing=new ResizeObserver(()=>{const ar=session?.ar;if(ar?.controller&&!ar.closed)ar.resize()})
const template=fetch('../index.html').then(r=>r.ok?r.text():'').catch(()=> '')
const target=()=>bytes??=fetch('./targets.mind').then(async r=>{
 const data=await r.arrayBuffer()
 if(!r.ok||data.byteLength!==815125)throw Error('Missing target')
 return data
}).catch(e=>{bytes=null;throw e})
function status(text){
 $('#message').textContent=text
 $('#scan').hidden=!text
}
function release(){
 revision++
 const old=session;session=null
 old?.ar.dispose()
 $('#camera').replaceChildren()
}
function explore(message=''){
 release()
 document.body.className='explore'
 $('#mode').textContent='Back to AR'
 status('')
 viewer.switchMode(null)
 let first=true
 try{first=!localStorage.getItem('ll003-gesture');localStorage.setItem('ll003-gesture','1')}catch{}
 $('#tip').hidden=!first&&!message
 $('#tip').textContent=(message||(first?'Drag to rotate · Pinch to zoom':''))+'   ×'
}
function tracking(ar){
 const anchor=ar.addAnchor(0),display=new T.Group(),mount=new T.Group()
 display.add(mount)
 const pose=createTrackingPose(display),eye=new T.Vector3(),base=new T.Vector3(0,-.55,-2.65)
 const camera=new T.PerspectiveCamera(),inv=new T.Matrix4(),unit=new T.Vector3()
 let active=false,last=0,start=0,first=false
 anchor.onTargetUpdate=()=>{
  if(session?.ar!==ar||!anchor.visible)return
  const now=performance.now()
  pose.sample(anchor.group.matrix,now)
  if(active)return
  active=true;first=!seen;seen=true;start=now;last=0
  document.body.className='tracked';status('');viewer.acquired()
 }
 return {ar,camera,frame(now,index){
  if(!active)return false
  if(!pose.visible(now)){
   active=false;viewer.suspend();document.body.className='scanning';status('Find Kulturen again');return false
  }
  const pitch=cardPitch(display.worldToLocal(eye.set(0,0,0)))
  mount.rotation.x=last&&!reduced.matches?approachCardPitch(mount.rotation.x,pitch,Math.min(.065,(now-last)/1000)):pitch
  last=now
  const t=reduced.matches?1:T.MathUtils.smoothstep(now-start,0,first?850:220)
  const height=2*Math.abs(display.position.z/display.scale.x)*Math.tan(ar.camera.fov*Math.PI/360)
  const fit=Math.min(index?.066:.075,height/(index?13:10.8),height*ar.camera.aspect/15)
  const scale=fit*(first?.65+.35*t:.94+.06*t)
  mount.scale.setScalar(scale)
  mount.position.z=cardClearance(mount.rotation.x,scale,base)*t
  mount.position.y=first?-.08*(1-t):0
  display.updateMatrixWorld(true)
  // Inverse card pose keeps lights, picking and animated objects in model units.
  inv.copy(mount.matrixWorld).invert().decompose(camera.position,camera.quaternion,unit)
  camera.fov=ar.camera.fov;camera.aspect=ar.camera.aspect;camera.near=.01;camera.far=500
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return true
 }}
}
async function scan(){
 release();const token=revision
 $('#tip').hidden=true
 document.body.className='scanning';status('Starting camera…')
 $('#mode').textContent='Explore in 3D'
 viewer.switchMode(null);viewer.suspend()
 try{
  const data=await target()
  if(token!==revision)return
  const ar=new MindARThree({container:$('#camera'),maxTrack:1,uiLoading:'no',uiScanning:'no',uiError:'no',warmupTolerance:3,missTolerance:4,filterMinCF:.001,filterBeta:650})
  ar.targetBytes=data
  session=tracking(ar);viewer.switchMode(session)
  await ar.start()
  if(token===revision&&document.body.className==='scanning')status('Find Kulturen · Frame the postcard front')
 }catch(e){
  if(token===revision){console.warn(e);explore('Camera unavailable. Allow access and try Back to AR.')}
 }
}
$('#start').onclick=async()=>{
 $('#start').disabled=true
 viewer.audio=audioEngine();viewer.audio.unlock()
 $('#error').textContent='Preparing Kulturen…'
 try{
  const content=new DOMParser().parseFromString(await template,'text/html')
  const css=document.createElement('link')
  css.rel='stylesheet';css.href='../style.css'
  const extra=css.cloneNode();extra.href='./ar.css'
  document.head.append(css,extra)
  content.querySelector('script').remove()
  document.body.replaceChildren(...content.body.children)
  sizing.observe($('main'))
  $('main').insertAdjacentHTML('afterbegin','<div id="camera"></div>')
  $('main').insertAdjacentHTML('beforeend','<div id="scan" role="status"><div id="frame"></div><div id="message">Preparing miniature…</div></div><button hidden id="tip"></button>')
  $('header').insertAdjacentHTML('beforeend','<button id="mode" disabled>Explore in 3D</button>')
  $('.arrow').insertAdjacentHTML('afterend','<button id="quiet" aria-label="Dismiss guidance">×</button>')
  document.body.className='scanning'
  if(!document.querySelector('main canvas'))throw Error('Missing viewer')
  await import('../src/preview.js')
  $('#mode').disabled=false
  $('#mode').onclick=()=>{viewer.unlock();if(document.body.classList.contains('explore'))scan();else explore()}
  $('#tip').onclick=()=>$('#tip').hidden=true
  $('#quiet').onclick=()=>$('footer').classList.add('quiet')
  $('#action').addEventListener('click',()=>{$('#tip').hidden=true})
  $('#room').addEventListener('change',()=>{
   if(session&&$('#room').value){const value=$('#room').value;explore();$('#room').value=value;viewer.room()}
  },true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!document.body.classList.contains('explore'))explore()})
  addEventListener('pagehide',release)
  addEventListener('pageshow',e=>{if(e.persisted)explore()})
  viewer.unlock();scan()
 }catch(e){console.error(e);document.body.innerHTML='<p>Unable to load Kulturen. <a href="./">Try again</a></p>'}
}
