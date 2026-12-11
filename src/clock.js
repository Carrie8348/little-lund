import * as T from '../vendor/three/three.module.js';

export const performanceSeconds=18;
const TAU=Math.PI*2;
const palette={
  oak:'#51362b', edge:'#74503a', grain:'#654431', burgundy:'#743730', dark:'#342823',
  gold:'#bf9859', gilt:'#e2bd73', ivory:'#decc9e', black:'#222e2b', blue:'#36575c',
  green:'#466762', red:'#963e36', silver:'#c6cbc8', skin:'#c79571'
};
const mats=Object.fromEntries(Object.entries(palette).map(([name,color])=>
  [name,new T.MeshStandardMaterial({color,roughness:.8,metalness:name==='gilt'?.23:0})]));
const cube=new T.BoxGeometry();
const ball=new T.SphereGeometry(1,14,10);
function group(parent,name,x=0,y=0,z=0){
  const node=new T.Group();node.name=name;node.position.set(x,y,z);parent.add(node);return node;
}
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const node=new T.Mesh(geo,mats[mat]||mat);node.position.set(x,y,z);parent.add(node);return node;
}
function box(p,m,w,h,d,x=0,y=0,z=0){
  const node=mesh(p,cube,m,x,y,z);node.scale.set(w,h,d);return node;
}
function oval(p,m,w,h,d,x,y,z){
  const node=mesh(p,ball,m,x,y,z);node.scale.set(w,h,d);return node;
}
function disk(p,m,r,d,x=0,y=0,z=0){
  const node=mesh(p,new T.CylinderGeometry(r,r,d,72),m,x,y,z);
  node.rotation.x=Math.PI/2;return node;
}
function rim(p,m,r,t,x=0,y=0,z=0){
  return mesh(p,new T.TorusGeometry(r,t,8,90),m,x,y,z);
}
function pillar(p,x,y,z,h){
  const node=mesh(p,new T.CylinderGeometry(.047,.063,h,8), 'edge',x,y+h/2,z);
  for(const yy of [y+.065,y+h-.05])box(p,'gold',.17,.085,.14,x,yy,z);
  return node;
}
function textFace(parent,label,w,h,x,y,z,{color='#e5c581',background=null}={}){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(background){ctx.fillStyle=background;ctx.fillRect(0,0,512,128);}
  ctx.fillStyle=color;ctx.font='bold 92px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(label,256,69,498);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),x,y,z);
}
function legendRing(p,labels,r,z,foreground,fontSize){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.translate(512,512);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=foreground;
  ctx.font=`bold ${fontSize}px Georgia, "Apple Symbols", "Segoe UI Symbol", serif`;
  labels.forEach((value,i)=>{
    const a=TAU*i/labels.length;
    ctx.save();ctx.translate(Math.sin(a)*440,-Math.cos(a)*440);ctx.rotate(a);ctx.fillText(value,0,0);ctx.restore();
  });
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return mesh(p,new T.PlaneGeometry(r*2*512/440,r*2*512/440),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,z);
}
function arcFace(p,r,a,b,m,z){
  const s=new T.Shape();
  s.moveTo(0,0);s.absarc(0,0,r,a,b,false);s.lineTo(0,0);
  mesh(p,new T.ShapeGeometry(s,48),m,0,0,z);
}
function carvings(p,width,y,z,count){
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*width/count;
    const bead=oval(p,i%2?'edge':'gold',.039,.056,.024,x,y,z);
    bead.rotation.z=i%2?.62:-.62;
  }
}
function lancet(p,x,y,z,w,h){
  const a=group(p,'Carved Gothic arch',x,y,z);
  const shape=new T.Shape(),r=w/2;
  shape.moveTo(-r,0);shape.lineTo(-r,h*.64);shape.quadraticCurveTo(-r*.8,h*.85,0,h);
  shape.quadraticCurveTo(r*.8,h*.85,r,h*.64);shape.lineTo(r,0);shape.closePath();
  mesh(a,new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1}), 'gold');
  const inside=mesh(a,new T.ShapeGeometry(shape), 'dark',0,.015,.061);
  inside.scale.set(.79,.88,1);
  pillar(a,-r,0,.052,h*.67);pillar(a,r,0,.052,h*.67);
  return a;
}
function person(parent,name,robe,{crown=false,halo=false,knight=false,attendant=false}={}){
  const p=group(parent,name);
  const body=group(p,'Carving torso');
  mesh(body,new T.CylinderGeometry(.095,.154,.34,9),robe,0,.19,0);
  for(let i=-2;i<=2;i++)oval(body,i%2?'gold':robe,.014,.134,.016,i*.044,.18,.10);
  oval(body,'gold',.10,.018,.104,0,.285,0);
  oval(body,knight?'silver':'skin',.081,.098,.077,0,.44,.02);
  oval(body,'skin',.021,.028,.026,0,.429,.093);
  for(const x of [-.031,.031])oval(body,'dark',.009,.008,.01,x,.455,.087);
  if(halo)disk(body,'gilt',.125,.025,0,.46,-.067);
  if(crown){
    mesh(body,new T.CylinderGeometry(.091,.077,.068,10),'gilt',0,.533,.013);
    for(let i=0;i<6;i++)mesh(body,new T.ConeGeometry(.025,.056,4),'gilt',Math.sin(i*TAU/6)*.071,.58,Math.cos(i*TAU/6)*.071);
  }else if(knight){
    oval(body,'silver',.085,.073,.085,0,.486,.013);
    box(body,'dark',.103,.015,.027,0,.468,.084);
  }else{
    oval(body,'edge',.085,.044,.085,0,.512,.008);
  }
  for(const x of [-.085,.085])box(p,'dark',.075,.042,.12,x,.018,.024);
  const arm=group(body,'Arm hinge',.1,.307,.022);
  oval(arm,robe,.048,.095,.044,.03,-.05,.015);
  oval(arm,'skin',.032,.034,.033,.047,-.117,.027);
  if(knight){
    box(arm,'silver',.035,.33,.024,.049,.043,.05);
    box(arm,'gold',.113,.025,.044,.049,-.086,.05);
    oval(body,'burgundy',.075,.10,.03,-.111,.271,.068);
  }else{
    const gift=mesh(body,new T.CylinderGeometry(.032,.042,.069,8),attendant?'edge':'gilt',.105,.18,.111);
    gift.rotation.x=.16;
    oval(body,robe,.046,.09,.049,-.104,.249,.042);
  }
  return {p,body,arm};
}
function astronomical(parent){
  const p=group(parent,'Astronomical dial',0,4.94,.45);
  disk(p,'oak',1.33,.16);
  disk(p,'black',1.233,.055,0,0,.13);
  arcFace(p,1.224,0,Math.PI,'blue',.161);
  arcFace(p,1.224,Math.PI,Math.PI*1.155,'red',.162);
  arcFace(p,1.224,Math.PI*1.845,TAU,'red',.162);
  for(const r of [.22,.34,.47,.59,.71,.83,.94])rim(p,'ivory',r,.006,0,0,.172);
  for(const [r,m] of [[.98,'gold'],[1.21,'gold'],[1.28,'gilt'],[1.33,'edge']])rim(p,m,r,.025,0,0,.172);
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  legendRing(p,[...roman,...roman],1.107,.197,'#ead6a0',33);
  for(let i=0;i<96;i++){
    if(i%4===0)continue;
    const a=i/96*TAU;
    const tick=box(p,'gold',.012,.024,.012,Math.sin(a)*1.178,Math.cos(a)*1.178,.188);
    tick.rotation.z=-a;
  }
  const zodiac=group(p,'Rotating zodiac ring',0,0,.219);
  rim(zodiac,'gold',.773,.019);
  legendRing(zodiac,['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'],.743,.015,'#f2ce82',53);
  const sun=group(p,'Sun hand',0,0,.275);
  box(sun,'gilt',.035,.90,.031,0,.43,0);
  disk(sun,'gilt',.084,.033,0,.88,.03);
  for(let i=0;i<12;i++){
    const a=i/12*TAU;
    const ray=mesh(sun,new T.ConeGeometry(.023,.078,4),'gilt',Math.sin(a)*.11,.88+Math.cos(a)*.11,.028);
    ray.rotation.z=-a;
  }
  const moon=group(p,'Moon hand',0,0,.298);
  box(moon,'silver',.026,.65,.025,0,.315,0);
  const phase=group(moon,'Two-sided moon phase',0,.652,.025);
  const halfA=new T.SphereGeometry(.067,18,12,0,Math.PI);
  const halfB=new T.SphereGeometry(.067,18,12,Math.PI,Math.PI);
  mesh(phase,halfA,'silver');mesh(phase,halfB,'dark');
  disk(p,'gold',.081,.055,0,0,.329);
  return {sun,moon,phase,zodiac};
}
function calendar(parent){
  const p=group(parent,'Lower calendar dial',0,1.61,.445);
  disk(p,'burgundy',1.33,.14);
  disk(p,'ivory',1.17,.045,0,0,.11);
  for(const r of [.27,.39,.52,.67,.81,.94,1.08,1.17,1.25,1.32])rim(p,r>.99?'gold':'edge',r,r>1.17?.023:.008,0,0,.141);
  legendRing(p,['JAN','FEB','MAR','APR','MAJ','JUN','JUL','AUG','SEP','OKT','NOV','DEC'],1.115,.153,'#594031',44);
  legendRing(p,Array.from({length:36},(_,i)=>String(i%31+1)),1.015,.155,'#83513a',29);
  legendRing(p,Array.from({length:42},(_,i)=>'ABCDEFG'[i%7]),.874,.155,'#594031',29);
  legendRing(p,Array.from({length:30},(_,i)=>i%3===0?'✦':'·'),.74,.155,'#80543f',37);
  legendRing(p,['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'],.6,.155,'#594031',45);
  const centre=disk(p,'green',.258,.032,0,0,.15);
  centre.name='Calendar central rosette';
  for(let i=0;i<8;i++){
    const a=i/8*TAU;
    const leaf=oval(p,'gilt',.039,.086,.02,Math.sin(a)*.113,Math.cos(a)*.113,.184);
    leaf.rotation.z=-a;
  }
  oval(p,'red',.053,.053,.025,0,0,.199);
}
function cabinet(parent){
  for(const [y,h,w] of [[.16,.22,3.98],[.34,.12,3.78],[2.98,.12,3.76],[3.75,.14,3.76],[6.26,.15,3.79],[6.44,.14,3.68]]){
    box(parent,'edge',w,h,.99,0,y,0);
    box(parent,'gold',w+.025,.027,.035,0,y+h*.32,.513);
  }
  box(parent,'oak',3.57,5.97,.80,0,3.36,0);
  for(const [y,h] of [[1.63,2.52],[3.34,.60],[5.00,2.48]]){
    box(parent,'burgundy',3.44,h,.067,0,y,.425);
    box(parent,'grain',3.34,h,.045,0,y,-.429);
  }
  for(const sign of [-1,1]){
    box(parent,'edge',.17,5.83,.21,sign*1.74,3.39,.42);
    box(parent,'gold',.045,5.81,.035,sign*1.67,3.39,.55);
    for(const z of [-.25,.25])box(parent,'grain',.028,5.72,.094,sign*1.800,3.37,z);
    for(const y of [.52,3.07,3.79,6.14])box(parent,'gilt',.21,.074,.11,sign*1.73,y,.48);
    for(const z of [-.09,.12])box(parent,'edge',.04,5.7,.09,sign*1.797,3.42,z);
  }
  for(const y of [.46,2.92,3.67,6.19,6.50])carvings(parent,3.45,y,.54,36);
  for(const x of [-1.40,1.40]) for(const y of [.57,2.59,3.91,5.92]){
    const cameo=oval(parent,'green',.21,.16,.048,x,y,.483);cameo.rotation.z=x*.12;
    for(let i=0;i<5;i++){
      const leaf=oval(parent,i%2?'gold':'edge',.035,.077,.026,x+(i-2)*.048,y,.545);
      leaf.rotation.z=(i-2)*.32;
    }
  }
  textFace(parent,'HOROLOGIVM · MIRABILE · LVNDENSE',2.24,.104,0,.474,.569);
}
export function createClock(){
  const root=new T.Group();root.name='Horologium Mirabile Lundense';
  cabinet(root);
  const {sun,moon,phase,zodiac}=astronomical(root);
  calendar(root);
  const stage=group(root,'Epiphany procession stage',0,3.035,.48);
  box(stage,'burgundy',3.29,.073,.59,0,.021,.17);
  box(stage,'gold',3.29,.032,.052,0,.057,.48);
  const gates=[-1.3,1.3].map(x=>{
    const gate=lancet(stage,x,.065,0,.525,.552);
    const leaf=group(gate,'Processional door hinge',-.199,0,.081);
    box(leaf,'green',.397,.417,.027,.198,.208,0);
    for(const q of [.073,.20,.323])box(leaf,'edge',.025,.412,.018,q,.205,.021);
    oval(leaf,'gold',.027,.023,.02,.332,.195,.024);
    return leaf;
  });
  lancet(stage,0,.047,-.022,.70,.608);
  const mary=person(stage,'Madonna', 'blue',{crown:true,halo:true});
  mary.p.position.set(0,.086,.107);mary.p.scale.setScalar(.87);
  box(stage,'gold',.33,.095,.19,0,.078,.099);
  const child=person(mary.body,'Christ Child','ivory',{halo:true});
  child.p.position.set(-.095,.135,.13);child.p.scale.setScalar(.40);child.p.rotation.z=.18;
  for(const x of [-.744,.744]){
    lancet(stage,x,.074,0,.37,.48);
    const figure=person(stage,x<0?'Saint Lawrence':'Carved attendant','red',{halo:true});
    figure.p.position.set(x,.104,.125);figure.p.scale.setScalar(.63);
  }
  const figures=['burgundy','green','blue','red','green','ivory'].map((color,i)=>
    person(stage,i%2===0?'King '+(1+i/2):'Royal attendant '+((i+1)/2),color,{crown:i%2===0,attendant:i%2!==0}));
  const herald=person(stage,'Processional herald','gold',{attendant:true});
  figures.unshift(herald);
  for(const {p} of figures){p.visible=false;p.scale.setScalar(.63);}

  const guardian=person(root,'Calendar pointer figure','red');
  guardian.p.position.set(-1.37,1.74,.64);guardian.p.scale.setScalar(.71);
  guardian.arm.rotation.z=.95;
  box(guardian.arm,'gilt',.025,.37,.026,.148,-.105,.057).rotation.z=1.02;
  const knights=[-1,1].map(side=>{
    const p=person(root,side<0?'Left striking knight':'Right striking knight','silver',{knight:true});
    p.p.position.set(side*.54,6.49,.22);
    p.p.scale.setScalar(1.02);
    p.p.rotation.y=-side*.37;
    p.arm.position.x=-side*.103;
    return p;
  });
  for(const x of [-1.36,-.37,.37,1.36]){
    box(root,'edge',.20,.12,.23,x,6.55,.18);
    mesh(root,new T.ConeGeometry(.106,.29,5),'gold',x,6.739,.19);
  }
  function update(seconds){
    const t=T.MathUtils.clamp(seconds,0,performanceSeconds);
    const advance=t/performanceSeconds;
    sun.rotation.z=-.66-advance*3.35;
    moon.rotation.z=1.03-advance*4.43;
    phase.rotation.y=.72+advance*TAU;
    zodiac.rotation.z=.17-advance*1.7;
    const strike=[.52,1.19,1.86].reduce((value,beat)=>value+
      Math.max(0,1-Math.abs(t-beat)/.24)**1.25,0);
    for(const [i,{p,arm,body}] of knights.entries()){
      const side=i===0?-1:1;
      arm.rotation.z=side*(.8+strike*.91);
      body.rotation.y=side*strike*.21;
      p.position.x=side*(.54-strike*.102);
    }
    const opening=T.MathUtils.clamp(Math.min((t-2.1)*2.1,(16.6-t)*1.5),0,1);
    for(const [i,gate] of gates.entries())gate.rotation.y=-(i===0?1:-1)*opening*1.24;
    for(const [i,{p,body}] of figures.entries()){
      const progress=(t-2.65-i*1.48)/4.2;
      p.visible=progress>0&&progress<1;
      p.position.set(T.MathUtils.lerp(-1.31,1.31,progress),.071+.018*Math.sin(progress*36),.42);
      p.rotation.y=.62+Math.sin(progress*17)*.085;
      body.rotation.x=i%2===1?Math.max(0,1-Math.abs(progress-.51)*5)*.51:0;
    }
  }
  update(0);
  return {root,update};
}
