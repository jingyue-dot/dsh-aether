export const gates=[
  [.09,.29,' ','wake'],[.32,.51,'ArrowRight','align'],[.53,.715,'Enter','openGate']
];
export function activeGate(p,completed){
  return gates.findIndex(([start,end],i)=>i>completed && p>=start && p<end);
}
export function skyFrame(w,h){
  return {x:w*.5,y:h*.5,r:Math.min(w*.43,h*.395)};
}
const skyTimes=new WeakMap();
export function mountSky(canvas,opts){
  canvas.dataset.spectrum=opts.theme;
  const c=canvas.getContext('2d'); if(!c)return ()=>{};
  const paint=createAstral(c,opts), media=matchMedia('(prefers-reduced-motion: reduce)');
  let frame, then=0,time=skyTimes.get(canvas)??18;
  function draw(now){
    const still=media.matches||opts.reduced;
    if(document.hidden)return;
    if(!then||now-then>=1000/20){
      if(then&&!still)time+=Math.min(100,now-then)*.001*opts.speed;
      then=now;
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      const scale=Math.min(1,Math.sqrt(1350000/(w*h)));
      const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
      c.setTransform(W/w,0,0,H/h,0,0); c.clearRect(0,0,w,h);
      paint({w,h,...skyFrame(w,h),p:1,time,pulse:0,wall:true});
    }
    if(!still)frame=requestAnimationFrame(draw);
  }
  function restart(){cancelAnimationFrame(frame);then=0; draw(performance.now());}
  restart();
  media.addEventListener('change',restart);window.addEventListener('resize',restart);
  document.addEventListener('visibilitychange',restart);
  return ()=>{skyTimes.set(canvas,time);cancelAnimationFrame(frame);media.removeEventListener('change',restart);window.removeEventListener('resize',restart);document.removeEventListener('visibilitychange',restart);};
}
