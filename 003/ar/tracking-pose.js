import {Vector3,Quaternion} from '../vendor/three/three.module.js';

export const trackingGraceMs=240;

export function createTrackingPose(display){
  const position=new Vector3(), rotation=new Quaternion(), scale=new Vector3();
  let lastSeen=-Infinity, initialized=false;
  const weight=(dt,frequency)=>1-Math.exp(-dt*frequency);
  function visible(now){return now-lastSeen<=trackingGraceMs;}
  function sample(matrix,now){
    matrix.decompose(position,rotation,scale);
    if(!initialized||!visible(now)){
      display.position.copy(position);
      display.quaternion.copy(rotation);
      display.scale.copy(scale);
      initialized=true;
    }else{
      const dt=Math.max(.001,Math.min(.065,(now-lastSeen)/1000));
      const size=Math.max(1e-6,display.scale.x);
      const motion=display.position.distanceTo(position)/size;
      const turn=display.quaternion.angleTo(rotation);
      const zoom=display.scale.distanceTo(scale)/size;
      display.position.lerp(position,weight(dt,9+Math.min(30,motion*110)));
      display.quaternion.slerp(rotation,weight(dt,9+Math.min(30,turn*110)));
      display.scale.lerp(scale,weight(dt,8+Math.min(25,zoom*100)));
    }
    lastSeen=now;
  }
  return {sample,visible};
}
