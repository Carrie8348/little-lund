import * as T from '../vendor/three/three.module.js';
import {box,clay,mergeStatic} from './art.js';
import {buildLibrary} from './library.js';
import {growIvy} from './ivy.js';
import {decorate} from './decorations.js';
import {particles} from './particles.js';
import {seasons} from './seasons.js';
import {awakening} from './awakening.js';

export function miniature(onStage){
  const root=new T.Group();root.name='Little Lund / No.001 / ground anchor';
  const base=clay('#855b43'), lawn=clay('#779344'), path=clay('#baaa91');
  const ground=new T.Group();ground.position.y=-.018;root.add(ground);
  box(ground,base,10.12,.43,6.53,0,-.238,.22,.21);
  box(ground,lawn,10.08,.16,6.48,0,-.067,.22,.078);
  box(ground,path,1.85,.039,1.32,0,.017,2.77,.018);
  const foundation=new T.Group();root.add(foundation);
  const library=buildLibrary(foundation);
  const ivy=growIvy(library.facades,seasons);
  const decor=decorate(root,seasons,library);
  mergeStatic(library.group,new Set([
    ...library.panes.map(({point})=>point),
    ...library.group.children.filter(child=>child.isGroup&&!library.facades.some(wall=>wall.face===child))
      .flatMap(group=>{const parts=[];group.traverse(item=>parts.push(item));return parts;})
  ]));
  mergeStatic(library.roofSnow);
  const clippingPlanes=[];
  library.group.traverse(item=>{
    if(item.isMesh&&!item.material.clippingPlanes){
      item.material.clippingPlanes=clippingPlanes;
      item.material.clipShadows=true;
    }
  });
  const drift=particles(root);
  const sequence=awakening(foundation,library.panes,{onStage,clippingPlanes});
  const plane=new T.Plane(new T.Vector3(0,1,0),0);
  let name,elapsed=0,transition=0;
  let target=new T.Color();
  function select(season,reduced){
    name=season;
    target=new T.Color(seasons[name].ground);
    decor.select(name);ivy.select(name);
    transition=reduced?0:1.38;
    if(reduced){lawn.color.copy(target);ivy.update(0,true);}
  }
  function update(dt,reduced,groundMatrix){
    if(groundMatrix)plane.setComponents(0,1,0,0).applyMatrix4(groundMatrix);
    elapsed+=dt;
    const {stage,awake}=sequence.update(dt,reduced,plane);
    if(transition>0){
      transition-=dt;
      lawn.color.lerp(target,1-Math.exp(-dt*7));
      ivy.update(dt,transition<=0);
      if(transition<=0)lawn.color.copy(target);
    }
    decor.update(name,elapsed,stage==='awake'?awake:0,!reduced,stage!=='discovery'&&stage!=='emergence');
    drift(elapsed,name,stage==='discovery',awake,!reduced);
  }
  return {root,foundation,sequence,select,update};
}
