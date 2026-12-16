const $=q=>document.querySelector(q),canvas=$('canvas'),orbit=new OrbitControls(camera,canvas)
const menu=$('select'),hint=$('#hint'),action=$('#action'),labels=$('#labels'),dialog=$('dialog')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
orbit.enablePan=false;orbit.maxPolarAngle=pi*.483
let level=0,index=0,dirty=true,flight=null,mark=false,serial=0
let tourSeen=false,seen=false
try{seen=localStorage.getItem('gardenHints02')==='1'}catch{}
entries.forEach((e,i)=>menu.add(new Option((i+1)+' / 5　'+e.short,i)))
const tabs=chapters.map((name,i)=>{
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>read(i);$('#tabs').append(b);return b
})
function read(i){
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 let e=entries[index]
 $('#reading').innerHTML=(i?'':'<strong>'+e.ask+'</strong>')+e.copy[i]
}
function links(ids){
 return ids.map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[k][1]+'">'+sources[k][0]+' ↗</a>').join(' ')
}
function modal(title,body,refs){
 $('article').innerHTML='<h2 id="modalTitle">'+title+'</h2>'+body+'<p>Postcard photograph by Polibil · <a href="https://commons.wikimedia.org/wiki/File:Lund_botanical_garden_flowers.jpg" target="_blank" rel="noopener">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p><p>Independent LITTLE LUND study. The scenes interpret historical records. They do not map current plant positions.</p>'+links(refs)
 if(lab?.play||lab?.auto)playPause();dialog.showModal();dialog.scrollTop=0
}
$('#why').onclick=()=>modal('A garden that teaches',intro.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join(''),[0,4,5,6,7])
$('#sources').onclick=()=>modal(entries[index].title,'<p>Sources open online. The stories work offline.</p>',entries[index].refs)
function setMarks(on){
 mark=on;labels.hidden=!on;$('#marks').textContent=on?'Hide labels':'Show labels';dirty=true
}
function project(){
 if(!mark)return
 camera.updateMatrixWorld()
 ;[V(-1.14,.305,.19),V(.015,.42,.415)].forEach((pt,i)=>{
 let v=pt.project(camera),s=labels.children[i],x=(v.x+1)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2-20
 s.hidden=x<34||x>canvas.clientWidth-34||y<26||y>canvas.clientHeight-20||v.z>1
 s.style.left=x+'px';s.style.top=y+'px'
 })
}
function updateUI(){
 let e=entries[index],inside=level===1,study=level===2
 document.body.dataset.mode=level
 $('h1').textContent=study?e.title:inside?'Inside the Greenhouse':'The Botanical Garden'
 $('em').textContent=study?e.key:inside?'Five stops • Choose a plant':'One postcard. A world in bloom.'
 $('#choose').hidden=!level;$('#tour').hidden=!inside;$('#learn').hidden=!study;$('#back').hidden=!study;$('#home').hidden=!level
 $('#why').hidden=study;$('#reset').hidden=inside;$('#marks').hidden=!(study&&!index)
 $('#visit').hidden=study
 action.textContent=inside?'Discover '+e.short:'Step Inside'
 menu.value=index;$('#area').textContent=e.area+(index===4?' • illustrative':'')
 hint.hidden=study||(inside?tourSeen:seen);action.classList.toggle('guide',!hint.hidden)
 $('#hint span').textContent=inside?'Choose a stop above, then discover its story.':'Step inside and choose any plant. Drag or pinch to explore.'
 canvas.setAttribute('aria-label',level?e.title+' • '+e.area:'The Botanical Garden miniature')
 if(study){read(0);studio();resetLab()}
 setMarks(false)
}
function fit(animate=false){
 let w=Math.max(1,$('main').clientWidth),h=Math.max(1,$('main').clientHeight)
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 // width, height, centre, elevation and azimuth for each habitat
 let [width,height,y,pitch,yaw]=[[3.88,2.78,.13,.97,-.14],[2.9,3.10,.70,.38,.35],[2.72,3.26,1.00,.18,-.34],[3.82,2.68,.28,.48,.29],[3.7,4.89,1.55,.18,.51]][index]
 if(!level){width=24.6;height=16.3;y=.85;pitch=.52;yaw=-.46}
 if(level===1){
 width=[6.7,6.35,6.3,6.6,6.55][index];height=[4.65,4.35,4.6,3.85,5.08][index]
 pitch=[.67,.35,.27,.39,.2][index];yaw=[-.16,.19,-.22,.16,-.16][index];y=[.52,1,1.08,.54,1.64][index]
 }
 let distance=Math.max(width/camera.aspect,height)/(2*Math.tan(16*pi/180))
 orbit.minDistance=level===0?13:level===1?4:2.55;orbit.maxDistance=Math.max(90,distance*2)
 let center=V(0,y,0),pos=center.clone().addScaledVector(V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)),distance)
 flight=null
 if(animate&&!reduced.matches){
 flight={start:performance.now(),from:camera.position.clone(),to:pos,a:orbit.target.clone(),b:center}
 }else{camera.position.copy(pos);orbit.target.copy(center);orbit.update()}
 dirty=true
}
function change(to,i=index){
 silence();tap=null;if(lab){lab.play=false;lab.auto=false}
 const k=++serial
 let fade=!reduced.matches&&canvas.animate
 if(fade)canvas.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'})
 const commit=()=>{
 if(serial!==k)return
 cleanLab();frog=null;$('#clue').hidden=true;level=to;index=(i+entries.length)%entries.length
 prepare(level,index);updateUI();$("footer").scrollTop=0;setupFrog();orbit.enabled=level!==1;fit()
 if(fade){
 canvas.getAnimations().forEach(a=>a.cancel())
 canvas.animate([{opacity:0,transform:'scale(.965)'},{opacity:1,transform:'scale(1)'}],{duration:370,easing:'ease-out'})
 }
 }
 if(fade)setTimeout(commit,135);else commit()
}
function dismiss(){if(level===1)tourSeen=true;hint.hidden=true;action.classList.remove('guide');seen=true;try{localStorage.setItem('gardenHints02','1')}catch{}}
$('#close').onclick=dismiss;action.onclick=()=>{dismiss();if(level===0)choosePlant();else change(2)}
menu.onchange=()=>{tourSeen=true;change(1,+menu.value)}
$('#prev').onclick=()=>change(2,index-1);$('#next').onclick=()=>change(2,index+1)
$('#back').onclick=()=>change(1);$('#home').onclick=()=>change(0)
$('#reset').onclick=defaultView;$('#marks').onclick=()=>setMarks(!mark)
orbit.addEventListener('change',()=>{if(level===2&&lab)lab.manual=true;dirty=true})
orbit.addEventListener('start',()=>{flight=null})
function render(now){
 if(globalThis.lundViewer?.renderAR?.(now)){requestAnimationFrame(render);return}
 tick(now)
 if(flight){
 let f=flight,t=Math.min(1,Math.max(0,(now-f.start)/640));t=t*t*(3-2*t)
 orbit.target.lerpVectors(f.a,f.b,t);camera.position.lerpVectors(f.from,f.to,t);orbit.update();dirty=true
 if(t===1)flight=null
 }
 if(dirty){renderer.render(scene,camera);project();pinFrame();dirty=false}
 requestAnimationFrame(render)
}
updateUI();fit()
new ResizeObserver(()=>lab?fitLab():fit()).observe($('main'))
requestAnimationFrame(render)
