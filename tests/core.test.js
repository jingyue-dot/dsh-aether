import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {defaults,normalize,sceneAt,scenes,shouldPlay,localDay,greeting} from '../src/core.js';
import {messages} from '../src/messages.js';
import {createAudio} from '../src/audio.js';
const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');

test('malformed preferences fall back; numbers and strings are bounded',()=>{
  for(const bad of [null,42,'!',[],{theme:'constructor',volume:Infinity,hud:0}]) assert.deepEqual(normalize(bad),defaults);
  const got=normalize({duration:100,glow:-3,volume:-1,theme:'solar',callsign:'🪐'.repeat(24),welcome:'a\nb'});
  assert.deepEqual([got.duration,got.glow,got.volume,got.theme,Array.from(got.callsign).length,got.welcome],[32,.5,0,'solar',18,'ab']);
});
test('six continuous phases, including exact boundaries',()=>{
  assert.deepEqual([0,.09,.31,.52,.72,.91,1].map(sceneAt),[0,1,2,3,4,5,5]);
  for(let i=1;i<=100;i++) assert.ok(sceneAt(i/100)>=sceneAt((i-1)/100));
});
test('frequency uses local days rather than UTC',()=>{
  const day=localDay(new Date(2026,11,18,0,1)); assert.equal(day,'2026-12-18');
  for(const [mode,expected] of Object.entries({always:[true,true,true],daily:[true,true,false],once:[true,false,false],manual:[false,false,false]}))
    assert.deepEqual([null,'2026-12-17',day].map(last=>shouldPlay(mode,last,day)),expected);
});
test('translations match, and every scene has a caption',()=>{
  assert.deepEqual(Object.keys(messages.zh).sort(),Object.keys(messages.en).sort());
  for(const dict of Object.values(messages)) for(const scene of scenes) assert.ok(dict[scene]);
});
test('local greetings and custom text',()=>{
  const t=k=>messages.zh[k];
  assert.equal(greeting(defaults,t,8),'早上好，指挥官。');
  assert.equal(greeting({...defaults,callsign:'星辰'},t,23),'晚上好，星辰。');
  assert.equal(greeting({...defaults,welcome:'Hello!'},t,3),'Hello!');
});
test('disabled audio is safe to dispose twice',()=>{
  const silent=createAudio({sound:false});silent.dispose();silent.dispose();
});
test('distribution has a single matching bundle, runtime and metadata',()=>{
  const pkg=JSON.parse(read('package.json'));
  assert.equal(pkg.dsh.client.platform,'web');
  assert.ok(read(pkg.dsh.bundle.patch).includes('name: '+pkg.name));
  const client=read(pkg.exports['./client']);
  assert.ok(client.includes(`id: "${pkg.name}"`));
  for(const slot of ['shell.overlay','settings.section']) assert.ok(client.includes(slot));
  for(const lang of ['zh','en']) {
    const {meta}=JSON.parse(read(pkg.exports['./locale/*.json'].replace('*',lang)));
    assert.ok(meta.title && meta.description);
  }
  assert.ok(statSync(new URL('../'+pkg.exports['./icon'],import.meta.url)).size < 256*1024);
  assert.doesNotMatch(client,/document\.body|\bfetch\(|XMLHttpRequest|innerHTML|require\(['"]@deepseek/);
});
