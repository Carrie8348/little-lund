import * as T from '../vendor/three/three.module.js';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
export const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export function desk(t){
 const turn=ease((t-2.55)/.86),a=pi*turn,reach=ease((t-2.12)/.43)-ease((t-3.41)/.57)
 const look=ease((t-4.33)/.62)-ease((t-7.57)/.76)
 const strokes=Array.from({length:5},(_,i)=>Math.min(1,Math.max(0,(t-5.22-.45*i)/.31)))
 const cursor=Math.max(0,Math.min(4,Math.floor((t-5.22)/.45))),u=strokes[cursor],gap=ease((t-5.53-.45*cursor)/.14)
 const ink=(i,v)=>V(4.244-i*.03-.024*v,.782,-1.78+.007*Math.sin(v*pi*4)+.003*Math.sin(v*7*pi))
 const tip=ink(cursor,u)
 if(cursor<4){tip.lerp(ink(cursor+1,0),gap);tip.y+=.012*Math.sin(pi*gap)}
 tip.y+=.057*(1-ease((t-4.82)/.4)+ease((t-7.33)/.31))
 tip.z+=.092*(1-look)
 return {strokes,ink,tip,look,turn,reach,page:V(3.842-.112*Math.cos(a),.789+.112*Math.sin(a),-1.731)}
}
export function service(t){
 const grip=ease((t-.05)/.71)-ease((t-5.24)/.7)
 const lift=ease((t-.8)/.76)-ease((t-4.51)/.71)
 const move=ease((t-1.04)/.92)-ease((t-4.14)/.78)
 const tilt=ease((t-1.94)/.76)-ease((t-3.76)/.72)
 const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI*.5*move).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.967*tilt))
 const rim=V(-.067,.278,0).applyQuaternion(q)
 const pos=V(-2.505+.26*move,.715+.267*lift,-.342+(.255-rim.z)*move)
 return {grip,tilt,q,pos,lip:rim.add(pos),flow:ease((t-2.36)/.12)-ease((t-4.01)/.11),fill:ease((t-2.36)/1.77)}
}
