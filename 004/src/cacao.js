function cocoaPod(parent){
 let pod=part('Cacao pod',parent),sides=[],shells=[]
 for(let s of [-1,1]){
 let side=part('Split husk',pod);sides.push(side)
 let rows=24,cols=32,points=[],ids=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
 let a=i*pi/cols,b=j*pi/rows,r=.405*Math.pow(sin(b),.8)*(1+.078*cos(10*a))*(1+.11*cos(b))
 points.push(s*r*sin(a),.83*cos(b),r*cos(a))
 let k=j*(cols+1)+i
 if(i<cols&&j<rows)ids.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(ids);geo.computeVertexNormals()
 let outer=object(side,geo,0xe99523,0,0,0);shells.push(outer)
 object(side,geo,0xf5c862,0,0,0,.94,.98,.94)
 for(let j=0;j<2;j++)oval(side,0xffdb8a,0,0,j?.374:-.374,.022,.28,.025)
 }
 return {pod,sides,shells}
}
function stemFlowers(g){
 loan(borrowed,g)
 preserve(borrowed.getObjectByName('Cacao pods'),'visible',false)
 let f=part('Five petals',g,0,.76,.103)
 for(let i=0;i<5;i++){
 let a=i*tau/5
 oval(f,0xffebe1,.05*cos(a),.05*sin(a),0,.035,.038,.019)
 stick(f,0x972d44,V(),V(.031*cos(a),.031*sin(a),.041),.006)
 }
 return f
}
function cacaoFlower(g){
 let f=stemFlowers(g)
 interactive(f,()=>startLab(1))
 interactive(borrowed.getObjectByName('Cacao flowers'),()=>startLab(1))
 interactive(borrowed,()=>{lab.time=4;defaultView()})
 sounds([.06,'field',.085,1,1.7],[3.83,'field',.057,.94,1.45,.52])
 tag('Trunk flower',f,0,.06,0,2.1)
 return t=>{
 let p=span(t,0,4)
 shot(0,.98-.21*p,.08,2.68-1.92*p,2.87-1.99*p,.085,.38-.4*p)
 message(t,[[0,'Why search the branches?','Look straight at the trunk. Tiny flowers grow out of the bark and thick branches.'],[2.2,'Smaller than they look.','This bloom is enlarged. Tiny midges can bring pollen. Tap the flower to grow a pod.']])
 }
}
function ripen(g){
 let f=stemFlowers(g),{pod,shells}=cocoaPod(g)
 sounds([.08,'field',.06,1.06,1.4],[5.98,'field',.073,.98,1.64,.42])
 interactive(pod,()=>{if(lab.time>=5.6)startLab(2);else playPause()})
 stick(g,0x707632,V(0,.76,.077),V(0,.71,.23),.022)
 return t=>{
 let p=span(t,.62,6.6),q=span(t,4.1,7.8),w=.038+.31*p,h=.05+.38*span(t,1.3,6)
 f.scale.setScalar(1-.99*span(t,.2,1.6))
 pod.scale.set(w,h,w);pod.position.set(0,.71-.83*h,.23)
 shells.forEach(o=>o.material.color.setHex(0x739336).lerp(new T.Color(0xf1a12b),q))
 shot(0,.66-.21*p,.16,.79+.57*p,.77+.69*p,.14,.64-.38*p)
 message(t,[[0,'One flower sets fruit.','After successful pollination and fertilisation, the base of this flower begins to swell.'],[2.4,'Watch the ridges stretch.','A small fruit grows longer and fuller. Seeds develop inside. Months pass here in seconds.'],[5.6,'Ready to harvest.','This pod turns from green to golden yellow. Other varieties differ. Tap the golden pod to harvest.']])
 }
}
function openPod(g){
 let {pod,sides}=cocoaPod(g)
 let core=part('Pulp and seeds',g)
 cue('wood',.155,.85)
 interactive(pod,advance);interactive(core,advance)
 oval(core,0xffedc9,0,0,0,.221,.725,.221)
 let sample=part('A cocoa bean',core)
 for(let j=0;j<6;j++)for(let i=0;i<5;i++){
 let a=i*tau/5+.08*j,r=.21-.009*(j-2.5)**2
 let x=r*sin(a),z=r*cos(a),y=(j-2.5)*.212,p=j===3&&!i?sample:core
 oval(p,0x764052,x,y,z,.082,.104,.067)
 if(p!==sample)oval(p,0xfff6df,x,y,z,.116,.122,.098)
 }
 tag('White pulp',core,0,.38,.17,.65);tag('Seed',sample,0,.146,.204,.84)
 workshop([['Open pod','Pull either side of the husk outwards. Drag the background to turn the view.',[pod,core],'crack',.86,1]])
 lab.finish='<b>White pulp and seeds</b>Turn the pod to inspect the cocoa beans. Tap the pulp to start processing.'
 return t=>{
 let b=span(t,0,.84),p=span(t,.62,1)
 sides.forEach((s,i)=>{let k=i?1:-1;s.position.x=k*.84*b;s.rotation.y=k*1.27*b;s.rotation.z=-k*.22*b})
 sample.position.set(.428*p,.06*p,.27*p)
 shot(0,0,0,3.23,2.55,.16,.33*(1-b))
 }
}
// Raised five-row lettering shares a single instanced mesh.
function hallmark(bar){
 const glyphs={L:[4,4,4,4,7],I:[7,2,2,2,7],T:[7,2,2,2,2],E:[7,4,6,4,7],U:[5,5,5,5,7],N:[9,13,11,9,9],D:[6,5,5,5,6]}
 let x=-.82
 for(let char of 'LITTLE LUND'){
 if(char===' '){x+=.085;continue}
 let w=char==='N'?4:3
 glyphs[char].forEach((bits,j)=>{for(let k=0;k<w;k++)if(bits&(1<<(w-1-k)))box(bar,0xa45b36,x+.04*k,.213,(j-2)*.044,.041,.019,.045)})
 x+=(w+1)*.04
 }
}
function chocolate(g){
 const tray=part('Drying tray',g),beans=part('Beans',g),walls=part('Fermentation box',g)
 box(tray,0xb67542,0,-.12,0,2.32,.19,1.29)
 for(let s of [-1,1]){
 box(walls,0xd39855,s*1.1,.19,0,.1,.4,1.29)
 box(walls,0xc08852,0,.19,s*.61,2.2,.4,.08)
 }
 const plate=part('Pulp tray',g,-.83,-.045,0)
 disc(plate,0xa77b54,0,0,0,.68,.09,.46)
 disc(plate,0xdac59b,0,.046,0,.64,.012,.42)
 const seeds=[],creases=[]
 for(let j=0;j<24;j++){
 const bean=object(beans,'round',0xfff2d5,0,0,0,.136,.075,.09)
 seeds.push(bean);creases.push(object(bean,'round',0x563325,0,.94,0,.68,.052,.08))
 }
 const rake=part('Beech rake',g)
 box(rake,0xe7b56e,0,.23,0,.095,.086,.99)
 stick(rake,0xb37c41,V(0,.23,0),V(.47,.67,0),.044)
 for(let i=-3;i<=3;i++)box(rake,0xd99850,0,.135,i*.144,.042,.18,.044)
 const drum=part('Open roasting drum',g),wheel=part('Turning vanes',drum)
 disc(drum,0x443c36,0,-.09,0,1.04,.17,1.04)
 object(drum,new T.CylinderGeometry(1.05,1.03,.22,40,1,true),0x6a5441,0,.09,0)
 for(let k=0;k<3;k++){
 const a=tau*k/3
 stick(wheel,0xca955c,V(0,.15,0),V(.97*sin(a),.15,.97*cos(a)),.044)
 }
 disc(wheel,0xe0b26b,0,.19,0,.104,.18,.104)
 stick(wheel,0xbd7d45,V(0,.22,.94),V(0,.22,1.23),.065)
 disc(wheel,0x7d492a,0,.31,1.23,.085,.23,.085)
 const stone=part('Grinding stone',g),roller=part('Roller',g)
 box(stone,0x847970,0,-.11,0,2.18,.19,1.33)
 put(roller,'disc',0x978e83,0,0,0,.235,1.24,.235,pi/2)
 stick(roller,0xd29951,V(0,0,-.84),V(0,0,.84),.063)
 const paste=object(g,'round',0x653322,0,.036,0,.001,.04,.001)
 const jug=part('Tempered chocolate',g),mould=part('Mould',g),bar=part('LITTLE LUND',g)
 object(jug,new T.CylinderGeometry(.41,.29,.55,24,1,true),0xc68354,0,0,0)
 disc(jug,0x643420,0,.22,0,.39,.025,.39)
 object(jug,new T.TorusGeometry(.23,.044,6,18),0x8e5734,-.37,.02,0)
 const stream=object(g,'post',0x663219,0,.4,0,.048,1,.048)
 box(mould,0x547469,0,-.077,0,2.08,.14,1.35)
 for(let s of [-1,1]){
 box(mould,0x769388,s,.044,0,.078,.15,1.35)
 box(mould,0x769388,0,.044,s*.64,2,.15,.07)
 }
 box(bar,0x542917,0,.055,0,1.84,.12,1.18)
 box(bar,0x773c22,0,.15,0,1.8,.11,.36)
 for(let i=-2;i<=2;i++)for(let j of [-1,1]){
 box(bar,0x653522,i*.364,.105,j*.39,.359,.116,.38)
 box(bar,0x814730,i*.364,.175,j*.39,.306,.054,.32)
 }
 hallmark(bar)
 workshop([
 ['Fill box','Drag the white, pulp-covered beans to the right into the wooden box.',[beans,plate],'beans',.83,2],
 ['Turn beans','Stir the heap to let air in. Microbes break down pulp and heat the beans over several days. Here it takes a few strokes.',[beans,walls,tray],'beans',.73,3],
 ['Rake dry','Sweep the rake back and forth. Real drying takes days. Watch the wet shine fade and the skins wrinkle.',[rake,beans,tray],'rake',1.04,4],
 ['Roast','Spin the open drum to heat the beans evenly. Roasting takes minutes. Then crack and remove the shells to keep the nibs.',[drum,beans],'crack',.88,4],
 ['Grind','Roll over the nibs. Released cocoa butter turns the pieces into cocoa paste. Real grinding takes longer.',[roller,paste,beans,stone],'grain',.68,5],
 ['Pour','We added sugar, refined and mixed the paste, then heated and cooled it to temper it. Drag the jug down or right to fill the mould.',[jug,mould,bar,stream],'pour',.87,1]
 ])
 lab.finish='<b>Made by you · LITTLE LUND</b>The chocolate has cooled and set. Turn your bar to see the raised lettering. The whole journey normally takes days.'
 return t=>{
 const s=Math.min(5,Math.floor(t)),p=t-s,q=span(t,1.1,3),dry=span(t,2,3),roast=span(t,3,4)
 let spread=span(t,2,3),load=span(t,0,1)
 plate.visible=s===0&&p<.76;plate.position.x=-.83-.86*span(p,.22,.78)
 walls.visible=s<2;tray.visible=s<3;tray.position.x=walls.position.x=.63*(1-load)
 tray.scale.x=walls.scale.x=.64+.36*load
 rake.visible=s===2;rake.position.x=lab.tool??(-.89*cos(p*tau));rake.rotation.y=.13*sin(p*tau)
 drum.visible=s===3;wheel.rotation.y=lab.tool??(p*tau*2)
 roller.visible=stone.visible=s===4
 roller.position.set(lab.tool??(-.81*cos(p*3*pi)),.277,0);roller.rotation.z=-roller.position.x*4.2
 paste.visible=s===4;paste.scale.set(.01+.91*p,.07,.01+.54*p)
 beans.visible=s<5
 seeds.forEach((o,j)=>{
 let a=j*2.4,r=.17+.66*(j%7)/7,turn=span(t,1,2),x=(j%6-2.5),z=Math.floor(j/6)-1.5
 let u=span(t,j*.011,.73+j*.011),v=span(t,2+(j%6)*.055,2.7+(j%6)*.055)
 let xx=mix(-.83+x*.156,x*.195,u),zz=z*.159
 let yy=.092+.143*(j%3)*u+.58*sin(u*pi)
 if(s===1){xx=x*.195*cos(turn*tau)+zz*sin(turn*tau);zz=z*.159*cos(turn*tau)-x*.195*sin(turn*tau);yy+=.25*Math.abs(sin(turn*tau+j*.38))*sin(pi*turn)}
 if(s===2){xx=x*(.195+.14*v);zz=z*(.16+.124*v);yy=mix(yy,.082,v)+.12*sin(pi*v)}
 if(s===3){xx=sin(a+wheel.rotation.y)*r;zz=cos(a+wheel.rotation.y)*r;yy=.08+.039*sin(a+p*32)}
 if(s===4){xx=x*.315;zz=z*.235;yy=.069}
 o.position.set(xx,yy,zz);o.rotation.set(s===2?v*tau:s===3?p*19:0,a*.12,0)
 let size=(1-.19*dry)*(1-span(t,4+j*.013,4.66+j*.014))
 o.scale.set(.132*size,.081*size,.087*size)
 if(s===4)o.scale.multiplyScalar(.6)
 o.material.roughness=.28+.68*dry
 o.material.color.setHex(0xffefd7).lerp(new T.Color(0xab6438),q).lerp(new T.Color(0x563023),roast)
 creases[j].visible=dry>.32&&s<4
 })
 mould.visible=s===5&&p<.95;bar.visible=s===5&&p>.12;jug.visible=s===5&&p<.98
 let tilt=span(p,0,.23)-span(p,.71,.96)
 jug.rotation.z=-1.24*tilt;jug.position.set(-.68+.72*span(p,.2,.77)-1.5*span(p,.82,1),.87,-.25)
 stream.visible=s===5&&p>.13&&p<.8
 let lip=V(.39,.23,0).applyQuaternion(jug.quaternion).add(jug.position)
 stream.position.set(lip.x,(lip.y+.1)/2,lip.z);stream.scale.y=lip.y-.1
 let fill=span(p,.12,.87)
 bar.scale.set(.001+.999*fill,.22+.78*fill,.4+.6*fill);bar.position.x=-.77*(1-fill)
 shot(0,s===5?.38-.28*span(p,.8,1):.19,0,s===0?3.5:3.18,2.68,s===5?.68+.55*span(p,.8,1):.78,s===0?0:.15*(s===5?1-span(p,.8,1):1))
 }
}
