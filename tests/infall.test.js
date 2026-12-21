import test from 'node:test';
import assert from 'node:assert/strict';
import {infallPoint} from '../src/astral.js';
import {skyFrame} from '../src/orbit.js';

for(const [w,h] of [[390,844],[1920,1080],[3440,1440]]){
  test(`infall starts offscreen, bends, shrinks and fades at the horizon: ${w}x${h}`,()=>{
    const {r}=skyFrame(w,h);
    for(let i=0;i<48;i++){
      const point=t=>infallPoint(w,h,r,i*Math.PI/24,t);
      const start=point(0),end=point(1);
      assert.ok(Math.abs(start.x)>w/2||Math.abs(start.y)>h/2);
      assert.equal(start.alpha,0);assert.equal(end.alpha,0);
      assert.ok(Math.abs(end.d-.151*r)<1e-8);
      assert.ok(point(.5).alpha===1 && end.scale<.3 && point(.85).speed>point(.15).speed);
      for(let j=1;j<=100;j++){
        const a=point((j-1)/100),b=point(j/100);
        assert.ok(Object.values(b).every(Number.isFinite));
        assert.ok(a.d>b.d && a.scale>=b.scale && a.x*b.y-a.y*b.x>0);
      }
    }
  });
}
