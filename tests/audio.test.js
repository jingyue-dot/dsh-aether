import test from 'node:test';
import assert from 'node:assert/strict';
import {strikeBuffer,createAudio} from '../src/audio.js';

test('mechanical transients have a reproducible attack and a decaying tail',()=>{
  for(const hz of [44100,48000]) for(const pitch of [347,619,935]){
    const samples=strikeBuffer(hz,pitch,521);
    assert.deepEqual(samples,strikeBuffer(hz,pitch,521));
    assert.ok(samples.every(Number.isFinite));
    const energy=a=>a.reduce((sum,v)=>sum+v*v,0)/a.length;
    const start=energy(samples.slice(0,1000));
    assert.ok(start>.01 && energy(samples.slice(-1000))<start*.001);
  }
});
test('muting and reduced motion are intentional, missing audio APIs are reported',()=>{
  for(const options of [{volume:0},{reduced:true},{sound:false}]) assert.equal(createAudio(options).blocked(),false);
  if(!globalThis.AudioContext && !globalThis.webkitAudioContext) assert.equal(createAudio({sound:true}).blocked(),true);
});
