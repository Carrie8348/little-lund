const people=[['Adult',1.75,0x405e4c],['Yao Ming',2.29,0xc3212e],['Robert Wadlow',2.72,0x455986]]
function guessHeight(g){return palmScale(g,true)}
function compareHeight(g){return palmScale(g,false)}
function palmScale(g,quiz){
 const tree=loan(borrowed,g)
 tree.updateWorldMatrix(true,true)
 // Instanced leaflets need their individual transforms for an exact crown height.
 let top=0
 tree.traverseVisible(o=>{
 if(!o.isMesh)return
 const m=new T.Matrix4(),world=new T.Matrix4(),p=V(),a=o.geometry.attributes.position
 for(let k=0;k<(o.count||1);k++){
 if(o.isInstancedMesh)o.getMatrixAt(k,m)
 world.multiplyMatrices(o.matrixWorld,m)
 for(let j=0;j<a.count;j++)top=Math.max(top,p.fromBufferAttribute(a,j).applyMatrix4(world).y)
 }
 })
 const u=top/30,ruler=part('30 m scale',g,-1.47),refs=part('Human scale',g)
 disc(g,0xb99766,.39,-.049,0,2.1,.092,.66)
 disc(g,0x93a16d,.39,-.008,0,2.08,.015,.64)
 stick(ruler,0x947248,V(),V(0,top,0),.009)
 for(let n=0;n<=30;n++)stick(ruler,0x947248,V(0,n*u,0),V(n%10?.055:.16,n*u,0),.007)
 for(let n of [10,20,30])tag(n+' m',ruler,0,n*u,0)
 let figures=people.map(([name,height,c],i)=>{
 const f=part(name,refs,(2+i*2.15)*u)
 f.scale.setScalar(height*u)
 miniature(f,i,c)
 return f
 })
 let full,close,shown=!quiz,choice=null,selected=-1
 const panel=$('#guess'),options=Array.from(panel.children)
 function reveal(n){
 unlock();choice=n;shown=true;lab.done=true;lab.wait=null;lab.line=null
 $('#replay').textContent='Replay';panel.hidden=true;lab.draw(1);dirty=true
 cue('field',.047,1,1.3)
 }
 function focus(i){
 selected=i;lab.manual=false;lab.line=null;lab.draw(1);dirty=true
 }
 function paint(){
 if(!shown){
 message(0,[[0,'How tall is this wax palm?', 'Choose a height below or tap the palm to reveal our example. This is a mature Quindío wax palm, Ceroxylon quindiuense.']])
 return
 }
 if(quiz){
 message(0,[[0,(choice===30?'You got it! ':choice?'Your guess was '+choice+' m. ':'')+'Our example is 30 m.','Quindío wax palms usually reach 20–40 m. This is an illustration, not a measurement or species identification of Lund’s palm.']])
 }else{
 if(lab.line==='compare'+selected)return
 lab.line='compare'+selected
 const near=selected!==-1
 options.slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(near))))
 const introductions=[
 ['Adult — 175 cm','An illustrative adult height for comparison.'],
 ['Yao Ming — 229 cm','Chinese basketball legend, eight-time NBA All-Star and Basketball Hall of Fame inductee.','NBA','https://www.nba.com/player/2397'],
 ['Robert Wadlow — 272 cm','The tallest person ever reliably recorded, recognised by Guinness World Records. Born in the United States in 1918.','Guinness World Records','https://www.guinnessworldrecords.com/records/hall-of-fame/robert-wadlow-tallest-man-ever']]
 const [title,copy,source,url]=introductions[selected]||['30 m · Quindío wax palm',near?'Select a figure or a name to meet the giants.':'About 13.1 Yao Ming heights. Wide fronds need headroom. This example is not a measurement of Lund’s palm.']
 const link=source?'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+source+' ↗</a>':''
 const ratio=selected>=0?'30 m ≈ '+(30/people[selected][1]).toFixed(1)+' × this height. ':''
 $('#outcome').innerHTML='<b>'+title+'</b>'+copy+'<span class="legend">'+ratio+link+'</span><div class="identities"></div><span class="legend">Stylized scale illustrations · No endorsement</span>'
 const row=$('#outcome .identities')
 people.forEach(([name,h],i)=>{
 const btn=document.createElement('button')
 btn.textContent=name+' · '+h.toFixed(2)+' m'
 btn.setAttribute('aria-pressed',String(selected===i))
 btn.onclick=()=>{focus(i);$('#outcome .identities').children[i].focus({preventScroll:true})}
 row.append(btn)
 })

 }
 }
 lab.guess=()=>{
 lab.play=false
 if(quiz){
 panel.hidden=false
 options.forEach((b,i)=>b.onclick=()=>reveal([10,30,60][i]))
 hold('Reveal',()=>reveal(null));interactive(tree,()=>shown?startLab(2):reveal(null))
 }else{
 lab.done=true;$('#replay').textContent='Replay'
 panel.hidden=false
 preserve(orbit,'enabled',false)
 preserve(options[2],'hidden',true)
 ;['Full Height View','Meet the Giants'].forEach((name,i)=>{
 options[i].textContent=name;options[i].onclick=()=>focus(i?-2:-1)
 })
 lab.undo.push(()=>options.forEach(b=>b.removeAttribute('aria-pressed')))
 lab.line=null;lab.draw(0)
 figures.forEach((f,i)=>interactive(f,()=>focus(i)))
 lab.resetScale=()=>focus(-1)
 }
 lab.undo.push(()=>options.forEach((b,i)=>{b.onclick=null;b.textContent=[10,30,60][i]+' m'}))
 }
 return ()=>{
 ruler.visible=shown;refs.visible=!quiz
 lab.tags.forEach(t=>t.el.style.display=shown&&selected===-1?'':'none')
 if(quiz)shot(.13,top*.49,0,5.25,top*1.35,.055,0)
 else {
 // Bounds include the baked instances, ground and measuring rod.
 full??=new T.Box3().setFromObject(g)
 close??=new T.Box3().setFromObject(refs)
 const bounds=selected===-1?full:close
 const m=bounds.getCenter(V()),d=bounds.getSize(V())
 // Reserve extra space above the crown for the 30 m pin only.
 const pad=selected===-1?Math.min(.24,43/canvas.clientHeight):0
 const margin=selected===-1?1.09/(1-pad):1.21
 if(pad)m.y+=d.y*margin*pad/2
 shot(m.x,m.y,bounds.max.z,d.x*1.13,d.y*margin,0,0)
 if(selected===-1)lab.pick.set(tree,()=>focus(-1))
 else lab.pick.delete(tree)
 }
 paint()
 }
}

