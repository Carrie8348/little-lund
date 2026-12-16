// CC0 recorded Foley, one active voice. No synthetic animal calls.
let context,voice,quiet=false
const buffers={}
try{quiet=localStorage.getItem('ll004quiet')==='1'}catch{}
function silence(){
 if(!voice)return
 const {source,gain}=voice,now=context.currentTime
 gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.012);source.stop(now+.05);voice=null
}
function unlock(){
 if(quiet)return
 try{
 if(!context)context=new (globalThis.AudioContext||globalThis.webkitAudioContext)()
 if(context.state!=='running')context.resume().catch(()=>{})
 }catch{}
}
function cue(id,vol=.16,speed=1,dur=2,offset=0){
 if(quiet||!context||document.hidden)return
 silence()
 if(id==='field')vol*=.58
 if(!buffers[id]){
 let bytes=atob(recorded[id]),b=context.createBuffer(1,bytes.length/2,24000),data=b.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=((bytes.charCodeAt(2*j)|bytes.charCodeAt(2*j+1)<<8)<<16>>16)/32768
 buffers[id]=b
 }
 let source=context.createBufferSource(),gain=context.createGain(),now=context.currentTime
 source.buffer=buffers[id];source.playbackRate.value=speed
 let end=now+Math.min((source.buffer.duration-offset)/speed,dur)
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(vol,now+.017)
 gain.gain.setValueAtTime(vol,end-.04);gain.gain.linearRampToValueAtTime(0,end)
 source.connect(gain);gain.connect(context.destination);voice={source,gain}
 source.onended=()=>{source.disconnect();gain.disconnect();if(voice?.source===source)voice=null}
 source.start(now,offset);source.stop(end)
}
function soundUI(){
 $('#audio').textContent=quiet?'Sound off':'Sound on';$('#audio').setAttribute('aria-pressed',!quiet)
}
$('#audio').onclick=()=>{quiet=!quiet;try{localStorage.setItem('ll004quiet',quiet?'1':'0')}catch{}
 if(quiet)silence();else unlock()
 soundUI()
}
soundUI()
