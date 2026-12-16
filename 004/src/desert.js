function desertStage(g,cut){
 // Use the central barrel's original instances only. Expose one side of its stem.
 const body=part('Golden barrel section',g)
 function subset(source,count,test){
 let m=new T.InstancedMesh(source.geometry,matte,count),a=new T.Matrix4(),c=new T.Color(),n=0
 for(let j=0;j<count;j++){
 source.getMatrixAt(j,a)
 if(!test(j,a))continue
 source.getColorAt(j,c);m.setMatrixAt(n,a);m.setColorAt(n++,c)
 }
 m.count=n;body.add(m)
 }
 let test=(j,a)=>!cut||a.elements[14]<.01
 subset(borrowed.getObjectByName('Stem').children[0],22,test)
 subset(borrowed.getObjectByName('Spines').children[0],22*18,test)
 if(!cut)subset(borrowed.getObjectByName('Flower buds').children[0],1,()=>true)
 const soilBlock=object(g,'box',0xd8a465,0,-.334,-.32,2.35,.67,.64)
 box(g,0xae7045,0,-.59,.004,2.35,.158,.016)
 for(let i=0;i<60;i++)put(g,'ball',pick([0x975534,0xc0864c,0xeabe81]),rand()*2.2-1.1,-.05-.57*rand(),.01,.026,.016,.013)
 let tracks=[]
 for(let s of [-1,1])for(let n=0;n<3;n++){
 let end=V(s*(1.09-.13*n),-.14-.145*n,.053),b=V(s*.28,-.056-.062*n,.055)
 stick(g,0xe8c390,V(0,.1,.047),b,.022)
 stick(g,0xf5ddb1,b,end,.015)
 for(let k=1;k<=6;k++){
 let v=b.clone().lerp(end,k/7)
 stick(g,0xf4d4a0,v,v.clone().add(V(.08*s,-.073,.003)),.007)
 }
 tracks.push([end,b,V(0,.07,.07)])
 }
 let tissue
 if(cut){
 oval(body,0x59793a,0,.49,.038,.44,.44,.041)
 oval(body,0xd2dd76,0,.49,.057,.408,.411,.043)
 tissue=object(body,'round',0x66b7af,0,.49,.1,.344,.362,.024)
 for(let j=0;j<20;j++)oval(body,0xc6e589,.377*sin(j*tau/20),.49+.377*cos(j*tau/20),.096,.013,.017,.01)
 tag('Stem tissue',body,0,.52,.138,1)
 }
 return {soilBlock,tracks,tissue,body}
}
function rain(g){
 const {soilBlock,tracks}=desertStage(g,false)
 const drops=new T.InstancedMesh(shapes.round,matte,55),c=new T.Color(0x429fc3)
 g.add(drops);drops.frustumCulled=false
 const beads=tracks.map(()=>object(g,'round',0x4298d3,0,0,0,.033,.033,.033))
 tag('Roots',g,.83,-.31,.07,4.2)
 sounds([.35,'water',.144,.95],[1.94,'water',.105,1.19],[3.3,'water',.097,1.37,.32])
 return t=>{
 let p=span(t,1.55,4.3)
 soilBlock.material.color.setHex(0xd8a465).lerp(new T.Color(0x875234),p)
 drops.visible=t<4
 for(let i=0;i<55;i++){
 let x=2.24*((i*.618)%1-.5),y=1.72*(1-((t*1.21+i*.271)%1))
 tmp.position.set(x,y,.23*sin(i*7));tmp.rotation.set(0,0,-.073)
 let visible=y>.06&&(Math.abs(x)>.44||y>.95)
 tmp.scale.set(.012,visible?.058:.001,.012);tmp.updateMatrix()
 drops.setMatrixAt(i,tmp.matrix);drops.setColorAt(i,c)
 }
 drops.instanceMatrix.needsUpdate=true
 beads.forEach((b,j)=>{
 let a=tracks[j],u=((t-4)*.63+j*.25)%1
 b.visible=t>=4&&t<8.7;b.position.lerpVectors(a[0],a[1],unit(u*1.6))
 if(u>.625)b.position.lerpVectors(a[1],a[2],unit((u-.625)/.375))
 })
 shot(0,.35-.24*p,0,2.88,2.78-.41*p,.17-.12*p,0)
 message(t,[[0,'How do plants survive when it hardly rains?','Here comes a short shower. Watch the soil darken.'],[3.8,'Catch the rain.','Fine roots take in water from damp soil. Follow the blue dots towards the stem.'],[7,'A simplified cutaway.','These roots are a diagram. Different desert plants have different roots and water needs.']])
 }
}
function storage(g){
 let {tissue}=desertStage(g,true)
 sounds([.62,'water',.085,1.3,.24])
 return t=>{
 let p=span(t,.65,5.9)
 tissue.scale.set(.14+.203*p,.15+.204*p,.02)
 shot(0,.27+.17*p,0,2.5-p,2.16-.62*p,.06,-.17+.28*p)
 message(t,[[0,'Where did the water go?','A slice through the cactus reveals its thick green stem.'],[2.3,'The stem is the store.','Living cells in the fleshy stem hold water. Blue means wetter tissue, not a hollow tank.'],[5.6,'Keep it safe.','A waxy surface slows water loss. The spines help keep thirsty animals away.']])
 }
}
function drought(g){
 let {tissue,body,soilBlock}=desertStage(g,true)
 return t=>{
 let p=span(t,.4,8.35)
 soilBlock.material.color.setHex(0x86543a).lerp(new T.Color(0xe4b474),p)
 tissue.material.color.setHex(0x51abab).lerp(new T.Color(0xd0d47a),p*.84)
 body.scale.x=1-.12*p
 sun.intensity=2.1+.54*p
 shot(0,.14,0,2.78,2.28,.085,.12*sin(t*.4))
 message(t,[[0,'What happens after the rain?','The soil dries out. The cactus still has water in its stem.'],[3,'Dry days pass.','As the cactus uses its reserves, the ribs can move closer together. The blue fades as water is used.'],[6.1,'A limited supply.','Storage buys time. Even a cactus needs water again. This model shows no exact number of days.']])
 }
}

