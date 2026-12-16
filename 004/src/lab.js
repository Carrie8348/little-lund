const experiments=[
 [["How strong is a leaf?",6,loadTest],["What’s underneath?",6,underside],["Watch me bloom",15,lilyBloom]],
 [["I’m not a palm tree!",10,compare],["Watch new leaves grow",9,flush],["How do I make seeds?",10,reproduce],["I’ve outgrown my home!",10,roof]],
 [["Flowers on the trunk",6,cacaoFlower],["Grow a cocoa pod",8,ripen],["Open the pod",1,openPod],["From beans to chocolate",6,chocolate]],
 [["Make Me Bloom",10,makeMeBloom],["Make it rain",9,rain],["Store the water",8,storage],["Survive the dry days",9,drought],["Why Do I Have Spines?",1,spineStudy]],
 [["Look Up",12,ascent],["Guess My Height",1,guessHeight],["Compare Heights",1,compareHeight]]]
const loads=['Watermelon · 5 kg','Suitcase · 20 kg','Toy hippo · 30 kg','Heavy weight · 60 kg']
let lab=null,activity=0,loadId=0,frog=null,previousTime=null
const mix=(a,b,t)=>a+(b-a)*t,unit=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=unit(x);return x*x*(3-2*x)},span=(t,a,b)=>ease((t-a)/(b-a))
function part(n,parent=lab.root,x=0,y=0,z=0){
 const g=group(n,parent);g.position.set(x,y,z);return g
}
function object(parent,geo,col,x,y,z,w=1,h=1,d=1){
 const m=mesh(parent,typeof geo==='string'?shapes[geo]:geo,col,x,y,z)
 m.scale.set(w,h,d);m.castShadow=false;return m
}
function free(g){
 g.removeFromParent()
 g.traverse(o=>{
 if(o.isInstancedMesh)o.dispose()
 if(o.geometry&&!geometryPool.has(o.geometry))o.geometry.dispose()
 if(o.material&&o.material!==matte&&o.material!==glass)o.material.dispose()
 })
}
function tag(label,g,x,y,z,start=0,end=100){
 const el=document.createElement('span');el.textContent=label;$('#pins').append(el)
 lab.tags.push({el,g,p:V(x,y,z),start,end})
}
function positionTag(el,p,offset=0){
 p.project(camera)
 const w=canvas.clientWidth,h=canvas.clientHeight
 el.style.left=Math.max(43,Math.min(w-43,(1+p.x)*w/2))+'px'
 el.style.top=Math.max(25,Math.min(h-8,(1-p.y)*h/2-offset))+'px'
}
function pinFrame(){
 if(!lab&&!frog)return
 camera.updateMatrixWorld()
 if(frog)positionTag($('#clue'),frog.leaf.localToWorld(V(0,.15,0)))
 if(lab)for(let {el,g,p,start,end} of lab.tags){
 el.hidden=lab.time<start||lab.time>end
 if(!el.hidden)positionTag(el,g.localToWorld(p.clone()),16)
 }
}
function shot(x,y,z,width,height,el=.32,az=.12){
 if(lab.manual)return
 let dist=Math.max(width/camera.aspect,height)/(2*Math.tan(camera.fov*pi/360))
 orbit.target.set(x,y,z)
 camera.position.copy(orbit.target).addScaledVector(V(sin(az)*cos(el),sin(el),cos(az)*cos(el)),dist)
 if(lab.fromEye){
 let f=reduced.matches?1:span(lab.time-(lab.side===2?5:0),0,.76)
 camera.position.lerp(lab.fromEye,1-f);orbit.target.lerp(lab.fromTarget,1-f)
 if(f===1)lab.fromEye=null
 }
 camera.lookAt(orbit.target);lab.distance=dist
 orbit.minDistance=Math.min(1.25,dist*.38);orbit.maxDistance=Math.max(16,dist*3)
}
function message(t,lines){
 let [at,title,copy]=lines.filter(a=>t>=a[0]).pop()
 if(lab.line===title)return
 lab.line=title;$('#outcome').innerHTML='<b>'+title+'</b> '+copy
}
function preserve(obj,prop,value){
 let old=obj[prop];lab.undo.push(()=>obj[prop]=old);obj[prop]=value
}
function sounds(...events){lab.events=events}
function cleanLab(){
 silence()
 if(!lab)return
 grip=null;$('#guess').hidden=true
 lab.undo.reverse().forEach(fn=>fn())
 free(lab.root);lab=null;orbit.maxPolarAngle=pi*.483
 $('#pins').replaceChildren();exhibit.visible=true;sun.intensity=2.1;sun.color.setHex(0xffebce)
 canvas.style.background='';renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true
 orbit.enabled=level!==1;dirty=true
}
function studio(i=0){
 activity=i;loadId=0
 const choice=$('#experiment');choice.replaceChildren()
 experiments[index].forEach(([title],k)=>choice.add(new Option((k+1)+' · '+title,k)))
 choice.value=i
 panel(false)
}
function panel(on){
 $('#tapHint').hidden=on;$('#story').hidden=on;$('#demo').hidden=!on;$('#launch').hidden=on
 $('#marks').hidden=on||index!==0||level!==2
 $('#reset').hidden=level===1
 $('#weights').hidden=!(on&&index===0&&activity===0)
 $('#forward').hidden=experiments[index].length===1
 $('#forward').textContent=activity===experiments[index].length-1?'First activity':'Next activity ›'
 if(on){
 setMarks(false)
 if(index===4)$('#forward').textContent=['Guess height','Compare','Look Up'][activity]
 if(index===2&&activity<3)$('#forward').textContent=['Grow pod','Harvest','Process beans'][activity]
 }
}
function resetLab(){
 cleanLab();panel(false);fit();$('#launch').textContent=experiments[index][activity][0]
}
function startLab(id=activity){
 unlock();cleanLab();flight=null;activity=id
 const [title,length,create]=experiments[index][id]
 $('#experiment').value=id;panel(true)
 renderer.shadowMap.enabled=false
 $('#replay').textContent='Pause';$('#replay').classList.remove('guide')
 $('#weight').value=loadId
 lab={root:group(title),time:0,pick:new Map(),stops:[],length,tags:[],undo:[],events:[],play:true,done:false}
 orbit.enabled=true;orbit.maxPolarAngle=pi-.02;exhibit.visible=false;seed=545
 lab.draw=create(lab.root);bake()
 fitLab();configure();dirty=true;previousTime=null
}
function fitLab(){
 const {clientWidth:w,clientHeight:h}=$('main')
 renderer.setSize(Math.max(1,w),Math.max(1,h),false);camera.aspect=Math.max(1,w)/Math.max(1,h)
 camera.updateProjectionMatrix();lab.draw(lab.time);dirty=true
}
function playPause(){
 if(!lab)return
 if(lab.auto){lab.auto=false;$('#replay').textContent='Resume';return}
 if(lab.wait)return lab.wait()
 if(lab.done){startLab();return}
 unlock();lab.play=!lab.play;previousTime=null
 if(!lab.play)silence()
 $('#replay').textContent=lab.play?'Pause':'Resume'
}
function tick(now){
 const dt=previousTime==null?0:Math.min(.1,Math.max(0,(now-previousTime)/1000))
 previousTime=now
 if(document.hidden)return
 if(frog)frog.tick(dt)
 if(lab?.auto){moveHand(lab.progress+dt/1.48);return}
 if(!lab?.play)return
 let old=lab.time,t=lab.time=Math.min(lab.length,old+dt)
 let stop=lab.stops.find(([at])=>old<at&&t>=at)
 if(stop)t=lab.time=stop[0]
 for(let [at,...params] of lab.events)if(at>old&&at<=t)cue(...params)
 lab.draw(t);dirty=true
 if(stop){hold(stop[1],stop[2]||go);return}
 if(t>=lab.length){
 lab.done=true;lab.play=false
 $('#replay').textContent=!index&&!activity?'Try Again':'Replay'
 $('#replay').classList.add('guide')
 
 }
}
$('#launch').onclick=()=>startLab()
$('#experiment').onchange=()=>startLab(+$('#experiment').value)
$('#forward').onclick=()=>startLab((activity+1)%experiments[index].length)
$('#replay').onclick=playPause;$('#endLab').onclick=resetLab
loads.forEach((s,i)=>$('#weight').add(new Option(s,i)))
$('#weight').onchange=()=>{loadId=+$('#weight').value;startLab()}
document.addEventListener('visibilitychange',()=>{previousTime=null;if(document.hidden)silence()})
