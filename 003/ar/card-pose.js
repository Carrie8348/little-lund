const radians=Math.PI/180;
const minimumPitch=18*radians;
const facadeClearance=24*radians;

export function cardPitch(eye){
  // The target stays in MindAR's XY plane. Keep yaw and roll locked to the card.
  const sightAngle=Math.atan2(-eye.y,Math.max(1e-6,eye.z));
  return Math.min(Math.PI/2,Math.max(minimumPitch,sightAngle+facadeClearance));
}

export function approachCardPitch(current,target,dt){
  return current+(target-current)*(1-Math.exp(-dt*9));
}

export function cardClearance(pitch,scale,base){
  // The back underside is the lowest corner along the card's outward normal.
  const underside=base.y*Math.sin(pitch)+base.z*Math.cos(pitch);
  return .003-scale*underside;
}
