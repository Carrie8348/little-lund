const chooser=$('#chooser')
const discoveries=[
 [0,'Victoria','The Giant Waterlily','Could a leaf hold a suitcase?',.94],
 [1,'Cycas','The Ancient Cycad','Why is this palm lookalike a cycad?',.38],
 [2,'Cacao','The Chocolate Tree','Where does a chocolate bar begin?',.18],
 [4,'Ceroxylon','The Giant Palm','How many people tall is a palm?',.14],
 [3,'Cactus','The Desert Survivors','Where does a cactus hide the rain?',.34]
]
// Render once on first entry, sharing geometry and the existing WebGL context.
function makeCards(){
 const preview=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.01,60)
 const light=new T.DirectionalLight(0xffebce,2.1)
 light.position.copy(sun.position)
 preview.add(light,new T.HemisphereLight(0xfffaff,0xffd7b6,1.65))
 const size=renderer.getSize(new T.Vector2()),shadows=renderer.shadowMap.enabled
 renderer.shadowMap.enabled=false
 try{
 renderer.setSize(230,230,false)
 for(const [i,name,title,question,pitch] of discoveries){
 const model=specimens[i].clone()
 model.position.set(0,0,0);preview.add(model)
 const center=new T.Box3().setFromObject(model).getCenter(V())
 eye.position.copy(center).add(V(-.31*cos(pitch),sin(pitch),.95*cos(pitch)).multiplyScalar(15))
 eye.lookAt(center);eye.updateMatrixWorld()
 // Fit each silhouette in camera space, including every instanced leaf.
 const bounds=new T.Box3(),m=new T.Matrix4(),local=new T.Matrix4(),box3=new T.Box3()
 model.traverseVisible(o=>{
 if(!o.isMesh)return
 o.geometry.computeBoundingBox()
 for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
 if(o.isInstancedMesh)o.getMatrixAt(n,local);else local.identity()
 m.multiplyMatrices(eye.matrixWorldInverse,o.matrixWorld).multiply(local)
 bounds.union(box3.copy(o.geometry.boundingBox).applyMatrix4(m))
 }
 })
 const mid=bounds.getCenter(V()),d=bounds.getSize(V()),r=Math.max(d.x,d.y)*.55
 eye.left=mid.x-r;eye.right=mid.x+r;eye.top=mid.y+r;eye.bottom=mid.y-r;eye.updateProjectionMatrix()
 renderer.render(preview,eye)
 const card=document.createElement('button')
 card.innerHTML='<img alt=""><span><b>'+name+'</b><strong>'+title+'</strong>'+question+'</span><u>Explore →</u>'
 card.querySelector('img').src=canvas.toDataURL()
 card.onclick=()=>{chooser.close();change(2,i)}
 $('#cards').append(card)
 preview.remove(model);model.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 }
 }finally{
 renderer.setSize(size.x,size.y,false);renderer.shadowMap.enabled=shadows;dirty=true
 }
}
function choosePlant(){
 if(!$('#cards').childElementCount)makeCards()
 if(lab?.play||lab?.auto)playPause()
 chooser.showModal();chooser.scrollTop=0
}
$('#choose').onclick=choosePlant
$('#leaveChooser').onclick=()=>chooser.close()
$('#chooserHome').onclick=()=>{chooser.close();if(level)change(0)}
