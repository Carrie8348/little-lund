import * as T from 'three'
import {MindARThree} from '../../../004/ar/vendor/mindar-image-three.prod.js'
import {createTrackingPose} from '../../../004/ar/tracking-pose.js'
import {cardPitch,approachCardPitch,cardClearance} from '../../../004/ar/card-pose.js'

const $=s=>document.querySelector(s), viewer=globalThis.lundViewer={}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let session,revision=0,bytes,seen=false
const sizing=new ResizeObserver(()=>{const ar=session?.ar;if(ar?.controller&&!ar.closed)ar.resize()})
const template=fetch('../../../004/ar/../shell.html').then(r=>r.ok?r.text():'').catch(()=> '')
const target=()=>bytes??=fetch('../../../004/ar/targets.mind').then(async r=>{
 const data=await r.arrayBuffer()
 if(!r.ok||data.byteLength!==1150733)throw Error('Missing target')
 return data
}).catch(e=>{bytes=null;throw e})
// A single owner for the invitations. Keep progress across mode changes.
let stepDone=false,gestureSeen=false
let settledAt=0,idleSince=0,timer,exiting=false
const offered=new Set(),completed=new Set(),touches=new Set()
function exitExperience(){
 exiting=true
 clearInterval(timer)
 sizing.disconnect()
 viewer.suspend?.()
 release()
 viewer.dispose?.()
 // A fresh document also discards the module-owned WebGL loop and listeners.
 location.reload()
}
function status(text){
 const scanning=document.body.classList.contains('scanning')
 $('#message').textContent=text
 $('#scan').setAttribute('aria-hidden',String(!scanning))
 idleSince=0
 coordinate()
}
function coordinate(){
 if(exiting)return
 const {busy}=viewer.guidance()
 const now=performance.now(),ar=document.body.classList.contains('tracked')
 const available=(ar&&now>=settledAt)||document.body.classList.contains('explore')
 const mode=ar?'ar':'explore',footer=$('footer')
 const free=available&&!busy&&!document.hidden&&$('#tip').hidden
 const eligible=free&&(ar||seen)&&!completed.has(mode)
 if(!eligible||touches.size)idleSince=0
 else if(!idleSince)idleSince=now
 else if(now-idleSince>=3000)offered.add(mode)
 const offer=eligible&&offered.has(mode)
 const phase=offer?'offer':free&&!stepDone?'step':'none'
 if(document.body.dataset.mode==='0'){
 $('#hint').hidden=phase!=='step'
 $('#action').classList.toggle('guide',phase==='step')
 $('#hint span').textContent='Step inside to choose one of five plants.'
 }
 if(footer.dataset.phase===phase&&footer.dataset.mode===mode)return
 footer.dataset.mode=mode
 if(offer){
  $('#invitation strong').textContent=ar?"There's more to explore!":"Ready to return to your postcard?"
  $('#invitation p').textContent=ar?'Explore in 3D to discover every little detail.':'Tap Back to AR.'
  $('#decline').setAttribute('aria-label',ar?'Dismiss Explore in 3D invitation':'Dismiss Back to AR invitation')
 }
 footer.dataset.phase=phase
 $('#invite').hidden=!offer
 $('#mode').classList.toggle('has-hint',offer)
 if(offer)$('#mode').setAttribute('aria-describedby','invitation')
 else $('#mode').removeAttribute('aria-describedby')
}
function installGuidance(){
 $('#mode').insertAdjacentHTML('beforebegin',`<div hidden id="invite">
  <div id="invitation" role="status"><strong>There's more to explore!</strong><p>Explore in 3D to discover every little detail.</p></div>
  <button id="decline" aria-label="Dismiss Explore in 3D invitation">×</button></div>`)
 $('#close').addEventListener('click',()=>{stepDone=true;coordinate()})
 $('#decline').onclick=()=>{completed.add($('footer').dataset.mode);coordinate()}
 $('#action').addEventListener('click',()=>{
 if(document.body.classList.contains('tracked'))explore()
 stepDone=true;$('#tip').hidden=true;coordinate()},true)

 $('#tip').onclick=()=>{$('#tip').hidden=true;coordinate()}
 for(const type of ['pointerdown','pointerup','pointercancel','wheel','keydown','change']){
  document.addEventListener(type,e=>{
   if(type==='pointerdown')touches.add(e.pointerId)
   if(type==='pointerup'||type==='pointercancel')touches.delete(e.pointerId)
   idleSince=0
   if(e.target.closest('canvas,nav,#marks,select,#first'))$('#tip').hidden=true
  },true)
 }
 document.addEventListener('click',coordinate)
 window.addEventListener('blur',()=>{touches.clear();idleSince=0})
 timer=setInterval(coordinate,150)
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
 $('#exit').textContent='Exit 3D'
 $('#mode').textContent='Back to AR'
 status('')
 viewer.switchMode(null)
 completed.add('ar')
 try{gestureSeen ||= !!localStorage.getItem('ll004-ux2-gesture')}catch{}
 const first=!gestureSeen&&!document.hidden
 if(first){
  gestureSeen=true
  try{localStorage.setItem('ll004-gesture-v2','1')}catch{}
 }
 $('#tip').hidden=!first&&!message
 $('#tip').textContent=[message,first?'Drag to rotate. Pinch to zoom.\nTap objects to interact.':''].filter(Boolean).join('\n')
 coordinate()
}
function tracking(ar){
 const anchor=ar.addAnchor(0),display=new T.Group(),mount=new T.Group()
 display.add(mount)
 const pose=createTrackingPose(display),eye=new T.Vector3(),base=new T.Vector3(0,-.96,-6.4)
 const camera=new T.PerspectiveCamera(),inv=new T.Matrix4(),unit=new T.Vector3()
 let active=false,last=0,start=0,first=false
 anchor.onTargetUpdate=()=>{
  if(session?.ar!==ar||!anchor.visible)return
  const now=performance.now()
  pose.sample(anchor.group.matrix,now)
  if(active)return
  active=true;first=!seen;seen=true;start=now;last=0
  settledAt=now+(reduced.matches?0:first?850:220)
  document.body.className='tracked';status('');viewer.acquired()
 }
 return {ar,camera,frame(now){
  if(!active)return false
  if(!pose.visible(now)){
   active=false;viewer.suspend();document.body.className='scanning';status('');return false
  }
  const pitch=cardPitch(display.worldToLocal(eye.set(0,0,0)))
  mount.rotation.x=last&&!reduced.matches?approachCardPitch(mount.rotation.x,pitch,Math.min(.065,(now-last)/1000)):pitch
  last=now
  const t=reduced.matches?1:T.MathUtils.smoothstep(now-start,0,first?850:220)
  const height=2*Math.abs(display.position.z/display.scale.x)*Math.tan(ar.camera.fov*Math.PI/360)
  const fit=Math.min(.044,height/20,height*ar.camera.aspect/29)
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
 $('#exit').textContent='Exit AR'
 $('#mode').textContent='Explore in 3D'
 viewer.switchMode({frame:()=>false});viewer.suspend()
 try{
  const data=await target()
  if(token!==revision)return
  const ar=new MindARThree({container:$('#camera'),maxTrack:1,uiLoading:'no',uiScanning:'no',uiError:'no',warmupTolerance:3,missTolerance:4,filterMinCF:.001,filterBeta:650})
  ar.renderer.setPixelRatio(1)
  ar.targetBytes=data
  session=tracking(ar);viewer.switchMode(session)
  await ar.start()
  if(token===revision&&document.body.className==='scanning')status('')
 }catch(e){
  if(token===revision){console.warn(e);explore('Camera unavailable. Allow access and try Back to AR.')}
 }
}
const video=$('#direct video')
if(!reduced.matches){video.src='./preview.mp4';video.play().catch(()=>{})}
$('#direct').onclick=()=>launch(true)
$('#start').onclick=()=>launch(false)
async function launch(direct){
 $('#direct').disabled=true
 video.pause()
 $('#start').disabled=true
 try{
  viewer.context=new (window.AudioContext||window.webkitAudioContext)()
  viewer.context.resume().catch(()=>{})
 }catch{}
 $('#error').textContent=direct?'Opening the garden…':'Starting camera…'
 try{
  const content=new DOMParser().parseFromString(await template,'text/html')
  document.head.querySelector('style').replaceWith(content.querySelector('style'))
  const extra=document.createElement('link')
  extra.rel='stylesheet';extra.href='./ar.css'
  document.head.append(extra)
  content.querySelector('script').remove()
  delete document.body.dataset.surface
  document.body.replaceChildren(...content.body.children)
  sizing.observe($('main'))
  $('main').insertAdjacentHTML('beforeend','<div id="camera"></div>')
  $('main').insertAdjacentHTML('beforeend','<div id="scan" role="status"><div id="frame" class="scan-frame"><span></span></div><div class="scan-copy"><strong>Find the Botanical Garden</strong><p>Point your camera at the front of your postcard.</p><div id="message">Starting camera…</div></div></div>')
  $('footer').insertAdjacentHTML('afterbegin','<button hidden id="tip" title="Dismiss instructions"></button>')
  $('header').insertAdjacentHTML('beforeend','<button id="mode" disabled>Explore in 3D</button><button id="exit">Exit AR</button>')
  $('#exit').onclick=exitExperience

  document.body.className='scanning'
  if(!document.querySelector('main canvas'))throw Error('Missing viewer')
  await import('../../../004/ar/garden.js')
  if(exiting)return
  $('#mode').disabled=false
  $('#mode').onclick=()=>{viewer.unlock();if(document.body.classList.contains('explore')){completed.add('explore');scan()}else explore()}
  installGuidance()
  document.addEventListener('visibilitychange',()=>{if(!exiting&&document.hidden&&!document.body.classList.contains('explore'))explore()})
  addEventListener('pagehide',()=>{clearInterval(timer);viewer.suspend();release()})
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  viewer.unlock();direct?explore():scan()
 }catch(e){console.error(e);document.body.innerHTML='<p>Unable to load the garden. <a href="./">Try again</a></p>'}
}

