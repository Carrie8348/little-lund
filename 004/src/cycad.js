// Detach originals without cloning geometry. Restore before habitat cleanup.
function loan(p,g,x=0,y=0,z=0){
 let parent=p.parent,home=p.position.clone()
 lab.undo.push(()=>{parent.add(p);p.position.copy(home)})
 g.add(p);p.position.set(x,y,z);return p
}
function compare(g){
 let left=part('Cycad',g,-1.05),right=part('Palm',g,1.05)
 loan(borrowed,left);loan(specimens[4],right);right.scale.setScalar(.79)
 for(let x of [-1.05,1.05])disc(g,0x896544,x,-.075,0,.81,.15,.68)
 tag('Cycad',left,0,1.87,0);tag('Palm',right,0,3.54,0)
 let c=part('Pollen cone',left,0,1.05,0),berries=part('Fruits',right,0,2.4,.15)
 pollen(c,.48)
 for(let i=0;i<26;i++)oval(berries,0xb46023,.122*sin(i*2.4),-.017*i,.122*cos(i*2.4),.055,.065,.054)
 return t=>{
 let p=span(t,3.9,6.1)
 c.scale.setScalar(.001+p);berries.scale.setScalar(.001+p)
 shot(0,1.33,0,4.93,3.96,.21,.23*sin(t*.54))
 message(t,[[0,'Which one is a palm? Tap either plant.','Both have feather-like leaves. The cycad has a stout trunk with old leaf bases. The wax palm has a tall ringed stem.'],[3.2,'Watch their crowns.','Cycads can send up a batch of new leaves. A palm sends up spear leaves in succession.'],[6.1,'Distant relatives.','Palms are flowering plants with seeds inside fruit. Cycads are ancient seed plants. They have no flowers or fruit.']])
 }
}
function flush(g,building=false){
 loan(borrowed,g)
 preserve(borrowed.getObjectByName('Emerging leaves'),'visible',false)
 const tip=part('Young crown',g,0,1.02,0)
 let stems=new T.InstancedMesh(shapes.post,matte,5*15),tips=new T.InstancedMesh(shapes.spear,matte,5*15*2)
 tip.add(stems,tips);stems.frustumCulled=tips.frustumCulled=false
 const col=new T.Color(),up=V(0,1,0),deep=new T.Color(0x438345)
 sounds([.2,'field',.053,.98,1.7])
 return t=>{
 for(let j=0;j<5;j++){
 let a=j*2.4,opening=span(t,.24*j,4.9+j*.31),bend=span(t,2,8)*(.68+j*.14)
 function at(f){let r=.035+opening*(.14*f+bend*f*f*.61)
 return V(r*sin(a),.022+opening*(1.1*f-.45*bend*f*f),r*cos(a))}
 for(let i=0;i<15;i++){
 let n=j*15+i,p=at(i/15),q=at((i+1)/15),v=q.clone().sub(p)
 tmp.position.lerpVectors(p,q,.5);tmp.scale.set(.011,Math.max(.0001,v.length()),.011)
 tmp.quaternion.setFromUnitVectors(up,v.normalize());tmp.updateMatrix()
 stems.setMatrixAt(n,tmp.matrix);stems.setColorAt(n,col.setHex(0x94a045))
 for(let s of [-1,1]){
 let f=i/15,spread=span(t,1.1+j*.2+f*2.2,4.6+j*.27+f*2.2)
 let len=.001+opening*(.058+.19*sin(pi*f))*(.19+.81*spread)
 tmp.position.copy(q);tmp.scale.set(.002+.017*spread,len,len)
 tmp.rotation.set(.16+spread*(1.18+f*.23),a+s*(.13+spread*1.03),0,'YXZ');tmp.updateMatrix()
 let id=2*n+(s+1)/2;tips.setMatrixAt(id,tmp.matrix)
 tips.setColorAt(id,col.setHex(0xc9dc60).lerp(deep,span(t,4+f,8.6)))
 }}}
 for(let m of [tips,stems]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 if(building)return
 shot(0,1.31,0,2.51,2.18,.54+.21*span(t,0,7),.12)
 message(t,[[0,'Where do new leaves start?','Look into the crown. Five young fronds are emerging together.'],[2.4,'Each stem extends.','Folded leaflets begin to spread along the central stalk. Watch the tips.'],[6.3,'A fresh crown.','The new fronds open and darken above the old ones. This is a time-lapse model, not a measured growth rate.']])
 }
}
function pollen(g,size){
 let p=part('Spindle-shaped pollen cone',g);p.scale.setScalar(size)
 oval(p,0xb66523,0,.5,0,.21,.52,.21)
 for(let i=0;i<14;i++)for(let j=0;j<11;j++){
 let a=j*tau/11+i*.32,r=.213*sin(pi*(i+1)/15)**.67
 put(p,'ball',i%2?0xe5a344:0xf1ba58,r*sin(a),(i+1)/15,r*cos(a),.074,.061,.061,.3,a)
 }
}
function reproduce(g){
 let male=part('Male crown detail',g,-.79),female=part('Female crown detail',g,.72)
 for(let p of [male,female]){
 disc(p,0x71533d,0,-.09,0,.43,.18,.43)
 for(let i=0;i<14;i++)put(p,'spear',0x648543,0,0,0,.061,.59,.56,1.45,i*2.4)
 }
 pollen(male,1.06)
 let fans=[],ovules=[]
 for(let i=0;i<10;i++){
 let f=part('Megasporophyll',female);f.rotation.order='YXZ';f.rotation.y=i*2.4;fans.push(f)
 stick(f,0xa06432,V(),V(0,.84,0),.023)
 put(f,'leaf',0xc6894a,0,.42,0,.087,.34,.17)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)stick(f,0xc38d48,V(.05*s,.52+.05*j,0),V(.099*s,.539+.05*j,0),.009)
 for(let y of [.23,.37])ovules.push(object(f,'round',0x90a346,.084*s,y,0,.06,.073,.054))
 }}
 interactive(male,()=>seedView(1));interactive(female,()=>seedView(2))
 stops([4.99,'Explore female',()=>seedView(2)])
 const grains=Array.from({length:28},()=>object(male,'ball',0xffda73,0,0,0,.013,.013,.013))
 const drop=object(fans[0],'round',0x8acbce,.084,.45,0,.023,.026,.023)
 const grain=object(fans[0],'ball',0xffd865,.084,.48,0,.013,.013,.013)
 tag('Male',male,0,1.08,0);tag('Female',female,0,.99,0)
 return t=>{
 let femaleView=lab.side===2
 male.visible=!femaleView;female.visible=lab.side!==1
 lab.tags[0].el.style.display=male.visible?'':'none'
 lab.tags[1].el.style.display=female.visible?'':'none'
 grains.forEach((o,j)=>{
 let a=j*2.4,p=span(t,1+j*.061,3.05+j*.061)
 o.visible=p>0&&p<1
 o.position.set((.25+p*.26)*sin(a),.34+.055*(j%10)-p*p*.34,(.25+p*.26)*cos(a))
 })
 fans.forEach((f,i)=>f.rotation.x=.22+(.36+i*.077)*span(t,5,6.4))
 let u=span(t,6.5,7.6)
 grain.position.y=.56-.16*u;grain.visible=t>6&&u<1
 drop.scale.setScalar(.022*(1-u));drop.visible=t>5.85&&u<1
 
 ovules.forEach((p,i)=>{let b=span(t,7.65+i%4*.18,9.95);p.scale.set(.051+.022*b,.059+.036*b,.04+.023*b);p.material.color.setHex(0x9ca646).lerp(new T.Color(0xce7638),b)})
 if(lab.side===1)shot(-.79,.52,0,1.53,1.65,.21,.23)
 else if(femaleView)shot(.72,.35,.06,1.97,1.87,.67,.24)
 else shot(0,.42,0,3.73,2.34,.33+.29*span(t,2,6),-.05)
 if(lab.side===1)return message(t,[[0,'The male cone','Tiny sacs beneath its scales release pollen. The golden grains are magnified.'],[3.4,'Where does pollen go?','A grain must reach an ovule on a separate female cycad. Explore the female next.']])
 if(femaleView)return message(t,[[5,'No female cone here','Look along the leaf-like scales of Cycas zeylanica. Each carries exposed ovules.'],[6.35,'A tiny drop','A pollination drop draws pollen into the ovule. Much later, a sperm cell swims inside it to reach the egg.'],[8.4,'A seed forms','After fertilisation, an ovule can become a seed. Its fleshy coat changes colour. It is not a fruit.']])
 message(t,[[0,'Tap either crown.','These enlarged crown details show how a cycad makes seeds without flowers.'],[2.3,'A cone and an open cluster.','The male cone makes pollen. The female has loose, leaf-like scales called megasporophylls.'],[5.6,'Look along the edges.','The little ovules sit out in the open. After pollination and fertilisation, they can grow into seeds.']])
 }
}
function roof(g){
 let crown=part('Extending crown',g),grow=flush(crown,true)
 const base=part('New trunk with leaf scars',g)
 disc(base,0x68422b,0,.5,0,.196,1,.19)
 for(let j=0;j<68;j++)oval(base,0x92633d,.186*sin(j*2.4),.02+j/70,.186*cos(j*2.4),.046,.052,.045)
 
 disc(g,0x806347,0,-.078,0,1.86,.15,1.24)
 const old=part('Earlier roof • diagram',g),fresh=part('Renovated roof • diagram',g)
 for(let [p,c] of [[old,0xb1774e],[fresh,0x377566]]){
 for(let side of [-1,1]){
 let x=side*1.44
 stick(p,c,V(x,0,-.65),V(x,1.49,-.65),.034)
 stick(p,c,V(x,1.49,-.65),V(0,2.16,-.65),.042)
 for(let j=0;j<6;j++){
 let u=j/6
 stick(p,c,V(x*u,2.16-.67*u,-.65),V(x*u,2.16-.67*u,.43),.014)
 }}
 }
 for(let side of [-1,1]){
 let pane=object(old,'sheet',0xc6894a,.72*side,1.825,-.11,1.59,1.08,1)
 pane.rotation.set(-pi/2,0,-side*.435,'ZXY')
 Object.assign(pane.material,{transparent:true,opacity:.18,depthWrite:false})
 }
 tag('Earlier roof',old,0,2.16,-.65,0,3)
 tag('Raised 3 m',fresh,0,2.16,-.65,5.6)
 return t=>{
 grow(Math.min(8.9,t*1.14))
 let h=.001+.93*span(t,0,5.6)
 base.scale.y=h;crown.position.y=h
 fresh.visible=t>5.6;fresh.scale.y=1+.48*span(t,5.6,8.35)
 shot(0,1.37,0,3.97,3.94,.13,.24)
 message(t,[[0,'Over 150 years old.','Lund’s cycads have lived through generations of gardeners. Watch new fronds unfold as the trunk grows.'],[3,'Make room to grow.','Growing through the old roof is an imagined scene. It shows why a long-lived plant needs space.'],[7.7,'Three metres more headroom.','The green outline shows the taller Palm House completed in 2026. Neither roof nor plant is drawn to scale.']])
 }
}
function ascent(g){
 loan(borrowed,g)
 sounds([5.8,'field',.068,1,1.8])
 disc(g,0x76513b,0,-.06,0,.96,.12,.89)
 for(let j=0;j<12;j++)rosette(g,.65*sin(j*2.4),0,.64*cos(j*2.4),.23)
 return t=>{
 let p=span(t,.45,8.1),q=span(t,6,9.3),wide=span(t,9.1,12)
 shot(0,.46+2.17*p-.93*wide,0,1.23+2.46*q,1.43+1.01*q+2.13*wide,-.16+.63*q-.23*wide,-.4+.98*p)
 message(t,[[0,'How high can a palm reach?','Start at the ringed trunk. Some wax palms grow in cool, misty Andean forests.'],[3.6,'Look up.','The Quindío wax palm can exceed 50 metres. This is a genus study. The species and height in Lund are unconfirmed.'],[7.5,'One leaf, many leaflets.','A spreading crown needs width as well as headroom. Look how far the feathery fronds reach.']])
 }
}
