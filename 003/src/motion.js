import {desk,service,ease} from './sequence.js';
import * as T from '../vendor/three/three.module.js';
import {inhabitants} from './people.js';
import {score,lengths} from './sound.js';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
function group(parent,...xyz){const g=new T.Group();g.position.set(...xyz);parent.add(g);return g}
// Split only moving nodes out of the V0.4 static batches, before merging.
export function rig(root,town){
 const find=n=>root.getObjectByName(n),parts={},updates={},spots=[]
 function keep(g){g.traverse(m=>m.userData.moving=true);return g}
 function pivot(g,list,...xyz){
  const q=group(g,...xyz)
  for(let m of list){m.position.sub(q.position);q.add(m)}
  return keep(q)
 }
 function target(id,parent,x,y,z,w,h,d){
  const anchor=group(parent,x,y,z)
  spots.push({id,anchor,size:V(w,h,d)})
 }
 const level=find('Level 0'),upper=find('Level 1')
 if(!town){
  const wheel=find('Spinning wheel'),arr=wheel.children.slice()
  const rotor=pivot(wheel,arr.slice(7,39),-.22,.822,0),link=keep(arr[39]),pedal=keep(arr[40])
  const flyer=pivot(wheel,[...arr.slice(45,50),arr[51],arr[52]],.399,.795,0)
  const rest=arr[39].position.clone(),quat=link.quaternion.clone()
  updates.spin=(t,e)=>{
   let angle=3*pi*t
   rotor.rotation.z=angle;flyer.rotation.x=angle*5
   const a=V(-.07,-.081,0).applyAxisAngle(V(0,0,1),angle).add(V(-.22,.822,.14)),b=V(-.39,.09+.041*Math.sin(angle),.208)
   link.position.lerpVectors(a,b,.5);link.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
   link.scale.y=a.distanceTo(b)/link.geometry.parameters.height
   pedal.rotation.x=.12+.19*Math.sin(angle)
   if(!e){rotor.rotation.z=flyer.rotation.x=0;link.position.copy(rest);link.quaternion.copy(quat);link.scale.y=1;pedal.rotation.x=.12}
  }
  target('spin',wheel,-.22,.822,0,1.83,1.54,.53)
  target('fire',find('Fireplace'),.245,.849,.46,1.611,1.746,.749)
  const kettle=find('Blue enamel kettle'),lid=keep(kettle.children[1])
  updates.cook=(t,e)=>{lid.position.y=.239+.029*e*Math.abs(Math.sin(t*14));lid.rotation.z=.09*e*Math.sin(t*17)}
  target('cook',kettle,0,.196,0,.49,.42,.341)
  target('lamp',find('Paraffin lamp'),0,1.49,0,.39,.61,.39)
  const hens=find('Hens')
  const walks=hens.children.slice().map((h,i)=>{
   let nodes=h.children.slice(),head=pivot(h,nodes.slice(3,8),.044,.045,0),rest=h.position.clone(),yaw=h.rotation.y
   keep(h)
   return (t,e)=>{
    let f=(smooth((t-.85)/.94)-smooth((t-4.9)/1.1)),p=Math.sin(11*t+i)
    h.position.copy(rest).addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),f*.232)
    h.position.y+=e*.019*Math.abs(p)
    head.rotation.z=-e*smooth((t-1.42)*3)*(.12+1.689*Math.max(0,Math.sin(t*5.61+2*i))**2)
    for(let j=0;j<2;j++)nodes[j].rotation.z=e*(j?1:-1)*.52*p*(t<1.85||t>4.9?1:.13)
    h.rotation.x=.125*e*Math.sin(t*9+i)
   }
  })
  updates.hens=(t,e)=>walks.forEach(fn=>fn(t,e))
  target('hens',hens,-2.15,.241,2.53,.61,.522,.426)
  target('hens',hens,-2.75,.241,2.17,.61,.522,.426)
 }else{
  const keys=[]
  for(let [j,midi] of [[20,59],[21,60],[22,62],[23,64],[24,65],[25,67],[26,69],[28,72],[29,74],[30,76],[31,77]]){
   const key=keep(find('Key '+j));keys.push([key,midi])
  }
  updates.piano=(t,e)=>{
   const n=Math.floor(t/.165),note=score[n]
   for(let [k,midi] of keys){let down=note&&note[1]===midi?Math.sin(pi*((t-note[0])/.165)**.55):0
    k.position.y=.786-.028*down;k.rotation.x=.119*down}
  }
  target('piano',find('Piano'),0,.898,.269,2.073,.624,.847)
  target('piano',find('Piano'),-.714,.859,.334,.552,.517,.507)
  const binding=find('Reading copy')
  keep(binding);parts.binding=binding
  target('book',upper,3.842,.793,-1.78,.31,.11,.235)
  target('book',binding,0,.133,.097,.578,.466,.342)
  const pitcher=keep(find('Serving jug')),origin=pitcher.position.clone()
  updates.coffee=(t,e)=>{
   let state=service(t)
   pitcher.position.copy(e?state.pos:origin);pitcher.quaternion.copy(state.q)
  }
  parts.pitcher=pitcher
  target('coffee',level,-2.505,.848,-.183,1.077,.493,1.062)
  const clock=find('Longcase'),pendulum=pivot(clock,clock.children.slice(2,4),0,1.533,.205)
  updates.clock=(t,e)=>pendulum.rotation.z=e*.115*Math.sin(t*2*pi)
  target('clock',clock,0,1.767,.225,.7,1.372,.466)
  target('evening',find('Chandelier'),0,2.388,0,.986,.801,.967)
  target('evening',level,2.164,1.233,.386,1.174,.472,.214)
 }
 return {parts,updates,spots}
}
// Effects are temporary and do not enter the static geometry.
export function animateHome(home){
 const {root,parts,updates,spots}=home,get=n=>root.getObjectByName(n)
 if(parts.pitcher){
  const upper=get('Level 1'),level=get('Level 0')
  const solid=(p,c,x,y,z,w,h,d,geo=new T.BoxGeometry())=>{
   let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
  }
  const book=group(upper,3.842,.789,-1.78);book.userData.action='book'
  for(let j of [-1,1]){
   solid(book,0x603e2b,j*.069,-.031,0,.146,.012,.218)
   solid(book,0xefdcb4,j*.069,-.016,0,.132,.02,.204)
   for(let k=0;k<8;k++)solid(book,0x947858,j*.069,-.005, -.075+k*.021,.093-k%3*.009,.001,.003)
  }
  const page=group(book,0,0,0);parts.page=page
  solid(page,0xf5e4bd,-.068,0,0,.134,.002,.205)
  for(let j of [-1,1])for(let k=0;k<8;k++)solid(page,0x997d60,-.068,j*.0013,-.075+k*.021,.091-k%3*.01,.0005,.003)
  const paper=solid(upper,0xffefd2,4.181,.78,-1.779,.204,.002,.177);paper.userData.action='book'
  const {ink}=desk(0)
  parts.lines=Array.from({length:5},(_,i)=>{
   const curve=new T.CatmullRomCurve3(Array.from({length:33},(_,k)=>ink(i,k/32)))
   let line=solid(upper,0x372d29,0,0,0,1,1,1,new T.TubeGeometry(curve,32,.00105,4,false))
   line.geometry.setDrawRange(0,0);return line
  })
  updates.book=t=>{
   const d=desk(t);page.rotation.z=t>=3.41?0:-pi*d.turn
   parts.lines.forEach((l,i)=>l.geometry.setDrawRange(0,24*Math.floor(32*d.strokes[i])))
  }
  const levelSurface=solid(level,0x4c2616,-2.245,.786,-.087,1,1,1,new T.CircleGeometry(1,32).rotateX(-pi/2))
  // Bake the circle into the cup plane before scaling. Clear the faceted inner wall.
  const fillCup=f=>{
   const y=.786+.071*f
   const radius=(.046+.021*(y-.7665)/.103)*Math.cos(pi/16)-.001
   levelSurface.position.y=y
   levelSurface.scale.setScalar(radius)
  }
  fillCup(0);parts.surface=levelSurface
  const lift=updates.coffee
  updates.coffee=(t,e)=>{lift(t,e);fillCup(service(t).fill)}
 }
 const cast=inhabitants(home,!!get('Level 1'))
 let current='',frames=[],cleanup=[],G=new T.SphereGeometry(1,10,7)
 function effects(parent){
  const fx=group(parent,0,0,0);fx.userData.effect=true
  cleanup.push(()=>{fx.removeFromParent();fx.traverse(o=>{if(o.isMesh){o.material.dispose();if(o.geometry!==G)o.geometry.dispose()}if(o.isLight)o.dispose()})});return fx
 }
 function shape(f,c,x,y,z,a,b=a,d=a,geo=G){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:T.DoubleSide}))
  f.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m
 }
 function light(parent,x,y,z,power){
  const l=new T.PointLight(0xffa143,0,3.54,1.62);parent.add(l);l.position.set(x,y,z)
  frames.push((t,e)=>l.intensity=power*e*(.95+.034*Math.cos(9*t)+.024*Math.sin(16*t)))
 }
 function steam(f,x,y,z,start){
  for(let i=0;i<9;i++){
   let p=shape(f,0xfffcf4,x,y,z,.04)
   frames.push((t,e)=>{let r=(i/9+t*.685)%1
    p.position.set(x+.047*Math.sin(t*3+i*.72)+.076*r,y+.553*r,z+.027*Math.cos(i+t))
    p.scale.setScalar(.024+.069*r);p.material.opacity=.31*e*Math.sin(pi*r)*smooth((t-start)*2)})
  }
 }
 function flames(f,x,y,z,s,delay=0){
  let g=shape(f,0xffab35,x,y,z,.081*s,.118*s,.077*s),v=shape(f,0xffef99,x,y,z+.012*s,.022*s,.059*s,.025*s)
  frames.push((t,e)=>{let h=e*smooth((t-delay)*3)
   g.material.opacity=.32*h;v.material.opacity=h;v.scale.y=s*h*(.063+.012*Math.sin(18*t+x*12))
   v.rotation.z=.13*Math.sin(t*12+z)})
 }
 function build(id){
  if(id==='fire'){
   let f=effects(get('Fireplace'))
   light(f,0,.649,.92,1.48)
   for(let i=0;i<12;i++){
    let x=(i-5.5)*.047
    let m=shape(f,i%2?0xff8030:0xffbb39,x,.356,.601,.049,.097,.044)
    let ember=shape(f,0xff5924,x,.242,.653,.03,.021,.029)
    frames.push((t,e)=>{let k=e*(.061+.106*(.5+.5*Math.sin(i*3+t*12))+.063*Math.cos(x*5))
     m.scale.y=k;m.position.y=.303+k*.63;m.rotation.z=.21*Math.sin(t*9+i);m.material.opacity=.88*e;ember.material.opacity=e*(.74+.24*Math.cos(i+t*8))})
   }
  }
  if(id==='cook')steam(effects(get('Blue enamel kettle')),-.241,.218,0,.38)
  if(id==='lamp'){
   const f=effects(get('Paraffin lamp'));light(f,0,1.381,.172,2.455);flames(f,0,1.513,.051,1.21,.102)
  }
  if(id==='hens'){
   let f=effects(get('Hens'))
   for(let j=0;j<18;j++){
    let i=j%2,q=shape(f,0xf5c267,(i?-2.423:-2.513)+.153*Math.cos(j*2.39),.045,(i?2.379:2.368)+.124*Math.sin(j*2.39),.019,.011,.014)
    frames.push((t,e)=>{let u=clamp((t-.56-j*.013)*2.65);q.position.x=-2.03+u*(-.447+.15*Math.cos(j*2.39));q.position.y=.041+.409*(1-u*u);q.visible=u>0&&t<1.83+j*.21})
   }
   for(let h of get('Hens').children.filter(o=>o.name==='Hen')){
    let wing=effects(h)
    for(let s of [-1,1]){
     let m=shape(wing,0xf6deb2,-.038,.041,s*.082,.116,.067,.039)
     frames.push((t,e)=>{let flap=Math.max(0,Math.sin((t-2)*5.8))*(t>2&&t<2.58?1:0)
      m.material.opacity=e;m.rotation.x=s*flap;m.position.z=s*(.084+.089*flap);m.position.y=.04+flap*.091})
    }
   }
  }
  if(id==='coffee'){
   const f=effects(get('Level 0')),stream=shape(f,0x69391e,0,0,0,.006,1,.006,new T.CylinderGeometry(.76,1,1,9))
   stream.name='Pour'
   const lip=V(),bottom=V()
   function resetPour(){
    stream.visible=false;stream.scale.setScalar(0)
    stream.position.set(0,0,0);stream.quaternion.identity()
   }
   cleanup.push(resetPour)
   frames.push(t=>{
    const {flow}=service(t)
    if(!(flow>0))return resetPour()
    // Both endpoints in the effect parent's frame, including inherited transforms.
    f.worldToLocal(parts.pitcher.localToWorld(lip.set(-.067,.278,0)))
    f.worldToLocal(parts.surface.getWorldPosition(bottom))
    stream.visible=true;stream.position.lerpVectors(lip,bottom,.5)
    stream.scale.set(.006*flow,lip.distanceTo(bottom),.006*flow)
    stream.quaternion.setFromUnitVectors(V(0,1,0),lip.sub(bottom).normalize())
   })
   for(let i=0;i<3;i++){
    const geo=new T.PlaneGeometry(1,1,1,14),m=shape(f,0xfff6e8,-2.245+i*.017-.017,.972,-.087,.012,.203,.012,geo)
    const a=geo.attributes.position
    frames.push(t=>{
     const h=ease((t-2.56)/1.42)*ease((6-t)/.83)
     m.material.opacity=.068*h;m.visible=h>0
     for(let k=0;k<a.count;k++){
      const v=a.getY(k)+.5
      a.setX(k,(k%2-.5)*Math.sin(pi*v)+v*1.65*Math.sin(6*v-2.8*t+i*2))
     }
     a.needsUpdate=true
    })
   }
  }
  if(id==='evening'){
   let f=effects(get('Chandelier')),g=effects(get('Level 0'))
   for(let i=0;i<8;i++)flames(f,.454*Math.cos(i*pi/4),2.654,-.454*Math.sin(i*pi/4),1.08,i*.287)
   for(let x of [1.667,2.658])flames(g,x,1.436,.386,1.48,.35)
   light(g,2.12,1.592,.39,1.83);light(f,0,2.142,0,3.01)
   let lamps=get('Lighting').children
   frames.push((t,e)=>lamps.forEach(l=>l.intensity=2.35+e*.845))
   cleanup.push(()=>lamps.forEach(l=>l.intensity=2.35))
  }
 }
 function stop(){
  updates[current]?.(0,0);cast.forEach(a=>a.tick(0,0,0));cleanup.forEach(fn=>fn());cleanup=[];frames=[];current=''
 }
 function sample(t){
  if(!current)return false
  let end=lengths[current]
  if(t>=end){stop();return false}
  let e=smooth(t/(['evening','lamp'].includes(current)?1.636:.32))*smooth((end-t)/.55)
  updates[current]?.(t,e);frames.forEach(fn=>fn(t,e));cast.find(a=>a.id===current)?.tick(t,e,0);return true
 }
 return {spots,cast,idle(time){cast.forEach((a,i)=>{if(current!==a.id)a.tick(0,0,time*1.65+i*2)})},start(id){stop();current=id;build(id);sample(0)},sample,stop,get id(){return current}}
}
