import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root),'utf8').replace(/\r\n/g,'\n');
const manifest = JSON.parse(read('package.json'));
const modules = ['messages','astral','orbit','foundry','optics','renderer','hud','audio','core','plugin'];
const code = modules.map(name => {
  const source = read(`src/${name}.js`);
  return `// src/${name}.js\n${source.replace(/^export (?=function |const )/gm,'')}`;
}).join('\n');
const result = `// Built by scripts/build.mjs — edit src/ and regenerate.\nwindow.__ModuleLoader__.load({
  id: ${JSON.stringify(manifest.name)},
  factory(require) {
    'use strict';
${code}
    return createPlugin(require('react'),${JSON.stringify(read('src/style.css'))});
  }
});\n`;
new Script(result, {filename:'client.js'});
const player=read('src/player.html')
  .replace('/* FLIGHT_CODE */',()=>code.split('// src/plugin.js')[0])
  .replace('/* FLIGHT_CSS */',()=>read('src/style.css').split('.ae-prefs{')[0]);
new Script(player.split('<script>')[1].split('</script>')[0],{filename:'preview/index.html'});
if(process.argv.includes('--check')) {
  for(const [name,expected] of [['client.js',result],['preview/index.html',player]]) {
    if(read(name)!==expected) throw Error(`${name} is stale; run npm run build`);
  }
} else {
  mkdirSync(new URL('preview/',root),{recursive:true});
  writeFileSync(new URL('preview/index.html',root),player);
  writeFileSync(new URL('client.js',root),result);
}
console.log(`${manifest.name} ${manifest.version} · ${Buffer.byteLength(result)} bytes · ${fileURLToPath(root)}`);
