import {makeHome} from './src/homes.js'
import {animateHome} from './src/motion.js'
import {desk,service} from './src/sequence.js'
import {lengths,pcm} from './src/sound.js'
import * as T from './vendor/three/three.module.js'
import assert from 'node:assert/strict'
const h=makeHome(true);h.reveal(1);const a=animateHome(h)
for(const id of ['book','coffee']){
 const samples=pcm(id),V=(...v)=>new T.Vector3(...v),obj=n=>h.root.getObjectByName(n)
 for(let replay=0;replay<2;replay++){
  a.start(id)
  let count=0,last=0
  for(let f=0;f<lengths[id]*60;f++){
   const t=f/60;a.sample(t)
   if(id==='book'){
    const d=desk(t)
    if(d.turn>0&&last===0)count++
    last=d.turn
    if(d.strokes.some(s=>s>0&&s<1)){
     const tip=obj('Level 1').worldToLocal(obj('Writing hand').localToWorld(V(.034+.012*Math.sin(.43),-.058-.012*Math.cos(.43),0)))
     assert(tip.distanceTo(d.tip)<1e-6&&Math.abs(tip.y-.782)<1e-6)
    }
   }else{
    const d=service(t),m=obj('Pour'),p=h.parts.pitcher
    if(d.grip===1)assert(obj('Handle grip').getWorldPosition(V()).distanceTo(p.localToWorld(V(.161,.16,0)))<1e-6)
    if(m.visible){
     const top=obj('Level 0').worldToLocal(m.localToWorld(V(0,.5,0)))
     assert(top.distanceTo(d.lip)<1e-6&&Math.abs(top.z+.087)<1e-6&&Math.abs(top.x+2.245)<1e-6)
     assert(h.parts.surface.position.y>=last);last=h.parts.surface.position.y
    }
   }
  }
  assert(!a.sample(lengths[id])&&!a.id&&!obj('Pour'))
  if(id==='book')assert(count===1&&h.parts.lines.every(x=>!x.geometry.drawRange.count))
  else assert(Math.abs(h.parts.pitcher.position.y-.715)<.00001)
  console.log(id,replay,'pass')
 }
}
