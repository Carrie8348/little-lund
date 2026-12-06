const clips={
  spring:['bird','breeze','bird','green'],
  summer:['bee','green','bird','insects'],
  autumn:['dry','autumnWind','distant'],
  winter:['christmas','sleigh','winterWind','magic']
};
const notes={
  recognize:[[0,784,.25,.48],[.09,1175,.31,.32],[.17,1568,.28,.19]],
  emerge:[[0,196,.58,.33],[.12,294,.54,.32],[.27,392,.43,.28],[.4,587,.34,.21],[.53,784,.26,.12]],
  wake:[[0,392,.8,.36],[.14,494,.73,.32],[.29,587,.62,.27],[.48,784,.49,.21]],
  change:[[0,659,.25,.33],[.1,880,.31,.24]],
  distant:[[0,392,1.08,.24],[.43,494,.9,.19]],
  christmas:[[0,988,.62,.3],[.21,1319,.57,.27],[.44,1568,.58,.2]],
  sleigh:[[0,1800,.21,.23],[.11,2150,.19,.24],[.24,1680,.2,.24],[.38,2380,.26,.17]],
  magic:[[0,1175,.42,.25],[.12,1760,.43,.22],[.27,2349,.34,.16]]
};
const length={recognize:.48,emerge:.82,wake:1,change:.43,distant:1.35,christmas:1.05,sleigh:.69,magic:.63,
  bird:1.24,bee:.91,insects:1.16,breeze:1.55,green:1.16,dry:1.18,autumnWind:1.7,winterWind:1.8};
const tau=Math.PI*2;
const envelope=(t,d,attack=.035,release=.14)=>Math.max(0,Math.min(1,t/attack,(d-t)/release));

function synthesize(context,name){
  const rate=22050,duration=length[name];
  const buffer=context.createBuffer(1,Math.ceil(rate*duration),rate);
  const samples=buffer.getChannelData(0);
  let seed=213,slow=0,fast=0;
  for(let i=0;i<samples.length;i++){
    const t=i/rate;
    let v=0;
    if(notes[name]){
      for(const [offset,hz,d,volume] of notes[name]){
        const age=t-offset;
        if(age<0||age>=d)continue;
        v+=volume*envelope(age,d,.012,.16)*Math.exp(-age*3.6)*
          (.81*Math.sin(tau*hz*age)+.12*Math.sin(tau*hz*2.01*age)+.07*Math.sin(tau*hz*3.46*age));
      }
    }else if(name==='bird'){
      for(const [offset,hz,d] of [[.06,1880,.18],[.32,2420,.15],[.56,2090,.22],[.89,2600,.17]]){
        const age=t-offset;
        if(age>=0&&age<d){
          const phase=tau*(hz*age+780*age*age+64*age*Math.sin(16*age));
          v+=.31*envelope(age,d,.022,.054)*(Math.sin(phase)+.12*Math.sin(phase*2));
        }
      }
    }else if(name==='bee'){
      const phase=tau*(107*t+1.6*Math.sin(t*5));
      v=.19*envelope(t,duration,.21,.26)*(.62*Math.sin(phase)+.24*Math.sin(phase*2)+.14*Math.sin(phase*4))*(.7+.3*Math.sin(tau*24*t));
    }else if(name==='insects'){
      const pulse=Math.max(0,Math.sin(tau*5*t))**3;
      v=.15*pulse*envelope(t,duration,.1,.25)*(.8*Math.sin(tau*3500*t)+.2*Math.sin(tau*4200*t));
    }else{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1;
      slow+=.045*(white-slow);
      fast+=.22*(white-fast);
      const gust=1-.45*Math.cos(tau*t/duration);
      if(name==='green'||name==='dry'){
        const flutter=Math.max(0,Math.sin(tau*(name==='dry'?8:4.5)*t+.8*Math.sin(t*26)));
        v=(name==='dry'?.44:.37)*(fast-slow+.23*white)*(.3+.7*flutter)*envelope(t,duration,.12,.27);
      }else{
        const tone=name==='winterWind'?.025*Math.sin(tau*(236*t+16*t*t)):0;
        v=(.72*slow+.19*fast+tone)*gust*envelope(t,duration,.36,.48);
      }
    }
    samples[i]=Math.max(-1,Math.min(1,v));
  }
  return buffer;
}

