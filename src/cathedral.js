import * as T from '../vendor/three/three.module.js';

const stone = ['#b2a18c','#b9aa96','#bcad98','#aa9a89','#b6a48e','#c1b19b','#a99884'];
const matte = color => new T.MeshStandardMaterial({color, roughness: .93});
const wallMat = matte('#a89986');
const trim = matte('#c3b39e');
const darkStone = matte('#90806d');
const roofMat = matte('#555b5e');
const seamMat = matte('#696e70');
const glass = matte('#333b3d');
const metal = matte('#5c4c3a');
const wood = matte('#51463e');
const slab = matte('#8e7c68');
const ground = matte('#b0a090');
const coloredStone = new T.MeshStandardMaterial({roughness:.98});
const boxGeometry = new T.BoxGeometry();
const matrix = new T.Matrix4();
const dummy = new T.Object3D();

function group(parent,name,x=0,y=0,z=0,turn=0) {
  const part = new T.Group();
  part.name=name; part.position.set(x,y,z); part.rotation.y=turn;
  parent.add(part);
  return part;
}
function mesh(parent,geometry,material,x=0,y=0,z=0,turn=0) {
  const part = new T.Mesh(geometry,material);
  part.position.set(x,y,z); part.rotation.y=turn;
  part.castShadow=true; part.receiveShadow=true;
  parent.add(part);
  return part;
}
function box(parent,material,w,h,d,x,y,z) {
  const part=mesh(parent,boxGeometry,material,x,y,z);
  part.scale.set(w,h,d);
  return part;
}
function shapeMesh(parent,shape,depth,material,x,y,z) {
  return mesh(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:18}),material,x,y,z);
}
function profile(path,w,h,bottom=0) {
  const r=w/2;
  path.moveTo(-r,bottom); path.lineTo(r,bottom); path.lineTo(r,h-r);
  path.absarc(0,h-r,r,0,Math.PI,false);
  path.closePath();
  return path;
}
function ring(parent,w,h,t,x,y,z,material=trim) {
  const shape=profile(new T.Shape(),w+2*t,h+t,-t);
  shape.holes.push(profile(new T.Path(),w,h));
  return shapeMesh(parent,shape,.032,material,x,y,z);
}
function arch(parent,w,h,x,y,z,{door=false,blind=false,double=false}={}) {
  const opening=group(parent,door?'Recessed doorway':blind?'Blind arch':'Recessed round-headed window',x,y,z);
  const lip=door?.095:.043;
  if(door){
    ring(opening,w+.21,h+.127,lip,0,0,.057);
    ring(opening,w+.09,h+.055,.057,0,0,.022,darkStone);
  }
  ring(opening,w,h,lip,0,0,.004);
  shapeMesh(opening,profile(new T.Shape(),w,h),.014,door?wood:blind?darkStone:glass,0,0,-.074);
  if(!blind){
    if(door||double) box(opening,door?metal:trim,door?.025:.034,h-w*.51,.035,0,(h-w*.51)/2,-.048);
    box(opening,door?metal:trim,w,.025,.038,0,0,.014);
    if(door){
      for(const sign of [-1,1]){
        for(const y of [.22,.49,.78]) box(opening,metal,w*.45,.023,.023,sign*w*.25,y,-.047);
        box(opening,trim,.036,.035,.035,sign*.057,h*.38,-.045);
      }
    }
  }
  return opening;
}
function face(parent,width,height,x,z,turn,openings=[],course=.20) {
  const panel=group(parent,'Sandstone courses',x,0,z,turn);
  const details=group(panel,'Windows and doors');
  const blocks=[];
  const rows=Math.ceil(height/course);
  for(let row=0;row<rows;row++){
    const step=height/rows, y=(row+.5)*step;
    const marks=[-width/2,width/2];
    for(let edge=-width/2+(row%2?.23:.43);edge<width/2-.08;edge+=.46) marks.push(edge);
    for(const o of openings){
      if(y+step/2<o.y || y-step/2>=o.y+o.h) continue;
      const spring=o.h-o.w/2;
      const dy=Math.max(0,y-step/2-o.y-spring);
      const half=Math.sqrt(Math.max(0,(o.w/2)**2-dy**2));
      if(half>0) marks.push(o.x-half,o.x+half);
    }
    marks.sort((a,b)=>a-b);
    for(let k=1;k<marks.length;k++){
      const left=marks[k-1],right=marks[k], center=(left+right)/2;
      if(right-left<.027) continue;
      if(openings.some(o=>{
        const localY=y-step/2-o.y;
        const dy=Math.max(0,localY-(o.h-o.w/2));
        return y+step/2>o.y && localY<o.h && (center-o.x)**2+dy**2<(o.w/2)**2;
      })) continue;
      blocks.push([center,y,right-left-.011,step-.012]);
    }
  }
  const masonry=new T.InstancedMesh(boxGeometry,coloredStone,blocks.length);
  masonry.castShadow=true; masonry.receiveShadow=true;
  for(const [i,[cx,cy,w,h]] of blocks.entries()){
    dummy.position.set(cx,cy,-.034);dummy.rotation.set(0,0,0);
    dummy.scale.set(w,h,.084+((i*17)%7)*.0018);dummy.updateMatrix();
    masonry.setMatrixAt(i,dummy.matrix);
    masonry.setColorAt(i,new T.Color(stone[(i*13+Math.floor(i/9))%stone.length]));
  }
  panel.add(masonry);
  for(const o of openings) arch(details,o.w,o.h,o.x,o.y,.024,o);
  return panel;
}
function band(p,m,w,d,y,h,x=0,z=0){box(p,m,w,h,d,x,y,z);}
function volume(parent,name,x,z,w,d,h,openings={}){
  const block=group(parent,name,x,0,z);
  box(block,wallMat,w-.19,h,d-.19,0,h/2,0);
  face(block,w,h,0,d/2,0,openings.west);
  face(block,w,h,0,-d/2,Math.PI,openings.east);
  face(block,d,h,w/2,0,Math.PI/2,openings.south);
  face(block,d,h,-w/2,0,-Math.PI/2,openings.north);
  band(block,trim,w+.12,d+.12,.14,.12);
  return block;
}
function roof(parent,name,w,d,y,rise,alongX=false){
  const p=group(parent,name,0,y,0,alongX?Math.PI/2:0);
  const triangle=new T.Shape();
  triangle.moveTo(-w/2,0);triangle.lineTo(w/2,0);triangle.lineTo(0,rise);triangle.closePath();
  shapeMesh(p,triangle,d,wallMat,0,-.055,-d/2);
  for(const side of [-1,1]){
    const length=Math.hypot(w/2,rise), angle=-side*Math.atan2(rise,w/2);
    const slope=box(p,roofMat,length+.13,.08,d+.16,side*w/4,rise/2+.033,0);
    slope.rotation.z=angle;
    for(let z=-d/2+.16;z<d/2;z+=.29){
      const seam=box(p,seamMat,length+.045,.012,.014,side*w/4,rise/2+.081,z);
      seam.rotation.z=angle;
    }
  }
  box(p,seamMat,.07,.07,d+.17,0,rise+.048,0);
}
function pyramid(parent,width,height,y){
  const p=group(parent,'Lead-grey pyramidal roof',0,y,0);
  mesh(p,new T.ConeGeometry(width/Math.SQRT2,height,4,1,false,Math.PI/4),roofMat,0,height/2,0);
  const half=width/2;
  for(let side=0;side<4;side++){
    const plane=group(p,'Standing seams',0,0,0,side*Math.PI/2);
    for(const offset of [-.54,-.27,0,.27,.54]){
      const from=new T.Vector3(offset*half,0,half+.003);
      const to=new T.Vector3(0,height+.004,0);
      const line=mesh(plane,new T.CylinderGeometry(.009,.009,from.distanceTo(to),5),seamMat);
      line.position.copy(from).lerp(to,.5);
      line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize());
    }
  }
  mesh(p,new T.SphereGeometry(.067,10,7),metal,0,height+.068,0);
  box(p,metal,.021,.34,.021,0,height+.22,0);
  box(p,metal,.17,.025,.021,0,height+.29,0);
}
function tower(parent,x){
  const lower=[{x:0,y:1.04,w:.25,h:.73},{x:0,y:2.27,w:.32,h:.83}];
  const upper=[{x:-.26,y:4.29,w:.34,h:1.03,double:true},{x:.26,y:4.29,w:.34,h:1.03,double:true}];
  const openings=[...lower,...upper];
  const t=volume(parent,x<0?'Northwest tower':'Southwest tower',x,4.27,1.56,1.84,5.63,
    {west:openings,east:upper,south:openings,north:openings});
  for(const [y,h] of [[.28,.08],[1.91,.083],[3.77,.1],[4.12,.075],[5.41,.076],[5.61,.14]]){
    band(t,trim,1.66,1.94,y,h);
  }
  for(const xSide of [-1,1]) for(const zSide of [-1,1])
    box(t,trim,.145,5.40,.15,xSide*.752,2.77,zSide*.893);
  for(let side=0;side<4;side++){
    const p=group(t,'Tower corbel table',0,5.40,0,side*Math.PI/2);
    for(let n=-3;n<=3;n++) box(p,trim,.086,.084,.085,n*.21,0,side%2?.807:.951);
  }
  pyramid(t,1.71,2.07,5.69);
  group(t,'Bell pivot',0,4.76,0);
}
function apse(parent){
  const p=group(parent,'Eastern apse',0,0,-4.76);
  const radius=1.48;
  const start=Math.PI/2;
  const halfCylinder=(r,h,y,mat)=>mesh(p,new T.CylinderGeometry(r,r,h,52,1,false,start,Math.PI),mat,0,y,0);
  halfCylinder(radius-.02,2.70,1.35,wallMat);
  halfCylinder(radius+.08,.16,.13,trim);
  const stones=new T.InstancedMesh(boxGeometry,coloredStone,14*19);
  stones.castShadow=true;stones.receiveShadow=true;
  for(let row=0;row<14;row++) for(let col=0;col<19;col++){
    const angle=start+(col+.5+(row%2?.24:-.24))*Math.PI/19;
    const i=row*19+col;
    dummy.position.set(radius*Math.sin(angle),.23+row*.169,radius*Math.cos(angle));
    dummy.rotation.set(0,angle,0);dummy.scale.set(.231,.159,.05);dummy.updateMatrix();
    stones.setMatrixAt(i,dummy.matrix);stones.setColorAt(i,new T.Color(stone[(i*5+row)%stone.length]));
  }
  p.add(stones);
  for(const [y,r,h] of [[.35,1.54,.08],[1.86,1.55,.105],[2.46,1.54,.10],[2.69,1.57,.14]]) halfCylinder(r,h,y,trim);
  const arches=group(p,'Apse decorative arcade and windows');
  for(let i=0;i<11;i++){
    const angle=start+(i+.5)*Math.PI/11;
    const pier=group(arches,'Arcade bay',Math.sin(angle)*1.51,0,Math.cos(angle)*1.51,angle);
    arch(pier,.31,.44,0,1.95,.083,{blind:true});
    mesh(pier,new T.CylinderGeometry(.039,.042,.41,9),trim,-.186,2.155,.044);
    box(pier,trim,.095,.044,.087,-.186,2.34,.04);
    box(pier,trim,.07,.085,.075,0,2.56,.04);
    if([2,5,8].includes(i)) arch(pier,.30,.71,0,.86,.083);
  }
  const cap=mesh(p,new T.CylinderGeometry(.045,1.61,.80,52,1,false,start,Math.PI),roofMat,0,3.08,0);
  cap.name='Half-conical apse roof';
  for(let i=0;i<=14;i++){
    const angle=start+i*Math.PI/14;
    const a=new T.Vector3(1.603*Math.sin(angle),2.69,1.603*Math.cos(angle));
    const b=new T.Vector3(.05*Math.sin(angle),3.49,.05*Math.cos(angle));
    const rib=mesh(p,new T.CylinderGeometry(.01,.01,a.distanceTo(b),5),seamMat);
    rib.position.copy(a).lerp(b,.5);
    rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  }
}
function roundedRect(w,d,r) {
  const x=w/2,z=d/2,s=new T.Shape();
  s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);
  s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);
  s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
  return s;
}
function base(parent){
  const p=group(parent,'Cobblestone display base');
  for(const [w,d,y,depth,m] of [[8.0,13.8,.025,.29,slab],[7.9,13.7,.32,.11,ground]]){
    const deck=mesh(p,new T.ExtrudeGeometry(roundedRect(w,d,.53),{
      depth,bevelEnabled:true,bevelThickness:.024,bevelSize:.034,bevelSegments:2
    }),m,0,y,0);
    deck.rotation.x=-Math.PI/2;
  }
  const blocks=[];
  for(let row=0;row<46;row++){
    const z=(row-22.5)*.291;
    for(let col=0;col<26;col++){
      const x=(col-12.5)*.294+(row%2?.075:-.075);
      if(Math.hypot(Math.max(0,Math.abs(x)-3.36),Math.max(0,Math.abs(z)-6.29))>.48)continue;
      if((Math.abs(x)<1.9&&z>-4.7&&z<5.2)||(Math.abs(x)<2.9&&z>-3.3&&z<-.9))continue;
      blocks.push([x,z]);
    }
  }
  const cobbleGeom=new T.ExtrudeGeometry(roundedRect(.266,.262,.048),{
    depth:.028,bevelEnabled:true,bevelThickness:.011,bevelSize:.007,bevelSegments:1,curveSegments:4
  });
  cobbleGeom.rotateX(-Math.PI/2);
  const cobbles=new T.InstancedMesh(cobbleGeom,coloredStone,blocks.length);
  const paving=['#b8ab9b','#a89a89','#b2a396','#bfb09e','#a59785','#b6a998'];
  for(const [i,[x,z]] of blocks.entries()){
    dummy.position.set(x,.423+(i%5)*.001,z);dummy.scale.set(1,1,1);
    dummy.rotation.set(0,((i*7)%11-5)*.012,0);dummy.updateMatrix();
    cobbles.setMatrixAt(i,dummy.matrix);cobbles.setColorAt(i,new T.Color(paving[(i*11+Math.floor(i/8))%paving.length]));
  }
  cobbles.receiveShadow=true;
  p.add(cobbles);
}

