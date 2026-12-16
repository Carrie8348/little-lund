// Pick visible mesh surfaces only. A second contact cancels the entire tap.
const ray=new T.Raycaster(),contacts=new Set()
let tap=null
canvas.style.touchAction='none'
canvas.addEventListener('pointerdown',e=>{
 contacts.add(e.pointerId);if(contacts.size>1&&lab?.steps)orbit.enabled=true
 tap=contacts.size===1&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId,scene:lab,serial}:null
 handStart(e)
},true)
function moved(e){if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7)tap=null}
canvas.addEventListener('pointermove',e=>{handMove(e);moved(e)},true)
canvas.addEventListener('pointercancel',e=>{if(lab?.steps){endGrip();orbit.enabled=true}contacts.delete(e.pointerId);tap=null},true)
canvas.addEventListener('lostpointercapture',e=>{if(lab?.steps){endGrip();orbit.enabled=true}contacts.delete(e.pointerId);tap=null})
canvas.addEventListener('pointerup',e=>{
 if(lab?.steps){orbit.enabled=true;grip=null}
 moved(e);contacts.delete(e.pointerId)
 const hit=tap;tap=null
 if(!hit||hit.id!==e.pointerId||hit.scene!==lab||hit.serial!==serial)return
 const r=canvas.getBoundingClientRect()
 const target=pickAt((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height,18/r.width,18/r.height)
 if(target)target()
},true)
function pickAt(x,y,w=0,h=0){
 if(!level)return
 camera.updateMatrixWorld()
 let root=lab?.root||exhibit,meshes=[]
 root.updateMatrixWorld(true)
 root.traverseVisible(o=>{if(o.isMesh){if(o.isInstancedMesh&&!o.frustumCulled)o.boundingSphere=null;meshes.push(o)}})
 for(let [dx,dy] of [[0,0],[w,0],[-w,0],[0,h],[0,-h]]){
 ray.setFromCamera({x:x+dx,y:y+dy},camera)
 for(let hit of ray.intersectObjects(meshes,false)){
 for(let n=hit.object;n;n=n.parent){
 if(!lab&&level===2){
 if(n.name==='Victoria flower')return ()=>startLab(2)
 if(n.name==='Cacao flowers')return ()=>startLab(0)
 if(n.name==='Cacao pods')return ()=>startLab(2)
 }
 if(!lab&&n===borrowed)return ()=>level===1?action.onclick():startLab()
 if(lab&&lab.pick.has(n))return lab.pick.get(n)
 }
 }
 if(!w&&!h)break
 }
}
function interactive(obj,fn){lab.pick.set(obj,fn)}
function defaultView(){
 if(!lab)return fit(true)
 if(lab.resetScale)return lab.resetScale()
 lab.manual=false;flight=null;lab.draw(lab.time);dirty=true
}
function hold(title,fn){
 lab.play=false;lab.wait=fn

 $('#replay').textContent=title;$('#replay').classList.add('guide')
}
function go(){
 unlock();lab.wait=null;lab.play=true;previousTime=null
 $('#replay').textContent='Pause';$('#replay').classList.remove('guide')
}
function advance(){
 if(lab.wait)return lab.wait()
 if(lab.done)return activity+1<experiments[index].length?startLab(activity+1):startLab()
 playPause()
}
function stops(...pairs){lab.stops=pairs}
function seedView(side){
 unlock();silence()
 lab.side=side;lab.time=side===1?.01:5;lab.done=false;lab.line=null
 lab.fromEye=camera.position.clone();lab.fromTarget=orbit.target.clone()
 lab.manual=false;go();lab.draw(lab.time);dirty=true
 cue('field',.066,1,.85,.36)
}
function configure(){
 const seeds=index===1&&activity===2
 $('#sex').hidden=!seeds
 if(seeds)hold('Explore male',()=>seedView(1))
 if(lab.steps)return setStep()
 if(lab.guess)return lab.guess()
 if(index===1&&activity===0){
 interactive(lab.root.getObjectByName('Cycad'),()=>startLab(1))
 interactive(lab.root.getObjectByName('Palm'),()=>change(2,4))
 }
 if(!lab.pick.size)interactive(lab.root,()=>{
 if(!index&&!activity){loadId=(loadId+1)%4;startLab()}
 else advance()
 })
}
$('#male').onclick=()=>seedView(1)
$('#female').onclick=()=>seedView(2)
