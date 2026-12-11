import {createSoundscape} from '../ar/soundscape.js';
import {studio} from './studio.js';
import {miniature} from './miniature.js';
import {seasons,lundSeason} from './seasons.js';

const byId=id=>document.getElementById(id);
const view=byId('view'), wake=byId('wake'), status=byId('status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stageView;
try{stageView=studio(view);}catch(error){
  status.textContent='WebGL is unavailable. Open the preview in a WebGL-enabled browser.';
  document.querySelectorAll('button').forEach(button=>{button.disabled=true;});
  throw error;
}
const {scene,controls,dom}=stageView;
const sound=createSoundscape(), soundToggle=byId('preview-sound');
let currentStage;
function syncSoundToggle(){
  soundToggle.setAttribute('aria-pressed',String(sound.enabled));
  soundToggle.title=sound.enabled?'Sound on':'Sound off';
}
syncSoundToggle();
soundToggle.addEventListener('click',()=>{sound.toggle();syncSoundToggle();});
// Capture the gesture before the clicked control requests a sound.
function unlockPreview(event){
  if(event.target!==soundToggle&&!soundToggle.contains(event.target)&&sound.enabled)sound.unlock();
}
document.addEventListener('click',unlockPreview,true);
dom.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')unlockPreview(event);},true);
dom.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')unlockPreview(event);},true);
const exhibit=miniature(stage=>{
  status.textContent={discovery:'A little spark…',emergence:'The library is emerging…',sleeping:'Wake me up.',awake:'The library is awake.'}[stage];
  wake.disabled=stage!=='sleeping';
  currentStage=stage;
  sound.update(true,stage==='awake');
  if(stage==='emergence')sound.cue('emerge');
  if(stage==='awake')sound.cue('wake');
});
scene.add(exhibit.root);
const seasonButtons=[...document.querySelectorAll('[data-season]')];
let dusk=false,season;
function select(name,initial=false){
  season=name;
  sound.select(name);
  exhibit.select(name,initial||reduced.matches);
  stageView.light(seasons[name],dusk);
  seasonButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.season===name)));
}
seasonButtons.forEach(button=>button.addEventListener('click',()=>select(button.dataset.season)));
select(lundSeason(),true);
const replay=()=>{
  sound.update(false,false);
  exhibit.sequence.replay(reduced.matches);
};
replay();
wake.addEventListener('click',exhibit.sequence.wake);
byId('replay').addEventListener('click',replay);
byId('reset').addEventListener('click',stageView.reset);
const shell=view.parentElement;
byId('dusk').addEventListener('click',event=>{
  dusk=!dusk;event.currentTarget.setAttribute('aria-pressed',String(dusk));
  shell.classList.toggle('dusk',dusk);stageView.light(seasons[season],dusk);
});
byId('transparent').addEventListener('click',event=>{
  event.currentTarget.setAttribute('aria-pressed',String(shell.classList.toggle('checker')));
});
const pointers=new Set();
let tap;
dom.addEventListener('pointerdown',event=>{
  pointers.add(event.pointerId);
  tap=pointers.size===1&&event.button===0?{id:event.pointerId,x:event.clientX,y:event.clientY}:null;
});
dom.addEventListener('pointermove',event=>{
  if(tap&&Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>7)tap=null;
});
dom.addEventListener('pointerup',event=>{
  pointers.delete(event.pointerId);
  if(tap?.id===event.pointerId&&exhibit.sequence.stage==='sleeping'&&stageView.hit(event,[exhibit.foundation]))exhibit.sequence.wake();
  tap=null;
});
dom.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);tap=null;});
controls.enableDamping=!reduced.matches;
reduced.addEventListener('change',()=>{
  controls.enableDamping=!reduced.matches;
  if(reduced.matches){
    select(season,true);
    if(['discovery','emergence'].includes(exhibit.sequence.stage))replay();
  }
});
let last,frame;
function animate(now){
  const dt=last===undefined?0:Math.min(.05,(now-last)/1000);
  last=now;exhibit.update(dt,reduced.matches);stageView.render();frame=requestAnimationFrame(animate);
}
document.addEventListener('visibilitychange',()=>{
  sound.update(true,currentStage==='awake');
  cancelAnimationFrame(frame);last=undefined;
  if(!document.hidden)frame=requestAnimationFrame(animate);
});
if(!document.hidden)frame=requestAnimationFrame(animate);

window.addEventListener('pagehide',()=>sound.close());
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  sound.select(season);
  sound.update(true,currentStage==='awake');
});
