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

import {skyFrame} from '../src/orbit.js';
import {restoredPreferences,gateClock,gates,maxWait} from '../src/core.js';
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

test('wallpaper can remain off while activating the longer intro',()=>{
  const v=cinematicPreset({interactive:false,wallpaper:false,speed:4,strength:0});
  assert.equal(v.interactive,false);
  assert.deepEqual([v.wallpaper,v.speed,v.strength,v.duration],[false,1.5,.05,18]);
});

test('each cue gets its full 10/30 seconds from the displayed frame',()=>{
  assert.equal(maxWait,40000);
  for(const ms of [8000,18000,32000]){
    const clock=gateClock(ms,true);
    let offset=0;
    for(const [i,wait] of [10000,30000].entries()){
      const mark=ms*gates[i].at, first=mark+offset+21;
      assert.equal(clock(first-22).waiting,false);
      assert.equal(clock(first).remaining,wait);
      assert.equal(clock(first+wait-1).elapsed,mark);
      assert.equal(clock(first+wait).released,i);
      assert.equal(clock(first+wait+1).elapsed,mark+1);
      offset+=wait+21;
    }
    assert.equal(clock(ms+offset).elapsed,ms);
  }
});
test('correct keys release immediately; early, wrong and duplicate keys do not advance',()=>{
  const clock=gateClock(18000,true);
  assert.equal(clock(100,' ').waiting,false);
  let offset=0;
  for(const [i,key] of [' ','Enter'].entries()){
    const now=18000*gates[i].at+offset;
    assert.equal(clock(now).index,i);
    assert.equal(clock(now+10,i===1?'tap':'Enter').waiting,true);
    assert.equal(clock(now+800,key).released,i);
    assert.equal(clock(now+801,key).released,undefined);
    offset+=800;
  }
  assert.equal(clock(19600).elapsed,18000);
});
test('orbit plays continuously without input; gate keeps its original visual and audio cue',()=>{
  assert.deepEqual(gates.map(g=>g.stage),[0,2]);
  const clock=gateClock(18000,true);
  clock(1620);assert.equal(clock(2620,'tap').released,0);
  for(const [now,key] of [[6760,'Enter'],[7800,'tap'],[10180,'Enter']]){
    assert.deepEqual(clock(now,key),{elapsed:now-1000,waiting:false});
  }
  assert.equal(clock(10540).remaining,30000);
  assert.equal(clock(11540,'tap').waiting,true);
  assert.equal(clock(40540).end,49000);
  assert.equal(clock(49000).elapsed,18000);
});
test('both builds use the local calligraphy face and omit calibration controls',()=>{
  for(const name of ['client.js','preview/index.html']){
    const code=readFileSync(new URL('../'+name,import.meta.url),'utf8');
    assert.doesNotMatch(code,/ArrowRight|校准星轨|keyRight|三段交互/);
    assert.ok(code.match(/SlideTownsoul/g).length>=2);
  }
});
test('non-interactive playback never pauses',()=>{
  const clock=gateClock(18000,false);
  for(const now of [1620,5760,9540,18000])assert.deepEqual(clock(now),{elapsed:now,waiting:false});
});
