const RATE=22050;
const TAU=Math.PI*2;
const KEY='little-lund-cathedral-sound';

export function bellPCM(mode='noon'){
  const dusk=mode==='dusk';
  const note=dusk?115:132;
  const strikes=dusk?[0,1.58]:[0,1.29,2.58];
  const duration=strikes.at(-1)+5.6;
  const output=new Float32Array(Math.ceil(RATE*duration));
  const partials=[
    [.5,.31,2.75],[1,.26,2.35],[1.196,.20,1.74],[1.498,.12,1.19],
    [2.002,.155,.98],[2.665,.09,.63],[3.022,.08,.54],[4.17,.062,.28],
    [5.43,.046,.16],[8.05,.026,.08],[12.25,.019,.042]
  ];
  for(const [index,strike] of strikes.entries()){
    const origin=Math.round(strike*RATE);
    for(const [ratio,amp,decay] of partials){
      const samples=Math.min(output.length-origin,Math.ceil(RATE*decay*5.8));
      const omega=TAU*note*ratio/RATE;
      for(let i=0;i<samples;i++){
        const t=i/RATE;
        const attack=Math.min(1,t/(.011+ratio*.0003));
        output[origin+i]+=amp*attack*Math.exp(-t/decay)*Math.sin(omega*i+ratio*.31)*(.43-index*.034);
      }
    }
  }
  return output;
}

function ambiencePCM(mode){
  const output=new Float32Array(RATE*2);
  if(mode==='dawn'||mode==='noon'){
    const chirps=mode==='dawn'?[[.03,.15,1750],[.22,.19,2200],[.54,.12,2450],[.72,.23,1850]]:[[.1,.14,1520],[.32,.19,1900]];
    for(const [start,length,pitch] of chirps){
      let phase=0;
      for(let i=0;i<length*RATE;i++){
        const p=i/(length*RATE);
        phase+=TAU*(pitch+430*Math.sin(Math.PI*p)+90*Math.sin(p*15))/RATE;
        output[Math.floor(start*RATE)+i]+=.08*Math.sin(Math.PI*p)**1.8*(Math.sin(phase)+.12*Math.sin(phase*2));
      }
    }
  }else{
    let filtered=0;
    for(let i=0;i<output.length;i++){
      filtered=.982*filtered+.018*(Math.random()*2-1);
      output[i]=filtered*Math.sin(Math.PI*i/output.length)**2*.38;
    }
  }
  return output;
}

export function clockPCM(){
  const output=new Float32Array(RATE*18);
  let seed=381;
  for(const start of [.52,1.19,1.86,2.25,2.56,6.81,10.43,14.4,16.3]){
    for(let i=0;i<.23*RATE;i++){
      const t=i/RATE;
      seed=(Math.imul(seed,1664525)+1013904223)|0;
      const at=Math.floor(start*RATE)+i;
      output[at]+=(.07*Math.sin(TAU*614*t)+.028*Math.sin(TAU*921*t)+.051*seed/2147483648)*Math.exp(-t*32);
    }
  }
  const phrases=[
    [2.78,1.46,[50,57,62,65]],[4.25,.78,[50,57,62,67]],[5.06,.78,[48,55,60,65]],
    [5.87,1.46,[46,53,58,62]],[7.38,.79,[45,52,57,61]],[8.18,.81,[45,52,57,64]],
    [9.02,1.46,[50,57,62,65]],[10.49,.77,[50,57,62,69]],[11.3,.81,[46,53,58,67]],
    [12.13,1.42,[48,55,60,64]],[13.62,.76,[45,52,57,61]],[14.4,2.32,[50,57,62,65,69]]
  ];
  for(const [start,length,notes] of phrases){
    for(const [voice,note] of notes.entries()){
      const offset=Math.floor((start+voice*.022)*RATE);
      const f=440*2**((note-69)/12);
      for(let i=0;i<(length+.21)*RATE;i++){
        const t=i/RATE;
        const envelope=Math.min(1,t/.09)*Math.max(0,Math.min(1,(length+.21-t)/.24));
        const angle=TAU*f*t;
        const pipe=Math.sin(angle)+.27*Math.sin(angle*2.002)+.10*Math.sin(angle*3)+.038*Math.sin(angle*4.004);
        output[offset+i]+=envelope*pipe*(voice===0?.033:.025);
      }
    }
  }
  return output;
}

