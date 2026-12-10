const clamp = (x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export function awakening(model,panes,{onStage,clippingPlanes}){
  let stage,elapsed=0,awake=0;
  const lightUpEnd=panes.reduce((end,{order})=>Math.max(end,order*1.50+.65),0);
  const setStage=name=>{stage=name;onStage(name);};
  function replay(reduced=false){
    elapsed=awake=0;
    for(const {material} of panes)material.emissiveIntensity=0;
    model.visible=reduced;
    model.position.y=0;model.scale.setScalar(1);
    clippingPlanes.length=0;
    setStage(reduced?'sleeping':'discovery');
  }
  function wake(){
    if(stage==='sleeping'){setStage('awake');return true;}
    return false;
  }
  function update(dt,reduced,plane){
    elapsed+=dt;
    if(stage==='discovery'&&elapsed>=.75){model.visible=true;clippingPlanes.push(plane);setStage('emergence');}
    if(stage==='emergence'){
      const p=clamp((elapsed-.75)/1.62);
      model.position.y=-4.85*Math.pow(1-p,3)+.19*Math.sin(Math.PI*p)*Math.sin(Math.PI*p)*p;
      model.scale.setScalar(.955+.045*p);
      if(p===1){clippingPlanes.length=0;setStage('sleeping');}
    }
    if(stage==='awake'){
      awake=reduced?3:Math.min(3,awake+dt);
      for(const {material,order} of panes)material.emissiveIntensity=1.48*clamp((awake-order*1.50)/.65);
    }
    return {stage,awake};
  }
  return {replay,wake,update,get stage(){return stage;},get lightsReady(){return stage==='awake'&&awake>=lightUpEnd;}};
}
