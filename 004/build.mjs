import {readFileSync,writeFileSync} from 'node:fs';

const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const three=read('three/three.module.js');
const declaration=three.match(/^export \{ (.+) \};$/m);
if(!declaration)throw new Error('Expected the vendored Three.js export declaration.');
const exportsMap=declaration[1].split(', ').map(entry=>{
  const [name,alias]=entry.split(' as ');
  return alias?`${alias}:${name}`:name;
}).join(',');
const threeBundle=`const Three = (()=>{\n${three.replace(declaration[0],'')}\nreturn {${exportsMap}};\n})();`;
const orbit=read('three/OrbitControls.js').replace('import {','const {').replace("from './three.module.js';",'=Three;').split('export { OrbitControls')[0]
const js=[threeBundle,orbit,...['scene','architecture','plants','garden','stories','habitats','research','controls','foley','audio','lab','touch','hands','height','victoria','cycad','cacao','desert','wildlife','chooser'].map(x=>read('src/'+x+'.js'))].join('\n')
writeFileSync('Preview.html',read('shell.html').replace('/*bundle*/',()=>js))
// The offline preview and AR module use the very same scene sources.
writeFileSync('ar/garden.js', "import * as Three from 'three'\nimport {OrbitControls} from '../three/OrbitControls.js'\n"+js.slice(threeBundle.length+orbit.length+2)+'\n'+read('src/bridge.js'))
