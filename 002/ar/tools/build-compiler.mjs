import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const ui=read('../vendor/ui-fBadYuor.js');
const controller=read('../vendor/controller-mGt1s8dJ.js');
const app=read('compiler.js');
const exportList=/^export\s*\{[^}]+\};\s*$/m;
const uiSource=ui.replace(exportList,'');
const controllerSource=controller.replace(/^import[^;]+;/m,'').replace(exportList,'');
const uiExport=ui.match(exportList)?.[0].match(/\b(\w+) as O[,\n]/)?.[1];
const compilerExport=controller.match(exportList)?.[0].match(/\b(\w+) as a[,\n]/)?.[1];
if(!uiExport||!compilerExport)throw Error('Vendored module exports did not match.');
const code=`const UI=(()=>{${uiSource}\nreturn {WC:${uiExport}};})();\nconst Compiler=((WC)=>{${controllerSource}\nreturn ${compilerExport};})(UI.WC);\n${app.replace(/^import[^;]+;/m,'')}`;
const html=read('compiler.html').replace('<script type="module" src="./compiler.js"></script>',
  ()=>`<script type="module">\n${code.replace(/<\/script/gi,'<\\/script')}\n</script>`);
writeFileSync(new URL('Compile-Target.html',import.meta.url),html);
