import {readFileSync,writeFileSync} from 'node:fs';

const read = file => readFileSync(new URL(file,import.meta.url),'utf8');
const three=read('vendor/three/three.module.js');
const declaration=three.match(/^export \{ (.+) \};$/m);
if(!declaration)throw new Error('Expected the vendored Three.js export declaration.');
const exportsMap=declaration[1].split(', ').map(entry=>{
  const [name,alias]=entry.split(' as ');
  return alias?`${alias}:${name}`:name;
}).join(',');
const threeBundle=`const Three = (()=>{\n${three.replace(declaration[0],'')}\nreturn {${exportsMap}};\n})();`;
const files=[
  ['Orbit','vendor/three/OrbitControls.js'],['GeometryTools','vendor/three/BufferGeometryUtils.js'],
  ['Art','src/art.js'],['Library','src/library.js'],['Seasons','src/seasons.js'],
  ['Ivy','src/ivy.js'],['Decor','src/decorations.js'],['Particles','src/particles.js'],
  ['Awakening','src/awakening.js'],['Studio','src/studio.js'],['Miniature','src/miniature.js'],
  ['Soundscape','ar/soundscape.js'],['Preview','src/preview.js']
];
const names=new Map([['three.module.js','Three'],...files.map(([name,path])=>[path.split('/').pop(),name])]);
const modules=files.map(([name,path])=>{
  const exported=[];
  const source=read(path)
    .replace(/import\s+\* as (\w+) from '([^']+)';/g,(_,local,file)=>`const ${local}=${names.get(file.split('/').pop())};`)
    .replace(/import\s+\{([^}]+)\}\s+from '([^']+)';/g,(_,bindings,file)=>`const {${bindings}}=${names.get(file.split('/').pop())};`)
    .replace(/export (function|const) (\w+)/g,(_,type,binding)=>{exported.push(binding);return `${type} ${binding}`;})
    .replace(/export \{([^}]+)\};/,(_,bindings)=>{exported.push(...bindings.trim().split(',').map(binding=>binding.trim()).filter(Boolean));return '';});
  if(/^\s*(import |export )/m.test(source))throw new Error(`Unhandled module syntax in ${path}`);
  return `const ${name}=(()=>{\n${source}\nreturn {${exported.join(',')}};\n})();`;
}).join('\n');
const script=`(()=>{\n'use strict';\n${threeBundle}\n${modules}\n})();`.replace(/<\/script/gi,'<\\/script');
const entry=read('index.html').replace('<link rel="stylesheet" href="./style.css">',()=>`<style>\n${read('style.css')}\n</style>`)
  .replace('<script type="module" src="./src/preview.js"></script>',()=>`<script>\n${script}\n</script>`);
writeFileSync(new URL('Preview.html',import.meta.url),entry);
