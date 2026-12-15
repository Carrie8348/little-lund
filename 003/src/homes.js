import {rig} from './motion.js';
import * as T from '../vendor/three/three.module.js';
export function makeHome(town){
 let seed=13
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function group(parent,name,x=0,y=0,z=0){
  let g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g
 }
 const root=group(null,town?'Thomanderska huset':'Bosmålatorpet'),base=group(root,'Garden'),walls=group(root,'Exterior'),front=group(walls,'Opening facade'),roof=group(root,'Roof'),inside=group(root,'Rooms'),f=group(inside,'Furniture'),obj=group(inside,'Interactive objects'),lights=group(root,'Lighting')
 const materials=new Map(),shapes=new Map()
 function mesh(g,geo,c,x,y,z){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.96}))
  let m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m
 }
 function b(g,c,x,y,z,w,h,d,r=.025){
  r=Math.min(r,w*.45,h*.45,d*.45)
  let key=[w,h,d,r].join()
  if(!shapes.has(key)){
   let geo=new T.BoxGeometry(w,h,d,r?3:1,r?3:1,r?3:1),p=geo.attributes.position
   if(r){
    let lim=new T.Vector3(w/2-r,h/2-r,d/2-r)
    for(let i=0;i<p.count;i++){
     let v=new T.Vector3().fromBufferAttribute(p,i),q=v.clone().clamp(lim.clone().negate(),lim)
     v.sub(q).normalize().multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z)
    }
    geo.computeVertexNormals()
   }
   shapes.set(key,geo)
  }
  return mesh(g,shapes.get(key),c,x,y,z)
 }
 const sphere=new T.IcosahedronGeometry(1,1)
 function ball(g,c,x,y,z,a,h=a,d=a){let m=mesh(g,sphere,c,x,y,z);m.scale.set(a,h,d);return m}
 function pot(g,c,x,y,z,r,h,k=.78){return mesh(g,new T.CylinderGeometry(r,r*k,h,16),c,x,y,z)}
 const wood=0x77412c,dark=0x452d29,cream=0xffedc4,red=0xa84330,gold=0xd99942,green=0x41685a,blue=0x496879,stone=0x96897b,
 paint=town?0x84939e:0x493d31,trim=town?0x7d3126:0x887764,H=town?4:2,W=town?4:3.3
 b(base,wood,0,-.32,0,2*W+2,.45,6.1,.22)
 b(base,0x899355,0,-.12,0,2*W+2.03,.28,6.14,.135)
 b(base,stone,0,.1,0,2*W+.1,.22,3.54)
 const door=town?2.7:-1.08
 if(!town)for(let j=0;j<3;j++)b(base,stone,door,.035+j*.045,2.7-j*.34,1.42-j*.12,.12+j*.03,.37,.056)
 for(let s of [-1,1]){
  if(!town)continue
  for(let i=0;i<15;i++){
   let x=s*(.21+random()*1.23),z=2.15+random()*.57
   ball(base,[green,0x617c40,0x9ba949][i%3],x,.15,z,.24,.14+random()*.24,.24)
   if(i%2)for(let k=0;k<4;k++)ball(base,[cream,gold,red][i%3],x+random()*.2,.36+random()*.18,z,.066)
  }
  for(let i=0;i<11;i++)ball(base,0x62743f,s*(W+.45),.23,i*.42-2.25,.33,.32,.32)
  let x=s*(W+.38)
  b(base,wood,x,.92,-2,.18,1.9,.18)
  for(let i=0;i<13;i++)ball(base,[green,0x66833c,0x839843][i%3],x+random()-.5,1.48+random()*1.14,-2+random()-.5,.49,.59,.49)
 }
 function windowAt(parent,x0,y0,z0,scale=1){
  const g=group(parent,'Casement',x0,y0,z0),x=0,y=0,z=0
  g.scale.set(town?.75*scale:scale,town?.91*scale:scale,1)
  if(town)b(g,0xe6e1d6,0,0,-.02,1.08,1.45,.09)
  if(!town){
   b(g,trim,0,0,0,.68,.77,.1)
   for(let i of [-1,1])for(let j of [-1,1])b(g,0x243134,i*.139,j*.157,.064,.253,.288,.034)
   return
  }
  b(g,trim,x,y,z,1,1.36,.1)
  b(g,0x344c50,x,y,z+.064,.84,1.19,.06)
  for(let i of [-1,1])for(let j of [-1,0,1])b(g,j===1?0x94acac:0x57747d,x+i*.207,y+j*.39,z+.101,.36,.33,.025,.01)
  b(g,trim,x,y,z+.14,.053,1.2,.05)
  for(let j of [-1,1])b(g,trim,x,y+j*.195,z+.14,.86,.046,.05)
  b(g,trim,x,y-.68,z+.06,1.13,.09,.24)
 }
 for(let side of [-1,1]){
  let g=side===1?front:group(walls,'Rear');g.rotation.y=side===1?0:Math.PI
  b(g,paint,0,H/2+.18,1.68,W*2,H,.15)
  if(!town)boards(g,6.6,1.78)
  for(let s of [-1,1])b(g,town?paint:0x443933,s*(W-.07),H/2+.18,1.78,.16,H,.14)
  if(town){
   for(let x of [-2.62,-1.46,-.47,.89,2.7])windowAt(g,x,3.18,1.79)
   for(let x of side===1?[-2.42,-.83,.89]:[-3,-1.16,.76,2.7])windowAt(g,x,1.25,1.79)
  }else if(side===1)windowAt(g,1.01,1.64,1.87,.88)
  else for(let x of [-2,.87])windowAt(g,x,1.34,1.87)
  let end=group(walls,'Gable',side*(W-.07),0,0);end.rotation.y=side*Math.PI/2
  b(end,paint,0,H/2+.18,0,3.36,H,.14)
  if(!town){boards(end,3.36,.1);windowAt(end,0,1.35,.17)}
  
  if(town)for(let y=2.17;y<=H+.2;y+=2){
   b(g,cream,0,y,1.77,2*W+.2,.14,.22)
   b(end,cream,0,y,0,3.55,.14,.27)
  }
  let shape=new T.Shape();shape.moveTo(-1.78,0);shape.lineTo(1.78,0);shape.lineTo(0,1.16)
  let peak=group(roof,'Gable panel',side*(W-.1),H+.2,0);peak.rotation.y=side*Math.PI/2
  mesh(peak,new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false}),paint,0,0,0)
  if(town)for(let x of [-.57,.57])windowAt(peak,x,.39,.14,.4)
  let slope=group(roof,'Pitch',0,H+.77,side*1.01);slope.rotation.x=side*.57
  b(slope,town?0x394151:wood,0,0,0,2*W+.58,.19,2.46)
  if(town){
   for(let i=0;i<12;i++)b(slope,[0x48515a,0x505659][i%2],0,.11,i*.2-1.11,2*W+.55,.08,.23)
   for(let x of [-2.26,2.26]){
    b(slope,0xb7b5a7,x,.17,.1,.51,.055,.52)
    b(slope,0x39464d,x,.21,.1,.41,.035,.43)
   }
  }else{
   b(slope,0x706839,0,.116,0,7.06,.185,2.44,.08)
   grass(slope,5000,7,2.37,.19)
   for(let i=-6;i<=6;i++)b(slope,trim,i*.55,.08,side*1.22,.065,.37,.14)
  }
  b(slope,town?0x70747a:0x887968,0,.05,side*1.23,2*W+.7,.19,.12)
  if(town||side===1){
   let x=town?side*1.91:.84
   if(town){
   for(let i=0;i<7;i++)b(roof,i%2?0xa57452:0xb78a60,x,H+1.12+i*.135,-.38,.49,.14,.52)
   b(roof,dark,x,H+2.05,-.38,.6,.12,.63)
   }else{
    b(roof,0xf5eddb,x,3.55,-.08,.48,1.31,.55)
    b(roof,0x302a23,x,4.23,-.08,.43,.13,.5)
    for(let i of [-1,1])b(roof,0xf2e5ce,x+i*.189,4.23,-.08,.09,.16,.55)
    b(roof,stone,x,4.35,-.08,.65,.1,.67)
   }
  }
 }

 function boards(g,w,z){
  const n=Math.round(w/.165)
  for(let i=0;i<n;i++){
   let x=(i+.5)*w/n-w/2
   b(g,[0x4c423a,0x615448,0x594a40,0x4e4841,0x3e3732][Math.floor(random()*5)],x,1.18,z,w/n-.005,1.99,.081)
   if(i%2===0)b(g,0x433b34,x-w/n/2,1.18,z+.045,.034,1.98,.039)
   b(g,0x766959,x+.028,.59+random()*1.14,z+.043,.007,.13+random()*.43,.005,0)
  }
 }
 function grass(g,count,width,depth,y){
  let vertices=[],colors=[]
  for(let i=0;i<count;i++){
   let x=(random()-.5)*width,z=(random()-.5)*depth,h=.06+random()*.26,
   lean=.08*Math.sin(5*x+z)+random()*.1,r=.009+random()*.012
   vertices.push(x-r,y,z,x+r,y,z+.012,x+lean,y+h,z+random()*.1)
   let c=new T.Color([0xd6c485,0xcabd80,0xead298,0xb6a261,0x8c894c][Math.floor(random()*5)])
   for(let j of [.57,.72,1.14])colors.push(c.r*j,c.g*j,c.b*j)
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  g.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 }
 if(!town){
  root.scale.set(1.23,.81,1)
  for(let i=0;i<26;i++)b(base,[stone,0x746e64,0xa69b88][i%3],(i-12.5)*.255,.132,1.785,.268,.17+random()*.12,.25,.078)
  for(let x of [-2.79,2.93,1.07,-3.65,3.67]){
   let patch=group(base,'Meadow',x,.01,Math.abs(x)>3.4?0:2.44)
   grass(patch,430,.92,Math.abs(x)>3.4?5.56:.92,0)
  }
  b(front,0x211d19,door,1,1.88,.75,1.66,.08)
  for(let i of [-1,1])b(front,0x524539,door+i*.393,1.06,1.96,.105,1.82,.22)
  b(front,trim,door,.287,1.98,.8,.16,.25)
  let arch=group(front,'Curved entrance hood',door,1.98,2.08)
  for(let i=-10;i<=10;i++){
   let a=i*.102
   b(arch,0x978773,.55*Math.sin(a),.55*Math.cos(a)-.23,.155,.069,.112,.69,.012).rotation.z=-a
  }
  b(front,0xc4b49b,1.99,.47,2.12,1.55,.085,.36)
  b(front,trim,1.99,.173,2.12,1.1,.07,.07)
  for(let x of [1.46,2.52])for(let z of [2,2.24])b(front,trim,x,.247,z,.061,.445,.07).rotation.x=z===2?.18:-.18
  let hens=group(obj,'Hens')
  for(let i=0;i<2;i++){
   let hen=group(hens,'Hen',-2.15-i*.6,.184,2.53-i*.36)
   hen.rotation.y=i?-.63:2.7
   for(let z of [-.05,.05])pot(hen,gold,0,-.114,z,.014,.154)
   ball(hen,cream,0,.026,0,.149,.154,.105)
   ball(hen,cream,.105,.177,0,.079,.095,.082)
   ball(hen,red,.111,.267,0,.042,.041,.028)
   ball(hen,gold,.187,.171,0,.047,.021,.022)
   for(let z of [-.079,.079])ball(hen,dark,.124,.199,z,.012)
   ball(hen,0x836043,-.126,.113,0,.056,.117,.077).rotation.z=.62
  }
 }else{
  root.scale.set(1.13,.91,1)
  const portal=group(front,'Garden portal',door,.18,1.92)
  b(portal,0x522f26,0,.846,0,2.06,1.7,.15)
  for(let i of [-1,1]){
   b(portal,trim,i*.49,.77,.086,.96,1.51,.115)
   for(let y of [.5,1.22])b(portal,0x964434,i*.49,y,.152,.72,y===.5?.71:.36,.044)
   b(portal,cream,i*1.045,.745,0,.046,1.49,.18)
   b(portal,cream,i*.91,1.648,0,.046,.428,.18).rotation.z=i*.71
   ball(portal,gold,i*.074,.78,.187,.038)
  }
  b(portal,cream,0,1.81,0,1.58,.054,.18)
  for(let i=-2;i<=2;i++)b(portal,0x303334,i*.309,1.657,.097,.285,.18,.042)
  for(let j=0;j<3;j++)b(base,stone,door,.047+j*.045,2.7-j*.34,2.25-j*.1,.125+j*.03,.37)
  // Narrow return wing, removable with front so it never hides the salon.
  let wing=group(front,'Garden return',-3.99,0,2.25)
  b(wing,paint,0,2.17,0,1.83,4,.98)
  for(let y of [1.19,3.17])for(let x of [-.45,.45])windowAt(wing,x,y,.51,.85)
  for(let i of [-1,1])b(wing,0xb69b72,0,4.48,i*.28,2,.13,.91).rotation.x=i*.69
  b(wing,stone,0,.113,0,1.85,.22,1)
  b(wing,paint,0,4.34,0,1.83,.38,.48)
 }

 // Procedural ink on paper. Printed columns are schematic and contain no fabricated quotations.
 function paper(g,x,y,z,w,h,kind){
  const n=128,data=new Uint8Array(n*n*4)
  const [ground,ink]=[[0xe2cfa5,0xa37354],[0xb5c4b8,0x597369],[0xb1bfc5,0x5c7285],[0xd5c8ac,0x5f5644],[0xe3c9a9,0x966f54],[0xd8d2b5,0x684930],[0x52404a,0xc39764],[0xaba395,0x948e84],[0xc5aaa0,0x975e53]][kind]
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let u=i-64,v=j-64,r=Math.hypot(u,v),a=Math.atan2(v,u)
   let print=kind===4?(i%64<5||j%64<5||i%64===12||j%64===12):kind===3?(i<3||j<3||i>124||j>124||j>8&&j<18&&i>9&&i<118||j>23&&j%6<2&&i%40>6&&i%40<39&&random()>.18):
    (Math.abs(u)+Math.abs(v)>61&&Math.abs(u)+Math.abs(v)<64||r<13+6*Math.cos(6*a)||kind!==0&&Math.abs(r-32-7*Math.cos(a*4))<2)
   let color=print?ink:ground
   if(kind===5){
    let delta=Math.abs(Math.abs(u)-32-21*Math.sin(v*pi/64))
    let xx=(i+32)%64-32,yy=(j+32+(Math.abs(u)<32?0:32))%64-32
    color=delta<2.1||delta<6&&Math.cos(v*.7)>0||Math.abs(xx)<1.6&&Math.abs(yy)<14||Math.hypot(Math.abs(xx)-6,yy+4*Math.sin(xx*.32))<4||Math.hypot(xx,yy-12)<4?ink:ground
   }
   if(kind===6){
    let X=(i+32)%64-32,Y=(j+32+(Math.abs(u)<32?32:0))%64-32,R=Math.hypot(X,Y),A=Math.atan2(Y,X)
    color=R<4?0xe9b775:R<10+4*Math.sin(5*A)?0xb8805d:R<16+4*Math.sin(5*A)?0x714459:Math.abs(X-18*Math.sin(Y*.09))<1.6?0xbe9b75:Math.hypot(Math.abs(X)-21,Math.abs(Y)-18)<5?0x86724f:((i*37+j*17)%19<4?0x69556a:ground)
   }
   if(kind===7)color=(i*37+j*17)%23<3?ink:ground
   if(kind===8)color=Math.abs(u)+Math.abs(v)<22||Math.abs((i+j)%32-16)<2||Math.abs((i-j+128)%32-16)<2?ink:ground
   data.set([color>>16,(color>>8)&255,color&255,255],4*(j*n+i))
  }
  let map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  map.repeat.set(w*(kind===3?2.65:3),h*(kind===3?1.8:3))
  map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  let panel=b(g,0xffffff,x,y,z,w,h,.067,0)
  panel.material=new T.MeshStandardMaterial({map,roughness:1});return panel
 }
 // Local metres. Compensate for the nonuniform exterior art direction.
 const unit=town?.56:.7,span=town?7.62:5.43,D=town?2.63:2.08,Ht=town?3.04:2.14
 const walnut=0x613326,amber=0xa96032,pine=0xad7948,iron=0x342f30,linen=0xe6d6b7,china=0xfff9e9,brass=0xc18a39,ink=0x285574,claret=0x843d3e,sage=0x53756b
 const pair=[-1,1],pi=Math.PI
 const box=(...a)=>b(...a,0), sub=(g,x,z,a=0,name='',y=0)=>{let o=group(g,name,x,y,z);o.rotation.y=a;return o}
 function rod(g,c,a,d,r=.02,k=1){
  let p=new T.Vector3(...a),q=new T.Vector3(...d),v=q.clone().sub(p),m=p.add(q).multiplyScalar(.5)
  let o=pot(g,c,m.x,m.y,m.z,r,v.length(),k)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
 }
 function arc(g,c,points,r=.021){
  return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),14,r,6,false),c,0,0,0)
 }
 function ring(g,c,x,y,z,r,t=.009,flat=true){let o=mesh(g,new T.TorusGeometry(r,t,6,32),c,x,y,z);if(flat)o.rotation.x=pi/2;return o}
 function jug(g,x,y,z,c=china,s=1){
  let a=sub(g,x,z,0,'Pitcher',y);a.scale.setScalar(s)
  ball(a,c,0,.115,0,.102,.127,.102);pot(a,c,0,.235,0,.068,.09,.75);ring(a,brass,0,.278,0,.067)
  arc(a,c,[[.05,.23,0],[.15,.2,0],[.15,.12,0],[.08,.09,0]],.013)
 }
 function dish(g,x,y,z,r=.13,c=china){
  pot(g,c,x,y+.019,z,r,.038,.65);ring(g,c,x,y+.039,z,r,.008);ring(g,town?ink:amber,x,y+.041,z,r*.78,.004)
 }
 function leg(g,x,z,h,c){
  pot(g,c,x,h*.49,z,.037,h*.96,.61)
  if(town){for(let y of [.07,h-.12]){ball(g,c,x,y,z,.044,.058,.044);pot(g,brass,x,y-.046,z,.034,.014,1)}}
 }
 function table(g,x,z,w,d,h=.75,c=town?walnut:pine){
  let a=sub(g,x,z)
  for(let i of pair)for(let j of pair)leg(a,i*(w/2-.078),j*(d/2-.076),h-.05,c)
  b(a,c,0,h-.106,0,w-.1,.13,d-.1,.009);b(a,town?amber:c,0,h-.029,0,w,.058,d,.016)
  if(!town)for(let j of pair)box(a,wood,0,h,j*d/6,w,.002,.005)
  return a
 }
 function chair(g,x,z,rot=0,c=sage){
  let a=sub(g,x,z,rot,'Chair'),u=town?walnut:wood
  for(let i of pair){
   leg(a,.177*i,.174,.41,u)
   arc(a,u,[[.18*i,0,-.213],[.18*i,.415,-.16],[.197*i,.88,-.243]],.026)
   if(!town)rod(a,u,[.18*i,.17,-.18],[.18*i,.17,.18])
  }
  b(a,u,0,.397,0,.455,.06,.432)
  b(a,town?c:pine,0,.44,0,.438,.05,.41)
  b(a,u,0,.84,-.23,.465,.126,.05).rotation.x=-.16
  if(town)for(let s of pair)arc(a,amber,[[0,.46,-.17],[.13*s,.68,-.2],[0,.79,-.22]],.019)
  else for(let j of [-1,0,1])rod(a,u,[.1*j,.43,-.17],[.1*j,.82,-.23],.014)
  return a
 }
 function rug(g,x,z,w,d,c){
  box(g,c,x,.009,z,w,.017,d)
  for(let s of pair)for(let k of [.045,.092,.13]){
   box(g,k===.092?amber:linen,x,.019,z+s*(d/2-k),w-k*2,.004,.018)
   box(g,k===.092?amber:linen,x+s*(w/2-k),.019,z,.018,.004,d-k*2)
  }
  for(let i=-5;i<=5;i++)for(let j of pair)box(g,linen,x+i*w*.07,.021,z+j*(d/2-.21),.074,.004,.074).rotation.y=.785
 }
 function chest(g,x,z,w,h,n=3){
  let a=sub(g,x,z),c=town?walnut:wood
  b(a,c,0,h/2,0,w,h,.51)
  for(let i=0;i<n;i++){
   let y=(i+.5)*(h-.08)/n+.03
   b(a,town?0x88442a:pine,0,y,.263,w-.08,(h-.08)/n-.017,.035,.01)
   for(let s of pair)ball(a,town?brass:dark,s*w*.31,y,.301,.028)
  }
  b(a,c,0,h,0,w+.07,.056,.565)
 }
 function bed(g,x,z,rot,c){
  let a=sub(g,x,z,rot,'Pull-out bed')
  chest(a,0,.15,1.88,.39,1)
  b(a,wood,0,.26,-.25,1.94,.37,.38)
  for(let s of pair){b(a,wood,.96*s,.44,0,.069,.78,.9);b(a,pine,.96*s,.85,0,.084,.063,.95)}
  b(a,linen,0,.48,0,1.86,.18,.84,.078)
  b(a,c,.18,.592,.026,1.42,.125,.92,.055)
  for(let j=0;j<9;j++)for(let k of [0,.027])box(a,linen,-.43+j*.15+k,.656,.026,.012,.008,.837)
  b(a,cream,-.45,.655,.02,.22,.076,.88)
  b(a,china,-.72,.63,0,.4,.204,.697,.09).rotation.z=-.16
  for(let j=0;j<3;j++)b(a,[linen,c,linen][j],.68,.7+j*.054,.02,.38,.06,.72)
 }
 function windowBay(g,x,c){
  let a=sub(g.getObjectByName('Backdrop'),x,-D+.046,0,'Window')
  let h=town?1.89:1.04,y=town?1.59:1.21,w=town?1.33:1.03
  box(a,0xacc5cb,0,y,0,w,h,.064)
  for(let i of [-1,0,1])box(a,cream,i*w/2,y,.052,.059,h+.12,.09)
  for(let i=0;i<=(town?3:2);i++)box(a,cream,0,y-h/2+h*i/(town?3:2),.052,w,.052,.09)
  b(a,cream,0,y-h/2,0,w+.24,.08,.36)
  if(!town)return
  rod(a,brass,[-1.02,2.77,.14],[1.02,2.77,.14],.027)
  for(let s of pair)for(let i=0;i<6;i++){
   let u=i*.069,zz=.18+.035*(i%2)
   arc(a,i%2?c:new T.Color(c).multiplyScalar(.76).getHex(),[[s*(.46+u),2.73,zz],[s*(.55+u),2.19,zz+.05],[s*(.78+u*.44),1.25,zz],[s*(.62+u),.19,zz+.08]],.064)
   box(a,brass,s*(.78+u*.44),1.25,.25,.053,.064,.046)
  }
 }
 function art(g,x,y,w,k=0){
  let a=sub(g.getObjectByName('Backdrop'),x,-D+.05,0,'Framed landscape',y);a.scale.setScalar(w)
  box(a,walnut,0,0,0,1,.76,.08);box(a,brass,0,0,.048,.94,.71,.03);box(a,0xb6b8a1,0,0,.07,.85,.61,.025)
  if(k===2){
   box(a,0x68828c,0,-.157,.092,.843,.287,.013)
   for(let x of [-.21,.097]){
    ball(a,wood,x,-.109,.12,.128,.03,.015)
    rod(a,walnut,[x,-.11,.107],[x,.211,.107],.007)
    for(let i=0;i<8;i++)box(a,linen,x+.009+i*.012,.065-i*.012,.124,.013,.25-.027*i,.009)
   }
   return a
  }
  ball(a,cream,.19,.124,.088,.073,.073,.006)
  for(let i=0;i<4;i++)ball(a,[green,blue,sage,wood][(i+k)%4],-.23+i*.15,-.154,.093+i*.01,.19,.085+random()*.066,.01)
  for(let i=0;i<3;i++)ball(a,dark,(k%2?1:-1)*(.18+i*.06),-.02,.14,.037,.19-i*.05,.01)
  return a
 }
 function floor(level,edges,kinds){
  let y=.28+level*2,a=group(f,'Level '+level,0,y,0)
  a.scale.set(unit/root.scale.x,unit/root.scale.y,unit)
  let back=group(a,'Backdrop')
  for(let i=0;i<18;i++){
   let cut=level&&i<12?1.438:0
   box(a,(town?[0xb29478,0xc6aa8a,0xbfa283,0xb59a7d]:[0x8c7661,0x897460,0x927c69,0x86705f])[i%4],-cut/2,-.069,(i-8.5)*2*D/18,span*2+.18-cut,.137,2*D/18-.004)
  }
  for(let i=0;i<162;i++){
   let x=(random()-.5)*(2*span-1.6),z=random()*D*1.98-D
   if(level&&x>5.5)continue
   box(a,town?0x97795d:0x705a48,x,.001,z,.097+random()*.546,.0018,.003+random()*.004)
  }
  box(a,wood,0,-.104,D,.05+span*2,.06,.044)
  if(level){
   for(let j=0;j<12;j++)rod(a,walnut,[6.223,0,.833-j*.29],[6.223,.856,.833-j*.29],.026)
   rod(a,wood,[6.223,.865,-2.562],[6.223,.865,.833],.047)
  }
  for(let i=0;i<kinds.length;i++){
   let l=edges[i],r=edges[i+1],w=r-l
   paper(back,(l+r)/2,Ht/2,-D-.032,w,Ht,kinds[i])
   for(let t of [.09,Ht-.11])box(back,town?linen:wood,(l+r)/2,t,-D+.03,w,.16,.09)
   if(town&&kinds[i]!==6){
    box(back,0xb6a997,(l+r)/2,.32,-D+.012,w,.54,.04)
    box(back,linen,(l+r)/2,.61,-D+.04,w,.048,.08)
   }
   if(!i)continue
   let wall=group(a,'Wall '+l)
   let h=town?2.19:1.86,z=town?.55:.98
   for(let [p,q] of [[-D,z-.5],[z+.5,D]])box(wall,linen,l,Ht/2,(p+q)/2,.106,Ht,q-p)
   box(wall,linen,l,(Ht+h)/2,z,.106,Ht-h,1)
   for(let s of pair)box(wall,wood,l,h/2,z+s*.5,.144,h,.072)
   box(wall,wood,l,h,z,.15,.084,1.11)
   box(wall,town?walnut:wood,l,Ht/2,D,.13,Ht,.055)
  }
  for(let s of pair)paper(group(a,"Wall "+(s*span)),s*(span+.035),Ht/2,0,D*2,Ht,kinds[s<0?0:kinds.length-1]).rotation.y=pi/2
  return a
 }
 function hearth(g,x,bake){
  let a=sub(g,x,-1.61,0,bake?'Bake oven':'Fireplace')
  b(a,0xdac7a7,0,1.05,0,1.15,2.1,.71)
  b(a,iron,0,.61,.364,.868,.88,.039)
  ball(a,iron,0,1.01,.36,.434,.22,.022)
  b(a,stone,0,.09,.38,1.19,.18,.59)
  b(a,wood,0,1.31,.38,1.22,.09,.245)
  for(let i=0;i<5;i++)rod(a,i%2?dark:wood,[-.32,.22+i*.035,.4],[.26,.22+i*.035,.59],.046)
  rod(a,iron,[0,1.21,.5],[0,.85,.5])
  ring(a,iron,0,.75,.5,.16,.012,false);pot(a,iron,0,.61,.5,.172,.23,.74)
  for(let i of pair)rod(a,iron,[.48*i,.18,.59],[.54*i,1.13,.46],.014)
  if(bake){b(a,dark,0,1.72,.374,.61,.38,.07);ball(a,iron,0,1.87,.375,.31,.16,.04);box(a,brass,0,1.72,.422,.223,.037,.04)}
  else{jug(a,-.32,1.355,.403,green,.78);pot(a,iron,.25,1.45,.42,.074,.19)}
 }
 function wheel(g){
  let a=sub(g,-4.08,.225,-.27,'Spinning wheel')
  a.rotation.y=pi-.246
  b(a,wood,0,.37,0,1.26,.086,.205)
  for(let x of [-.49,.48])for(let s of pair)rod(a,wood,[x,.025,s*.23],[x*.86,.35,s*.067],.031,.68)
  for(let z of [-.078,.078])rod(a,wood,[-.22,.37,z],[-.22,.89,z],.033)
  for(let r of [.343,.384])ring(a,amber,-.22,.822,0,r,.016,false)
  for(let j=0;j<14;j++){
   let t=pi*j/7,x=Math.cos(t),y=Math.sin(t)
   rod(a,wood,[-.22,.822,0],[-.22+x*.384,.822+y*.384,0],.011)
   ball(a,pine,-.22+x*.25,.822+y*.25,0,.019)
  }
  rod(a,amber,[-.22,.822,-.132],[-.22,.822,.14],.053)
  rod(a,iron,[-.22,.822,.14],[-.29,.741,.14],.014)
  rod(a,wood,[-.29,.741,.14],[-.39,.09,.208],.014)
  b(a,pine,-.31,.078,.208,.18,.042,.41).rotation.x=.12
  for(let x of [.25,.545]){rod(a,wood,[x,.39,0],[x,.887,0],.029);ball(a,amber,x,.898,0,.04)}
  rod(a,iron,[.19,.795,0],[.64,.795,0],.014)
  rod(a,linen,[.32,.795,0],[.497,.795,0],.06)
  for(let x of [.31,.51])rod(a,wood,[x-.01,.795,0],[x+.01,.795,0],.081)
  for(let s of pair){
   rod(a,wood,[.29,.795,0],[.33,.795+s*.104,0],.012)
   rod(a,wood,[.33,.795+s*.104,0],[.51,.795+s*.104,0],.011)
   rod(a,linen,[-.04,.822+s*.337,0],[.51,.795+s*.077,0],.004)
  }
  rod(a,wood,[.58,.4,-.08],[.67,1.51,-.08],.018)
  ball(a,linen,.66,1.32,-.08,.087,.19,.09)
 }
 function writing(g,x,z){
  for(let i=0;i<3;i++)box(g,china,x,.757+i*.007,z,.365,.006,.292).rotation.y=.11*i
  for(let i=0;i<6;i++)box(g,dark,x,.776,z+i*.025-.09,.21-i*.011,.002,.003)
  pot(g,ink,x+.327,.808,z,.051,.114,1.25)
  rod(g,wood,[x+.32,.83,z],[x+.46,1.18,z],.006)
  ball(g,cream,x+.43,1.11,z,.025,.113,.011).rotation.z=-.4
 }
 if(!town){
  // Visual studies 03–05. The photo locations are not accession-verified.
  let a=floor(0,[-span,-2.61,-.37,span],[5,3,7]),back=a.getObjectByName('Backdrop')
  const plaster=0xe6e1d4,ox=0x803e32,slate=0x477a91,tin=0x90999a
  function bucket(x,z,s=1){
   let q=sub(a,x,z);q.scale.setScalar(s)
   pot(q,tin,0,.177,0,.198,.348,.76);pot(q,0x535960,0,.352,0,.184,.01,1)
   for(let y of [.04,.078,.297,.349])ring(q,0xb7bdba,0,y,0,.154+y*.136,.008)
   arc(q,iron,[[-.19,.28,0],[0,.471,.094],[.19,.28,0]],.007)
  }
  function crest(g,x,y,z,w,c){
   let q=sub(g,x,z,0,'Carved crest',y)
   for(let i=-16;i<=16;i++){
    let t=i/16,h=(w>1?.346:.151)+.068*Math.cos(2*pi*t)+.088*Math.exp(-t*t*10)
    box(q,c,i*w/33,h/2,0,w/32,h,.046)
   }
   for(let s of pair)arc(q,amber,[[0,.087,.03],[s*w*.264,.061,.03],[s*w*.404,.132,.03],[s*w*.347,.154,.03]],.011)
  }
  // Whitewashed reveal, dark dado and vine print
  box(back,ox,-4.02,.332,-2.025,2.785,.657,.079)
  box(back,dark,-4.02,.677,-1.98,2.788,.042,.063)
  for(let x of [-5.367,-2.68]){
   let w=group(a,'Wall '+x)
   let len=x< -4?4.12:2.5
   paper(w,x,1.08,-D+len/2,len,2.1,5).rotation.y=pi/2
   box(w,ox,x+(x< -4?.043:-.043),.336,-D+len/2,.055,.673,len)
  }
  let fp=sub(a,-3.489,-1.889)
  box(fp,plaster,0,.886,0,.842,1.76,.324)
  box(fp,0x4f4944,0,.819,.166,.531,1.274,.036)
  for(let s of pair)b(fp,plaster,.344*s,.824,.209,.154,1.36,.147)
  b(fp,plaster,0,1.602,.176,.85,.331,.24)
  box(fp,stone,0,.099,.203,.915,.197,.482)
  windowBay(a,-4.755)
  table(a,-4.691,-1.461,1.148,.678,.75,0x87674b)
  pot(a,dark,-4.6,.848,-1.46,.193,.181,.49);ring(a,pine,-4.6,.946,-1.46,.191)
  wheel(a)
  let seat=chair(a,-3.041,1.203,-.699)
  crest(seat,0,.841,-.241,.474,wood)
  for(let s of pair)arc(seat,0x365660,[[s*.155,.439,-.135],[s*.234,.782,-.195],[s*.179,1.048,-.236],[s*.086,1.049,-.229]],.019)
  for(let s of pair)arc(seat,wood,[[s*.068,.917,-.19],[s*.139,1.049,-.224],[s*.052,1.124,-.207],[0,1.066,-.205]],.024)
  let rack=sub(a,-3.019,-.474,.455)
  for(let i=0;i<3;i++)rod(rack,wood,[.257*Math.cos(i*2.094),0,.257*Math.sin(i*2.094)],[0,.297,0],.024)
  rod(rack,wood,[0,.236,0],[0,1.408,0],.024)
  for(let y of [.588,1.347])rod(rack,wood,[-.266,y,0],[.266,y,0],.026)
  for(let s of pair)rod(rack,dark,[s*.25,.588,0],[s*.25,1.347,0],.014)
  pot(a,dark,-4.962,.121,.893,.311,.221,.951)
  for(let k=0;k<4;k++)ball(a,linen,-5.077+k*.079,.236,.902,.101,.091,.113)
  // Iron range with masonry base, glazed splashback and enamel kettle
  for(let side of [0,1]){
   let q=sub(a,side?-.477:-1.185,-1.989,side?-pi/2:0)
   for(let i=0;i<(side?6:9);i++)for(let j=0;j<6;j++)box(q,0xe6e8df,side?i*.166:(i-4)*.166,.661+j*.166,.024,.161,.161,.028)
  }
  let st=sub(a,-1.124,-1.548)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(st,0xc0a276,(i-1.5)*.255,.064+j*.125,0,.249,.119,.714)
  b(st,iron,0,.632,0,1.049,.366,.739);b(st,0x272425,0,.844,0,1.118,.077,.82)
  for(let s of pair){
   ring(st,0x605652,.258*s,.89,0,.167)
   b(st,0x1e1e21,s*.249,.654,.382,.439,.249,.036)
   rod(st,tin,[s*.249-.107,.705,.419],[s*.249+.107,.705,.419],.014)
  }
  let k=sub(st,.145,-.021,0,'Blue enamel kettle',.89),enamel=0x167da4
  ball(k,enamel,0,.118,0,.165,.145,.145);pot(k,enamel,0,.239,0,.093,.041)
  arc(k,enamel,[[-.117,.167,0],[-.131,.329,0],[0,.391,0],[.131,.329,0],[.117,.167,0]],.018)
  arc(k,enamel,[[-.116,.084,0],[-.216,.143,0],[-.246,.221,0]],.031)
  let flue=sub(st,-.419,-.293)
  pot(flue,iron,0,1.182,0,.056,.61,1)
  for(let j=0;j<3;j++){
   let x=-1.978+j*.162
   rod(back,iron,[x,1.178,-1.856],[x,1.606,-1.856],.012)
   ball(back,tin,x,1.184,-1.856,.047,.069,.021)
  }
  let work=table(a,-2.023,-.631,.722,1.679,.764,slate)
  for(let i=0;i<19;i++)box(work,0x91a3a1,random()*.508-.254,.765,random()*1.46-.73,.004,.004,.083+random()*.14)
  box(work,slate,0,.625,.821,.597,.146,.043);ball(work,iron,0,.62,.856,.021)
  dish(work,0,.769,.393,.211);ball(work,pine,0,.857,.39,.189,.072,.135)
  for(let j=0;j<3;j++)ball(work,linen,j*.093-.093,.821,-.028,.041,.058,.042)
  box(work,wood,.358,.64,0,.037,.239,1.635)
  for(let j=0;j<3;j++)box(work,slate,-.21+j*.209,.627,.849,.049,.015,.013)
  pot(work,china,0,.862,-.368,.139,.191,.524);ring(work,ink,0,.952,-.368,.137)
  b(back,linen,-2.136,1.65,-1.875,.82,.039,.311)
  for(let i=0;i<3;i++)jug(back,-2.391+.234*i,1.678,-1.873,[china,pine,green][i],.739)
  chair(a,-.798,-.466,-.394)
  for(let i=0;i<6;i++)b(a,0x8db7ce,-.978+i*.055,.82,-.674,.071,.399,.037).rotation.z=.081
  for(let i of pair)ball(back,iron,-1.4+.101*i,1.864,-1.853,.071,.186,.033)
  bucket(-1.417,-.581);bucket(-2.268,1.171,1.1)
  box(a,dark,-1.385,.013,.868,1.076,.027,.88)
  for(let j=0;j<6;j++)box(a,pine,-1.385,.033,.52+j*.14,1.025,.027,.131)
  ring(a,iron,-1.392,.059,1.106,.081,.013)
  // A low white beam ceiling, cut back for orbit views
  paper(roof,1.47,2.22,0,3.32,3.13,0).rotation.x=pi/2
  for(let z of [-1.962,-1.222,-.482])box(a,plaster,2.53,2.124,z,5.758,.094,.093)
  for(let i=0;i<9;i++)box(back,0xe3dfd1,-.027+i*.627,2.13,-1.71,.618,.04,.706)
  hearth(a,.319,false)
  bed(a,1.941,-1.499,0,0x917151);crest(a,1.941,.656,-1.913,1.932,wood)
  bed(a,.204,.552,-pi/2,0x89715c)
  windowBay(a,3.559)
  for(let i of pair)box(back,plaster,3.559+i*.259,1.215,-1.962,.026,.998,.035)
  for(let i of pair)box(back,plaster,3.559,1.215+i*.175,-1.962,1.022,.026,.035)
  for(let j=0;j<4;j++)for(let i=0;i<23;i++)box(back,[0xa6845d,0xc4ad85,0xc4ad85,0xe3cca5][i%2+2*(j%2)],2.953+i*.055,1.698+j*.054,-1.903+.014*Math.sin(i),.056,.055,.035)
  table(a,3.538,-1.307,1.159,.771)
  for(let [x,z,r] of [[2.708,-.94,1.093],[4.398,-1.023,-1.372],[3.327,-.568,2.832]])chair(a,x,z,r)
  dish(a,3.427,.751,-1.235);jug(a,3.829,.75,-1.537,linen,.716)
  let l=sub(a,3.538,-1.307,0,'Paraffin lamp')
  rod(l,iron,[0,2.14,0],[0,1.562,0],.008)
  pot(l,green,0,1.456,0,.065,.093,1.93);ball(l,brass,0,1.335,0,.075,.061,.073)
  pot(l,cream,0,1.499,0,.036,.226,1.32);ring(l,iron,0,1.472,0,.155,.007,false)
  chest(a,4.817,-1.722,1.015,1.135)
  b(back,walnut,2.483,1.498,-1.993,.346,.64,.121)
  ball(back,linen,2.483,1.629,-1.921,.129,.135,.021)
  rod(back,dark,[2.483,1.628,-1.893],[2.566,1.657,-1.893],.009)
  ball(back,brass,2.483,1.324,-1.921,.061,.064,.021)
  for(let x of [2.474,3.758]){
   box(a,linen,x,.009,.981,1.051,.016,2.117)
   for(let i=0;i<27;i++)box(a,i%5?0xc2bcb0:0x788897,x,.019,.016+i*.074,1.05,.004,i%5?.011:.032)
  }
  let loom=sub(a,4.851,-.767,.225)
  ring(loom,wood,0,.593,0,.348,.021,false)
  for(let j=0;j<8;j++)box(loom,wood,0,.593,0,.013,.692,.018).rotation.z=j*pi/8
  for(let s of pair)rod(loom,wood,[s*.264,0,0],[0,.593,0],.032)
  bucket(1.273,1.477,1.498)
  let patch=sub(base,2.14,2.57)
  b(patch,0x614634,0,.046,0,1.698,.088,.62)
  for(let j of pair)for(let i=0;i<5;i++)for(let k=0;k<5;k++){
   let t=k*1.257
   ball(patch,k%2?0x789354:0x527947,(i-2)*.325+.068*Math.cos(t),.163,.136*j+.068*Math.sin(t),.071,.102,.069).rotation.z=Math.cos(t)*.67
  }
 }else{
  function stove(g,x){
   let a=sub(g.getObjectByName("Backdrop"),x,-2.059,0,'Tiled stove')
   for(let j=0;j<10;j++){
    let y=.14+.271*j,r=j<4?.441:.362
    pot(a,china,0,y,0,r,.267,1)
    for(let i=-2;i<=2;i++){
     let t=i*pi/5
     if(j%3===2)ball(a,ink,r*Math.sin(t),y,r*Math.cos(t),.024,.053,.024)
    }
   }
   for(let [y,r] of [[.078,.49],[1.09,.5],[2.67,.43],[2.78,.469]]){pot(a,cream,0,y,0,r,.104,1);ring(a,ink,0,y+.031,0,r)}
   for(let i of pair){b(a,brass,.097*i,.674,.431,.184,.324,.039);ball(a,iron,i*.043,.66,.46,.017)}
  }
  function sofa(g,x,z,c){
   let a=sub(g,x,z)
   for(let s of pair)for(let t of pair)leg(a,s*.897,t*.297,.314,walnut)
   b(a,walnut,0,.302,0,2.14,.186,.793)
   b(a,c,0,.455,.02,1.966,.185,.739,.088)
   b(a,c,0,.738,-.327,2,.81,.19,.09)
   arc(a,amber,[[-1,.92,-.32],[-.93,1.18,-.32],[0,1.237,-.34],[.93,1.18,-.32],[1,.92,-.32]],.048)
   for(let s of pair){
    rod(a,c,[.902*s,.667,-.274],[.902*s,.667,.323],.14)
    arc(a,walnut,[[.84*s,.337,.39],[1.062*s,.628,.39],[.946*s,.795,.39],[.85*s,.69,.39],[.927*s,.643,.39]],.046)
    if(c!==0xc76c29)b(a,0xd7a664,.616*s,.761,-.073,.414,.401,.171,.075).rotation.z=s*.275
   }
   for(let i=-3;i<=3;i++)ball(a,brass,.24*i,.937,-.227,.019)
  }
  function tea(g,x,z){
   pot(g,walnut,x,.336,z,.095,.641,1.69);pot(g,amber,x,.679,z,.526,.072,1)
   for(let i of pair){
    dish(g,x+.26*i,.718,z+.096,.109)
    const cup=pot(g,china,x+.26*i,.813,z+.096,.072,.113,.681)
    if(x===-2.505&&i===1){
     // Open the existing sealed top for the liquid, keeping the exterior profile.
     const geo=cup.geometry,idx=geo.index.array,top=geo.groups[1]
     geo.setIndex([...idx.slice(0,top.start),...idx.slice(top.start+top.count)])
     geo.clearGroups()
     const inner=mesh(g,new T.CylinderGeometry(.067,.046,.103,16,1,true),china,x+.26*i,.818,z+.096)
     inner.material=inner.material.clone();inner.material.side=T.BackSide
     for(let k=0;k<inner.geometry.index.count;k+=3){const a=inner.geometry.index.array;[a[k],a[k+1]]=[a[k+1],a[k]]}
    }
    ring(g,brass,x+.26*i,.869,z+.096,.071,.005)
    ring(g,china,x+.26*i+.074,.815,z+.096,.034,.009,false)
   }
   jug(g,x,.715,z-.159);if(x<0)g.children.at(-1).name="Serving jug"
  }
  let a=floor(0,[-span,-4.24,.091,4.417,span],[1,4,0,2])
  windowBay(a,-5.491,blue);bed(a,-6.984,-.735,-pi/2,sage)
  table(a,-5.47,-1.788,1.393,.653);writing(a,-5.529,-1.801);chair(a,-5.619,-1.039,2.91)
  rug(a,-5.962,.839,2.528,1.186,blue)
  chest(a,-4.922,1.871,1.067,.702);dish(a,-5.063,.738,1.898,.189);jug(a,-4.61,.739,1.87)
  windowBay(a,-1.306,claret);box(a,amber,-1.306,.085,-1.896,1.923,.164,1.179)
  chair(a,-1.154,-1.826,-.5).position.y=.167
  art(a,-3.015,1.924,1.41,1);sofa(a,-2.97,-1.826,sage)
  rug(a,-2.032,.295,3.588,2.511,claret);tea(a,-2.505,-.183)
  chair(a,-3.532,.586,2.34);chair(a,-1.472,.692,-2.38)
  chest(a,-.569,1.714,.967,.836)
  for(let j=0;j<3;j++)b(a,[amber,green,linen][j],-.56,.91+j*.054,1.735,.534,.055,.384)
  let clock=sub(a,-.462,-2.263,0,"Longcase")
  b(clock,walnut,0,1.107,0,.478,2.192,.354);b(clock,amber,0,.899,.182,.316,1.334,.041)
  rod(clock,brass,[0,1.533,.205],[0,.54,.205],.009);ball(clock,brass,0,.56,.206,.109,.109,.026)
  ball(clock,wood,0,1.976,0,.341,.404,.209);ring(clock,brass,0,1.965,.217,.254,.024,false)
  ball(clock,china,0,1.965,.211,.251,.251,.034)
  for(let j=0;j<12;j++)ball(clock,iron,.207*Math.sin(j*pi/6),1.965+.207*Math.cos(j*pi/6),.245,.013)
  for(let x of [-.134,.099])rod(clock,iron,[0,1.965,.253],[x,2.057,.253],.009)
  stove(a,.705);windowBay(a,3.436,sage)
  chest(a,1.943,-2.238,1.412,.861)
  for(let j=0;j<3;j++){
   b(a,walnut,1.943,1.33+j*.464,-2.262,1.467,.061,.477)
   for(let i=0;i<3;i++){
    let x=1.513+i*.428
    if(j===0)jug(a,x,.898,-2.214,i===1?ink:china,1.28)
    else {let p=sub(a,x,-2.213,0,'Plate',1.104+j*.465);p.rotation.x=1.323;dish(p,0,0,0,.192)}
   }
  }
  for(let s of pair)box(a,walnut,1.943+s*.693,1.56,-2.268,.079,1.362,.488)
  rug(a,2.19,.483,3.846,2.975,blue)
  table(a,2.17,.392,2.256,1.164);b(a,china,2.17,.757,.392,2.302,.023,1.216)
  for(let s of pair)box(a,linen,2.17,.664,.392+s*.599,2.289,.18,.018)
  for(let [x,z,r] of [[1.587,-.012,0],[2.743,-.012,0],[1.587,.794,pi],[2.743,.794,pi],[3.075,.392,-pi/2]]){
   chair(a,x-.501*Math.sin(r),z-.507*Math.cos(r),r,claret)
   let p=sub(a,x,z,r)
   dish(p,0,.77,0,.142);dish(p,0,.812,0,.104)
   for(let s of pair)rod(p,brass,[.176*s,.782,-.105],[.176*s,.782,.1],.008)
   pot(p,0xacb5ac,-.156,.839,.134,.042,.127,.48)
  }
  let candles=group(a,'Candles')
  for(let x of [1.667,2.658]){
   pot(candles,brass,x,.807,.386,.084,.077,1.3);pot(candles,brass,x,.952,.386,.034,.249,1)
   pot(candles,china,x,1.22,.386,.026,.29,1);ball(candles,gold,x,1.417,.386,.02,.055,.02)
  }
  dish(a,2.163,.773,.392,.185)
  for(let j=0;j<8;j++)ball(a,j%2?red:gold,2.163+.095*Math.sin(j),.876,.392+.095*Math.cos(j),.053)
  rug(a,5.483,.69,1.355,3.421,claret)
  for(let i=0;i<16;i++){
   let z=-2.347+i*.214,h=.201*(i+1)
   b(a,wood,6.852,h-.045,z,1.128,.09,.228)
   box(a,amber,6.852,h-.143,z+.091,1.103,.2,.043)
   if(i<11)rod(a,walnut,[7.368,h,z],[7.368,h+.807,z],.024)
  }
  rod(a,walnut,[7.368,1.006,-2.347],[7.368,3.016,-.207],.054)
  art(a,5.269,1.88,1.141)
  box(a,walnut,6.037,1.823,-2.523,.295,.131,.054)
  rod(a,brass,[6.037,1.82,-2.505],[6.037,1.82,-2.33],.016)
  ball(a,wood,6.037,1.708,-2.328,.224,.223,.053)
  ball(a,dark,6.037,1.708,-2.289,.141,.141,.109)
  chest(a,5.401,-2.241,1.316,.744);jug(a,5.419,.776,-2.21,ink,1.42)
  let u=floor(1,[-span,-3.561,1.491,span],[2,6,0])
  stove(u,-6.998);windowBay(u,-5.278,claret)
  rug(u,-5.398,.198,3.445,3.046,sage)
  let p=sub(u,-5.366,-.744,.078,'Piano')
  for(let x of [-.87,.87])for(let z of [-.358,.358])leg(p,x,z,.69,walnut)
  b(p,walnut,0,.692,0,2.036,.148,.927)
  b(p,amber,0,.859,-.147,2.05,.243,.644)
  b(p,walnut,0,1,-.147,2.092,.054,.691)
  box(p,brass,0,.894,.18,2.001,.012,.014)
  for(let j=0;j<43;j++){
   let x=(j-21)*.031
   box(p,china,x,.786,.331,.0295,.044,.307).name="Key "+j
   if(![2,6].includes(j%7)&&j<42)box(p,iron,x+.015,.827,.271,.016,.045,.179)
  }
  for(let s of pair){
   b(p,wood,s*.843,.856,.331,.342,.185,.296)
   rod(p,wood,[s*.22,1.019,.14],[s*.22,1.394,.027],.018)
   let page=sub(p,s*.136,.118,s*.09,'Score',1.226);page.rotation.x=-.26
   box(page,china,0,0,0,.269,.347,.014)
   for(let i=0;i<4;i++){
    for(let j=0;j<5;j++)box(page,dark,0,i*.072+j*.008-.122,.009,.222,.002,.001)
    for(let j=0;j<6;j++)ball(page,iron,-.09+j*.036,i*.072+random()*.035-.121,.011,.007,.005,.002)
   }
  }
  b(p,wood,0,1.048,.154,.69,.036,.055)
  pot(u,walnut,-5.286,.24,.169,.069,.48,1.28);pot(u,walnut,-5.286,.053,.169,.234,.104);pot(u,claret,-5.286,.486,.169,.251,.121,1)
  chair(u,-4.169,1.237,-2.126,blue);chest(u,-6.931,1.481,.997,.783)
  for(let i=0;i<5;i++)box(u,linen,-6.934,.827+i*.014,1.481,.41,.013,.32).rotation.y=i*.121
  // Salon study. The axial opening is a sectional interpretation.
  const ebony=0x251e22,orange=0xc76c29,gilt=0xc59544
  const hall=sub(u,-1.035,0)
  for(let x of [-3.489,1.419]){
   let q=group(u,'Wall '+x)
   paper(q,x,1.52,-1.283,2.626,3.012,6).rotation.y=pi/2
   paper(q,x,1.52,1.818,1.502,3.012,6).rotation.y=pi/2
  }
  let lounge=sub(hall,-1.709,-.269,1.218)
  sofa(lounge,0,0,orange)
  b(lounge,orange,0,1.187,-.295,.755,.312,.149,.066)
  arc(lounge,walnut,[[-.55,1.141,-.28],[-.373,1.213,-.28],[-.298,1.367,-.28],[.298,1.367,-.28],[.373,1.213,-.28],[.55,1.141,-.28]],.049)
  let bench=sub(hall,1.883,.39,-1.291)
  for(let s of pair){
   for(let z of [-.311,.311])leg(bench,s*1.059,z,.446,ebony)
   arc(bench,ebony,[[s*1.094,.42,.337],[s*1.12,.826,.339],[s*1.12,.831,-.338],[s*1.094,.421,-.338]],.036)
   arc(bench,ebony,[[s*1.112,.442,.284],[s*1.112,.593,.207],[s*1.112,.591,-.194],[s*1.112,.442,-.288]],.022)
  }
  b(bench,ebony,0,.421,0,2.24,.146,.771,.055)
  let furnace=sub(hall,-2.083,1.275,.139)
  furnace.scale.set(.805,1,.87)
  for(let i=0;i<5;i++)for(let j=0;j<12;j++)box(furnace,[0xa2bac9,0xacc2d1,0xaec6d4][(i+j)%3],(i-2)*.191,.12+j*.233,0,.188,.23,.832)
  for(let y of [.088,.36,2.771,2.902])b(furnace,0xacc5da,0,y,0,1.058,.123,.946)
  for(let i of pair){b(furnace,0x49332b,i*.124,.755,.431,.237,.455,.047);ball(furnace,brass,i*.046,.751,.477,.026)}
  let ormolu=sub(hall,-1.879,-1.515,0,'Ormolu ormolu',1.973)
  ball(ormolu,walnut,0,0,0,.294,.443,.071)
  for(let i=0;i<18;i++){
   let t=i*pi/9
   ball(ormolu,gilt,.273*Math.cos(t),.414*Math.sin(t),.064,.058,.094,.038).rotation.z=t-pi/2
  }
  for(let s of pair)ball(ormolu,brass,0,.46*s,.087,.085,.134,.061)
  ring(ormolu,gilt,0,0,.119,.22,.031,false);ball(ormolu,cream,0,0,.101,.21,.21,.047)
  for(let i=0;i<12;i++)ball(ormolu,ebony,.174*Math.cos(i*pi/6),.174*Math.sin(i*pi/6),.146,.008,.015,.006)
  for(let x of [-.129,.087])rod(ormolu,ebony,[0,0,.156],[x,.074,.156],.009)
  art(u,-2.308,1.747,.572).position.z=-1.506
  art(u,.891,1.934,.729,2).position.z=-1.509
  let portal=sub(hall,.218,-1.601)
  // Inner partition and threshold, set forward of the rear shell
  for(let sign of pair){
   let x=sign<0?-1.734:1.521,w=sign<0?1.954:1.542
   paper(portal,x,1.51,0,w,3.013,6)
  }
  paper(portal,0,2.734,0,1.598,.596,6)
  let glimpse=sub(hall,.207,-2.285)
  table(glimpse,0,0,1.16,.469)
  b(glimpse,linen,0,.735,0,1.214,.112,.519)
  jug(glimpse,.175,.799,0,china)
  chair(glimpse,-.407,.467,2.635,orange)
  art(u,-.789,1.786,.811,0)
  // Recessed panel pair, plus open leaves at the actual side connection
  for(let sign of pair){
   let leaf=sub(portal,.907*sign,.322,-sign*1.134)
   box(leaf,0xcac5bb,0,1.186,0,.709,2.363,.073)
   for(let y of [.466,1.64]){
    box(leaf,linen,0,y,.054,.574,y<1?.694:1.291,.038)
    box(leaf,0xbfb9ad,0,y,.079,.493,y<1?.604:1.205,.032)
   }
   ball(leaf,brass,-.277*sign,1.052,.137,.041)
  }
  box(portal,cream,0,2.42,0,1.709,.128,.213)
  for(let sign of pair)box(portal,cream,.768*sign,1.187,0,.093,2.372,.159)
  for(let z of [-1.469,.922]){
   let q=sub(hall,2.316,z,-pi/2)
   box(q,0xc8d7dc,0,1.627,0,1.295,1.977,.057)
   for(let i of [-1,0,1])box(q,china,i*.637,1.628,.049,.042,2,.079)
   for(let i of pair)for(let k=0;k<4;k++)arc(q,k%2?china:0xe9e5da,[[i*(.484+k*.064),2.899,.088],[i*(.543+k*.064),1.613,.134],[i*(.579+k*.064),.109,.184]],.058)
  }
  let teaTable=sub(hall,.303,.727)
  pot(teaTable,walnut,0,.396,0,.082,.753,1.94);pot(teaTable,wood,0,.766,0,.606,.06,1)
  let cloth=paper(teaTable,0,0,0,1,1,8)
  cloth.geometry=new T.CylinderGeometry(.61,.706,.617,80,10,true)
  cloth.material.side=T.DoubleSide;cloth.material.map.repeat.set(10,2)
  let coord=cloth.geometry.attributes.position
  for(let i=0;i<coord.count;i++){
   let t=i%81*pi/40,h=Math.floor(i/81)/10,r=.616+h*(.07+.034*Math.cos(t*16))
   coord.setXYZ(i,Math.sin(t)*r,.804-h*(.549+.061*Math.cos(t*4)),Math.cos(t)*r)
   if(h===1)rod(teaTable,i%2?linen:0x9d7558,[coord.getX(i),coord.getY(i),coord.getZ(i)],[coord.getX(i)*1.01,coord.getY(i)-.084,coord.getZ(i)*1.01],.008)
  }
  coord.needsUpdate=true;cloth.geometry.computeVertexNormals()
  pot(teaTable,0xc4a899,0,.794,0,.619,.023,1);dish(teaTable,0,.808,0,.164,wood)
  for(let [x,z,r,c] of [[-.607,1.634,-.543,ebony],[-.901,.248,.727,orange],[-.236,-.792,.322,orange]]){
   let q=sub(hall,x,z,r)
   for(let s of pair)for(let t of pair)rod(q,ebony,[s*.233,.02,t*.212],[s*.188,.428,t*.161],.024,.667)
   b(q,c,0,.454,0,.536,.119,.466,.048)
   for(let s of pair)arc(q,ebony,[[s*.21,.38,.187],[s*.271,.607,.198],[s*.271,.628,-.187],[s*.21,.396,-.188]],.022)
  }
  let chandelier=sub(hall,-.126,-.395,0,"Chandelier")
  rod(chandelier,gilt,[0,2.194,0],[0,3.048,0],.022)
  for(let i=0;i<8;i++){
   let q=sub(chandelier,0,0,i*pi/4)
   arc(q,gilt,[[0,2.436,0],[.182,2.231,0],[.387,2.233,0],[.454,2.386,0]],.017)
   pot(q,gilt,.454,2.401,0,.069,.061)
   pot(q,china,.454,2.509,0,.016,.174,1)
   ball(q,linen,.335,2.141,0,.028,.068,.025)
  }
  ball(chandelier,gilt,0,2.246,0,.119,.157,.119)
  // Book wall with a real open bay. A shallow study is visible behind it.
  let books=group(u.getObjectByName('Backdrop'),'Books')
  const bindings=[0x554135,0x957953,0x665342,0xc4ad85,0x836043,0x413431,0x776853,0x9d876f]
  function stack(x,y,z,w,rows,rot=0){
   let q=sub(books,x,z,rot,'Shelving',y)
   for(let s of pair)box(q,walnut,s*(w/2-.022),rows*.181,0,.05,rows*.362+.061,.354)
   for(let j=0;j<=rows;j++){
    let h=.042+j*.355
    box(q,0x493126,0,h,0,w,.039,.368)
    if(j===rows)break
    let base=.195+random()*.08
    for(let d=-w/2+.058;d<w/2-.114;){
     let width=.038+random()*.053,height=base+.031*random(),z=.05+random()*.022
     let v=sub(q,d+width/2,z,0,'Binding',h+.021)
     if(x===5.638&&j===4&&d>-.22&&!books.getObjectByName('Reading copy'))v.name='Reading copy'
     box(v,bindings[Math.floor(random()*8)],0,height/2,0,width-.002,height,.201)
     for(let yy of [.035,height-.039])box(v,0xbf995c,0,yy,.102,width*.947,.006,.003)
     if(random()<.431)box(v,0x412d22,0,height-.079,.103,width*.91,.041,.004)
     if(d>w/2-.221)v.rotation.z=-.105
     d+=width
    }
   }
  }
  for(let x of [2.068,3.153,5.638])stack(x,0,-.655,1.082,8)
  stack(4.397,2.13,-.655,1.405,2)
  stack(5.961,0,-1.683,1.644,8,-pi/2)
  stack(2.114,0,-2.378,1.085,8)
  windowBay(u,4.323,linen)
  table(u,4.317,-1.914,1.499,.704);writing(u,4.155,-1.894)
  chair(u,3.939,-1.278,2.918)
  let ladder=sub(u,3.229,.446,.113)
  for(let s of pair)rod(ladder,0x775038,[s*.287,0,0],[s*.287,2.821,-.915],.039)
  for(let i=1;i<=9;i++)box(ladder,0x927157,0,i*.292,-i*.095,.562,.051,.121)
  let bust=sub(u,2.412,1.136,1.057)
  for(let y of [.068,1.174])pot(bust,walnut,0,y,0,.232,.124,1)
  pot(bust,0x715031,0,.619,0,.181,1.1,1)
  for(let i=0;i<22;i++)rod(bust,0xb28b56,[.183*Math.sin(i*pi/11),.122,.183*Math.cos(i*pi/11)],[.183*Math.sin(i*pi/11),1.166,.183*Math.cos(i*pi/11)],.014)
  const marble=0xe7e2d5
  pot(bust,marble,0,1.295,0,.104,.131,1.644);ring(bust,marble,0,1.246,0,.151,.018)
  ball(bust,marble,0,1.448,0,.291,.146,.177);ball(bust,marble,0,1.604,0,.114,.212,.12)
  ball(bust,marble,0,1.824,.036,.158,.224,.183)
  ball(bust,marble,0,1.694,.123,.112,.099,.098)
  ball(bust,marble,0,1.806,.216,.032,.066,.059).rotation.x=-.324
  for(let s of pair){
   ball(bust,marble,s*.152,1.803,.013,.024,.054,.038)
   ball(bust,0xc5c0b4,s*.066,1.856,.201,.033,.011,.012)
   ball(bust,marble,s*.069,1.884,.198,.056,.016,.026)
  }
  ball(bust,0xd1c9b8,0,1.734,.217,.045,.009,.01)
  for(let i=0;i<48;i++){
   let t=i*2.399,y=i/47,r=Math.sqrt(1-y*y)
   ball(bust,marble,.16*r*Math.cos(t),1.858+.164*y-.082*Math.cos(t+1.57),.168*r*Math.sin(t),.036,.039,.037)
  }
  for(let s of pair){
   arc(bust,marble,[[s*.239,1.437,.067],[s*.121,1.512,.113],[s*.063,1.595,.094]],.016)
   ball(bust,marble,s*.089,1.806,.158,.058,.045,.033)
  }
  let steps=sub(u,5.439,1.405,-.365)
  for(let j=0;j<4;j++){
   box(steps,0x413937,0,.106*(j+1),-.231*j,.607,.212*(j+1),.235)
   box(steps,0x806956,0,.212*(j+1),-.231*j,.642,.032,.279)
  }
  for(let s of pair)rod(steps,ebony,[s*.274,.824,-.761],[s*.274,1.411,-.761],.026)
  b(steps,wood,0,1.412,-.761,.664,.063,.151)
  tea(u,6.875,1.822)

 }
 const moving=rig(root,town)
 // Bake fixed meshes in local coordinates. Leave wallpaper and hinges independent.
 function batch(node,level=false){
  node.updateWorldMatrix(true,true)
  const inverse=node.matrixWorld.clone().invert(),bins=new Map()
  node.traverse(m=>{
   if(m.userData.moving||!m.isMesh||m.material.map||m.geometry.attributes.color)return
   if(level)for(let q=m.parent;q&&q!==node;q=q.parent)if(q.name==='Backdrop'||q.name.startsWith('Wall '))return
   const c=m.material.color.getHex(),key=[brass,iron,gold].includes(c)?1:[china,ink].includes(c)?2:[sage,claret,linen].includes(c)?3:0
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(m)
  })
  for(let [key,items] of bins){
   let count=0,n=0
   for(let m of items){count+=m.geometry.attributes.position.count;n+=m.geometry.index?.count??m.geometry.attributes.position.count}
   let p=new Float32Array(count*3),normal=new Float32Array(count*3),colors=new Float32Array(count*3),idx=new Uint32Array(n),off=0,k=0,v=new T.Vector3()
   for(let m of items){
    let mat=inverse.clone().multiply(m.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mat),geo=m.geometry,{position,normal:nor}=geo.attributes
    for(let i=0;i<position.count;i++){
     let t=(off+i)*3
     v.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(p,t)
     v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize().toArray(normal,t)
     m.material.color.toArray(colors,t)
    }
    for(let j=0;j<(geo.index?.count??position.count);j++)idx[k++]=off+(geo.index?geo.index.getX(j):j)
    off+=position.count;m.removeFromParent()
   }
   let geo=new T.BufferGeometry()
   for(let [name,array] of Object.entries({position:p,normal,color:colors}))geo.setAttribute(name,new T.BufferAttribute(array,3))
   geo.setIndex(new T.BufferAttribute(idx,1))
   let o=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:key===1?.49:0,roughness:[.68,.37,.31,.98][key]}))
   o.castShadow=o.receiveShadow=true;node.add(o)
  }
 }
 for(let name of ['Hens','Spinning wheel','Paraffin lamp','Fireplace','Piano','Books','Candles','Tiled stove']){
  let o=root.getObjectByName(name);if(o)batch(o)
 }
 for(let a of f.children){
  for(let g of a.children){
   if(g.name==='Backdrop'||g.name.startsWith('Wall '))batch(g)
  }
  batch(a,true)
 }batch(base);batch(roof);batch(front)
 for(let g of walls.children)if(g!==front)batch(g)
 for(let x of [-1.9,1.9])for(let y=1.69;y<H+.2;y+=2){
  let light=new T.PointLight(0xffc079,0,4,1.5);light.position.set(x,y,.76);lights.add(light)
 }
 function reveal(p){
  front.position.set(0,-2.3*p*p,3.8*p);front.rotation.x=p*1.24
  roof.position.set(0,3*p+(H+.2)*T.MathUtils.smoothstep(p,.44,.94),-3*p);roof.rotation.x=-p*.26
  for(let g of [front,roof]){
   g.visible=p<.94
   g.scale.setScalar(1-T.MathUtils.smoothstep(p,.44,.94)) 
  }
  lights.children.forEach(l=>l.intensity=p*2.35)
 }
 return {root,reveal,...moving}
}
