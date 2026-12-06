import * as T from '../vendor/three/three.module.js';
import {box, clay, mesh, batch, random} from './art.js';

export function buildLibrary(parent){
  const group=new T.Group(); parent.add(group);
  const brick=clay('#a44c37'), trim=clay('#743a2a'), stone=clay('#d7b58b');
  const roof=clay('#644139'), wood=clay('#502d25'), metal=clay('#373329');
  const snow=clay('#e9f4ff'), panes=[], roofSnow=new T.Group();group.add(roofSnow);
  const rng=random(33), bricks=[], facades=[];
  const arch=(w,h)=>{
    const shape=new T.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h*.65);
    shape.quadraticCurveTo(w/2,h*.86,0,h);shape.quadraticCurveTo(-w/2,h*.86,-w/2,h*.65);
    shape.closePath();return new T.ShapeGeometry(shape);
  };
  const arches=new Map();
  function opening(face,x,y,w,h,door=false){
    for(const [suffix,ws,hs,mat,depth] of [
      ['frame',w+.11,h+.09,stone,.022],['glass',w,h,door?wood:new T.MeshStandardMaterial({color:'#3c3536',emissive:'#ff9c32',emissiveIntensity:0,roughness:.55}),.039]
    ]){
      const key=[ws,hs].join('/');
      if(!arches.has(key))arches.set(key,arch(ws,hs));
      const part=mesh(face,arches.get(key),mat,x,y,depth);
      if(suffix==='glass'&&!door)panes.push({material:mat,point:part, order:0});
    }
    box(face,trim,.04,h*.75,.032,x,y+h*.38,.065,.012);
    box(face,trim,w,.034,.035,x,y+h*.43,.065,.01);
    box(face,stone,w+.18,.075,.16,x,y-.02,.055);
    if(door)for(const d of [-1,1])mesh(face,new T.SphereGeometry(.026,8,6),stone,x+d*.09,y+.42,.09);
  }
  function block(x,w,h,depth,z,stepped){
    box(group,brick,w,h,depth,x,h/2,z);
    box(group,stone,w+.08,.16,depth+.07,x,.13,z);
    box(group,trim,w+.12,.13,depth+.14,x,h-.1,z);
    const roofShape=new T.Shape();
    roofShape.moveTo(-w/2-.08,h-.02);roofShape.lineTo(w/2+.08,h-.02);roofShape.lineTo(0,h+.84);roofShape.closePath();
    const roofGeo=new T.ExtrudeGeometry(roofShape,{depth:depth+.1,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:2});
    mesh(group,roofGeo,roof,x,0,z-depth/2-.05);
    if(stepped){
      for(let i=0;i<5;i++){
        const stepWidth=w+.02-i*w*.169, y=h+.13+i*.235;
        box(group,brick,stepWidth,.26,.24,x,y,z+depth/2+.01);
        box(group,trim,stepWidth+.035,.04,.27,x,y+.123,z+depth/2+.02,.014);
        box(roofSnow,snow,stepWidth+.065,.06,.29,x,y+.159,z+depth/2+.02,.027);
      }
    }
    for(const sign of [-1,1]){
      const angle=Math.atan2(.82,w/2+.08);
      box(roofSnow,snow,Math.hypot(w/2+.08,.82),.065,depth+.15,x+sign*w/4,h+.44,z).rotation.z=-sign*angle;
    }
    const surfaces=[[x,z+depth/2,w,0],[x,z-depth/2,w,Math.PI]];
    if(x<0)surfaces.push([x-w/2,z,depth,-Math.PI/2]);
    if(x>0)surfaces.push([x+w/2,z,depth,Math.PI/2]);
    for(const [fx,fz,span,angle] of surfaces){
      const face=new T.Group();face.position.set(fx,0,fz);face.rotation.y=angle;group.add(face);
      const front=angle===0;
      facades.push({face,span,h,front,central:x===0&&front});
      const cols=span>2.5?3:2;
      for(let col=0;col<cols;col++){
        const xx=(col-(cols-1)/2)*span/(cols+.25);
        if(front&&x===0&&col===1){
          opening(face,xx,.57,.87,1.16,true);
          opening(face,xx,2.01,.70,1.21);
          continue;
        }
        opening(face,xx,.57,.49,.79);
        opening(face,xx,h-1.42,.51,1.02);
      }
      box(face,stone,span,.075,.10,0,h-1.57,.013);
      box(face,stone,span,.045,.086,0,h-1.68,.016);
      if(front&&stepped){
        const gableFace=new T.Group();
        gableFace.position.z=.142;
        face.add(gableFace);
        opening(gableFace,0,h+.16,.32,.49);
      }
      for(let row=0;row<Math.floor(h/.148);row++)for(let col=0;col<Math.floor(span/.29)-1;col++){
        const lx=-span/2+.24+col*.29+(row%2)*.13;
        const p=face.localToWorld(new T.Vector3(lx,.22+row*.148,.008));
        bricks.push({x:p.x,y:p.y,z:p.z,ry:angle,color:['#b15a42','#a84e38','#9b4734','#ad523b'][Math.floor(rng()*4)]});
      }
    }
  }
  block(-3.03,2.94,2.6,3,-.25,true);
  block(3.03,2.94,2.6,3,-.25,true);
  block(0,3.18,3.54,3.45,.02,true);
  box(group,stone,1.55,.14,.62,0,1.91,1.94);
  box(group,stone,1.58,.075,.08,0,2.24,2.22);
  for(let i=0;i<9;i++)box(group,stone,.055,.27,.055,(i-4)*.18,2.085,2.22);
  for(let i=0;i<5;i++)box(group,stone,2.05-i*.09,.112,.26,0,.056+i*.112,2.91-i*.246);
  box(group,stone,1.72,.56,.27,0,.28,1.82);
  for(const x of [-1.17,1.17]){
    box(group,stone,.23,.55,1.13,x,.285,2.44);
    box(group,metal,.062,.64,.062,x,.87,2.29);
    box(group,stone,.18,.21,.17,x,1.28,2.29);
    box(group,metal,.23,.065,.21,x,1.41,2.29);
  }
  batch(group,new T.BoxGeometry(.257,.127,.013),clay('#ffffff'),bricks);
  panes.forEach(({point},i)=>{panes[i].order=Math.min(.99,point.getWorldPosition(new T.Vector3()).length()/7+i%3*.045);});
  return {group,panes,roofSnow,facades};
}
