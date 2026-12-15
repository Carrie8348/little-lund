import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {makeHome} from './src/homes.js'
const html=readFileSync('Preview.html','utf8')
assert(!/<script[^>]+src=|<link |<img /.test(html))
const js=html.split('<script>')[1].split('</script>')[0]
new Function(js)
new Function(js.slice(0,js.indexOf('const Preview=(()=>'))+'Homes.makeHome(true);Homes.makeHome(false);})();')()
for(let t of [false,true]){
 const {root,reveal}=makeHome(t)
 let count=0
 root.traverse(m=>{if(m.isMesh){count++;assert(m.geometry.attributes.position.array.every(Number.isFinite))}})
 for(let p of [0,.25,.5,.75,1,.5,0]){
  reveal(p);root.updateMatrixWorld()
  root.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
  for(let n of ['Roof','Opening facade'])assert.equal(root.getObjectByName(n).visible,p<.94)
  assert(root.getObjectByName('Lighting').children.every(l=>l.intensity===p*2.35))
 }
 console.log(root.name,count,'meshes OK')
}
// Exercise the bundled controls with a simulated DOM and a no-op GPU.
let nodes={},tabs=[0,1].map(()=>({click(){this.onclick()},setAttribute(k,v){this[k]=v}}))
let document={addEventListener(){},querySelector:s=>nodes[s]??={style:{setProperty(){}},setAttribute(k,v){this[k]=v},clientWidth:390,clientHeight:405,addEventListener(){}},querySelectorAll:()=>tabs}
let queue=new Map(),seq=0
let env={document,devicePixelRatio:1,ResizeObserver:class{observe(){}},
 requestAnimationFrame:cb=>{queue.set(++seq,cb);return seq},cancelAnimationFrame:id=>queue.delete(id),matchMedia:()=>({matches:false})}
let run=js.replace('new T.WebGLRenderer({canvas,antialias:true,alpha:true})','({shadowMap:{},setPixelRatio(){},setSize(){},render(){}})')
new Function(...Object.keys(env),run)(...Object.values(env))
const tick=ms=>{let jobs=[...queue.values()];queue.clear();jobs.forEach(cb=>cb(performance.now()+ms))}
for(let i of [0,1]){
 tabs[i].onclick();assert.equal(nodes['#action'].textContent,'Step Inside')
 assert(nodes['#hint'].textContent.includes(i?'1840s':'1900'))
 nodes['#action'].onclick();tick(1600);nodes['#reset'].onclick()
 assert.equal(nodes['#action'].textContent,'Close the House')
 nodes['#action'].onclick();tick(500);tabs[1-i].onclick();tick(2000)
 assert.equal(nodes['#action'].textContent,'Step Inside')
}
console.log('Simulated UI passed')
for(const [i,names] of [[0,['Storage','Kitchen','Shared room','Spinning wheel']],[1,['Bedroom','Förmak','Dining room','Entrance','Music room','Great hall','Library','Piano','Writing desk']]]){
 tabs[i].onclick();nodes['#action'].onclick();tick(1600)
 const menu=nodes['#room'];assert.equal(menu.hidden,false)
 for(let name of names){assert(menu.innerHTML.includes(name));menu.value=name;menu.onchange();tick(20)}
 nodes['#reset'].onclick();assert.equal(menu.value,'')
 nodes['#action'].onclick();tick(1600);assert(menu.hidden)
}
console.log('Room controls passed')
