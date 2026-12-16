function setupFrog(){
 if(level!==1||index!==1)return
 const g=group('Palm House memory',exhibit),leaf=part('Shelter',g,-1.47,-.19,.82),animal=part('Epipedobates tricolor',g)
 rosette(leaf,0,0,0,.59)
 let red=0x9e3326,ivory=0xffe2aa
 oval(animal,red,0,.097,0,.108,.086,.165)
 oval(animal,red,0,.122,.113,.121,.078,.099)
 for(let s of [-1,1]){
 oval(animal,0x2d2119,s*.082,.175,.149,.034,.033,.037)
 oval(animal,ivory,s*.08,.186,.181,.009,.009,.008)
 oval(animal,red,s*.129,.058,-.064,.063,.055,.103)
 stick(animal,red,V(s*.075,.11,.08),V(s*.142,.017,.153),.026)
 stick(animal,red,V(s*.155,.04,-.125),V(s*.116,.018,.032),.023)
 for(let j=-1;j<2;j++)stick(animal,red,V(s*.142,.017,.153),V(s*(.154+j*.039),.012,.21),.007)
 }
 for(let s of [-1,0,1])for(let j=0;j<10;j++){
 let p=t=>V(s*.076,.103+.087*Math.sqrt(Math.max(0,1-(t-.48)**2*3.1-s*s*.35)),t*.287-.121)
 stick(animal,ivory,p(j/10),p((j+1)/10),.011)
 }
 bake();$('#clue').hidden=false
 let age=0,jump=-1
 frog={leaf,start(){if(jump>=0)return;jump=0;unlock();cue('rustle',.12,.92)
 $('#area').innerHTML='Found it! <i>Epipedobates tricolor</i> appears in Lund’s <a target="_blank" rel="noopener" href="'+sources[18][1]+'">Palm House guide</a>. Its presence today is unconfirmed.'
 },tick(dt){
 age+=dt;let phase=age%5
 if(jump>=0)jump+=dt
 let u=span(jump,.32,1.04)-span(jump,3.83,4.56)
 animal.visible=jump>=0
 animal.position.set(-1.48+u*.88,-.198+.34*sin(pi*u),.79+u*.54)
 animal.rotation.y=jump>3.7?-2.31:.65
 animal.rotation.x=-.26*sin(tau*u)
 leaf.rotation.z=.14*sin(phase*8)*Math.max(0,1-phase*.57)+.38*u
 if(jump>4.6){jump=-1;animal.visible=false}
 if(phase<1.84||jump>=0||dirty)dirty=true
 }}
 frog.tick(0)
}
$('#clue').onclick=()=>frog?.start()
