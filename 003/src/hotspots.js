import * as T from '../vendor/three/three.module.js';
const ray=new T.Raycaster(),v=new T.Vector3(),clip=new T.Vector3()
function visible(node){for(let q=node;q;q=q.parent)if(!q.visible)return false;return true}
function surfaces(root){
 const list=[]
 root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)list.push(o)})
 return list
}
function volume(s){
 const b=new T.Box3(s.size.clone().multiplyScalar(-.5),s.size.clone().multiplyScalar(.5))
 return b.applyMatrix4(s.anchor.matrixWorld)
}
export function layout(root,spots,camera,w,h){
 root.updateMatrixWorld(true);camera.updateMatrixWorld(true)
 const list=surfaces(root),out=[],seen=new Set()
 for(const s of spots){
  if(!visible(s.anchor)||seen.has(s.id))continue
  const b=volume(s),center=b.getCenter(v),pt=clip.copy(center).project(camera)
  if(Math.abs(pt.x)>1||Math.abs(pt.y)>1||Math.abs(pt.z)>1)continue
  ray.setFromCamera(pt,camera)
  let hit=ray.intersectObjects(list,false)[0]
  if(hit&&hit.object.userData.action!==s.id&&!b.expandByScalar(.035).containsPoint(hit.point)&&hit.distance<center.distanceTo(camera.position))continue
  let x=(1+pt.x)*w/2,y=(1-pt.y)*h/2
  let free=[[0,-19],[0,18],[26,-26],[-27,-26],[35,14],[-35,14],[0,-51],[0,43],[-44,0],[44,0]].find(([dx,dy])=>
    x+dx>=22&&x+dx<=w-22&&y+dy>=22&&y+dy<=h-22&&out.every(p=>Math.abs(p.x-x-dx)>=44||Math.abs(p.y-y-dy)>=44))
  if(free){seen.add(s.id);out.push({id:s.id,x:x+free[0],y:y+free[1],dx:-free[0],dy:-free[1]})}
 }
 return out
}
export function hitObject(root,spots,camera,x,y){
 root.updateMatrixWorld(true);camera.updateMatrixWorld(true)
 ray.setFromCamera({x,y},camera)
 const hit=ray.intersectObjects(surfaces(root),false)[0]
 for(let m=hit?.object;m;m=m.parent)if(m.userData.action)return m.userData.action
 let nearest=(hit?.distance??Infinity)+.035,result
 for(const s of spots){
  if(!visible(s.anchor))continue
  const intersection=ray.ray.intersectBox(volume(s).expandByScalar(.028),new T.Vector3())
  if(!intersection)continue
  const d=intersection.distanceTo(ray.ray.origin)
  if(d<nearest){nearest=d;result=s.id}
 }
 return result
}
export function gestures(canvas,activate){
 const active=new Set();let tap=null,blockUntil=0
 canvas.addEventListener('pointerdown',e=>{
  active.add(e.pointerId)
  tap=active.size===1&&e.button===0&&performance.now()>blockUntil?{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}:null
 },true)
 function moved(e){return tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>6}
 canvas.addEventListener('pointermove',e=>{if(moved(e))tap=null},true)
 canvas.addEventListener('pointercancel',e=>{tap=null;active.delete(e.pointerId)},true)
 canvas.addEventListener('wheel',()=>{tap=null;blockUntil=performance.now()+240},{passive:true})
 canvas.addEventListener('pointerup',e=>{
  active.delete(e.pointerId)
  if(tap&&tap.id===e.pointerId&&!moved(e)&&performance.now()-tap.t<550){
   let r=canvas.getBoundingClientRect()
   activate(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
  }
  tap=null
 },true)
}
