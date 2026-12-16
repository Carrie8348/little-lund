function slab(w,d,r,y,h,c){
 let s=new T.Shape(),x=w/2,z=d/2
 s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z)
 mesh(land,new T.ExtrudeGeometry(s,{depth:h,bevelSegments:3,bevelSize:.064,bevelThickness:.045}),c,0,y,0).rotation.x=-pi/2
}
slab(21,12.6,2,-.91,.54,0x684433);slab(21.05,12.65,2,-.4,.046,0xe9ba6d)
slab(21,12.6,2,-.31,.154,0x936748);slab(20.96,12.56,2,-.13,.09,0x8ca351)
const path=0xe0c598
box(land,path,0,.016,1.66,19.5,.025,.79)
box(land,path,0,.017,-3.9,11.8,.025,.68)
for(let s of [-1,1]){
 box(land,path,s*5.96,.014,-.03,.86,.025,3.52)
 box(land,path,s*3.35,.014,4.1,.69,.026,4.2)
 box(land,path,s*6.28,.014,4.94,5.25,.025,.67)
 for(let i=0;i<48;i++)box(land,0xcbab82,-9.6+i*.4,.04,s*.39+1.66,.382,.045,.086)
}
box(land,0x637b4a,0,.02,3.99,5.47,.07,3.46)
box(water,0x518988,0,.061,3.99,5.27,.022,3.29)
for(let i=0;i<93;i++){
 let x=rand()*5-2.5,z=2.44+rand()*3.05
 box(water,pick([0x99bdb0,0x6da6a0,0x447c76]),x,.076,z,.05+rand()*.28,.004,.013+rand()*.027)
 if(Math.abs(x)>1.94)disc(water,0x89ac52,x,.079,z,.09,.014,.078)
}
for(let s of [-1,1])for(let i=0;i<54;i++){
 let z=2.36+rand()*3.3,x=s*(2.62+rand()*.26)
 put(land,'ball',pick([0x87836c,0xb7aa86,0x898c72]),x,.065,z,.14,.12,.15)
 if(i%3===0)rosette(land,x,.11,z,.13+rand()*.32)
}
function tree(x,z,l,colors){
 let h=l*.62
 stick(land,0x694839,V(x,0,z),V(x,h,z),l*.052)
 for(let i=0;i<10;i++){
 let a=i*2.4,p=V(x+l*.23*sin(a),h+l*rand()*.32,z+l*.23*cos(a))
 stick(land,0x74513c,V(x,h*.48,z),p,l*.026)
 for(let j=0;j<11;j++){
 let r=l*(.094+rand()*.11)
 put(land,'ball',pick(colors),p.x+l*(rand()-.5)*.24,p.y+l*(rand()-.5)*.23,p.z+l*(rand()-.5)*.24,r,r*1.12,r)
 }}}
const bloom=group('Dahlia borders',land),stalks=group('Stem',bloom),tufts=group('Leaves',bloom),rays=group('Petals',bloom)
function bed(x,z,w,d,n){
 oval(land,0x597039,x,.03,z,w,.16,d)
 for(let i=0;i<n;i++){
 let a=rand()*tau,r=Math.sqrt(rand()),u=x+w*r*sin(a),v=z+d*r*cos(a),h=.21+(.28+rand()*.43)*(1-r*.66)
 let c=pick(u<x?[0xffb440,0xffdb77,0xe75a28]:[0xad344e,0xe66a85,0xffede0])
 put(tufts,'ball',pick(greens),u,h*.37,v,.16,h*.43,.14)
 stick(stalks,0x446337,V(u,.04,v),V(u,h,v),.014)
 if(i%5===0){
 for(let j=0;j<6;j++)put(rays,'ball',j%2?0xa38bc4:0x735796,u,h+j*.045,v,.066-j*.007,.06,.065-j*.007)
 }else{
 for(let j=0;j<10;j++)put(rays,'ball',c,u+.063*sin(j*2.4),h+j*.004,v+.063*cos(j*2.4),.049,.045,.072,0,j*2.4)
 put(rays,'ball',0xffbe41,u,h+.052,v,.044,.036,.044)
 }}}
for(let s of [-1,1]){
 tree(s*8.81,-4.32,3.68,[0x5d873b,0x84a648,0x467143])
 tree(s*9.24,2.95,2.53,s>0?[0xf8bba8,0xf5d3b3,0xdc8876]:greens)
 tree(s*4.48,-5.24,2.27,greens)
 bed(s*6.17,3.34,2.29,1.08,125)
 bed(s*8.15,.42,1.63,.65,61)
 bed(s*5.96,5.77,2.23,.37,46)
 bed(s*2.07,-5.25,1.47,.66,51)
 for(let i=0;i<4;i++)box(land,0x9c5d35,s*4.62,.25,2.11+i*.079,1.07,.049,.068)
 for(let j of [-1,1]){
 box(land,steel,s*4.62+j*.4,.14,2.21,.06,.27,.25)
 box(land,steel,s*4.62+j*.4,.4,2.08,.04,.37,.04)}
 box(land,0x955936,s*4.62,.495,2.08,1.08,.151,.044)
}
bake()
