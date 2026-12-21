export const defaults = Object.freeze({
  mode:'always', duration:18, interactive:true, wallpaper:true, strength:.52, speed:.55, theme:'ice', quality:'ultra', density:1, glow:1,
  hud:true, reduced:false, sound:true, volume:0.38, callsign:'', welcome:''
});

export function normalize(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const pick = (key, values) => values.includes(input[key]) ? input[key] : defaults[key];
  const bound = (key, min, max) => Number.isFinite(input[key])
    ? Math.max(min, Math.min(max, input[key])) : defaults[key];
  const text = (key, n) => typeof input[key] === 'string'
    ? Array.from(input[key].replace(/[\u0000-\u001f]/g, '')).slice(0,n).join('') : '';
  return {
    mode:pick('mode',['always','daily','once','manual']), duration:bound('duration',8,32),
    interactive:pick('interactive',[true,false]), wallpaper:pick('wallpaper',[true,false]),
    strength:bound('strength',.05,.85),speed:bound('speed',.15,1.5),
    theme:pick('theme',['ice','solar','violet']), quality:pick('quality',['auto','low','high','ultra']),
    density:bound('density',.5,1.5), glow:bound('glow',.5,1.5),
    hud:pick('hud',[true,false]), reduced:pick('reduced',[true,false]),
    sound:pick('sound',[true,false]), volume:bound('volume',0,1),
    callsign:text('callsign',18), welcome:text('welcome',48)
  };
}

export function restoredPreferences(prior){
  const saved=prior && prior.interactive===undefined ? {...prior,duration:18} : prior;
  const prefs=normalize(saved);
  if(saved?.strength===.24 && !saved.centeredSky) prefs.strength=defaults.strength;
  return prefs;
}

export function cinematicPreset(value) {
  const {mode,theme,callsign,welcome,reduced,interactive,wallpaper,strength,speed}=normalize(value);
  return {...defaults,mode,theme,callsign,welcome,reduced,interactive,wallpaper,strength,speed};
}

export function localDay(now) {
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
}

export function shouldPlay(mode, last, today) {
  return mode === 'always' || (mode === 'daily' && last !== today) || (mode === 'once' && !last);
}

export function greeting(opts, t, hour) {
  if (opts.welcome.trim()) return opts.welcome.trim();
  const key = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  return t(key) + (opts.callsign.trim() || t('commander')) + t('punctuation');
}

export const scenes = ['seed','converge','orbit','scan','online','release'];
export function sceneAt(p) {
  return [0.09,0.31,0.52,0.72,0.91,Infinity].findIndex(end => p < end);
}