export function createCathedral(){
  const root=new T.Group();
  root.name='LITTLE LUND No.002 — The Cathedral';
  base(root);
  const building=group(root,'Cathedral architecture',0,.46,0);
  const towers=group(building,'Western towers');
  tower(towers,-1.23);tower(towers,1.23);
  const entry=volume(building,'Westwork and main portal',0,4.21,1.38,1.72,3.64,{
    west:[{x:0,y:.13,w:.88,h:1.49,door:true},{x:0,y:2.12,w:.44,h:.76,double:true}]
  });
  for(const [y,h] of [[1.87,.072],[2.99,.084],[3.55,.109]]) band(entry,trim,1.53,1.86,y,h);
  roof(entry,'Westwork gable',1.69,1.73,3.58,.65);
  const gallery=group(entry,'Westwork blind arcade',0,0,.892);
  for(const x of [-.50,-.25,0,.25,.50]) arch(gallery,.151,.30,x,3.14,.056,{blind:true});
  box(entry,trim,.036,.235,.039,0,4.30,.855);
  box(entry,trim,.145,.035,.039,0,4.342,.855);
  for(let step=0;step<3;step++) box(building,trim,1.43-step*.06,.047,.53-step*.13,0,.023+step*.043,5.21-step*.066);
  const naveWindows=[-2.67,-1.62,-.57,.48,1.53,2.58].map(x=>({x,y:2.34,w:.34,h:.70}));
  const nave=volume(building,'Central nave',0,.62,2.43,6.51,3.27,{north:naveWindows,south:naveWindows});
  roof(nave,'Nave roof',2.62,6.66,3.26,1.06);
  for(const sign of [-1,1]){
    const windows=[-2.29,-1.31,-.34,.64,1.61,2.56].map(x=>({x,y:.67,w:.30,h:.66}));
    const aisle=volume(building,sign<0?'North side aisle':'South side aisle',sign*1.49,.60,1.07,6.44,1.73,
      sign<0?{north:windows}:{south:windows});
    const lean=box(aisle,roofMat,1.38,.085,6.54,-sign*.04,1.98,0);
    lean.rotation.z=-sign*.41;
    for(let z=-2.9;z<3.1;z+=.35){
      const line=box(aisle,seamMat,1.34,.013,.012,-sign*.04,2.027,z);
      line.rotation.z=-sign*.41;
    }
    for(const x of [-2.84,-1.84,-.86,.13,1.12,2.09,2.94]){
      box(aisle,trim,.115,1.62,.12,sign*.55,.85,x);
    }
  }
  const transept=volume(building,'North and south transepts',0,-2.61,5.78,1.87,3.23,{
    south:[{x:0,y:.08,w:.61,h:1.17,door:true},{x:0,y:1.81,w:.53,h:.91,double:true}],
    north:[{x:0,y:.08,w:.57,h:1.12,door:true},{x:0,y:1.84,w:.47,h:.86,double:true}]
  });
  roof(transept,'Transept roofs',2.02,5.82,3.24,.96,true);
  band(transept,trim,5.89,1.98,3.15,.095);
  for(const x of [-2.87,2.87]) for(const z of [-.87,.87]) box(transept,trim,.15,3.08,.14,x,1.65,z);
  const choir=volume(building,'Eastern choir',0,-4.12,2.97,1.47,3.28,{
    north:[{x:0,y:1.52,w:.39,h:.8}],south:[{x:0,y:1.52,w:.39,h:.8}],
    east:[{x:0,y:2.85,w:.23,h:.35}]
  });
  roof(choir,'Choir roof',3.08,1.58,3.25,.78);
  apse(building);
  group(root,'Future pigeon origin',0,5.1,-.4);
  return root;
}
