import {a as Compiler} from '../vendor/controller-mGt1s8dJ.js';

const byId=id=>document.getElementById(id);
const input=byId('artwork'), button=byId('compile'), result=byId('result');
const links=[byId('target'),byId('lock')];
function clearLinks(){
  for(const link of links){
    if(link.hasAttribute('href'))URL.revokeObjectURL(link.href);
    link.removeAttribute('href');link.hidden=true;
  }
}
input.addEventListener('change',()=>{
  clearLinks();button.disabled=!input.files.length;
});
const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
  byte=>byte.toString(16).padStart(2,'0')).join('');

button.addEventListener('click',async()=>{
  clearLinks();button.disabled=input.disabled=true;
  result.textContent='Reading locked artwork…';
  let url;
  try{
    const file=input.files[0], original=await file.arrayBuffer();
    const signature=new Uint8Array(original,0,8);
    if(signature.join(',')!=='137,80,78,71,13,10,26,10')throw Error('Choose a PNG.');
    url=URL.createObjectURL(file);
    const image=new Image();image.src=url;await image.decode();
    const compiler=new Compiler();
    await compiler.compileImageTargets([image],progress=>{
      result.textContent='Compiling… '+Math.floor(progress)+'%';
    });
    const data=new Uint8Array(compiler.exportData());
    const [decoded]=new Compiler().importData(data);
    const {width,height}=decoded.targetImage;
    if(width!==image.naturalWidth||height!==image.naturalHeight)throw Error('Target dimensions differ from the artwork.');
    const coverage=level=>{
      const points=[...level.maximaPoints,...level.minimaPoints];
      const quadrants=[0,0,0,0];
      points.forEach(p=>{quadrants[Number(p.x>=level.width/2)+2*Number(p.y>=level.height/2)]++;});
      return {width:level.width,height:level.height,features:points.length,quadrants};
    };
    const lock={filename:file.name,width,height,artworkSha256:await sha(original),targetSha256:await sha(data),
      matching:decoded.matchingData.map(coverage),
      tracking:decoded.trackingData.map(l=>({width:l.width,height:l.height,features:l.points.length}))};
    if(!lock.matching.some(l=>l.features)||!lock.tracking.every(l=>l.features))throw Error('Insufficient feature data.');
    result.textContent=JSON.stringify(lock,null,2);
    const output=[new Blob([data]),new Blob([JSON.stringify(lock,null,2)],{type:'application/json'})];
    links.forEach((link,i)=>{link.href=URL.createObjectURL(output[i]);link.hidden=false;});
  }catch(error){result.textContent=error.message;}
  finally{
    if(url)URL.revokeObjectURL(url);
    button.disabled=input.disabled=false;
  }
});
