import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {defaults,normalize,cinematicPreset} from '../src/core.js';
import {shotAt,outputSize} from '../src/renderer.js';
import {machineParts} from '../src/foundry.js';

test('v1 settings opt into the new mix without losing personal preferences',()=>{
  const keep={mode:'manual',theme:'solar',welcome:'Ready',callsign:'X',reduced:true};
  const v1=normalize({...keep,duration:6,quality:'auto',sound:false,volume:.42});
  assert.deepEqual(cinematicPreset(v1),{...defaults,...keep});
  assert.deepEqual(cinematicPreset({}),{...defaults,duration:18,quality:'ultra',sound:true,volume:.38});
});

test('geometry: valid interleaved vertices, indexed triangles and motion groups',()=>{
  let last=0;
  for(const fine of [false,true]){
    const {vertices:v,indices:i}=machineParts(fine);
    assert.ok(v.every(Number.isFinite)); assert.equal(v.length%9,0);
    assert.equal(i.length%3,0);assert.ok(i.length>last);last=i.length;
    assert.ok(i.every(index=>index<v.length/9));
    const mat=new Set(),group=new Set();
    for(let j=0;j<v.length;j+=9){mat.add(v[j+6]);group.add(v[j+7]);}
    assert.equal(mat.size,8);assert.equal(group.size,22);
  }
});

test('ultra allows UHD, all presets obey their pixel budgets',()=>{
  assert.deepEqual(outputSize(3840,2160,1,'ultra'),[3840,2160]);
  for(const [key,cap] of Object.entries({low:1300000,auto:3600000,high:5600000,ultra:8294400})){
    for(const [w,h] of [[320,800],[1920,1080],[7680,4320],[18000,900]]){
      const [x,y]=outputSize(w,h,3,key);
      assert.ok(x*y<=cap && x<=8192 && y<=8192 && x>0 && y>0);
    }
  }
});

test('locks settle on cue and the shutter clears before ignition',()=>{
  const shot=p=>shotAt(p,1920,1080);
  for(const [i,p] of [.31,.43,.52].entries()){
    assert.equal(Math.abs(shot(p).motion[i]),0); assert.ok(shot(p).hit>=1);
    assert.ok(Math.abs(shot(p-.03).motion[i])>0);
  }
  assert.equal(shot(.52).motion[3],0);assert.equal(shot(.72).motion[3],1);
  assert.ok(shot(.72).fire>shot(.71).fire && shot(.72).fire>shot(.81).fire);
  assert.deepEqual(shot(.81).focus,[0,0]);
});

test('offline player accepts clicks on the skip button and includes both layers',()=>{
  const page=readFileSync(new URL('../preview/index.html',import.meta.url),'utf8');
  assert.equal(page.match(/<canvas /g).length,3);
  assert.ok(page.includes("stage.querySelector('.ae-skip').onclick=()=>stopPlayback?.('skip')"));
  assert.doesNotMatch(page,/<script\s+src|<link\s+.*href|FLIGHT_CODE|FLIGHT_CSS/);
});

import {activeGate,gates,skyFrame} from '../src/orbit.js';
import {restoredPreferences,gateClock} from '../src/core.js';
test('wallpaper is centered and old brightness migrates only once',()=>{
  for(const [w,h] of [[1920,1080],[390,840],[3440,1440]]){
    const {x,y,r}=skyFrame(w,h);
    assert.ok(x===w/2 && y===h/2 && r<=Math.min(w,h)/2);
  }
  assert.equal(restoredPreferences({strength:.24}).strength,.52);
  assert.equal(restoredPreferences({strength:.24,centeredSky:true}).strength,.24);
  assert.equal(restoredPreferences({strength:.4}).strength,.4);
  assert.equal(normalize({strength:1}).strength,.85);
});
test('three cues expire and cannot be replayed by holding the key',()=>{
  gates.forEach(([a,b],i)=>{assert.equal(activeGate(a,i-1),i);assert.equal(activeGate(a,i),-1);assert.equal(activeGate(b,i-1),-1)});
  assert.equal(activeGate(.64,-1),2);
});
test('wallpaper can remain off while activating the longer intro',()=>{
  const v=cinematicPreset({interactive:false,wallpaper:false,speed:4,strength:0});
  assert.equal(v.interactive,false);
  assert.deepEqual([v.wallpaper,v.speed,v.strength,v.duration],[false,1.5,.05,18]);
});

test('third cue waits exactly 30 seconds after its first displayed frame',()=>{
  for(const ms of [8000,18000,32000]){
    const clock=gateClock(ms,true),mark=ms*.53,first=mark+21;
    assert.equal(clock(mark-1).waiting,false);
    assert.equal(clock(first).remaining,30000);
    assert.equal(clock(first+29999).elapsed,mark);
    assert.equal(clock(first+30000).waiting,false);
    assert.equal(clock(first+30001).elapsed,mark+1);
    assert.equal(clock(ms+30021).elapsed,ms);
  }
});
test('Enter releases once; early input and non-interactive playback never add a hold',()=>{
  const clock=gateClock(18000,true);
  clock(500,true);assert.equal(clock(9540).waiting,true);
  assert.equal(clock(11540,true).end,20000);
  assert.equal(clock(12000,true).elapsed,10000);
  assert.equal(clock(20000).elapsed,18000);
  assert.deepEqual(gateClock(18000,false)(12000),{elapsed:12000,waiting:false});
});
