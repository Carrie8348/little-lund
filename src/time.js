import * as T from '../vendor/three/three.module.js';

export const times=['dawn','noon','dusk','midnight'];
const modes={
  dawn:{sky:'#ffe5c9',horizon:'#d9aeb6',key:'#ffc793',hemi:'#ffe2de',fill:'#e5c4db',power:2.05,ambient:1.55,position:[-10,6,-5],mist:.21,night:0},
  noon:{sky:'#fffdf5',horizon:'#e1dacb',key:'#fff2dc',hemi:'#fff8eb',fill:'#f0edff',power:2.45,ambient:1.72,position:[-6,13,7],mist:0,night:0},
  dusk:{sky:'#ffdbac',horizon:'#bc867e',key:'#ffac65',hemi:'#ffd5ab',fill:'#dfb6b5',power:2.5,ambient:1.24,position:[-12,5,6],mist:0,night:0},
  midnight:{sky:'#384666',horizon:'#161e36',key:'#a5bdff',hemi:'#99adf6',fill:'#91aafa',power:1.05,ambient:.74,position:[-5,10,-8],mist:0,night:1}
};
const colors=['sky','horizon','key','hemi','fill'];
const numeric=['power','ambient','mist','night'];
const blend=T.MathUtils.lerp;
const clamp=value=>T.MathUtils.clamp(value,0,1);
const TAU=Math.PI*2;
function group(parent,name){
  const node=new T.Group();node.name=name;parent.add(node);return node;
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const node=new T.Mesh(geometry,material);node.position.set(x,y,z);parent.add(node);return node;
}
function basic(color){return new T.MeshBasicMaterial({color});}
function mistMap(){
  const size=64;
  const bytes=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size);
    const r=Math.hypot((x-31.5)/32,(y-31.5)/32);
    bytes.set([255,250,242,Math.round(255*Math.max(0,1-r)**2.4)],i);
  }
  const map=new T.DataTexture(bytes,size,size);
  map.needsUpdate=true;
  return map;
}
function pigeon(parent){
  const p=group(parent,'Flying pigeon');
  const gray=basic('#777d88'), head=basic('#5e6876'), wing=basic('#a6a8ad'), band=basic('#525965');
  const oval=new T.SphereGeometry(1,10,7);
  mesh(p,oval,gray).scale.set(.13,.108,.26);
  mesh(p,oval,head,0,.065,.185).scale.set(.084,.082,.095);
  mesh(p,new T.ConeGeometry(.035,.106,6),basic('#a89480'),0,.052,.273).rotation.x=Math.PI/2;
  mesh(p,oval,band,0,-.017,-.239).scale.set(.115,.033,.15);
  const wings=[];
  for(const s of [-1,1]){
    const joint=group(p,'Wing hinge');
    joint.position.x=s*.074;
    const shape=new T.Shape();
    shape.moveTo(0,.1);shape.quadraticCurveTo(s*.29,.22,s*.54,-.055);
    shape.quadraticCurveTo(s*.42,-.19,s*.065,-.145);shape.closePath();
    const sheet=mesh(joint,new T.ShapeGeometry(shape),wing);
    sheet.material.side=T.DoubleSide;sheet.rotation.x=Math.PI/2;
    const tip=mesh(joint,oval,band,s*.387,.004,.013);
    tip.scale.set(.088,.012,.024);tip.rotation.y=s*.37;
    wings.push(joint);
  }
  p.visible=false;
  return {p,wings};
}
export function createTimeExperience(root){
  const world=group(root,'Time of day effects');
  const pivots=[],towerHits=[];
  root.traverse(node=>{
    if(node.name==='Bell pivot')pivots.push(node);
    if(node.name==='Northwest tower'||node.name==='Southwest tower')towerHits.push(node);
  });
  const bronze=new T.MeshStandardMaterial({color:'#82704e',metalness:.63,roughness:.36});
  const bellShape=[[.01,-.25],[.26,-.25],[.265,-.213],[.196,-.174],[.143,-.079],[.115,.071],[.075,.145],[.036,.163],[.01,.161]].map(([x,y])=>new T.Vector2(x,y));
  for(const pivot of pivots){
    mesh(pivot,new T.LatheGeometry(bellShape,24),bronze,0,-.14,0);
    mesh(pivot,new T.SphereGeometry(.05,10,8),bronze,0,-.38,0);
  }

  const waveGeometry=new T.TorusGeometry(1,.018,6,56);
  const waves=Array.from({length:6},()=>{
    const w=mesh(world,waveGeometry,new T.MeshBasicMaterial({color:'#f4c96d',transparent:true,opacity:0,depthWrite:false}));
    w.visible=false;w.rotation.x=-Math.PI/2;return w;
  });
  const birds=Array.from({length:6},()=>pigeon(world));
  const night=group(world,'Moon and stars');
  const moon=mesh(night,new T.SphereGeometry(.46,24,16),new T.MeshBasicMaterial({color:'#fff1d2',transparent:true,depthWrite:false}),-5.0,7.6,-4.5);
  const stars=Array.from({length:43},(_,i)=>{
    const angle=i*2.39996, radius=5+(i%9)*.39;
    return mesh(night,new T.SphereGeometry(.022+(i%5)*.008,6,5),
      new T.MeshBasicMaterial({color:i%3===0?'#ffe9b7':'#dadfff',transparent:true,depthWrite:false}),
      Math.sin(angle)*radius,5.2+(i*19%29)*.16,Math.cos(angle)*radius);
  });
  const cloudMap=mistMap();
  const mist=Array.from({length:9},(_,i)=>{
    const cloud=new T.Sprite(new T.SpriteMaterial({map:cloudMap,color:'#ffe5dc',depthWrite:false,transparent:true}));
    world.add(cloud);
    cloud.scale.set(6.7+(i%3)*1.0,1.11,1);
    return cloud;
  });
  const windowMaterials=new Set();
  root.traverse(node=>{
    if(node.name!=='Recessed round-headed window')return;
    for(const child of node.children){
      if(child.material?.color.getHexString()===new T.Color('#333b3d').getHexString()){
        windowMaterials.add(child.material);
      }
    }
  });

  let from=modes.noon,to=modes.noon,started=-2,ringStart=-100,flightStart=-100,ringTower=0,bellMode='noon';
  function stateAt(now){
    const t=clamp((now-started)/2);
    const k=t*t*(3-2*t);
    const state={};
    for(const name of colors) state[name]=new T.Color(from[name]).lerp(new T.Color(to[name]),k);
    for(const name of numeric) state[name]=blend(from[name],to[name],k);
    state.position=from.position.map((n,i)=>blend(n,to.position[i],k));
    return state;
  }
  return {
    towerHits,
    select(mode,now){from=stateAt(now);to=modes[mode];started=now;},
    launch(now){flightStart=now;},
    ring(now,tower,mode){ringStart=now;flightStart=now;ringTower=tower;bellMode=mode==='dusk'?'dusk':'noon';},
    update(now){
      const look=stateAt(now);
      for(const material of windowMaterials){
        material.emissive.set('#ff9f48');material.emissiveIntensity=look.night*1.35;
      }
      night.visible=look.night>.005;
      moon.material.opacity=look.night;
      for(const [i,star] of stars.entries())star.material.opacity=look.night*(.55+.4*Math.sin(now*(1.15+i%3*.44)+i));
      for(const [i,cloud] of mist.entries()){
        cloud.visible=look.mist>.005;
        cloud.position.set(Math.sin(i*3.4+now*.13)*3.9,.45+(i%3)*.17,Math.cos(i*2.38+now*.09)*6);
        cloud.material.opacity=look.mist;
      }

      const age=now-ringStart;
      const strikes=bellMode==='dusk'?[0,1.58]:[0,1.29,2.58];
      for(const [i,pivot] of pivots.entries()){
        const delay=i===ringTower?0:.14;
        pivot.rotation.z=strikes.reduce((amplitude,strike)=>{
          const a=age-strike-delay;
          return amplitude+(a>=0&&a<3.1?Math.sin(a*7.8)*Math.exp(-a*1.45)*.40:0);
        },0);
      }
      for(const [i,wave] of waves.entries()){
        const a=age-(strikes[Math.floor(i/2)]??99)-(i%2)*.34;
        wave.visible=a>=0&&a<2.35;
        if(!wave.visible)continue;
        const f=a/2.35;
        wave.position.set(pivots[ringTower]?.parent.position.x??0,5.25+f*.42,4.27);
        wave.scale.setScalar(.54+f*3.25);
        wave.material.opacity=.32*Math.sin(Math.PI*f)*(1-f*.68);
      }
      for(const [i,bird] of birds.entries()){
        const age=now-flightStart-i*.15;
        const {p,wings}=bird;
        p.visible=age>=0&&age<9.2;
        if(!p.visible)continue;
        const angle=.13+i*.21+age*.85;
        const radius=1.0+Math.min(age,2.3)*1.55+Math.max(0,age-5.5)**1.43*.79;
        p.position.set(Math.sin(angle)*radius,6.7+(i%3)*.23+age*.35+Math.sin(age*3+i)*.15,4.1*Math.exp(-age*.51)+Math.cos(angle)*radius);
        p.rotation.set(-.13,angle+Math.PI*.5,.20+Math.sin(age*1.8+i)*.12);
        p.scale.setScalar((.89+i*.038)*clamp((9.2-age)/1.25));
        const flap=Math.sin(age*TAU*(3.25+i*.12));
        wings[0].rotation.z=-flap*.71;wings[1].rotation.z=flap*.71;
      }
      return look;
    }
  };
}
