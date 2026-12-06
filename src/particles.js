import * as T from '../vendor/three/three.module.js';
import {leafGeometry} from './ivy.js';
import {random} from './art.js';

export function particles(root){
  const count=12,rng=random(307);
  const seeds=Array.from({length:count},()=>[rng(),rng(),rng(),rng()]);
  const data=new Float32Array(count*3),geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(16,16,1,16,16,15);
  fade.addColorStop(0,'#fff');fade.addColorStop(.55,'#ffffffcd');fade.addColorStop(1,'#ffffff00');
  ctx.fillStyle=fade;ctx.fillRect(0,0,32,32);
  const material=new T.PointsMaterial({map:new T.CanvasTexture(canvas),size:.10,transparent:true,depthWrite:false,alphaTest:.02});
  const cloud=new T.Points(geometry,material);cloud.frustumCulled=false;root.add(cloud);
  cloud.name='Discovery sparks';

  const effects={
    spring:makeFall('Spring petals',petalGeometry(),52,['#f39ab3','#ffc4d4','#fff7ef'],.145,.43),
    autumn:makeFall('Autumn leaves',leafGeometry(),58,['#ae3227','#ce4d2d','#e1792c','#e7a033'],.186,.57),
    winter:makeFall('Snowfall',new T.IcosahedronGeometry(1,0),126,['#f7fcff','#edf7ff','#fff'],.057,.51)
  };
  function makeFall(name,shape,total,palette,size,speed){
    // Pale flakes remain legible on the light squares of the checkerboard.
    const snowy=name==='Snowfall';
    const ink=new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false});
    const flakes=new T.InstancedMesh(shape,ink,total);
    flakes.name=name;flakes.frustumCulled=false;flakes.visible=false;
    const dummy=new T.Object3D();
    const seeds=Array.from({length:total},(_,i)=>{
      const color=new T.Color(palette[i%palette.length]);
      if(snowy&&i%3===0)color.set('#acbed4');
      flakes.setColorAt(i,color);
      return {x:(rng()-.5)*9.7,y:rng(),z:i%4===0?-2.65+rng()*.75:2.08+rng()*1.34,
        phase:rng()*Math.PI*2,scale:size*(.65+rng()*.68),rate:speed*(.71+rng()*.64)};
    });
    flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(flakes);
    return {flakes,update(t){
      for(const [i,p] of seeds.entries()){
        const travel=p.y-t*p.rate/5.65, loop=travel-Math.floor(travel);
        const fade=Math.min(1,loop*24,(1-loop)*18);
        const phase=t*(snowy?1.12:1.55)+p.phase;
        dummy.position.set(p.x+Math.sin(phase)*.56,.075+5.65*loop,p.z+Math.cos(phase*.75)*.32);
        dummy.rotation.set(phase*.77,phase*.57,phase*(i%2===0?.81:-.71));
        dummy.scale.setScalar(p.scale*fade);
        dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix);
      }
      flakes.instanceMatrix.needsUpdate=true;
    }};
  }

  return function update(t,season,discovery,awake,motion){
    cloud.visible=discovery&&motion;
    if(cloud.visible){
      material.color.set('#f8bd5b');material.size=.13;material.opacity=.74;
      for(let i=0;i<count;i++){
        const [x,y,z,phase]=seeds[i],flow=t*.23+phase*6;
        data[i*3]=(x-.5)*5+Math.sin(flow)*.48;
        data[i*3+1]=.12+y*.46+Math.sin(flow*2)*.08;
        data[i*3+2]=(z-.5)*5.9+Math.cos(flow)*.30;
      }
      geometry.attributes.position.needsUpdate=true;
    }
    for(const [name,effect] of Object.entries(effects)){
      effect.flakes.visible=motion&&awake>0&&name===season;
      if(effect.flakes.visible)effect.update(t);
    }
  };
}

function petalGeometry(){
  const petal=new T.Shape();
  petal.moveTo(0,-.7);
  petal.bezierCurveTo(-.64,-.25,-.68,.74,-.27,.77);
  petal.quadraticCurveTo(-.08,.83,0,.65);
  petal.quadraticCurveTo(.12,.84,.30,.75);
  petal.bezierCurveTo(.64,.62,.56,-.30,0,-.7);
  const geometry=new T.ShapeGeometry(petal,8);
  const positions=geometry.attributes.position;
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i), y=positions.getY(i);
    positions.setZ(i,.23*y*y-.34*x*x);
  }
  geometry.computeVertexNormals();
  return geometry;
}
