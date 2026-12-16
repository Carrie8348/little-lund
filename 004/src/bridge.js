const bridge=globalThis.lundViewer
context=bridge.context
bridge.unlock=unlock
bridge.acquired=()=>cue('field',.11,1,1.3)
bridge.suspend=silence
bridge.guidance=()=>({busy:!!(lab||flight||contacts.size||chooser.open||dialog.open||level!==0)})
bridge.dispose=()=>{
 silence();cleanLab();orbit.dispose();renderer.dispose();renderer.forceContextLoss()
 context?.close().catch(()=>{})
}
bridge.switchMode=ar=>{
 ++serial;flight=null;tap=null;contacts.clear();silence()
 canvas.getAnimations().forEach(a=>a.cancel())
 if(level||lab){
 cleanLab();frog=null;$('#clue').hidden=true
 level=0;prepare(0,index);updateUI()
 }
 orbit.enabled=!ar
 renderer.shadowMap.enabled=!ar
 renderer.shadowMap.needsUpdate=true
 fit()
 bridge.renderAR=ar?now=>{
 if(!document.hidden&&ar.frame(now))renderer.render(scene,ar.camera)
 return true
 }:null
 dirty=true
}