// Film time freezes at each cue; the sky and countdown use wall time.
export const gates=[
  {at:.09,key:' ',label:'wake',hint:'keySpace',wait:10000},
  {at:.32,key:'ArrowRight',label:'align',hint:'keyRight',wait:10000},
  {at:.53,key:'Enter',label:'openGate',hint:'keyEnter',wait:30000}
];
export const maxWait=gates.reduce((sum,g)=>sum+g.wait,0);
export function gateClock(ms,enabled){
  let index=0,offset=0,deadline=null,budget=enabled?maxWait:0;
  return (now,input=null)=>{
    const gate=enabled && gates[index];
    const elapsed=now-offset;
    if(!gate || elapsed<gate.at*ms)return {elapsed,waiting:false};
    const mark=gate.at*ms;
    if(deadline===null)deadline=now+gate.wait;
    else if(now>=deadline || input===gate.key || (input==='tap' && index<2)){
      offset=Math.min(now,deadline)-mark;
      deadline=null;budget-=gate.wait;
      return {elapsed:now-offset,waiting:false,released:index++,end:ms+offset+budget};
    }
    return {elapsed:mark,waiting:true,index,remaining:deadline-now,end:ms+deadline-mark+budget-gate.wait};
  };
}
export function play(canvas, options, t, finish) {
  const opts = normalize(options);
  opts.reduced ||= !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (opts.reduced) { opts.duration = 1.15; opts.sound = false; }
  const ms = opts.duration * 1000;
  let done = false, frame, timer, renderer, audio, flat = false;
  const panel=canvas.parentElement, action=panel.querySelector('.ae-action');
  let current=-1, completed=-1, lastPulse=-Infinity, start;
  const clock=gateClock(ms,opts.interactive&&!opts.reduced);

  function arm(end){
    clearTimeout(timer);
    timer=setTimeout(()=>close('complete'),Math.max(0,start+end-performance.now())+250);
  }
  function release(state,now){
    completed=state.released;current=-1;lastPulse=now;
    action.hidden=true;panel.focus({preventScroll:true});arm(state.end);
    try{audio?.unhold?.();audio?.cue?.(completed);}catch{}
  }
  function confirmCue(input){
    if(done || current<0)return;
    const now=performance.now(),state=clock(now-start,input);
    if(state.released!==undefined)release(state,now);
  }
  function press(){confirmCue('tap');}
  function keydown(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||![' ','ArrowRight','Enter'].includes(e.key))return;
    if(e.target.closest?.('.ae-skip') && e.key!=='ArrowRight')return;
    e.preventDefault();e.stopPropagation();
    if(!e.repeat)confirmCue(e.key);
  }
  const close = (reason) => {
    if (done) return;
    done = true;
    action.hidden=true;action.removeEventListener('click',press);
    panel.removeEventListener('keydown',keydown,true);
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', hidden);
    if (reason==='complete') {
      if(opts.reduced) reason='still';
      else if(opts.sound && opts.volume>0 && (!audio || audio.blocked())) reason='muted';
      else if(flat) reason='fallback';
    }
    try { audio?.dispose(); } catch {}
    try { renderer?.dispose(); } catch {}
    if (reason !== 'unmount') finish(reason);
  };
  const hidden = () => close('skip');
  const visibility = () => { if (document.hidden) hidden(); };
  try {
    if(document.hidden){hidden();return close;}
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('pagehide',hidden);
    renderer = createRenderer(canvas, opts);
    const paintHud = createHud(canvas.nextElementSibling, opts, t);
    if (opts.sound && opts.volume > 0) {
      try { audio = createAudio(opts); } catch { /* Keep the visual track. */ }
    }
    panel.dataset.spectrum=opts.theme;
    start=performance.now();
    action.disabled=false;
    action.addEventListener('click',press);
    panel.addEventListener('keydown',keydown,true);
    panel.focus({preventScroll:true});
    arm(ms+(opts.interactive&&!opts.reduced?maxWait:0));
    const interval = opts.quality === 'low' ? 32 : 10;
    let last = -Infinity;
    function tick(now) {
      if (done) return;
      try {
        if (now-last >= interval) {
          last = now;
          const real=Math.max(0,now-start),state=clock(real);
          if(state.released!==undefined)release(state,now);
          const elapsed=state.elapsed;
          if(elapsed>=ms)return close('complete');
          const p = opts.reduced ? .84 : elapsed/ms;
          const shot=renderer.draw(p);
          shot.time=real/1000;
          shot.pulse=Math.max(0,1-(now-lastPulse)/1150);
          shot.stage=completed;
          shot.since=(now-lastPulse)/1000;
          if(state.waiting){
            const gate=gates[state.index];
            if(current!==state.index){
              current=state.index;panel.focus({preventScroll:true});arm(state.end);
              try{audio?.hold?.();}catch{}
              action.hidden=false;action.disabled=current===2;
              action.textContent=t(gate.label);
              action.setAttribute('aria-label',t(gate.label)+' · '+t(gate.hint)+' · '+gate.wait/1000+' s');
              action.setAttribute('aria-keyshortcuts',current===0?'Space':gate.key);
            }
            action.dataset.key=t(gate.hint)+'  ·  '+Math.ceil(state.remaining/1000)+' s';
            action.style.setProperty('--left',100*state.remaining/gate.wait+'%');
          }
          shot.prompt=current>=0;
          flat=shot.flat;
          paintHud(shot);
          canvas.parentElement.style.opacity=String(Math.min(1,(1-p)/.09));
        }
        if (opts.reduced) {
          clearTimeout(timer);
          timer=setTimeout(()=>close('complete'),ms);
        }
        else frame = requestAnimationFrame(tick);
      } catch { close('error'); }
    }
    tick(start);
  } catch { close('error'); }
  return close;
}
