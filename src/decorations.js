import * as T from '../vendor/three/three.module.js';
import {batch,box,clay,mesh,random} from './art.js';
import {leafGeometry} from './ivy.js';

export function decorate(root,seasons,library){
  const layers={}, movers={}, sphere=new T.SphereGeometry(1,10,7), rng=random(650);
  const white=clay('#fff'), green=clay('#285b38'), gold=clay('#dca74e'), red=clay('#b72c31');
  const snow=clay('#e9f4ff'), charcoal=clay('#302934'), orange=clay('#eb7f2a');
  for(const name of Object.keys(seasons)){
    layers[name]=new T.Group();root.add(layers[name]);movers[name]=[];
  }
  for(const name of ['spring','summer']){
    const layer=layers[name], colors=seasons[name].flowers;
    const stems=[], hearts=[], petals=[];
    const beds=[new T.Group(),new T.Group()];layer.add(...beds);
    beds.forEach((bed,b)=>{
      stems.length=hearts.length=petals.length=0;
      for(let i=0;i<(name==='summer'?41:26);i++){
        const x=(b?1:-1)*(1.55+rng()*2.9),z=1.44+rng()*1.28,y=.15+rng()*.27;
        stems.push({x,y:y/2,z,sx:.014,sy:y,sz:.014});
        hearts.push({x,y,z,sx:.033,sy:.024,sz:.033});
        for(let j=0;j<5;j++){
          const a=j*Math.PI*2/5;
          petals.push({x:x+Math.cos(a)*.053,y:y+.01,z:z+Math.sin(a)*.053,sx:.046,sy:.023,sz:.028,ry:-a,color:colors[i%colors.length]});
        }
      }
      const stemBatch=batch(bed,new T.CylinderGeometry(1,1,1,5),green,stems);
      const heartBatch=batch(bed,sphere,gold,hearts);
      const petalBatch=batch(bed,sphere,white,petals);
      movers[name].push(swayFlowers(stemBatch,heartBatch,petalBatch,b,name==='summer'?.32:.15));
    });
  }
  const summer=layers.summer;
  mesh(summer,new T.TorusGeometry(.23,.044,7,24),green,0,1.39,1.817);
  batch(summer,sphere,white,Array.from({length:20},(_,i)=>({x:.23*Math.sin(i*.314),y:1.39+.23*Math.cos(i*.314),z:1.863,sx:.046,sy:.035,sz:.035,color:seasons.summer.flowers[i%5]})));
  for(let i=0;i<5;i++){
    const insect=new T.Group();summer.add(insect);
    const bee=i>=3, wing=clay(bee?'#eef5df':['#dd7341','#ffe059','#8f60cf'][i]);
    insect.name=bee?'Bee':'Butterfly';
    mesh(insect,sphere,bee?gold:charcoal).scale.set(bee?.045:.032,.046,.114);
    if(bee)for(const z of [-.045,.025])mesh(insect,sphere,charcoal,0,0,z).scale.set(.048,.049,.016);
    const wings=[-1,1].map(side=>{
      const pivot=new T.Group();insect.add(pivot);
      if(bee){
        mesh(pivot,sphere,wing,side*.075,.023,0).scale.set(.083,.012,.058);
      }else{
        const fore=mesh(pivot,sphere,wing,side*.127,0,.037);
        fore.scale.set(.143,.018,.099);fore.rotation.y=-side*.43;
        const hind=mesh(pivot,sphere,wing,side*.095,0,-.062);
        hind.scale.set(.098,.019,.079);hind.rotation.y=side*.29;
        mesh(pivot,sphere,charcoal,side*.20,.012,.051).scale.set(.027,.011,.029);
        const antenna=mesh(insect,sphere,charcoal,side*.038,.026,.117);
        antenna.scale.set(.011,.013,.046);antenna.rotation.y=side*.42;
      }
      return pivot;
    });
    movers.summer.push((t,a)=>{
      insect.visible=a>0;
      const path=t*(bee?1.07:.63)+i*2.39;
      const bob=Math.sin(t*(bee?2.9:2.1)+i);
      insect.position.set(Math.sin(path)*(bee?3.2:3.85),(bee?.52:1.37)+(i%3)*.31+bob*.24,2.50+Math.cos(path)*.51);
      insect.rotation.y=Math.atan2(Math.cos(path)*(bee?3.2:3.85),-Math.sin(path)*.51);
      insect.rotation.z=bob*.18;
      const flap=Math.sin(t*(bee?35:13)+i*1.6);
      wings.forEach((w,j)=>{w.rotation.z=(j?1:-1)*(.61+flap*(bee?.42:.60));});
    });
  }
  batch(layers.autumn,leafGeometry(),new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.9}),
    Array.from({length:125},(_,i)=>({x:(rng()-.5)*9.4,y:.023,z:1.52+rng()*1.53,sx:.065+rng()*.10,rx:-Math.PI/2,ry:rng()*6.28,color:seasons.autumn.leaves[i%5]})));
  const winter=layers.winter;
  for(const [x,z,r] of [[-2.95,2.35,.44],[3.3,1.98,.49],[-4.34,1,.31],[4.5,1.15,.37]]){
    mesh(winter,sphere,snow,x,.035,z).scale.set(r,.10,r*.8);
  }
  const man=new T.Group();man.position.set(-2.95,0,2.35);winter.add(man);
  for(const [y,s] of [[.27,.28],[.62,.22],[.9,.17]])mesh(man,sphere,snow,0,y,0).scale.setScalar(s);
  mesh(man,new T.TorusGeometry(.135,.035,8,18),red,0,.76,0).rotation.x=Math.PI/2;
  box(man,red,.08,.23,.043,.09,.66,.135).rotation.z=.22;
  const nose=mesh(man,new T.ConeGeometry(.035,.14,9),orange,0,.89,.204);nose.rotation.x=Math.PI/2;
  for(const x of [-.059,.059])mesh(man,sphere,charcoal,x,.944,.148).scale.setScalar(.022);
  for(const y of [.40,.57,.65])mesh(man,sphere,charcoal,0,y,.211).scale.setScalar(.021);
  mesh(man,new T.CylinderGeometry(.139,.15,.043,18),charcoal,0,1.039,0);
  mesh(man,new T.CylinderGeometry(.09,.101,.136,15),charcoal,0,1.125,0);
  const tree=new T.Group();tree.position.set(3.28,0,1.95);winter.add(tree);
  box(tree,charcoal,.18,.28,.18,0,.14,0);
  for(let i=0;i<4;i++)mesh(tree,new T.ConeGeometry(.61-i*.11,.90-i*.095,12),green,0,.54+i*.32,0);
  const treeGlow=new T.MeshStandardMaterial({color:'#dd9c43',emissive:'#ffbc4c',emissiveIntensity:0});
  const bulbMaterials=Array.from({length:4},()=>treeGlow.clone());
  const bulbs=Array.from({length:26},(_,i)=>{
    const a=i*2.4,r=.51-i*.013;return {x:Math.cos(a)*r,y:.32+i*.049,z:Math.sin(a)*r,sx:.049};
  });
  bulbMaterials.forEach((material,index)=>batch(tree,sphere,material,bulbs.filter((_,i)=>i%4===index)));
  const starShape=new T.Shape();
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,r=i%2?.055:.144;
    const x=Math.sin(a)*r,y=Math.cos(a)*r;
    if(i===0)starShape.moveTo(x,y);else starShape.lineTo(x,y);
  }starShape.closePath();
  const starGeometry=new T.ExtrudeGeometry(starShape,{depth:.014,bevelEnabled:false});
  const adventGlow=treeGlow.clone();
  const stars=new T.Group();library.group.add(stars);
  mesh(tree,starGeometry,treeGlow,0,1.66,0);
  for(const x of [-3.03,-.97,.97,3.03]){
    mesh(stars,starGeometry,adventGlow,x,x*x>4?1.69:2.08,x*x>4?1.325:1.84);
  }
  const bellGold=gold.clone(), bellRed=red.clone();
  const bells=new T.Group();library.group.add(bells);bells.position.set(0,1.83,1.94);
  for(const side of [-1,1]){
    const bell=mesh(bells,new T.LatheGeometry([
      new T.Vector2(.11,0),new T.Vector2(.083,.047),new T.Vector2(.06,.127),new T.Vector2(.036,.16),new T.Vector2(0,.177)
    ],14),bellGold,side*.098,-.19,0);
    bell.rotation.z=side*.28;
    mesh(bell,sphere,bellGold,0,-.015,0).scale.setScalar(.027);
    mesh(bells,sphere,bellRed,side*.074,.013,0).scale.set(.092,.042,.035);
  }
  for(let i=0;i<3;i++){
    const balloon=new T.Group();winter.add(balloon);
    balloon.position.set(-4.06+i*.25,0,1.80-.16*i);
    const height=1.07+i*.31;
    const string=new T.LineCurve3(new T.Vector3(),new T.Vector3(.08,height,0));
    mesh(balloon,new T.TubeGeometry(string,1,.009,4,false),gold);
    const mat=[red,green,gold][i];
    mesh(balloon,sphere,mat,.08,height+.17,0).scale.set(.16,.211,.157);
    mesh(balloon,new T.ConeGeometry(.039,.071,7),mat,.08,height,0);
    movers.winter.push((t,a)=>{balloon.rotation.z=a*.19*Math.sin(t*1.6+i*.8);balloon.rotation.x=a*.092*Math.cos(t*1.23+i);});
  }
  return {
    select(name){
      for(const [key,layer] of Object.entries(layers))layer.visible=name===key;
      stars.visible=bells.visible=library.roofSnow.visible=name==='winter';
    },
    update(name,t,awake,motion,ready){
      layers[name].visible=ready;
      stars.visible=bells.visible=ready&&name==='winter';
      const a=motion?Math.min(1,awake):0;
      for(const move of movers[name])move(t,a);
      bells.rotation.z=a*Math.sin(t*2.35)*.38;
      bells.rotation.x=a*Math.sin(t*2.35+.7)*.09;
      const glow=Math.min(1.3,awake*.8);
      adventGlow.emissiveIntensity=treeGlow.emissiveIntensity=glow;
      if(name==='winter'){
        bulbMaterials.forEach((material,index)=>{
          const twinkle=.99+.37*a*Math.sin(t*(1.46+index*.17)+index*1.8);
          material.emissiveIntensity=glow*twinkle;
        });
      }
    }
  };
}

