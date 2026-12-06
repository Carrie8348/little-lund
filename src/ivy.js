import * as T from '../vendor/three/three.module.js';
import {batch,clay,mesh,random,mergeStatic} from './art.js';

export function leafGeometry(){
  const outline=[[0,-.55],[.34,-.53],[.68,-.18],[.39,-.06],[.72,.35],[.35,.27],[.22,.46],[0,.91],[-.22,.46],[-.35,.27],[-.72,.35],[-.39,-.06],[-.68,-.18],[-.34,-.53]];
  const points=[0,.03,.13], colors=[.68,.78,.62], indices=[];
  outline.forEach(([x,y],i)=>{
    points.push(x,y,0);
    const shade=i%2?.91:1;
    colors.push(shade,shade,shade);
    indices.push(0,1+i,1+(i+1)%outline.length);
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export function growIvy(facades,config){
  const geometry=leafGeometry(), sites=[], rng=random(150);
  const wood=clay('#493528');
  const owner=facades[0].face.parent;
  const branches=new T.Group();owner.add(branches);
  for(const {face,span,h,front,central} of facades){
    const support=new T.Group();support.position.copy(face.position);support.rotation.copy(face.rotation);branches.add(support);
    const stems=front?7:2;
    for(let i=0;i<stems;i++){
      const origin=(i/(stems-1)-.5)*span*.89;
      if(central&&Math.abs(origin)<.44)continue;
      const top=h*(.55+rng()*.49), phase=rng()*7;
      const points=Array.from({length:9},(_,j)=>{
        const t=j/8;
        return new T.Vector3(origin+Math.sin(t*7+phase)*.12+t*(rng()-.5)*.24,.15+t*top,.09+j*.002);
      });
      const vine=new T.CatmullRomCurve3(points);
      mesh(support,new T.TubeGeometry(vine,14,.017+rng()*.012,4,false),wood);
      for(let j=1;j<=6;j++){
        const from=vine.getPoint(j/7), direction=j%2?1:-1;
        const to=from.clone().add(new T.Vector3(direction*(.20+rng()*.24),.22+rng()*.24,.013));
        mesh(support,new T.TubeGeometry(new T.LineCurve3(from,to),1,.009,3,false),wood);
        for(let l=0;l<(front?20:11);l++){
          const p=from.clone().lerp(to,rng());
          p.x+=(rng()-.5)*.26;p.y+=(rng()-.5)*.35;p.z+=rng()*.042;
          if(Math.abs(p.x)<span/2-.022)sites.push({face,p,rank:rng(),size:.6+rng()*.82,spin:rng()*6.28,tilt:rng()-.5,color:rng()});
        }
      }
    }
  }
  const parent=new T.Group();
  const material=new T.MeshStandardMaterial({color:'#fff',side:T.DoubleSide,roughness:.86,vertexColors:true});
  // Positions are converted from each wall's local plane into the shared building space.
  mergeStatic(branches);
  owner.add(parent);
  const leaves=batch(parent,geometry,material,sites.map(({face,p})=>{
    const v=face.localToWorld(p.clone());return {x:v.x,y:v.y,z:v.z,sx:0};
  }));
  leaves.frustumCulled=false;
  const scale=new Float32Array(sites.length), width=new Float32Array(sites.length).fill(1);
  const colors=sites.map(()=>new T.Color('#638037'));
  const poses=sites.map(({face,p})=>face.localToWorld(p.clone()));
  const dummy=new T.Object3D();
  let active;
  function select(name){active=config[name];}
  function update(dt,snap=false){
    if(!active)return;
    const t=snap?1:1-Math.exp(-dt*7);
    if(t===0)return;
    sites.forEach(({face,rank,size,spin,tilt,color},i)=>{
      const s=rank<active.density?active.size*size:0;
      const target=active.palette[Math.floor(color*active.palette.length)];
      scale[i]+=(s-scale[i])*t;
      width[i]+=(active.shape-width[i])*t;
      colors[i].lerp(target,t);
      dummy.position.copy(poses[i]);
      dummy.rotation.set(tilt,face.rotation.y,spin,'YXZ');
      dummy.scale.set(scale[i]*width[i],scale[i],scale[i]);
      dummy.updateMatrix();
      leaves.setMatrixAt(i,dummy.matrix);
      leaves.setColorAt(i,colors[i]);
    });
    leaves.instanceMatrix.needsUpdate=true;
    leaves.instanceColor.needsUpdate=true;
  }
  for(const entry of Object.values(config))entry.palette=entry.leaves.map(color=>new T.Color(color));
  return {select,update};
}
