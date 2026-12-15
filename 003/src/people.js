import {desk,service,ease} from './sequence.js';
import * as T from '../vendor/three/three.module.js';
import {score} from './sound.js';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,up=V(0,1,0),sin=Math.sin,cos=Math.cos
const sphere=new T.SphereGeometry(1,12,9),cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
// Bake all ornaments of a rigid part into a single vertex-colour mesh.
function part(parent,x=0,y=0,z=0){
 const a=group(parent,x,y,z),pos=[],norm=[],col=[],idx=[]
 function add(c,g,x,y,z,w=1,h=1,d=1,rz=0){
  const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,0,1),rz),V(w,h,d)),n=new T.Matrix3().getNormalMatrix(m),b=pos.length/3,color=new T.Color(c),v=V()
  for(let i=0;i<g.attributes.position.count;i++){
   pos.push(...v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m).toArray());norm.push(...v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize().toArray());col.push(color.r,color.g,color.b)
  }
  for(const k of g.index.array)idx.push(k+b)
 }
 a.o=(c,x,y,z,w,h=w,d=w,r=0)=>add(c,sphere,x,y,z,w,h,d,r)
 a.band=(c,y,h,b,t,d=1,z=0,arc=2*pi)=>add(c,new T.CylinderGeometry(t,b,h,24,1,arc<6,-arc/2,arc),0,y,z,1,1,d)
 a.surface=(c,g)=>add(c,g,0,0,0)
 a.finish=()=>{delete a.surface;const g=new T.BufferGeometry();for(let [k,v] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(idx);let m=new T.Mesh(g,cloth);a.add(m);delete a.o;delete a.band;delete a.finish;return a}
 return a
}
export function inhabitants(home,town){
 const find=n=>home.root.getObjectByName(n),level=find('Level 0'),upper=find('Level 1'),people=[]
 function person(p,id,x,z,yaw,seat,s,c,hair){
  const child=id==='hens',man=id==='book',spin=id==='spin',piano=id==='piano',cook=id==='cook',dress=!child&&!man
  const root=group(p,x,0,z);root.name='Figure '+id;root.rotation.y=yaw;root.scale.setScalar(s)
  if(child)root.position.y=.01
  if(child)root.scale.set(.49/1.23,.49/.81,.49)
  const skin=spin?0xc68a67:town?0xe7b490:0xd9a17c,white=0xf5e7cc,ink=0x332732,trim=town?0xd4a15b:0xc2b59b,shoe=0x49332b
  let hip=seat?seat/s+.084:.848
  const base=part(root),body=part(root,0,hip,0),head=part(body,0,.638,.012)
  if(spin){
   base.band(0x875537,.41,.06,.192,.192)
   for(let j of [-1,1])for(let k of [-1,1])base.o(0x69402c,j*.106,.203,k*.096,.027,.206,.027)
  }
  for(let j of [-1,1]){
   const pant=man?0x4c4946:0x594837
   if(seat)base.o(dress?c:pant,j*.101,hip,.168,.093,.083,.256)
   if(!spin||j!==1){
    const zz=seat?.362:.016
    base.o(pant,j*.104,seat?hip/2:.435,zz,.07,seat?hip/2:.423,.078)
    base.o(shoe,j*.104,.055,zz+.05,.073,.055,.139)
   }
  }
  let foot
  if(spin){foot=part(root,.112,.113,.453);foot.o(shoe,0,.043,0,.065,.044,.116);foot.o(ink,0,.214,-.036,.063,.193,.069);foot.finish()}
  if(dress){
   let bottom=seat?.134:.065,top=hip+.104,rad=seat?.251:town?.327:.219
   base.band(c,(bottom+top)/2,top-bottom,rad,.146,seat?.54:.87,seat?.296:0)
   if(seat)base.o(c,0,hip+.007,.163,.213,.108,.279)
   for(let y of [bottom+.028,bottom+.053])base.band(town?trim:ink,y,.009,rad-(y-bottom)*.134,rad-(y-bottom)*.134,seat?.55:.88,seat?.297:0)
   if(!town){
    base.band(0xcbbba1,(bottom+top)/2+.044,top-bottom-.088,rad,.151,seat?.56:.905,seat?.302:0,1.66)
    if(seat)base.o(0xcbbba1,0,hip+.072,.215,.157,.052,.23)
   }
  }
  base.finish()
  body.band(c,.153,.283,.159,.128,.81);body.band(c,.367,.209,.128,.202,.73)
  body.band(ink,.281,.036,.14,.14,.83)
  body.o(skin,0,.512,0,.061,.092,.063)
  body.band(white,.476,.046,.16,.078,.82)
  for(let j of [-1,1]){
   body.o(c,j*.156,.427,0,.071,.082,.083)
   if(man)body.o(0x514b49,j*.063,.383,.119,.039,.127,.013,-j*.42)
   if(!town&&!child)body.o(0xb9a98c,j*.085,.374,.112,.021,.107,.017,j*.19)
  }
  for(let i=0;i<4;i++)body.o(trim,0,.312+i*.041,.109+i*.01,.01)
  if(town){body.o(man?0x772f29:trim,0,.46,.126,.046,.024,.021);body.o(white,0,.46,.143,.012)}
  body.finish()
  head.o(skin,0,0,0,.116,.148,.119);head.o(skin,0,-.045,.027,.097,.097,.097)
  head.o(skin,0,-.02,.12,.016,.027,.019)
  head.o(0x964f42,0,-.066,.121,.023,.005,.004)
  for(let j of [-1,1]){
   head.o(skin,j*.111,-.02,0,.019,.032,.019)
   head.o(0xbe775e,j*.062,-.037,.101,.023,.011,.006)
   head.o(0x392920,j*.044,.003,.113,.01,.012,.007)
   head.o(white,j*.044-.003,.007,.119,.003)
   head.o(hair,j*.046,.028,.112,.023,.005,.005,-j*.14)
   head.o(hair,j*.095,.046,-.016,.031,.087,.089)
   if(man)head.o(hair,j*.102,-.019,.051,.014,.055,.026)
   if(!man&&!child)head.o(hair,j*.057,.091,.058,.068,.039,.064,j*.54)
  }
  head.o(hair,0,.029,-.05,.126,.134,.109)
  if(piano||id==='coffee'){
   // Continuous crown under the temple rolls. Merge the relief into the head mesh.
   const cap=new T.SphereGeometry(1,40,14,0,2*Math.PI,0,1.22)
   cap.scale(.126,.15,.126).translate(0,.018,-.002)
   const pos=cap.attributes.position
   const groove=x=>.003*Math.exp(-x*x/.00009)
   for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-groove(pos.getX(i)))
   cap.computeVertexNormals()
   head.surface(hair,cap)
   function sweep(side,start,radius,color){
    const path=[]
    for(let i=0;i<=16;i++){
     const t=i/16,u=side*(.045+1.09*t),v=side?start-.85*t*t:.11+1.095*t
     const x=.126*Math.sin(u)
     path.push(V(x,.018+.15*Math.cos(u)*Math.cos(v)-groove(x),-.002+.126*Math.cos(u)*Math.sin(v)))
    }
    head.surface(color,new T.TubeGeometry(new T.CatmullRomCurve3(path),16,radius,6,false))
   }
   sweep(0,0,.00155,new T.Color(hair).lerp(new T.Color(skin),.18))
   for(const side of [-1,1])for(let i=0;i<6;i++)
    sweep(side,.18+.184*i,.0024,new T.Color(hair).multiplyScalar(i%2?1.19:1.08))
  }
  if(dress)head.o(hair,0,-.03,-.148,.082,.067,.068)
  if(spin||cook){
   const cap=spin?0x795048:0xddd2bb
   head.o(cap,0,.073,-.032,.137,.108,.143)
   for(let j of [-1,1])head.o(cap,j*.114,.001,-.059,.028,.121,.087,j*.16)
   head.o(cap,0,-.07,-.168,.062,.047,.05)
  }
  if(child){head.o(0x655346,0,.103,0,.153,.073,.152);head.o(shoe,0,.069,.101,.129,.017,.089)}
  head.finish()
  const arms=[-1,1].map(j=>{
   let upperArm=part(root),lower=part(root),hand=part(root)
   upperArm.o(c,0,.5,0,.063,.61,.067);upperArm.finish()
   lower.band(c,.48,.99,.058,.042);lower.band(white,.94,.13,.046,.044);lower.finish()
   hand.o(skin,0,0,0,.041,.031,.066);hand.o(skin,-j*.034,.007,.018,.018,.019,.036)
   for(let i=0;i<4;i++)hand.o(skin,(i-1.5)*.016,0,.054,.009,.015,.029-i*.002)
   if(cook&&j===-1){hand.o(0x895830,0,-.086,0,.012,.174,.012);hand.o(0x895830,0,-.182,0,.031,.054,.016)}
   if(man&&j===-1){
    hand.o(0x5c311e,0,.016,0,.005,.093,.005,.43)
    hand.o(0x423e38,.034,-.058,0,.003,.012,.003,.43)
   }
   hand.finish()
   function bone(a,b,m){let d=b.clone().sub(a);m.position.copy(a);m.scale.y=d.length();m.quaternion.setFromUnitVectors(up,d.normalize())}
   return (t,e,phase)=>{
    const sh=V(j*.176,.425,0).applyQuaternion(body.quaternion).add(body.position)
    let w=V(j*.176,hip+.172,.279),wave=sin(3*pi*t)
    if(piano){
     let n=e?Math.floor(t/.165):-1,k=score[n]?.[1],idx=[59,60,62,64,65,67,69,71,72,74,76,77].indexOf(k)
     let active=(j>0?k<66:k>=66)&&idx>=0
     w.set(active?(.009-(idx-1)*.031)/s:j*.147-.094,.858/s-(active?.029*sin(pi*(t/.165-n))**.55:0),.516/s)
    }
    if(spin)w.set(j*.126-.232+e*.046*wave,.881+e*.035*cos(3*pi*t),.41-j*.085+e*.034*wave)
    if(child)w.set(j*.135+e*(j>0?-.22:.02),.984-(j>0?.19:.09)*phase,.228+(j>0?.32:.034)*phase)
    if(cook)w.set(j*.141+.057*e*sin(t*5),j<0?1.121+.03*e*cos(t*4):.969,j<0?.589+e*.045*cos(t*5):.472)
    if(man){
     const state=desk(t)
     if(j>0){
      const rest=V(3.718,.84,-1.642)
      const finger=state.page.clone().add(V(-.016,.028,.064))
      const palm=rest.lerp(finger,state.reach)
      palm.y+=.065*sin(pi*state.reach)
      w.copy(root.worldToLocal(p.localToWorld(palm)))
     }else{
      const nib=V(.034+.012*sin(.43),-.058-.012*cos(.43),0)
      w.copy(root.worldToLocal(p.localToWorld(state.tip))).sub(nib)
      hand.name='Writing hand'
     }
    }
    if(id==='coffee'){
     let {grip,q,tilt}=service(t)
     if(j<0){
      const target=home.parts.pitcher.localToWorld(V(.161,.16,0))
      w.set(-.157,1.005,.217).lerp(root.worldToLocal(target),grip)
      w.y+=.08*sin(pi*grip)
      hand.quaternion.copy(root.quaternion).invert().multiply(q).multiply(new T.Quaternion().setFromAxisAngle(up,-pi/2))
      hand.quaternion.slerp(new T.Quaternion(),1-grip)
      hand.name='Handle grip'
     }else w.set(.195,.994+.032*tilt,.178)
    }
    const d=w.clone().sub(sh),bend=V(j*.49,-1,-.38);bend.addScaledVector(d,-bend.dot(d)/d.lengthSq()).normalize()
    const elbow=sh.clone().lerp(w,.51).addScaledVector(bend,Math.sqrt(Math.max(.004,.31**2-d.lengthSq()/4)))
    bone(sh,elbow,upperArm);bone(elbow,w,lower);hand.position.copy(w)
   }
  })
  root.traverse(m=>m.userData.action=id)
  const tick=(t,e,i)=>{
   if(!e)t=0
   let phase=child?e*Math.exp(-((t-.68)**2)*4):0
   body.rotation.x=(seat?.105:.042)+.022*e*sin(t*3)+phase*.46+.009*sin(i)
   head.rotation.x=(man?.35:.18)+.035*sin(i)+.055*e*cos(3*t)
   head.rotation.y=.059*sin(i*.7)+e*.084*sin(t*2)
   if(man){let d=desk(t);head.rotation.y=.31-.23*d.turn-.49*d.look+.022*sin(i);head.rotation.x=.545+.092*d.look-.094*sin(pi*d.turn)+.018*cos(i);body.rotation.x=.156+.075*d.look+.009*sin(i)}
   if(id==='coffee'){let d=service(t);body.rotation.x=.055+.261*d.grip-.138*d.tilt;head.rotation.x=.29+.13*d.grip;head.rotation.y=.21*d.tilt}
   if(foot)foot.position.y=.113+.021*e*sin(t*3*pi)
   arms.forEach(fn=>fn(t,e,phase))
  }
  people.push({id,root,tick});tick(0,0,0)
 }
 if(!town){
  person(find('Spinning wheel'),'spin',-.198,.722,pi,.44,1,0x405463,0x59463b)
  person(level,'cook',-1.441,-.041,-1.94,0,.976,0x744138,0x603e24)
  person(find('Hens'),'hens',-1.738,2.273,-1.43,0,1,0x586952,0x915932)
 }else{
  person(upper,'book',3.944,-1.311,2.918,.465,1.05,0x302f38,0x51443b)
  person(find('Piano'),'piano',.009,.917,pi,.546,.936,0x40687b,0x603923)
  person(level,'coffee',-1.794,-.324,-1.574,0,1,0x763449,0x392b24)
 }
 return people
}
