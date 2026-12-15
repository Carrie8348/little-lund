import * as T from '../vendor/three/three.module.js';
export function framing(index,p,aspect){
 const target=new T.Vector3(0,index?2.16-.37*p:1.26-.47*p,0)
 const direction=new T.Vector3(.213*(1-p)+.018,index?.28-.128*p:.298-.032*p,1).normalize()
 const distance=Math.max(index?16.65-3.65*p:14.25-3.43*p, (index?21.6:19.8)/aspect+3.45)
 return {target,direction,distance}
}