export function createAudio(){
  let context,bus,room,activeBell,activeAmbient,activeClock;
  const buffers=new Map();
  let muted=false;
  try{muted=localStorage.getItem(KEY)==='muted';}catch{}
  function activate(){
    const Constructor=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!Constructor)return;
    try{
      if(!context){
        try{if(globalThis.navigator?.audioSession)navigator.audioSession.type='playback';}catch{}
        context=new Constructor();
        bus=context.createGain();
        bus.gain.value=muted?0:.8;
        bus.connect(context.destination);
        const reverb=context.createConvolver();
        const length=Math.floor(context.sampleRate*3.1);
        const impulse=context.createBuffer(2,length,context.sampleRate);
        for(let channel=0;channel<2;channel++){
          const track=impulse.getChannelData(channel);
          const onset=Math.floor(context.sampleRate*(channel?.031:.024));
          for(let i=onset;i<length;i++)track[i]=(Math.random()*2-1)*(1-i/length)**3.6;
        }
        reverb.buffer=impulse;
        room=context.createGain();
        room.gain.value=.29;
        room.connect(reverb);
        reverb.connect(bus);
      }
      if(context.state!=='running')context.resume().catch(()=>{});
    }catch(error){console.warn('Cathedral audio unavailable',error);}
  }
  function play(key,make,level,offset=0){
    if(muted||!context||context.state==='closed')return null;
    if(!buffers.has(key)){
      const pcm=make();
      const buffer=context.createBuffer(1,pcm.length,RATE);
      buffer.copyToChannel(pcm,0);
      buffers.set(key,buffer);
    }
    const source=context.createBufferSource();
    source.buffer=buffers.get(key);
    const gain=context.createGain();
    gain.gain.value=level;
    source.connect(gain);gain.connect(bus);gain.connect(room);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    if(offset>=source.buffer.duration){source.disconnect();gain.disconnect();return null;}
    source.start(0,offset);
    return source;
  }
  function stopAmbient(){
    activeAmbient?.stop();
    activeAmbient=null;
  }
  function stopClock(){
    activeClock?.stop();
    activeClock=null;
  }
  return {
    stopClock,
    stopBell(){activeBell?.stop();activeBell=null;},
    clock(offset=0){
      stopClock();
      const source=play('clock-performance',clockPCM,.94,offset);
      activeClock=source;
      source?.addEventListener('ended',()=>{if(activeClock===source)activeClock=null;},{once:true});
    },
    activate,stopAmbient,get muted(){return muted;},
    toggle(){
      muted=!muted;
      try{localStorage.setItem(KEY,muted?'muted':'on');}catch{}
      if(bus)bus.gain.setTargetAtTime(muted?0:.8,context.currentTime,.018);
      if(muted) stopAmbient();
      return muted;
    },
    bell(mode){
      if(activeBell)return;
      stopAmbient();
      const variant=mode==='dusk'?'dusk':'noon';
      const source=play(variant,()=>bellPCM(variant),.82);
      activeBell=source;
      source?.addEventListener('ended',()=>{if(activeBell===source)activeBell=null;},{once:true});
    },
    ambient(mode){
      if(activeBell||activeAmbient||context?.state!=='running')return;
      activeAmbient=play('ambient-'+mode,()=>ambiencePCM(mode),.38);
      const source=activeAmbient;
      source?.addEventListener('ended',()=>{if(activeAmbient===source)activeAmbient=null;},{once:true});
    }
  };
}
