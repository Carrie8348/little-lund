const steel=0x75837d,silver=0xdadcd0,slate=0x535869,stone=0xc99c72
// Long ridge parallel to pond. Local x follows ridge.
function house(name,X,Z,w,d,h,r,n,turn=0){
 let g=group(name,frame);g.position.set(X,0,Z);g.rotation.y=turn
 let f=group('Sashes',g),a=d/2,b=w/2,L=Math.hypot(a,r),pitch=Math.atan2(r,a)
 box(g,0xb6a48a,0,.045,0,w,.09,d)
 box(g,steel,0,h+r,0,w+.08,.06,.065)
 for(let s of [-1,1]){
 let z=s*a
 box(g,0x927c63,0,.16,z,w,.18,.07)
 put(f,'sheet',0xffffff,0,h/2,z,w,h,1)
 put(f,'sheet',0xffffff,0,h+r/2,z/2,w,L,1,s*pitch-pi/2)
 for(let j=1;j<= (h>2?5:3);j++){
 let t=j/(h>2?5:3)
 box(f,silver,0,h+r*t,z*(1-t),w,.019,.02)
 }
 for(let y of [h*.49,h])box(g,steel,0,y,z,w,.038,.045)
 for(let i=0;i<=n;i++){
 let x=w*i/n-b,u=i%4?.021:.045
 box(f,silver,x,h/2,z,u,h,u)
 box(f,silver,x,h+r/2,z/2,u,.032,L,s*pitch)
 if(i%4===0)box(g,steel,x,h/2,z,.046,h,.046)
 if(h>2&&i%2===0&&i<n)box(f,steel,x+w/n,h+r*.89+.04,z*.11,2*w/n,.028,L*.22,s*pitch*.54)
 }
 let x=s*b
 surface(f,[[x,0,-a],[x,0,a],[x,h,a],[x,h,a],[x,h,-a],[x,0,-a],[x,h,-a],[x,h,a],[x,h+r,0]],glass)
 let m=Math.ceil(d/.33)
 for(let j=0;j<=m;j++){
 let t=j/m,H=h+r*(1-Math.abs(2*t-1))
 box(f,silver,x,H/2,d*t-a,.027,H,.027)
 }
 for(let y of [h/2,h,h+r/2])box(g,steel,x,y,0,.04,.034,y>h?a:d)
 }
}
house('Palm House',0,-1.15,5,4.7,2.44,1.76,16)
function lodge(x,z,w,d,h,r,hip){
 const b=w/2,a=d/2,H=h+r
 box(frame,stone,x,h/2,z,w,h,d)
 for(let s of [-1,1]){
 let front=z+s*a,side=x+s*b
 for(let j=0;j<h/.108-1;j++)for(let i=0;i<w/.29-1;i++)
 box(frame,pick([0xc19870,0xd4aa83,0xd1a87c]),x-b+.16+i*.29+j%2*.14,.09+j*.108,front,.278,.093,.014)
 let half=hip?.16:b+.07
 surface(frame,[[x-b-.07,h,front+s*.07],[x+b+.07,h,front+s*.07],[x+half,H,z],[x+half,H,z],[x-half,H,z],[x-b-.07,h,front+s*.07]],hip?0x889ba5:slate)
 surface(frame,[[side,h,z-a],[side,h,z+a],[x+s*half,H,z]],hip?steel:stone)
 box(frame,0xead1a8,x,h-.035,front,w+.09,.08,.08)
 let count=hip?3:5
 for(let j=0;j<count;j++){
 let u=x+w*((j+.5)/count-.5),v=front+s*.025,l=w/count*.68
 box(frame,0x795442,u,h*.46,v,l,h*.66,.04)
 box(frame,0x475757,u,h*.46,v+s*.024,l-.07,h*.62,.018)
 if(hip){
 oval(frame,0x77543b,u,h*.79,v,l*.5,l*.52,.032)
 oval(frame,0x435457,u,h*.79,v+s*.023,l*.42,l*.44,.025)
 }
 box(frame,stone,u,h*.46,v+s*.05,.03,h*.66,.025)
 for(let t of [.34,.58,.78])box(frame,stone,u,h*t,v+s*.05,l,.026,.027)
 box(frame,0xe9c999,u,h*.13,v+s*.05,l+.08,.055,.09)
 }
 }
}
for(let s of [-1,1]){
 house('Low wing',s*5.25,-1.86,5.5,2.38,1.13,.64,19)
 house('Return range',s*6.92,-4.18,2.26,1.85,1.06,.53,8,pi/2)
 lodge(s*4,.15,3,1.52,1.21,.57,false)
 lodge(s*8.84,-1.86,1.68,2.46,2.25,.44,true)
}
// Glazed vestibule, gabled brick end and approach
box(frame,0x473b30,-5.51,.49,.5,.04,.98,.62)
for(let z of [.35,.65])box(frame,0x86a8a2,-5.54,.55,z,.03,.77,.24)
box(frame,slate,-5.84,1.05,.5,.71,.04,.93)
for(let z of [.06,.94])box(frame,steel,-6.15,.52,z,.035,1.04,.035)