function swayFlowers(stems,hearts,petals,offset,strength){
  const bases=[stems,hearts,petals].map(batch=>{
    const transform=new T.Matrix4();
    return Array.from({length:batch.count},(_,i)=>{
      batch.getMatrixAt(i,transform);
      return transform.clone();
    });
  });
  const matrix=new T.Matrix4(), rotation=new T.Matrix4(), shift=new T.Matrix4();
  return (t,a)=>{
    for(let i=0;i<stems.count;i++){
      const phase=t*2.2+i*.38+offset;
      rotation.makeRotationZ(a*strength*Math.sin(phase));
      shift.makeRotationX(a*strength*.47*Math.cos(phase*.81));
      rotation.multiply(shift);
      const x=bases[0][i].elements[12],z=bases[0][i].elements[14];
      const e=rotation.elements;
      e[12]=x-e[0]*x-e[8]*z;
      e[13]=-e[1]*x-e[9]*z;
      e[14]=z-e[2]*x-e[10]*z;
      stems.setMatrixAt(i,matrix.multiplyMatrices(rotation,bases[0][i]));
      hearts.setMatrixAt(i,matrix.multiplyMatrices(rotation,bases[1][i]));
      for(let j=i*5;j<i*5+5;j++)petals.setMatrixAt(j,matrix.multiplyMatrices(rotation,bases[2][j]));
    }
    for(const batch of [stems,hearts,petals])batch.instanceMatrix.needsUpdate=true;
  };
}