function spineStudy(g){
 const plant=loan(borrowed,g)
 let near=false
 function view(detail){
 near=detail;lab.manual=false
 hold(near?'Whole plant':'See spines',()=>view(!near))
 if(lab.draw)lab.draw(0)
 dirty=true
 }
 interactive(plant.getObjectByName('Spines'),()=>view(true))
 interactive(plant.getObjectByName('Stem'),()=>view(true))
 lab.resetScale=()=>view(false)
 view(false)
 return ()=>{
 if(near){
 shot(0,.57,.45,.48,.42,.18,.38)
 message(0,[[0,'A prickly shield','Golden spines grow in clusters on the ribs. They discourage hungry animals and cast tiny shadows on the water-filled stem. Drag to rotate or zoom for a closer look.']])
 }else{
 shot(0,.46,0,3.8,2.15,.28,.14)
 message(0,[[0,'Why do I have spines?','Tap the golden spines on the large barrel to see how they grow.']])
 }
 }
}

// Only the central barrel's original instances change. Reset before returning the specimen.
function makeMeBloom(g){
 const plant=loan(borrowed,g),can=part('Watering can',g,.93,1.22,.11)
 const panel=$('#guess'),buttons=Array.from(panel.children),names=['A splash','Just enough','A flood']
 let amount=1,pouring=false
 const sections=[['Stem',22],['Spines',396],['Flower buds',1]].map(([name,n])=>{
 const mesh=plant.getObjectByName(name).children[0]
 const matrices=mesh.instanceMatrix.array.slice(0,n*16),colors=mesh.instanceColor.array.slice(0,n*3)
 lab.undo.push(()=>{
 mesh.instanceMatrix.array.set(matrices);mesh.instanceColor.array.set(colors)
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 mesh.boundingSphere=mesh.boundingBox=null
 })
 return {mesh,n,matrices,colors}
 })
 const jade=0x377c71,rim=0xf2bd62
 disc(can,jade,0,0,0,.209,.32,.20)
 for(const y of [-.15,.15])disc(can,rim,0,y,0,.215,.024,.208)
 disc(can,0x22463e,0,.166,0,.18,.01,.17)
 stick(can,jade,V(-.14,-.095,0),V(-.47,.16,0),.052)
 stick(can,rim,V(-.44,.14,0),V(-.51,.19,0),.084)
 for(let j=0;j<12;j++){
 const p=a=>V(.16+.188*sin(a),.145*cos(a),0)
 stick(can,jade,p(j*pi/12),p((j+1)*pi/12),.027)
 }
 const drops=Array.from({length:18},()=>object(g,'round',0x479fce,0,0,0))
 const pool=part('Water on the soil',g,.53,.144,.24)
 oval(pool,0x579eaa,0,0,0,.40,.022,.27)
 const flowers=Array.from({length:7},(_,i)=>{
 const a=tau*i/7,b=part('Golden barrel bloom',g,.192*sin(a),.905,.192*cos(a))
 b.rotation.set(.33,a,0,'YXZ')
 oval(b,0x98a034,0,.022,0,.043,.063,.043)
 const petals=[]
 for(let j=0;j<20;j++){
 const ring=part('Petal base',b,0,.057,0)
 ring.rotation.y=j*pi/5+(j>=10?.31:0)
 const blade=part('Yellow petal',ring)
 oval(blade,j<10?0xffba14:0xffe252,0,.057,0,.026,j<10?.069:.054,.012)
 petals.push(blade)
 }
 oval(b,0xe68c15,0,.088,0,.045,.032,.045)
 for(let j=0;j<9;j++)oval(b,0xffed85,.032*sin(j*.7),.12,.032*cos(j*.7),.008,.016,.008)
 return {b,petals}
 })
 const note='<span class="legend">Blooming is a time-compressed artistic reward. Real flowering also depends on species, maturity, light, temperature and season.</span>'
 const result=[
 ['Too little water','The stem uses its reserves. Its ribs draw closer as it shrivels.'],
 ['A crown of gold!','The stem fills out and yellow flowers open around the crown.'],
 ['Too much water','Waterlogged soil leaves roots short of oxygen. Good drainage lets excess water escape and helps prevent rot.']]
 function select(i){
 if(pouring)return
 amount=i
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 can.rotation.z=.09+.16*i
 dirty=true
 }
 panel.hidden=false
 preserve(panel,'className','watering')
 buttons.forEach((b,i)=>{
 preserve(b,'textContent',names[i]);preserve(b,'onclick',()=>select(i))
 lab.undo.push(()=>b.removeAttribute('aria-pressed'))
 })
 select(1)
 interactive(can,()=>select((amount+1)%3))
 hold('Pour',()=>{
 panel.hidden=true;pouring=true;lab.manual=false
 sounds([.42,'water',.13,1.08,[.58,1.5,2][amount]],...(amount===1?[[7.45,'field',.15,1.22,1.7]]:[]))
 go()
 })
 const shades=[0x957043,0x51853a,0xb69b40].map(c=>new T.Color(c))
 const scale=new T.Matrix4(),matrix=new T.Matrix4(),color=new T.Color(),tip=V()
 return t=>{
 const fill=span(t,2,7),tilt=span(t,0,.5)*(1-span(t,[1.1,2.1,3][amount],[1.6,2.6,3.5][amount]))
 can.rotation.z=mix(.09+.16*amount,1.01,tilt)
 can.position.x=.93+span(t,3.5,4.6)*2
 can.visible=t<4.6
 tip.set(-.51,.19,0).applyEuler(can.rotation).add(can.position)
 drops.forEach((drop,j)=>{
 const age=t-.39-j*.035,p=(age*2.35)%1
 drop.visible=age>=0&&age<[.52,1.52,2.52][amount]&&j<[5,12,18][amount]
 drop.position.set(tip.x+.055*sin(j)*p,mix(tip.y,.14,p*p),tip.z+.09*cos(j)*p)
 drop.scale.set(.018,.035+.025*p,.018)
 })
 pool.visible=amount===2&&t>1
 pool.scale.setScalar(span(t,1,3.5))
 const x=mix(1,[.69,1.09,.96][amount],fill),y=mix(1,[.79,1.04,.87][amount],fill)
 scale.makeScale(x,y,x).setPosition(0,.1*(1-y),0)
 for(const {mesh,n,matrices,colors} of sections){
 for(let k=0;k<n;k++){
 mesh.setMatrixAt(k,matrix.fromArray(matrices,16*k).premultiply(scale))
 color.fromArray(colors,k*3)
 if(mesh===sections[0].mesh)color.lerp(shades[amount],fill*(amount===1?.36:.78))
 mesh.setColorAt(k,color)
 }
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 mesh.boundingSphere=mesh.boundingBox=null
 }
 flowers.forEach(({b,petals},i)=>{
 const bud=span(t,4+i*.18,6+i*.18),open=span(t,6+i*.21,8.4+i*.21)
 b.visible=amount===1&&bud>0;b.scale.setScalar(bud)
 petals.forEach((p,j)=>p.rotation.x=.1+open*(j<10?1.18:.73))
 })
 const zoom=span(t,3.3,7.8)
 shot(.12*(1-zoom),.68,0,3.35-1.6*zoom,2.12-.39*zoom,.32+.43*zoom,0)
 const [title,copy]=!pouring?['Make Me Bloom','Tap the can to change the amount or choose below. Then press Pour.']:t<3.6?['Water reaches the roots','Watch the ribs of the largest cactus.']:amount===1&&t<7.5?['Look for buds','Watch the woolly crown.']:result[amount]
 if(lab.line!==title){lab.line=title;$('#outcome').innerHTML='<b>'+title+'</b>'+copy+note}
 }
}
