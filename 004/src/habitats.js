// Borrow exactly one existing specimen. Return it before changing displays.
const specimens=entries.map(e=>flora.getObjectByName(e.key))
const gardenParts=[land,frame,water,flora]
const geometryPool=new Set(Object.values(shapes))
let exhibit=null,borrowed=null,home=null
function release(){
 if(!exhibit)return
 restoreRims()
 flora.add(borrowed);borrowed.position.copy(home)
 exhibit.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.geometry&&!geometryPool.has(o.geometry))o.geometry.dispose()
 })
 scene.remove(exhibit);exhibit=borrowed=null
}
function prepare(level,i){
 release()
 gardenParts.forEach(g=>g.visible=level===0)
 renderer.shadowMap.needsUpdate=true
 const range=level===0?14:level===1?5:3
 Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range})
 sun.shadow.camera.updateProjectionMatrix()
 if(!level)return
 seed=246+i
 let hall=level===1,dry=i===3,wet=i===0
 exhibit=group((hall?'Conservatory • ':'Specimen • ')+entries[i].key)
 borrowed=specimens[i];home=borrowed.position.clone()
 exhibit.add(borrowed);borrowed.position.set(0,0,0)
 let bed=group('Habitat',exhibit),fx=group('Learning',exhibit)
 for(let name of ['Roots','Water uptake','Growth','Pollination','Section','Seed'])group(name,fx)
 let R=[1.68,1.12,1,1.58,1.42][i],Z=R*(wet||dry?.68:.88)
 disc(bed,0x714931,0,-.153,0,R,.21,Z)
 disc(bed,0xd7ae69,0,-.081,0,R+.005,.022,Z+.005)
 disc(bed,dry?0xe5bc87:wet?0x849162:0x60472c,0,-.024,0,R,.056,Z)
 for(let j=0;j<68;j++){
 let a=j*2.4,r=.78+rand()*.17,x=R*sin(a)*r,z=Z*cos(a)*r
 if(wet&&r<.92)continue
 let l=.023+rand()*.064
 put(bed,'ball',pick(dry?[0xcb8659,0xd69970,0xf1d1a2]:[0x718445,0x929655,0x455b36]),x,.027,z,l*1.35,l*.79,l)
 if(!dry&&!wet&&j%3===0)rosette(bed,x,.038,z,(z>0?.09:.18)+rand()*.19)
 }
 if(wet){
 // The two low points are opposite each other. Keep the original in the garden.
 const rims=borrowed.getObjectByName('Victoria leaves').children.filter(o=>!o.isInstancedMesh)
 for(let rim of rims){
 rim.visible=false
 const {radiusTop:r}=rim.geometry.parameters
 for(let side of [0,pi]){
 let m=mesh(bed,new T.CylinderGeometry(r,r*.975,r*.2,32,1,true,side+.077,pi-.154),rim.material,...rim.position.toArray())
 m.name='Drainage notch • rim'
 }}
 for(let j=0;j<18;j++){
 let a=pi*.62+rand()*1.7,x=1.5*cos(a),z=-.96*sin(a)
 if(z>0)continue
 stick(bed,0x64853f,V(x,0,z),V(x+.06,.26+rand()*.35,z),.012)
 }
 }
 if(hall)interior(exhibit,dry,wet)
 bake()
}
function restoreRims(){
 if(borrowed===specimens[0])borrowed.getObjectByName('Victoria leaves').children.forEach(o=>o.visible=true)
}
function interior(parent,dry,wet){
 const g=group('Interpretive greenhouse bay',parent)
 // All background elements lie behind the bed. The tour camera is fixed.
 disc(g,0xab8760,0,-.4,0,3.54,.28,2.52)
 disc(g,0xe5cba1,0,-.27,0,3.55,.09,2.51)
 for(let j=0;j<19;j++){
 let t=pi*(.04+j*.92/18),x=3.12*cos(t),z=-2.11*sin(t)
 oval(g,dry?0xd39969:soil,x,-.16,z,.44,.17,.42)
 for(let k=0;k<4;k++)rosette(g,x+rand()*.34-.17,-.04,z+.26*rand(),.28+rand()*(dry?.52:wet?.46:.68),dry)
 if(j%3===0){
 let h=dry?1.56:3.72
 box(g,steel,x,h/2-.16,z,.052,h,.052)
 if(j>0){
 let a=t-pi*.92/6
 stick(g,steel,V(x,h-.16,z),V(3.12*cos(a),h-.16,-2.11*sin(a)),.044,'box')
 }}
 }
 for(let s of [-1,1]){
 let x=2.19*s
 disc(g,0xab603e,x,.008,.28,.32,.49,.32)
 disc(g,0xdf9266,x,.232,.28,.35,.094,.35)
 disc(g,soil,x,.28,.28,.31,.024,.31)
 rosette(g,x,.29,.28,dry?.56:wet?.44:.64,dry)
 }
}
