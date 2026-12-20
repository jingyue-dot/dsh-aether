// The client loader supplies React. Each activation gets its own settings and launch guard.
export function createPlugin(React, css) {
  const h=React.createElement, ns='dsh-aether';
  const {useState,useRef,useLayoutEffect}=React;
  const styles=()=>h('style',null,css);
  return {
    inject:['slots','locale'],
    apply(ctx) {
      ctx.effect(()=>ctx.locale.register(ns,messages),'AETHER translations');
      const translate=ctx.locale.bind(ns);
      const key='dsh-aether.visual.v1', stamp=key+'.played';
      function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
      function write(k,data) {
        try { localStorage.setItem(k,JSON.stringify(data)); return true; } catch { return false; }
      }
      const prior=read(key);
      let prefs=restoredPreferences(prior);
      const subscribers=new Set();
      function Sky(){
        const [v,set]=useState(prefs), ref=useRef(null);
        useLayoutEffect(()=>{subscribers.add(set);set(prefs);return ()=>subscribers.delete(set);},[]);
        useLayoutEffect(()=>{if(v.wallpaper)return mountSky(ref.current,v);},[v.wallpaper,v.reduced,v.theme,v.speed,v.density,v.glow,v.quality]);
        return v.wallpaper?h('canvas',{ref,className:'ae-wall','data-spectrum':v.theme,'aria-hidden':true,style:{opacity:v.strength}}):null;
      }
      let attempted=false;
      function Flight({settings,t,onFinish}) {
        const surface=useRef(null), canvas=useRef(null), stop=useRef(null);
        const skip=()=>stop.current?.('skip');
        useLayoutEffect(()=>{
          const node=surface.current;
          const escape=event=>{
            if(event.key!=='Escape') return;
            event.preventDefault(); event.stopPropagation(); skip();
          };
          try {
            node.showModal();
            window.addEventListener('keydown',escape,true);
            stop.current=play(canvas.current,settings,t,onFinish);
          } catch { onFinish('error'); }
          return ()=>{
            window.removeEventListener('keydown',escape,true);
            stop.current?.('unmount');
            if(node.open) node.close();
          };
        },[]);
        return h(React.Fragment,null,styles(),h('dialog',{
          className:'ae-flight',ref:surface,'aria-label':t('nav')+' · '+greeting(settings,t,new Date().getHours()),
          onCancel:event=>{event.preventDefault();skip();}
        },h('canvas',{ref:canvas,'aria-hidden':true}),h('canvas',{className:'ae-glass','aria-hidden':true}),h('button',{type:'button',className:'ae-action',hidden:true,'aria-live':'polite'}),h('button',{type:'button',className:'ae-skip',onClick:skip},t('escape'))));
      }
      function Startup({t=translate}) {
        const [run,setRun]=useState(null);
        useLayoutEffect(()=>{
          if(attempted) return;
          attempted=true;
          const today=localDay(new Date());
          if(!shouldPlay(prefs.mode,read(stamp),today)) return;
          setRun({settings:prefs,today});
        },[]);
        return h(React.Fragment,null,styles(),h(Sky),run ? h(Flight,{t,settings:run.settings,onFinish:reason=>{
          if(reason!=='error') write(stamp,run.today);
          setRun(null);
        }}) : null);
      }
      function Preferences({t=translate}) {
        const [value,setValue]=useState(prefs), [status,setStatus]=useState('');
        const [replay,setReplay]=useState(null);
        const change=patch=>{
          prefs=normalize({...prefs,...patch});
          subscribers.forEach(set=>set(prefs));setValue(prefs); setStatus(write(key,{...prefs,centeredSky:true})?'saved':'temporary');
        };
        const label=(name,control)=>h('label',null,h('span',null,t(name)),control);
        const pick=(name,keys)=>label(name,h('select',{value:value[name],onChange:e=>change({[name]:e.target.value})},
          keys.map(k=>h('option',{key:k,value:k},t(k)))));
        const slider=(name,min,max,step)=>label(name,h('span',{className:'ae-slider'},
          h('input',{type:'range',min,max,step,value:value[name],disabled:(name==='volume'&&!value.sound)||(['strength','speed'].includes(name)&&!value.wallpaper),
            onChange:e=>change({[name]:e.target.valueAsNumber})}),
          name==='duration'?`${value[name]} s`:`${Math.round(value[name]*100)}%`));
        const toggle=name=>label(name,h('input',{type:'checkbox',role:'switch',checked:value[name],
          'aria-checked':value[name],onChange:e=>change({[name]:e.target.checked})}));
        const field=(name,hint,maxLength)=>label(name,h('input',{type:'text',value:value[name],maxLength,
          placeholder:t(hint),onChange:e=>change({[name]:e.target.value})}));
        const box=(...children)=>h('div',{className:'ae-box'},...children);
        return h('section',{className:'ae-prefs'},styles(),h('h2',null,t('nav')),h('p',null,t('intro')),
          h('div',{className:'ae-actions'},
            h('button',{type:'button',onClick:()=>setReplay({...value})},t('replay')),
            h('button',{type:'button',onClick:()=>change(cinematicPreset(value))},t('preset')),
            h('button',{type:'button',onClick:()=>change(defaults)},t('reset')),
            h('output',{'aria-live':'polite',className:['temporary','error'].includes(status)?'ae-warn':''},status?t(status):'')),
          box(pick('mode',['always','daily','once','manual']),slider('duration',8,32,.5),toggle('interactive'),h('p',null,t('hint')),h('p',null,t('presetHint'))),
          box(toggle('wallpaper'),slider('strength',.05,.85,.01),slider('speed',.15,1.5,.05),h('p',null,t('wallHint'))),
          box(pick('theme',['ice','solar','violet']),pick('quality',['auto','low','high','ultra']),toggle('hud'),
            slider('density',.5,1.5,.05),slider('glow',.5,1.5,.05)),
          box(field('callsign','commander',18),field('welcome','placeholder',48),toggle('sound'),slider('volume',0,1,.01)),
          box(toggle('reduced'),h('p',null,t('quiet'))),
          replay && h(Flight,{settings:replay,t,onFinish:reason=>{setReplay(null);setStatus(reason);}}));
      }
      for(const [name,Component,order] of [['shell.overlay',Startup,75],['settings.section',Preferences,65]]) {
        ctx.slots.inject(name,()=>ctx.slots.register({
          name,id:ns,order,locale:ns,...(name==='settings.section'?{label:()=>translate('nav')}:{})
        },Component));
      }
    }
  };
}
