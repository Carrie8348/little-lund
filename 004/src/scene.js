const T=Three,V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=2*pi,{sin,cos}=Math
let seed=408
const rand=()=> (seed=seed*16807%2147483647)/2147483647, pick=a=>a[Math.floor(rand()*a.length)]
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.04,180)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,canvas:document.querySelector('canvas')})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const sun=new T.DirectionalLight(0xffebce,2.1)
sun.position.set(-12,23,12)
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.014
sun.shadow.bias=-.00015
sun.castShadow=true
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffd7b6,1.65))
function group(name,parent=scene){let g=new T.Group();g.name=name;parent.add(g);return g}
const land=group('Garden'),frame=group('Structure'),bars=group('Glazing bars',frame),water=group('Water surfaces'),flora=group('Collections')
for(let n of ['Seed','Roots','Flower buds','Pollinators','Wildlife'])group(n,flora)
const matte=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide})
const glass=new T.MeshStandardMaterial({color:0x9bd5e1,roughness:.38,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
glass.forceSinglePass=true
const shapes={box:new T.BoxGeometry(),ball:new T.IcosahedronGeometry(1,0),round:new T.SphereGeometry(1,10,7),post:new T.CylinderGeometry(.85,1,1,7),disc:new T.CylinderGeometry(1,1,1,48),sheet:new T.PlaneGeometry()}
const batches=new Map(),tmp=new T.Object3D()
function put(g,k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let key=g.id+k
 if(!batches.has(key))batches.set(key,{g,k,list:[]})
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 if(rx.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz,'YXZ')
 tmp.updateMatrix();batches.get(key).list.push([tmp.matrix.clone(),new T.Color(c)])
}
function bake(){
 for(let {g,k,list} of batches.values()){
 let m=new T.InstancedMesh(shapes[k],k==='sheet'?glass:matte,list.length)
 list.forEach(([a,b],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,b)})
 m.castShadow=k!=='sheet'&&g!==bars&&g!==water;m.receiveShadow=k!=='sheet';g.add(m)
 }batches.clear()
}
const box=(g,...a)=>put(g,'box',...a), oval=(g,...a)=>put(g,'round',...a),disc=(g,...a)=>put(g,'disc',...a)
function stick(g,c,a,b,r,k='post',width=r){
 let delta=b.clone().sub(a),p=a.clone().lerp(b,.5)
 put(g,k,c,...p.toArray(),width,delta.length(),r,new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()))
}
function mesh(g,geometry,color,x,y,z){
 let m=new T.Mesh(geometry,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide}))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=color!==glass;g.add(m);return m
}
function surface(g,pts,c){
 let b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));b.computeVertexNormals();return mesh(g,b,c,0,0,0)
}