// Static clay scale models. Shoe sole and hair are at local y=0 and y=1.
function miniature(f,i,c){
 const sport=i===1,suit=i===2,skin=[0xa86b48,0xe5a472,0xf2bc93][i],hair=[0x512e22,0x211c1c,0x75472e][i]
 const cream=0xfff1d6,ink=0x302624,w=suit?.079:.099,legs=sport?skin:0x333743
 const dot=(...a)=>oval(f,...a)
 for(const s of [-1,1]){
 const x=s*w*.59
 stick(f,legs,V(x,.49,0),V(x,.037,0),w*.43)
 dot(sport?cream:ink,x,.03,.021,.047,.03,.082)
 if(sport){
 stick(f,c,V(x,.51,0),V(x,.318,0),.057)
 disc(f,cream,x,.332,0,.057,.014,.056)
 disc(f,cream,x,.091,0,.043,.092,.043)
 }
 const shoulder=V(s*w,.77,0),hand=V(s*(w+.046),.48,.022)
 stick(f,sport?skin:c,shoulder,hand,.033)
 dot(skin,...hand.toArray(),.032,.045,.032)
 dot(sport?skin:c,...shoulder.toArray(),.036,.036,.036)
 }
 disc(f,c,0,.644,0,w*1.11,.324,.072)
 disc(f,sport?cream:ink,0,.497,0,w*1.14,.017,.074)
 disc(f,skin,0,.822,0,.038,.084,.04)
 if(suit){
 for(let s of [-1,1])box(f,cream,s*.023,.765,.068,.035,.086,.01,0,0,s*-.46)
 box(f,0x853929,0,.728,.078,.018,.118,.012)
 for(let y of [.61,.55])dot(0xd5a663,0,y,.073,.009,.009,.007)
 }else disc(f,cream,0,.802,0,.109,.016,.075)
 const r=sport?.076:suit?.059:.074
 dot(skin,0,.904,0,r,.083,.069)
 if(sport)box(f,skin,0,.886,0,.12,.089,.092)
 dot(hair,0,.965,-.009,r*1.05,.035,.071)
 if(sport){
 // Short, squared crop, broad cheekbones and a defined jaw.
 box(f,hair,0,.971,-.004,.139,.054,.107)
 for(let s of [-1,1]){
 dot(skin,s*.042,.894,.046,.026,.027,.014)
 box(f,hair,s*.067,.944,.009,.014,.042,.049)
 box(f,cream,s*.023,.674,.074,.018,.098,.006)
 box(f,cream,s*.023-.009,.715,.074,.031,.015,.006,0,0,.54)
 box(f,cream,s*.023,.626,.074,.033,.011,.006)
 box(f,cream,s*.106,.412,0,.008,.148,.029)
 box(f,c,s*.059,.036,.096,.06,.012,.008)
 }
 dot(skin,0,.854,.036,.046,.019,.027)
 }else if(suit){
 dot(hair,-.014,.966,.034,.052,.027,.039,0,0,.24)
 dot(hair,.043,.958,.028,.021,.022,.03,0,0,-.4)
 dot(skin,0,.857,.029,.037,.026,.031)
 for(let s of [-1,1]){
 box(f,0x293d5d,s*.048,.731,.066,.027,.143,.012,0,0,-s*.43)
 stick(f,ink,V(s*.05,.913,.073),V(s*.065,.909,.007),.0025)
 }
 }
 else dot(hair,-.019,.961,.036,r*.72,.027,.039,0,0,.24)
 for(let s of [-1,1]){
 dot(skin,s*r,.902,0,.014,.021,.012)
 dot(ink,s*.029,.912,.065,sport?.009:.006,sport?.005:.007,.005)
 box(f,hair,s*.029,.931,.064,.03,.005,.006,0,0,s*.14)
 if(suit)for(let j=0;j<16;j++){
 const a=j*pi/8
 box(f,ink,s*.028+.022*cos(a),.911+.02*sin(a),.073,.005,.01,.004,0,0,a)
 }
 stick(f,0x934c3d,V(0,.866,.062),V(s*(sport?.026:.019),sport?.875:.872,.061),.003)
 }
 if(suit)box(f,ink,0,.916,.073,.016,.004,.004)
 dot(skin,0,.893,.068,.011,.014,.013)
 if(sport){
 dot(0xc76629,.168,.438,.098,.056,.056,.056)
 for(let j=0;j<20;j++){
 const seam=a=>V(.168+.056*cos(a),.438,.098+.056*sin(a))
 const arc=a=>V(.168,.438+.056*cos(a),.098+.056*sin(a))
 for(const fn of [seam,arc])stick(f,ink,fn(j*pi/20),fn((j+1)*pi/20),.002)
 }
 }
}
