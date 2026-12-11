import * as T from '../vendor/three/three.module.js';

function doorHalf(sign,r,spring){
  const half=new T.Shape();
  half.moveTo(0,0);half.lineTo(r,0);half.lineTo(r,spring);
  half.absarc(0,spring,r,0,Math.PI/2,false);half.closePath();
  const geometry=new T.ExtrudeGeometry(half,{depth:.014,bevelEnabled:false,curveSegments:18});
  if(sign<0)geometry.rotateY(Math.PI).translate(0,0,.014);
  return geometry;
}

export function createEntrance(cathedral){
  const westwork=cathedral.getObjectByName('Westwork and main portal');
  const doorway=westwork.getObjectByName('Recessed doorway');
  const original=doorway.children.find(node=>node.geometry?.type==='ExtrudeGeometry'&&node.position.z===-.074);
  const hardware=doorway.children.filter(node=>node.geometry?.type==='BoxGeometry'&&node.position.z<0);
  const r=original.geometry.parameters.shapes.curves[0].v2.x;
  const spring=original.geometry.parameters.shapes.curves[2].aY;
  const hinges=[-1,1].map(side=>{
    const hinge=new T.Group();
    hinge.name=side<0?'Left portal leaf':'Right portal leaf';
    hinge.position.set(side*r,0,original.position.z);
    const panel=new T.Mesh(doorHalf(side,r,spring),original.material);
    panel.position.x=-side*r;
    panel.castShadow=true;panel.receiveShadow=true;hinge.add(panel);
    for(const detail of hardware){
      if(detail.position.x===0&&side<0)continue;
      if(detail.position.x!==0&&Math.sign(detail.position.x)!==side)continue;
      const copy=detail.clone();
      copy.position.sub(hinge.position);
      hinge.add(copy);
    }
    hinge.visible=false;
    doorway.add(hinge);
    return hinge;
  });
  const portal=new T.Mesh(original.geometry,new T.MeshBasicMaterial({
    color:'#ffc06a',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  }));
  portal.name='Light beyond the west entrance';
  portal.position.z=-.055;portal.visible=false;doorway.add(portal);
  const glow=new T.PointLight('#ffbb55',0,2.4,1.8);
  glow.position.set(0,.64,.38);doorway.add(glow);
  const hitObjects=[original,...hardware];
  function update(awakened,progress,time){
    const opened=progress>0;
    original.visible=!opened;
    for(const node of hardware)node.visible=!opened;
    for(const [i,hinge] of hinges.entries()){
      hinge.visible=opened;
      hinge.rotation.y=(i===0?-1:1)*progress*1.25;
    }
    glow.intensity=awakened?.46+Math.sin(time*2.7)*.10+progress*3.1:0;
    portal.visible=opened;
    portal.material.opacity=progress*.97;
  }
  return {update,hitObjects,doorway};
}
