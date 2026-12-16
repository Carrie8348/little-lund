// Folded leaves. Local +Y follows the midrib.
function blade(key,curve,wide){
 let p=[]
 for(let i=0;i<6;i++)for(let j of [-1,0,1]){
 let t=i/5;p.push(j*Math.pow(sin(pi*t),wide),t,curve*t*t+.14*Math.abs(j)*sin(pi*t))
 }
 let b=new T.BufferGeometry(),idx=[]
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){let k=i*3+j;idx.push(k,k+1,k+3,k+3,k+1,k+4)}
 b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setIndex(idx);b.computeVertexNormals();shapes[key]=b
}
blade('leaf',.28,.75);blade('spear',.12,.48);blade('petal',-.28,.48)
const greens=[0x476d37,0x719847,0x36694c,0x90ae51,0x4c883e],soil=0x594738
function rosette(g,x,y,z,l,dry=false){
 for(let i=0;i<10;i++)put(g,dry?'spear':'leaf',pick(dry?[0x749b89,0x52847a,0x99b59b]:greens),x,y,z,l*(dry?.12:.17),l*(.65+.35*rand()),l,.2+i*.125,i*2.4)
}
function specimen(name,x,z){
 let p=group(name,flora);p.position.set(x,.1,z)
 return [p,...['Stem','Leaves','Flower buds','Petals'].map(n=>group(n,p))]
}
function crown(x,z,h,palm){
 let [g,stem,leaves]=specimen(palm?'Ceroxylon sp.':'Cycas zeylanica',x,z)
 const fresh=group('Emerging leaves',g),R=palm?.064:.145
 stick(stem,palm?0xb7af97:0x715235,V(),V(0,h,0),R)
 for(let i=0;i<h/.082;i++){
 if(palm)disc(stem,0x897c69,0,i*.082,0,R*(1-i*.012),.012,R*(1-i*.012))
 else for(let j=0;j<8;j++){
 let a=j*pi/4+i*.38
 put(stem,'ball',pick([0x88653e,0x634936,0x9d764d]),R*cos(a),i*.082,R*sin(a),.067,.085,.067)
 }}
 for(let i=0;i<16;i++){
 let a=i*2.4,L=(palm?1.39:1.04)*(.85+rand()*.22),rise=(palm?1.42:.94)-i*.054
 let f=t=>V(sin(a)*t*L,h+L*t*(rise-t*(palm?1.12:.66)),cos(a)*t*L)
 let dest=i<3?fresh:leaves,c=i<3?0x9bb64b:pick([0x346544,0x497e40,0x265d41])
 for(let j=1;j<=16;j++){
 let t=j/16
 stick(dest,0x889042,f(t-1/16),f(t),.012)
 if(j>2)for(let s of [-1,1]){
 let p=f(t),len=L*(palm?.33:.22)*(.22+.78*sin(pi*t))
 put(dest,'spear',c,...p.toArray(),palm?.035:.022,len,len,palm?1.74:1.39,a+s*(1.24-t*.45))
 }
 }}
}
crown(-.86,-1.98,2.52,true);crown(1.38,-2.16,1.96,true)
crown(-1.28,.03,1.02,false);crown(.15,-2.45,.75,false)
{
 let [g,stem,leaves,buds,petals]=specimen('Theobroma cacao',1.18,.25)
 let pods=group('Cacao pods',g),flowers=group('Cacao flowers',g)
 stick(stem,0x755036,V(),V(0,1.58,0),.089)
 for(let i=0;i<7;i++){
 let a=i*2.4,u=V(.51*sin(a),1.37+i*.108,.51*cos(a))
 stick(stem,0x76513b,V(0,.82+i*.1,0),u,.041)
 for(let j=0;j<9;j++){
 let b=j*2.4,l=.32+.29*rand()
 put(leaves,'leaf',j===0?0xb77947:pick(greens),...u.toArray(),l*.23,l,l,1.04+rand(),b)
 }}
 for(let i=0;i<7;i++){
 let a=i*2.4,x=.14*sin(a),y=.32+i*.143,z=.14*cos(a)
 if(i===6){x=.28;z=.16;y=1.13}
 let c=pick([0xe7a02d,0xc65829,0xaac143])
 stick(pods,0x75823a,V(i===6?.23:0,y+.23,i===6?.15:0),V(x,y+.14,z),.014)
 for(let j=0;j<10;j++)oval(pods,c,x+.049*sin(j*tau/10),y,z+.049*cos(j*tau/10),.042,.174,.042)
 }
 for(let i=0;i<32;i++){
 let a=i*2.4,x=.096*sin(a),y=.24+rand()*1.14,z=.096*cos(a)
 oval(flowers,0xa03546,x,y,z,.016,.018,.016)
 for(let j=0;j<5;j++)oval(petals,0xffe6c6,x+.019*cos(a)*sin(j*tau/5),y+.019*cos(j*tau/5),z-.019*sin(a)*sin(j*tau/5),.012,.013,.012)
 }
}
{
 let [g,stem,leaves,buds,petals]=specimen('Victoria cruziana',-4.58,-1.87)
 leaves.name='Victoria leaves';petals.name='Victoria flower'
 disc(g,0xb89c7b,0,.086,0,1.57,.17,1.02)
 disc(group("Pool surface",g),0x347a79,0,.18,0,1.52,.025,.97)
 for(let [x,z,r] of [[-.61,.19,.53],[.44,-.22,.55],[.66,.53,.26],[-.43,-.58,.23],[-1.16,-.25,.21]]){
 disc(leaves,0x86a642,x,.2,z,r,.023,r)
 let rim=mesh(leaves,new T.CylinderGeometry(r,r*.975,r*.2,48,1,true),0x9cab4b,x,.2+r*.1,z)
 for(let i=0;i<22;i++){
 let a=i*tau/22
 stick(leaves,0xb5c56a,V(x,.214,z),V(x+r*sin(a),.214,z+r*cos(a)),.005)
 }}
 for(let i=0;i<42;i++)put(petals,'petal',i<12?0xffdb84:0xfff6e8,.015,.21,.415,.052,.17+i*.002,.23,.46+i*.026,i*2.4)
 oval(buds,0x956557,-1,.26,-.46,.075,.106,.075)
}
{
 let [g,stem,leaves,buds]=specimen('Echinocactus grusonii',4.42,-1.91)
 let needles=group('Spines',g)
 oval(g,0xd7b181,0,.015,0,1.55,.13,.98)
 for(let [x,z,r] of [[0,0,.43],[.71,.19,.24],[-.64,-.28,.21]]){
 let y=r+.06
 for(let j=0;j<22;j++){
 let a=j*tau/22
 oval(stem,j%3?0x628344:0x799049,x+.69*r*sin(a),y,z+.69*r*cos(a),.187*r,r,.32*r,0,a)
 for(let k=1;k<=9;k++){
 let t=k*.276,u=V(sin(a)*sin(t),cos(t),cos(a)*sin(t)),p=V(x,y,z).addScaledVector(u,r)
 for(let s of [-1,1])stick(needles,0xffcf65,p,p.clone().addScaledVector(u,.14*r).add(V(s*.089*r*cos(a),.046*r,-s*.089*r*sin(a))),.006)
 }}
 oval(buds,0xf6d482,x,y+r*.97,z,r*.31,.039,r*.31)
 }
 for(let i=0;i<15;i++)rosette(leaves,1.21*cos(i*2.4),.117,.73*sin(i*2.4),.19+.23*rand(),true)
}
for(let s of [-1,1]){
 for(let i=0;i<102;i++){
 let x=s*(2.54+rand()*5.32),z=-2.89+rand()*1.44
 if(Math.abs(x)>3&&Math.abs(x)<6)continue
 rosette(flora,x,.1,z,.23+rand()*.6,s>0)
 }
 for(let i=0;i<34;i++)rosette(flora,s*(6.22+rand()*1.4),.1,-3.18-rand()*1.99,.23+rand()*.64)
 for(let i=0;i<90;i++){
 let x=s*(.38+rand()*1.88),z=-3.29+rand()*4.25
 if(Math.abs(z+1.01)<.27)continue
 oval(flora,soil,x,.087,z,.29,.085,.3)
 rosette(flora,x,.15,z,.14+rand()*(z< -2?.96:.44))
 }}