export function createSoundscape({preferPlayback=false}={}){
  let context,bus,voice,retiring,season,timer,active=false,awake=false,enabled=true,previous,pending,primed=false,previousAudioType;
  try{enabled=localStorage.getItem('little-lund-sound')!=='off';}catch{}
  const buffers=new Map();

  function flush(contextToCheck){
    if(contextToCheck!==context||context.state!=='running'||!pending)return;
    const {name,until}=pending;
    pending=undefined;
    if(performance.now()<=until)play(name);
  }

  function recover(){
    if(!context||context.state==='closed'||document.hidden)return;
    if(preferPlayback){
      try{
        const session=navigator.audioSession;
        if(session){
          if(previousAudioType===undefined)previousAudioType=session.type;
          if(session.type!=='playback')session.type='playback';
        }
      }catch{}
    }
    const current=context;
    if(current.state!=='running')current.resume().then(()=>flush(current)).catch(()=>{});
  }

  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    try{
      if(!context){
        const current=context=new Audio();
        bus=current.createGain();
        bus.gain.value=.20;
        bus.connect(current.destination);
        current.addEventListener('statechange',()=>flush(current));
      }
      recover();
      if(preferPlayback&&!primed){
        // Start a silent buffer within the trusted Start/Unmute gesture.
        const primer=context.createBufferSource();
        primer.buffer=context.createBuffer(1,128,context.sampleRate);
        primer.connect(bus);
        primer.onended=()=>primer.disconnect();
        primer.start();
        primed=true;
      }
    }catch{}
  }

  function cancel(fade=0){
    pending=undefined;
    clearTimeout(timer);
    timer=undefined;
    if(!fade&&retiring){
      retiring.gain.gain.cancelScheduledValues(context.currentTime);
      retiring.gain.gain.setValueAtTime(0,context.currentTime);
      retiring.source.stop(context.currentTime);
      retiring=undefined;
    }
    if(!voice)return;
    const {source,gain}=voice;
    if(fade)retiring=voice;
    voice=undefined;
    const now=context.currentTime;
    gain.gain.cancelScheduledValues(now);
    if(fade){
      gain.gain.setValueAtTime(gain.gain.value,now);
      gain.gain.linearRampToValueAtTime(0,now+fade);
    }else gain.gain.setValueAtTime(0,now);
    source.stop(now+fade);
  }

  function play(name){
    if(!active||!enabled||context?.state!=='running'||voice||retiring)return;
    if(!buffers.has(name))buffers.set(name,synthesize(context,name));
    const source=context.createBufferSource(), gain=context.createGain();
    source.buffer=buffers.get(name);
    source.connect(gain);gain.connect(bus);
    voice={source,gain};
    source.onended=()=>{
      source.disconnect();gain.disconnect();
      if(voice?.source===source)voice=undefined;
      if(retiring?.source===source)retiring=undefined;
    };
    source.start();
  }

  function schedule(){
    clearTimeout(timer);
    timer=undefined;
    if(!active||!enabled||!awake||!clips[season])return;
    timer=setTimeout(()=>{
      const available=clips[season].filter(name=>name!==previous);
      const next=available[Math.floor(Math.random()*available.length)];
      play(next);
      previous=next;
      schedule();
    },5500+Math.random()*10000);
  }

  function update(isTracked,isAwake){
    const next=isTracked&&!document.hidden;
    if(next===active&&isAwake===awake)return;
    active=next;awake=isAwake;
    if(!active)cancel(.18);
    else schedule();
  }

  function cue(name){
    if(!active||!enabled)return;
    cancel();
    if(context&&context.state!=='running')pending={name,until:performance.now()+1400};
    else play(name);
    schedule();
  }

  function select(name){
    if(name===season)return;
    const changed=Boolean(season);
    season=name;
    previous=undefined;
    if(changed)cue('change');
    else schedule();
  }

  function toggle(){
    enabled=!enabled;
    try{localStorage.setItem('little-lund-sound',enabled?'on':'off');}catch{}
    if(!enabled)cancel();
    else{unlock();schedule();}
    return enabled;
  }

  function close(){
    cancel();
    active=awake=false;
    season=previous=undefined;
    if(context)context.close().catch(()=>{});
    context=bus=undefined;
    primed=false;
    if(previousAudioType!==undefined){
      try{navigator.audioSession.type=previousAudioType;}catch{}
      previousAudioType=undefined;
    }
    buffers.clear();
  }

  return {unlock,recover,update,cue,select,toggle,close,get enabled(){return enabled;}};
}
