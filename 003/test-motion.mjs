import {makeHome} from './src/homes.js'
import {layout,hitObject} from './src/hotspots.js'
import {animateHome} from './src/motion.js'
import {framing} from './src/framing.js'
import {stories} from './src/stories.js'
import {pcm,lengths,rate} from './src/sound.js'
import * as T from './vendor/three/three.module.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
let tracks=[]
for(let i of [0,1]){
 const h=makeHome(i);h.reveal(1);const a=animateHome(h)
 const matrices=()=>{h.root.updateMatrixWorld(true);let n=[];h.root.traverse(o=>{n.push(...o.matrixWorld.elements,Number(o.visible));if(o.isLight)n.push(o.intensity)});return n}
 const before=matrices()
 for(let [id] of stories[i]){
  a.start(id);let changed=0,prev=[]
  for(let f=0;f<=lengths[id]*30;f++){
   const t=f/30;a.sample(t);let m=matrices()
   assert(m.every(Number.isFinite),id)
   if(m.some((v,k)=>Math.abs(v-prev[k])>1e-6))changed++
   prev=m
  }
  assert(changed>10,id);a.stop()
  let after=matrices()
  assert.equal(after.length,before.length)
  assert(after.every((v,k)=>Math.abs(v-before[k])<.00001),id+' reset')
  console.log(id,changed,'changed frames')
 }
 for(let w of [360,390,768,1024]){
  const c=new T.PerspectiveCamera(33,w/400,.05,110),{target,distance,direction}=framing(i,1,w/400)
  c.position.copy(direction).multiplyScalar(distance).add(target);c.lookAt(target)
  let pts=layout(h.root,h.spots,c,w,400)
  for(let p of pts){
   for(let q of pts)if(p!==q)assert(Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y))>=44)
   let pick=hitObject(h.root,h.spots,c,2*(p.x+p.dx)/w-1,1-2*(p.y+p.dy)/400)
   if(pick!==p.id)console.log('anchor misses',p.id,w)
  }
  c.position.z*=-1;c.lookAt(target);let rear=layout(h.root,h.spots,c,w,400)
  console.log(w,pts.map(p=>p.id).join('/'),'rear',rear.map(p=>p.id))
 }
}
for(let id in lengths){
 let s=pcm(id),rms=0,peak=0
 for(let v of s){rms+=v*v;peak=Math.max(peak,Math.abs(v))}
 rms=Math.sqrt(rms/s.length);assert(rms>.001&&peak<.99)
 console.log(id,rms.toFixed(4),peak.toFixed(3));tracks.push(s)
}
if(process.argv[2]){
 const n=tracks.reduce((n,s)=>n+s.length,0),b=Buffer.alloc(44+2*n)
 b.write('RIFF');b.writeUInt32LE(36+2*n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*n,40)
 let offset=44;for(let s of tracks)for(let v of s){b.writeInt16LE(Math.round(v*32767),offset);offset+=2}
 writeFileSync(process.argv[2],b)
}
