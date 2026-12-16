// A gesture owns one step. The same renderer runs for a button or a drag.
let grip=null
function workshop(steps){
 lab.steps=steps;lab.step=0;lab.progress=0
 lab.press=()=>{
 if(lab.done)return startLab()
 if(lab.auto)return
 unlock();lab.tool=null;lab.auto=true;previousTime=null
 $('#replay').textContent='Pause'
 }
}
function setStep(){
 lab.auto=false
 const [name,copy,targets]=lab.steps[lab.step]
 lab.pick.clear()
 for(let target of targets)interactive(target,lab.press)
 $('#outcome').innerHTML='<b>'+name+'</b>'+copy
 hold(name,lab.press)
}
function moveHand(p){
 const l=lab,step=l.steps[l.step],old=l.progress
 l.progress=unit(p)
 if(l.progress>old){
 let [,,,sound,speed=1]=step
 if(old===0||Math.floor(old*step[5])!==Math.floor(l.progress*step[5])&&l.progress<1)cue(sound,sound==='grain'?.24:.17,speed)
 }
 l.time=l.step+l.progress;l.draw(l.time);dirty=true
 if(l.progress>=1){
 l.tool=null
 l.auto=false;grip=null
 if(l.step+1===l.steps.length){
 l.wait=null;l.done=true
 $('#replay').textContent='Replay'
 $('#outcome').innerHTML=l.finish
 l.pick.clear();interactive(l.root,advance)
 }else{
 l.step++;l.progress=0;setStep();l.draw(l.time)
 }
 }
}
function endGrip(){
 if(grip&&lab===grip.owner&&!lab.done){
 lab.tool=grip.initial;lab.progress=grip.start;lab.time=lab.step+grip.start;lab.draw(lab.time);dirty=true
 }
 grip=null
}
function handStart(e){
 if(contacts.size>1){endGrip();return}
 if(!lab?.steps||lab.done||lab.auto||!tap)return
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
 if(pickAt(x*2/r.width-1,1-y*2/r.height,20/r.width,20/r.height)!==lab.press)return
 unlock()
 grip={initial:lab.tool,owner:lab,id:e.pointerId,x:e.clientX,y:e.clientY,start:lab.progress,size:Math.max(58,Math.min(r.width,r.height)*.36),turn:0}
}
function handMove(e){
 if(!grip||grip.id!==e.pointerId||grip.owner!==lab)return
 const dx=e.clientX-grip.x,dy=e.clientY-grip.y
 if(Math.hypot(dx,dy)<7&&tap)return
 tap=null
 // OrbitControls still receives the up event to release capture.
 orbit.enabled=false
 if(activity===3&&[2,3,4].includes(lab.step)){
 const ruler=canvas.getBoundingClientRect(),at=(x,y)=>{
 ray.setFromCamera({x:(x-ruler.left)/ruler.width*2-1,y:1-(y-ruler.top)/ruler.height*2},camera)
 return ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.18),V())
 }
 const a=at(grip.x,grip.y),b=at(e.clientX,e.clientY)
 if(a&&b){
 let k=lab.step,base=grip.initial??(k===3?grip.start*4*pi:k===2?-.89*cos(grip.start*tau):-.81*cos(grip.start*3*pi))
 if(k===3){
 const delta=Math.hypot(a.x,a.z)<.25?dx/grip.size*tau:Math.atan2(b.x,b.z)-Math.atan2(a.x,a.z)
 lab.tool=base+delta
 }else lab.tool=Math.max(-.9,Math.min(.9,base+b.x-a.x))
 }
 }
 let dist=Math.hypot(dx,dy)
 if(activity===2)dist=Math.abs(dx)
 if(lab.step===5)dist=Math.max(dx,dy,0)
 if(activity===3&&lab.step===0)dist=Math.max(0,dx)
 if(activity===3&&[1,2,3,4].includes(lab.step)){
 grip.turn+=Math.hypot(dx-(grip.dx||0),dy-(grip.dy||0))
 grip.dx=dx;grip.dy=dy
 dist=grip.turn/(lab.step===1?1.3:2.1)
 }
 moveHand(grip.start+dist/grip.size)
}
