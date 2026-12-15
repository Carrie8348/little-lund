import {bank} from './recordings.js';
export const rate=24000
export const lengths={spin:6,fire:8,cook:6,lamp:5,hens:6,piano:12,book:8.7,coffee:6,clock:8,evening:8,field:2.4,study:2.4,open:1.45,shut:1.45}
export const score=[]
for(const [a,b,c,d,e] of [[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76]])
 for(let repeat=0;repeat<2;repeat++)for(const key of [a,b,c,d,e,c,d,e])score.push([score.length*.165,key])
export function pcm(id){
 const raw=atob(bank[id]),out=new Float32Array(raw.length/2)
 for(let i=0;i<out.length;i++)out[i]=((raw.charCodeAt(2*i)|raw.charCodeAt(2*i+1)<<8)<<16>>16)/32768
 return out
}
export function audioEngine(){
 let context,voice,muted=false,serial=0,ambient,house=-1,epoch=0
 const sounds=new Map()
 try{muted=localStorage.getItem('ll003-mute')==='1'}catch{}
 function unlock(){
  if(muted)return
  try{
   if(!context||context.state==='closed'){
    const C=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!C)return
    context=new C()
    const src=context.createBufferSource();src.buffer=context.createBuffer(1,1,context.sampleRate);src.connect(context.destination);src.onended=()=>src.disconnect();src.start()
   }
   if(context.state!=='running')context.resume().catch(()=>{})
  }catch{}
 }
 function stop(){
  serial++
  if(!voice)return
  let {src,g}=voice;voice=null
  let t=context.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.009)
  try{src.stop(t+.016)}catch{}
 }
 function play(id,offset=0,volume=.62){
  stop()
  if(muted||!context||offset>=lengths[id])return
  if(!sounds.has(id)){
   const samples=pcm(id),buf=context.createBuffer(1,samples.length,rate)
   buf.getChannelData(0).set(samples);sounds.set(id,buf)
  }
  const src=context.createBufferSource(),g=context.createGain()
  src.buffer=sounds.get(id);g.gain.value=volume*({spin:.38,cook:.36,piano:.56,clock:.58,hens:.59,field:.5,study:.5})[id]||volume;src.connect(g);const pan=context.createStereoPanner?.()
  if(pan){pan.pan.value=({spin:-.29,cook:-.12,hens:-.18,piano:-.31,book:.26,coffee:-.16,clock:-.1,lamp:.2})[id]||0;g.connect(pan);pan.connect(context.destination)}else g.connect(context.destination)
  let token=serial;voice={src,g};src.onended=()=>{src.disconnect();g.disconnect();pan?.disconnect();if(token===serial)voice=null}
  epoch=context.currentTime-offset;src.start(context.currentTime+.017,offset);epoch+=.017
 }
 function open(i){
  clearTimeout(ambient);house=i
  function next(){
   if(house<0||muted)return
   if(!voice)play(i?'study':'field',0,.097)
   ambient=setTimeout(next,11200+Math.random()*12400)
  }
  if(!muted)ambient=setTimeout(next,1600)
 }
 function close(){house=-1;clearTimeout(ambient);stop()}
 function toggle(id,t){
  muted=!muted
  try{localStorage.setItem('ll003-mute',muted?'1':'0')}catch{}
  if(muted){stop();clearTimeout(ambient)}
  else {unlock();if(house>=0)open(house);if(id)play(id,t)}
 }
 return {unlock,open,play,stop,close,toggle,get muted(){return muted},
 elapsed(fallback){return voice&&context.state==='running'?Math.max(0,context.currentTime-epoch):fallback},
 dispose(){close();sounds.clear();context?.close().catch(()=>{});context=null}}
}
