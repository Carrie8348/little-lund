import * as T from '../vendor/three/three.module.js';
import {mergeGeometries} from '../vendor/three/BufferGeometryUtils.js';
export const clay = color => new T.MeshStandardMaterial({color,roughness:.88});
const shapes = new Map();
export function mesh(parent, geometry, material, x=0,y=0,z=0){
  const item=new T.Mesh(geometry,material);
  item.position.set(x,y,z);
  item.castShadow=true;
  item.receiveShadow=true;
  parent.add(item);
  return item;
}
function roundedBox(w,h,d,r){
  const half=new T.Vector3(w/2,h/2,d/2), inner=half.clone().addScalar(-r);
  const geometry=new T.BoxGeometry(2,2,2,5,5,5);
  const vertices=geometry.attributes.position,normals=geometry.attributes.normal;
  const round = (v,extent) => {
    const sign=Math.sign(v), magnitude=Math.abs(v);
    if(magnitude>.8)return sign*(extent+r);
    if(magnitude>.4)return sign*(extent+r*.52);
    return v*5*extent;
  };
  const point=new T.Vector3(), center=new T.Vector3(), normal=new T.Vector3();
  const lower=inner.clone().negate();
  for(let i=0;i<vertices.count;i++){
    point.set(round(vertices.getX(i),inner.x),round(vertices.getY(i),inner.y),round(vertices.getZ(i),inner.z));
    center.copy(point).clamp(lower,inner);
    normal.subVectors(point,center).normalize();
    point.copy(center).addScaledVector(normal,r);
    vertices.setXYZ(i,point.x,point.y,point.z);
    normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return geometry;
}
export function box(parent,material,w,h,d,x,y,z,r=.04){
  const key=[w,h,d,r].join('/');
  if(!shapes.has(key)) shapes.set(key,roundedBox(w,h,d,Math.min(r,w/3,h/3,d/3)));
  return mesh(parent,shapes.get(key),material,x,y,z);
}
export function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
export function batch(parent,geometry,material,items){
  const group=new T.InstancedMesh(geometry,material,items.length);
  group.castShadow=true;
  const dummy=new T.Object3D();
  items.forEach(({x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,color},i)=>{
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);
    dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix);
    if(color)group.setColorAt(i,new T.Color(color));
  });
  parent.add(group);
  return group;
}

export function mergeStatic(root,exclude=new Set()){
  const groups=new Map();
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert();
  root.traverse(item=>{
    if(!item.isMesh||item.isInstancedMesh||exclude.has(item))return;
    const key=[item.material.uuid,item.geometry.index!==null,item.castShadow,item.receiveShadow].join('/');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(item);
  });
  for(const items of groups.values()){
    if(items.length<2)continue;
    const transforms=items.map(item=>item.geometry.clone().applyMatrix4(inverse.clone().multiply(item.matrixWorld)));
    const geometry=mergeGeometries(transforms);
    transforms.forEach(part=>part.dispose());
    if(!geometry)continue;
    const [first]=items;
    const merged=mesh(root,geometry,first.material);
    merged.castShadow=first.castShadow;merged.receiveShadow=first.receiveShadow;
    items.forEach(item=>item.removeFromParent());
  }
}
