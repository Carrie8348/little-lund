function lilyPad(parent,detail=false){
 const leaf=part('Victoria • floating blade',parent)
 disc(leaf,0x809d3e,0,0,0,1,.022,1)
 for(let a of [0,pi])object(leaf,new T.CylinderGeometry(1.015,.995,.18,50,1,true,a+.082,pi-.164),0x92ad4c,0,.088,0)
 for(let i=0;i<24;i++){
 let a=i*tau/24,p=(r,angle,y)=>V(r*sin(angle),y,r*cos(angle))
 stick(leaf,0xb6c969,p(.02,a,.013),p(.99,a,.013),.006)
 if(detail){
 stick(leaf,0x9c4844,p(.035,a,-.044),p(.985,a,-.024),.023)
 for(let j=1;j<=6;j++){
 let r=.09+j*.127
 for(let side of [-1,1]){
 let b=a+side*pi/24
 stick(leaf,0xc17a59,p(r,a,-.027),p(r+.107,b,-.024),.009)
 stick(leaf,0xc28164,p(r+.107,b,-.024),p(r+.226,b,-.019),.005)
 }
 stick(leaf,0x802f35,p(r,a,-.045),p(r+.018,a,-.096),.011)
 }}}
 if(detail)stick(leaf,0x934846,V(0,-.015,0),V(.04,-.31,0),.055)
 return leaf
}
function pond(parent){
 disc(parent,0xb08559,0,-.138,0,1.66,.22,1.42)
 disc(parent,0x498c8c,0,-.031,0,1.62,.023,1.38)
 for(let j=0;j<20;j++){
 let a=j*2.4
 oval(parent,0x82b2a1,1.35*sin(a),-.014,1.18*cos(a),.039+rand()*.07,.003,.012)
 }
 let waves=[0,1,2].map(()=>{let o=object(parent,new T.TorusGeometry(1,.006,5,80),0xc0e2d6,0,-.012,0);o.rotation.x=pi/2;return o})
 return t=>waves.forEach((o,j)=>{let p=(t-j*.42)/1.6;o.visible=p>=0&&p<1;o.scale.setScalar(1+.34*unit(p));o.position.y=-.013-.012*unit(p)})
}
function loadTest(g){
 const waves=pond(g),leaf=lilyPad(g),platform=part('Broad load spreader',leaf,0,.04,0)
 disc(platform,0xc38d52,0,0,0,.73,.05,.73)
 for(let j=-4;j<=4;j++)box(platform,0xf6d5a0,0,.03,.15*j,2*Math.sqrt(.49-.0225*j*j),.015,.143)
 const toy=part(loads[loadId],platform)
 if(loadId===0){
 oval(toy,0x4c863f,0,.33,0,.395,.292,.3)
 for(let i=0;i<9;i++){
 let a=i*tau/9
 for(let j=0;j<12;j++){
 let pos=t=>V(.393*cos(t),.33+.292*sin(t)*sin(a),.298*sin(t)*cos(a))
 stick(toy,0xaac667,pos(j*pi/12),pos((j+1)*pi/12),.015)
 }}
 }else if(loadId===1){
 box(toy,0xb05932,0,.32,0,.84,.51,.35)
 for(let s of [-1,1]){
 box(toy,0x663922,s*.25,.32,0,.08,.54,.37)
 box(toy,0xecc070,s*.25,.36,.19,.09,.085,.02)
 box(toy,0x72442c,s*.1,.63,0,.045,.112,.06)
 }
 box(toy,0x72442c,0,.69,0,.24,.046,.06)
 }else if(loadId===2){
 let grey=0x8b829f
 oval(toy,grey,-.08,.38,0,.44,.304,.298)
 oval(toy,grey,.245,.5,.136,.29,.26,.25)
 oval(toy,0xc8909c,.31,.397,.344,.287,.158,.17)
 for(let s of [-1,1]){
 for(let u of [-1,1])oval(toy,grey,s*.236-.064,.177,u*.16,.101,.153,.102)
 oval(toy,grey,.21+s*.18,.704,.08,.08,.08,.056)
 oval(toy,0x292131,.255+s*.115,.619,.319,.033,.039,.028)
 oval(toy,0x643946,.315+s*.138,.465,.482,.027,.02,.02)
 }
 }else{
 put(toy,'post',0x444956,0,.33,0,.43,.58,.43)
 object(toy,new T.TorusGeometry(.144,.052,8,24),0x444956,0,.68,0)
 disc(toy,0xd4a048,0,.201,0,.421,.047,.421)
 }
 const kg=[5,20,30,60][loadId],heavy=kg===60
 sounds([2.35,'wood',.12],[2.65,'water',heavy?.22:.1,1.15,heavy?1.1:.48])
 return t=>{
 let p=span(t,2.38,3.98)
 toy.position.y=1.22*(1-span(t,.35,2.4))
 leaf.position.y=.019-p*(heavy?.155:kg*.00094)+.009*sin(t*5)
 leaf.rotation.z=p*(heavy?-.29:.014*sin(t*4));waves(t-2.45)
 shot(0,.47,0,3.55,2.92,.52,-.23)
 message(t,[[0,'Can a giant leaf really hold something this heavy?','The board spreads the load. Watch the rim.'],[2.65,heavy?'Overboard!':'Still afloat!',heavy?'In this example one edge dips under water. The load is too much.':'The ribs spread the load while the displaced water pushes up.'],[4.4,kg+' kg · '+(heavy?'The leaf tips.':'It floats!'),'Lund reports 40–50 kg for a large leaf. Water pushes up. Ribs and the board spread the weight. Size, condition and placement matter.']])
 }
}
function underside(g){
 let leaf=lilyPad(g,true)
 sounds([1.23,'water',.095,1.08,.75])
 tag('Branch ribs',leaf,-.55,-.03,.22,3.4);tag('Main rib',leaf,.53,-.04,-.29,3.4)
 tag('Drain gap',leaf,0,.013,.98,0,1.55)
 return t=>{
 leaf.rotation.x=-pi*span(t,1.25,4.35)
 shot(0,0,0,2.46,2.48,1.09,.22)
 message(t,[[0,'Where does the rain go?','Two gaps in the raised rim let water escape.'],[1.6,'Turn the leaf over.','The underside has stiff ribs and prickles.'],[3.5,'A network like bridge supports.','Branching ribs spread a load over the blade. The leaf pushes water aside and the water pushes back up.']])
 }
}
function lilyBloom(g){
 sounds([.06,'water',.123,.83,1.68],[1.83,'water',.076,.69,1.98,.09],[3.93,'water',.092,.91,1.48],[5.5,'water',.075,.85,1.44],[7,'field',.092,1,2.1],[9.2,'water',.116,.76,1.84],[11.17,'water',.074,.68,2],[13.2,'water',.094,.87,1.57])
 let waves=pond(g),flower=part('Two nights',g),petals=[]
 for(let a of [-1,1]){
 let p=lilyPad(g);p.scale.setScalar(.43);p.position.set(a*.92,.012,-.39)
 }
 for(let i=0;i<52;i++){
 let layer=Math.floor(i/13),a=i*2.4
 let petal=object(flower,'petal',0xfff9ec,.105*sin(a),.03,.105*cos(a),.117,.55-layer*.071,.42)
 petal.rotation.order='YXZ';petal.rotation.y=a
 petals.push(petal)
 }
 for(let j=0;j<28;j++)put(flower,'spear',0xffbd53,.066*sin(j*2.4),.065,.066*cos(j*2.4),.022,.19,.13,.4,j*2.4)
 let white=new T.Color(0xfffaf3),pink=new T.Color(0xeb6998)
 return t=>{
 let night=span(t,0,2)-span(t,5,7)+span(t,9,11)
 sun.intensity=2.1-night*.72;sun.color.setHex(0xffebce).lerp(new T.Color(0xb5c7ff),night)
 canvas.style.background='radial-gradient(ellipse,rgba(49,75,111,'+night*.53+'),transparent 72%)'
 petals.forEach((o,i)=>{
 let j=Math.floor(i/13),d=j*.31
 let opening=span(t,1+d,3.8+d)-span(t,5.45-d,7.44-d)+span(t,9.3+d,12.6+d)
 o.rotation.x=.047+opening*(1.71-j*.31)
 o.material.color.copy(white).lerp(pink,span(t,7.9+d,11.4+d))
 })
 flower.position.y=.015*sin(t*2);waves((t%4)*.8)
 shot(0,.23,0,2.12,1.76,.54+.29*night,.19)
 message(t,[[0,'Two nights in seconds.','Watch the bud as evening falls.'],[1.4,'First evening · white','Scent draws scarab beetles. They can bring pollen from another flower.'],[5.4,'Daytime · closed','The petals close around the beetles. The flower changes colour inside.'],[9.9,'Second evening · pink','The flower releases pollen. Beetles can carry it to another white bloom.']])
 }
}
