// Built by scripts/build.mjs — edit src/ and regenerate.
window.__ModuleLoader__.load({
  id: "dsh-aether",
  factory(require) {
    'use strict';
// src/messages.js
const messages = {
  zh: {
    keySpace:'按空格或轻触',keyRight:'→ 右方向键',keyEnter:'回车 · 自动开启倒计时',awake:'星尘已唤醒',aligned:'星轨已校准',opening:'星门展开',
    nav:'AETHER 3.2 · 星门回响', intro:'按空格唤醒、→ 校准、回车开启星门，前两段可点击，第三段等待回车，30 秒后自动开启，Esc 跳过。',
    interactive:'三段交互',wake:'唤醒星尘',align:'校准星轨',openGate:'开启星门',wallpaper:'动态壁纸',strength:'壁纸可见度',speed:'星轨速度',wallHint:'星门背景 2.0：符文与公式被吸入黑洞，星轨速度控制流速。切到后台暂停，减少动态效果时显示静态星图。',
    hint:'预览会尝试播放音效；若浏览器阻止声音，序列仍会完整播放。请只启用一套自动开场。',
    replay:'重播动画',reset:'恢复默认',saved:'已保存',temporary:'本地存储不可用，仅本次有效',
    complete:'播放完成',still:'已按减少动态效果设置显示静音定帧',fallback:'已播放兼容版 · 请检查 WebGL 2 与硬件加速',muted:'已播放 · 声音受限或音频设备不可用', skip:'已跳过', error:'画面初始化失败，已退出动画', escape:'跳过   ESC',
    mode:'播放时机',always:'每次加载界面',daily:'每天首次加载',once:'仅首次自动播放',manual:'仅手动重播',
    duration:'时长（秒）',theme:'光谱',ice:'冰蓝 · Aether',solar:'琥珀 · Solar',violet:'星紫 · Nebula',
    quality:'画质',auto:'自动',low:'节能',high:'精细',ultra:'电影级',density:'空气微尘与火星',glow:'辉光强度',hud:'工程标注',
    preset:'星门预设',presetHint:'套用 AETHER 3.2 的画质、时长、音效与灯光默认值；保留播放模式、主题、问候和减少动态设置。',
    reduced:'减少动态效果',quiet:'系统的减少动态效果设置始终优先。也可以在这里单独开启，改为显示约一秒的静音定帧。',
    sound:'合成音效',volume:'音量',callsign:'称呼',welcome:'自定义问候',placeholder:'留空按本地时间问候',
    seed:'星海潜眠',converge:'星尘苏醒',orbit:'符环共振',scan:'星图展开',online:'星门开启',release:'星境驻留',
    track:'序列',wave:'波形',night:'夜深了，',morning:'早上好，',afternoon:'下午好，',evening:'晚上好，',commander:'指挥官',punctuation:'。'
  },
  en: {
    keySpace:'SPACE OR TAP',keyRight:'→ RIGHT',keyEnter:'ENTER · AUTO IN',awake:'Stardust awakened',aligned:'Orbit aligned',opening:'Gate opening',
    nav:'AETHER 3.2 · Astral Echo', intro:'Space wakes the stars, → aligns the orbit, Enter opens the gate. The first two cues accept clicks. The last waits for Enter or 30 seconds. Esc skips.',
    interactive:'Interactive cues',wake:'Awaken',align:'Align',openGate:'Open gate',wallpaper:'Live wallpaper',strength:'Visibility',speed:'Orbit speed',wallHint:'Wallpaper 2.0: orbit speed controls the falling runes and equations. Pauses in the background and respects reduced motion.',
    hint:'Preview attempts sound playback; if the browser blocks audio, the sequence still runs to completion. Use one automatic intro at a time.',
    replay:'Replay intro',reset:'Restore defaults',saved:'Saved',temporary:'Storage unavailable; changes apply to this page only',
    complete:'Playback complete',still:'Reduced motion · silent still',fallback:'Compatibility mode · check WebGL 2 and hardware acceleration',muted:'Playback complete · sound blocked or unavailable',skip:'Skipped',error:'Animation unavailable. Playback closed.',escape:'Skip   ESC',
    mode:'Play on',always:'Every page load',daily:'First load each day',once:'First automatic play only',manual:'Manual replay only',
    duration:'Duration (seconds)',theme:'Spectrum',ice:'Aether · Ice',solar:'Solar · Amber',violet:'Nebula · Violet',
    quality:'Quality',auto:'Automatic',low:'Low power',high:'Fine',ultra:'Cinematic',density:'Air motes & sparks',glow:'Light intensity',hud:'Engineering annotations',
    preset:'Astral preset',presetHint:'Apply AETHER 3.2 quality, duration, sound and lighting defaults; keep playback mode, spectrum, greeting and reduced-motion settings.',
    reduced:'Reduce motion',quiet:'System motion preferences are respected. Reduced mode shows a silent still for about one second.',
    sound:'Synthesized sound',volume:'Volume',callsign:'Call sign',welcome:'Custom greeting',placeholder:'Leave empty for time-based greetings',
    seed:'Sleeping sky',converge:'Stardust',orbit:'Resonance',scan:'Celestial map',online:'Gate opening',release:'Astral echo',
    track:'SEQUENCE',wave:'WAVEFORM',night:'Still here, ',morning:'Good morning, ',afternoon:'Good afternoon, ',evening:'Good evening, ',commander:'Commander',punctuation:'.'
  }
};

// src/astral.js
// All distances inside the gate are fractions of its radius. No DOM or clock ownership.
const TAU = 2 * Math.PI
const { sin, cos } = Math
const themes = {
  ice: ['#5e94ff', '#9d76ff', '#70efff', '#deffff'],
  solar: ['#617aff', '#ea69bb', '#ffac60', '#fff4d1'],
  violet: ['#507dff', '#ab57ff', '#deb5ff', '#effaff'],
}
const gold = '#ffb95b'
function ease(a, b, v) {
  const f = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return f * f * (3 - 2 * f)
}

// Engrave once: twelve compass points, interlaced chords and a 48-sign alphabet.
function engraving(path, band) {
  const point = (a, d, u, v) => [(d + v) * cos(a) - u * sin(a), (d + v) * sin(a) + u * cos(a)]
  const trace = (a, d, ...xy) => {
    path.moveTo(...point(a, d, xy[0], xy[1]))
    for (let k = 2; k < xy.length; k += 2) path.lineTo(...point(a, d, xy[k], xy[k + 1]))
  }
  if (band === 0) {
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12
      path.moveTo(cos(a), sin(a))
      path.lineTo(cos(a + TAU / 4), sin(a + TAU / 4))
      trace(a, 1, -.09, -.055, 0, .09, .09, -.055, 0, -.016, -.09, -.055)
      trace(a, .72, -.033, .012, 0, -.061, .033, .012, 0, .059, -.033, .012)
    }
  } else if (band === 1) {
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48, n = i * 29 % 53, s = n & 1 ? .021 : -.021
      trace(a, .913, -s, -.027, 0, -.012, 0, .028, s, .009)
      if (n & 2) trace(a, .913, -s, .016, s, -.011)
      if (n & 4) trace(a, .913, -s, -.027, s, -.027, s, -.014)
      if (n & 8) trace(a, .913, -s, .026, -s, .005, 0, -.012)
      if (n & 16) trace(a, .913, 0, .028, -s, .026)
      if (n & 32) trace(a, .913, 0, -.012, s, -.027)
    }
  } else {
    for (let i = 0; i < 192; i++) {
      const a = i * TAU / 192
      trace(a, 1.026, 0, 0, 0, i % 16 === 0 ? .085 : i % 4 ? .012 : .034)
      if (!(i % 16)) trace(a, 1.118, 0, -.024, .017, 0, 0, .041, -.017, 0, 0, -.024)
    }
  }
}

// Edge instruments: each inscribed input feeds a binary reduction tree. Static
// copper and sapphire traces are etched once; only signal heads move each frame.
function createLoom(c,opts,plates){
  const [blue,,ice,white]=themes[opts.theme]||themes.ice
  const lite=opts.quality==='low'
  let plate, width,height, paths=[]
  function etch(w,h,wall){
    const scale=Math.min(1.4,Math.sqrt((wall||lite?1050000:3200000)/(w*h)))
    plate=document.createElement('canvas');plate.width=Math.ceil(w*scale);plate.height=Math.ceil(h*scale)
    const g=plate.getContext('2d');if(!g){width=w;height=h;paths=[];return}
    width=w;height=h;paths=[];g.scale(scale,scale)
    const R=Math.min(w*.32,h*.51), count=lite?8:16
    for(const side of [-1,1]){
      g.save();g.translate(side<0?0:w,0);g.scale(-side,1)
      const origin=side<0?.39:.56
      const fog=g.createRadialGradient(0,h*origin,0,0,h*origin,R*1.25)
      fog.addColorStop(0,'#ff86263d');fog.addColorStop(.47,blue+'32');fog.addColorStop(1,blue+'00')
      g.fillStyle=fog;g.fillRect(0,0,w*.5,h)
      const trace=(points,color,alpha,weight=1)=>{
        g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
        g.globalAlpha=alpha;g.lineWidth=weight;g.strokeStyle=color;g.stroke()
      }
      for(let level=0,n=count;n>=2;level++,n/=2){
        for(let i=0;i<n;i++){
          const x=w*(.023+level*.071),y=h*(i+.5)/n,Y=h*(Math.floor(i/2)+.5)*2/n
          const points=[[x,y],[x+w*.023,y],[x+w*.058,Y],[x+w*.071,Y]]
          const warm=(i+level)%3===0
          trace(points,warm?gold:blue,.11,5);trace(points,warm?gold:ice,.53,1)
          trace([[x-4,y],[x,y-4],[x+4,y],[x,y+4],[x-4,y]],gold,.94,1.3)
          paths.push({points:points.map(([u,v])=>[side<0?u:w-u,v]),warm,level,i})
          if(!level&&w>790){
            g.font='10px Consolas, monospace';g.globalAlpha=.68;g.fillStyle=ice
            g.save();g.translate(x+6,y-7)
            if(side>0){g.scale(-1,1);g.textAlign='right'}
            g.fillText((i^(i>>1)).toString(2).padStart(4,'0'),0,0);g.restore()
          }
        }
      }
      // Peripheral seals intersect the edges, so the pattern extends beyond the frame.
      for(const [u,v,size,angle] of [[-.085,origin,1,.1],[.248,side<0?1.04:-.05,.54,.62]]){
        g.save();g.translate(w*u,h*v);g.rotate(angle);g.scale(R*size,R*size)
        for(const [d,index,color,alpha] of [[1,1,gold,.97],[.83,2,ice,.61],[.8,0,gold,.54],[.68,1,ice,.73],[.55,0,blue,.63]]){
          g.save();g.scale(d,d);g.strokeStyle=color;g.globalAlpha=alpha;g.lineWidth=1.35/(d*R*size)
          if(plates[index])g.stroke(plates[index]);else{g.beginPath();engraving(g,index);g.stroke()}
          g.restore()
        }
        for(const d of [.53,.582,.65,.77,.837,.865,.965,.976]){
          g.beginPath();g.arc(0,0,d,0,TAU);g.strokeStyle=d>.84?gold:ice;g.globalAlpha=.71;g.lineWidth=1/(R*size);g.stroke()
        }
        g.restore()
      }
      g.restore()
    }
  }
  return (w,h,time,wall,hit,amount)=>{
    if(width!==w||height!==h)etch(w,h,wall)
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=amount;c.drawImage(plate,0,0,w,h)
    for(const {points,warm,level,i} of paths){
      const phase=(time*.67-level+i*.027+8)%4
      if(phase>=1)continue
      const k=phase*3,j=Math.floor(k),f=k-j,[x,y]=points[j],[u,v]=points[j+1]
      const a=x+(u-x)*f,b=y+(v-y)*f
      c.globalAlpha=amount*.95;c.strokeStyle=warm?gold:ice;c.lineWidth=1.6;c.beginPath()
      c.moveTo(a-(u-x)*Math.min(f,.48),b-(v-y)*Math.min(f,.48));c.lineTo(a,b);c.stroke()
      c.globalAlpha=amount*.24;c.fillStyle=c.strokeStyle;c.beginPath();c.arc(a,b,6+hit*5,0,TAU);c.fill()
      c.globalAlpha=amount;c.fillStyle=white;c.fillRect(a-1.5,b-1.5,3,3)
    }
    for(const side of [-1,1]){
      c.save();c.translate(side<0?-.085*w:1.085*w,h*(side<0?.39:.56))
      const radius=Math.min(w*.32,h*.51);c.scale(radius,radius);c.rotate(side*(time*.091+hit*.3))
      c.globalAlpha=amount*.92;c.strokeStyle=gold;c.lineWidth=1.5/radius
      if(plates[2])c.stroke(plates[2])
      for(let j=0;j<8;j++){
        const start=j*TAU/8;c.beginPath();c.arc(0,0,.965,start,start+.31);c.stroke()
        c.fillStyle='#ffedab';c.fillRect(.965*cos(start)-.005,.965*sin(start)-.005,.01,.01)
      }
      c.restore()
    }
    c.restore()
  }
}

// Each letter follows the same orbit a fraction of a second after its leader.
// Coordinates are relative to the centre, in CSS pixels.
function infallPoint(w,h,r,angle,u){
  const edge=Math.min(w/2/Math.abs(cos(angle)), h/2/Math.abs(sin(angle)))+36
  const t=Math.max(0,Math.min(1,u)), horizon=.151*r
  const d=edge-(edge-horizon)*(.58*t+.42*t*t)
  const bend=.55*t*t+2.65*t**6
  const a=angle+bend, radial=(edge-horizon)*(.58+.84*t)
  const tangent=a-Math.atan2(d*(1.1*t+15.9*t**5),radial)
  const near=ease(.51,.98,t)
  return {speed:Math.hypot(radial,d*(1.1*t+15.9*t**5)),x:d*cos(a),y:d*sin(a),d,tangent,scale:1-.75*near*near,
    alpha:ease(0,.052,t)*(1-ease(.89,1,t))}
}

function makeInfall(c,opts){
  const formula=['E=mc²','F=GmM/r²','λ=h/p','E=hν','v=ωr','ΔxΔp≥ℏ/2','c=λν','p=mv']
  // Hand-cut angular glyphs avoid relying on the system's Runic font coverage.
  const runes=['M0 8V-8L5 -4L0 0','M-5 -6L0 0L5 -6M0 -8V8','M-4 -8V8M4 -8V8M-4 -4L4 4','M0 8V-8M-5 -2L0 -8L5 -2','M-5 7L5 -7M-5 -7L5 7','M-4 8L4 -1L-2 -2L3 -8','M0 -8L5 -1L0 5L-5 -1ZM-4 8L0 5L4 8','M0 8V-8M0 -1L5 -6M0 4L5 -1']
  const signs=typeof Path2D==='function'?runes.map(s=>new Path2D(s)):[]
  return (w,h,r,time,ice,base)=>{
    const count=Math.min(22,Math.max(6,Math.round((opts.quality==='low'?8:Math.min(16,w/95))*(opts.density||1))))
    const size=Math.max(.74,Math.min(1.55,r/355))
    c.save();c.font='italic 18px Georgia, serif';c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<count;i++){
      const symbols=i%2===0 && signs.length, text=formula[(i>>1)%formula.length]
      const n=symbols?8:text.length, period=12+(i*7%11)*.56
      const phase=time/period+i*.618034, cycle=Math.floor(phase)
      const a=i*2.39996+cycle*1.37
      const span=1+.06*(n-1)
      const age=(phase-cycle)*span, color=symbols?'#ffd28a':ice
      const reverse=cos(infallPoint(w,h,r,a,.35).tangent)<0, points=[]
      let u=age
      c.beginPath()
      for(let j=0;j<n;j++){
        const q=infallPoint(w,h,r,a,u)
        points.push(q)
        u-=Math.min(.06,(symbols?18:15)*size*q.scale/Math.max(1,q.speed))
        if(!q.alpha)continue
        if(j===0)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y)
      }
      c.strokeStyle=color;c.globalAlpha=base*.13;c.lineWidth=.7*size;c.stroke()
      for(let j=0;j<n;j++){
        const q=points[j]
        if(!q.alpha)continue
        c.save();c.translate(q.x,q.y);c.rotate(q.tangent+(reverse?Math.PI:0))
        c.scale(size*q.scale,size*q.scale)
        c.globalAlpha=base*q.alpha*(.89-.38*j/n)
        c.fillStyle=c.strokeStyle=j===0?'#fff4ce':color
        if(symbols){c.lineWidth=1.45;c.stroke(signs[(i*3+j*5+cycle)%signs.length])}
        else c.fillText(text[reverse?n-1-j:j],0,0)
        c.restore()
      }
    }
    c.restore()
  }
}

function createAstral(c, opts = {}) {
  let seed = 74837
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const dust = Array.from({ length: 348 }, () => [rand(), rand(), rand(), rand()])
  const plates = [0, 1, 2].map(i => {
    if (typeof Path2D === 'undefined') return null
    const path = new Path2D()
    engraving(path, i)
    return path
  })
  const infall=makeInfall(c,opts)
  const loom=createLoom(c,opts,plates)
  return function paint({ w, h, x, y, r, p = 0, time = 0, pulse = 0, stage = -1, since = 0, wall = false }) {
    if (!(w > 0 && h > 0 && r > 0)) return
    loom(w,h,time,wall,pulse,wall?1:(.21+.61*ease(0,.16,p)+.16*pulse)*(1-.45*ease(.72,.83,p)))
    const show = wall ? 1 : ease(.035, .32, p)
    if (!show && !pulse) return
    const settle = wall ? 1 : ease(.9, 1, p)
    const open = wall ? 0 : Math.max(ease(.72, .87, p),stage===2 ? .38*ease(0,1.4,since) : 0)
    const surge = open * (1 - settle)
    const hit = Math.max(0, Math.min(1, pulse))
    const [blue, purple, ice, white] = themes[opts.theme] || themes.ice
    const base = c.globalAlpha
    const strength = wall ? 1 : show * (1 - .12 * settle)
    const spin = time * .055 + (wall ? 0 : 1.4 * open + .42 * show - 1.82)
    const ink = (color, alpha, width) => {
      c.globalAlpha = base * Math.min(1, alpha)
      if (width) {
        c.strokeStyle = color
        c.lineWidth = Math.max(.55 / r, width)
      } else c.fillStyle = color
    }
    const arc = (d, color, alpha, width, start = 0, span = TAU) => {
      ink(color, alpha, width)
      c.beginPath(); c.arc(0, 0, d, start, start + span); c.stroke()
    }
    const halo = (d, alpha, stops) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, d)
      for (const [at, color] of stops) g.addColorStop(at, color)
      ink(g, alpha); c.fillRect(-d, -d, d * 2, d * 2)
    }
    c.save()
    try {
      c.translate(x, y); c.scale(r, r)
      c.lineCap = 'round'; c.lineJoin = 'round'
      if (surge) {
        // Opaque iris rolls over the machinery, then dissolves into the wallpaper.
        c.globalCompositeOperation = 'source-over'
        halo(.03 + 1.62 * open, Math.max(ease(.72, .78, p),open*.7) * (1 - settle), [
          [0, '#030619'], [.48, '#0a1034'], [.66, '#211858'], [.74, blue], [.78, ice], [1, blue + '00'],
        ])
      }
      c.globalCompositeOperation = 'lighter'
      halo(1.57, strength * (.53 + .2 * hit), [[0, blue + '00'], [.35, blue + '00'],
        [.53, purple + '35'], [.62, blue + '92'], [.641, ice + 'c0'], [.69, blue + '59'], [1, purple + '00']])

      // Folded veils share a spine; the crossing filaments drift at different speeds.
      for (let i = 0; i < (wall ? 4 : 6); i++) {
        c.save()
        c.rotate(spin + i * 2.4 + .12 * sin(time * .31 + i))
        const dye = i % 2 ? blue : purple
        const g = c.createLinearGradient(-2.45, 0, .87, 0)
        g.addColorStop(0, dye + '00'); g.addColorStop(.36, dye + '60')
        g.addColorStop(.63, dye); g.addColorStop(.84, ice + '97'); g.addColorStop(1, blue + '00')
        const bend = .35 * sin(i * 7 + time * .37)
        const strand = (q, reverse) => {
          const a = [-2.6, -.32 + bend + q], b = [-1.35, -1.96 + bend + q * 1.8]
          const d = [-.65, -.62 - q], e = [.28, -.9 + q * .4]
          const f = [.73, -1.03 + q], j = [.94, -.5 - q], k = [.89, .15]
          if (reverse) {
            c.bezierCurveTo(...j, ...f, ...e); c.bezierCurveTo(...d, ...b, ...a)
          } else {
            c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); c.bezierCurveTo(...f, ...j, ...k)
          }
        }
        const count = wall ? 5 : 10
        for (let n = 0; n < count; n++) {
          const q = .31 * (1 - n / count) ** 2
          c.beginPath(); strand(q, false); strand(-q * .73, true)
          ink(g, strength * (wall ? .074 : .047)); c.fill()
          if (n % 2 === 0) { ink(g, strength * (.14 + .22 * n / count), .002); c.stroke() }
        }
        c.restore()
      }

      const detail = wall ? strength : ease(.27, .66, p) * (1 - .12 * settle)
      for (let i = 0; i < 3; i++) {
        c.save(); c.rotate([spin, -.7 * spin, .42 * spin][i])
        ink([blue, ice, gold][i], detail * [.54, .91, .76][i], [.0023, .0036, .0026][i])
        if (plates[i]) c.stroke(plates[i])
        else { c.beginPath(); engraving(c, i); c.stroke() }
        c.restore()
      }
      for (const d of [.706, .736, .863, .965, 1.018]) arc(d, ice, .53 * detail, .0019)
      arc(1, blue, strength * .23, .026)
      arc(1, white, strength * .85, .004)
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + spin * 2
        arc(1.075, gold, strength * .79, .003, a, .62)
        arc(1.084, gold, strength * .35, .012, a + .4, .22)
        arc(.815, ice, detail * .74, .005, -a, .24)
      }

      for (let i = 0; i < (wall ? 108 : dust.length); i++) {
        const [u, v, z, f] = dust[i]
        const spark = i % 3 === 0
        const age = (u + time * (.09 + .22 * f)) % 1
        const a = spark ? (i % 7) * TAU / 7 + spin * 2 + age * .68 : u * TAU + spin * z
        const d = spark ? 1.076 + age * age * (v - .34) * .53 : .69 + v * v * 1.96 - surge * age * .73
        const px = cos(a) * d, py = sin(a) * d
        const size = Math.max(.7 / r, .0017 + .006 * z ** 4)
        const fade = strength * (spark ? sin(age * Math.PI) : .55 + .42 * sin(f * 45 + time * (1 + z)))
        if (spark) {
          ink(gold, fade, size * .62); c.beginPath(); c.moveTo(px, py)
          c.lineTo(px + sin(a) * size * 6, py - cos(a) * size * 6); c.stroke()
        }
        ink(spark ? '#ffecaf' : white, fade); c.fillRect(px - size / 2, py - size / 2, size, size)
        if (z > .925) {
          ink(spark ? gold : ice, fade * .62, .0016); c.beginPath()
          c.moveTo(px - size * 3, py); c.lineTo(px + size * 3, py)
          c.moveTo(px, py - size * 4); c.lineTo(px, py + size * 4); c.stroke()
        }
      }
      if(wall){
        c.globalCompositeOperation='source-over'
        halo(.46,1,[[0,'#010212'],[.355,'#010212'],[.39,'#060519ed'],[1,'#08071a00']])
        c.globalCompositeOperation='lighter'
        halo(.38,.76,[[0,blue+'00'],[.40,blue+'00'],[.46,ice+'a0'],[.5,purple+'63'],[1,blue+'00']])
        arc(.17,white,.76,.003)
        c.save();c.rotate(-.24);c.scale(1,.24)
        for(let i=0;i<7;i++)arc(.25+i*.036,i%2?gold:ice,.48-i*.05,.009,time*.35+i*2.4,2.8)
        c.restore()
        c.save();c.scale(1/r,1/r);infall(w,h,r,time,ice,base);c.restore()
      }
      if (hit) {
        // Each key changes a different part of the instrument.
        if(stage===0){
          for(let i=0;i<96;i++){
            const [u,v]=dust[i],a=u*TAU+hit*.32,d=.12+v*(1-hit*hit)*1.7;
            ink(i%2?ice:white,hit,.003);
            c.beginPath();c.moveTo(cos(a)*d,sin(a)*d);c.lineTo(cos(a)*(d+.12*hit),sin(a)*(d+.12*hit));c.stroke();
          }
        }else if(stage===1){
          for(let i=0;i<12;i++){
            const a=i*TAU/12+hit*hit*.86;
            arc(.59+.41*hit,gold,hit,.016,a,.34);
            arc(.59+.41*hit,white,hit,.004,a,.28);
          }
        }else if(stage===2){
          for(let i=0;i<9;i++){
            const d=.06+((1-hit+i/9)%1)**2;
            arc(d,i%2?gold:purple,hit*(1-d*.82),.009);
          }
        }
        const wave = (wall ? .74 : .18) + (1 - hit) * 1.05
        arc(wave, blue, .22 * hit, .065)
        arc(wave, white, .94 * hit, .006)
        arc(wave - .055, ice, .59 * hit, .003)
        arc(1.005, gold, hit, .009)
      }
    } finally { c.restore() }
  }
}

// src/orbit.js
const gates=[
  [.09,.29,' ','wake'],[.32,.51,'ArrowRight','align'],[.53,.715,'Enter','openGate']
];
function activeGate(p,completed){
  return gates.findIndex(([start,end],i)=>i>completed && p>=start && p<end);
}
function skyFrame(w,h){
  return {x:w*.5,y:h*.5,r:Math.min(w*.43,h*.395)};
}
const skyTimes=new WeakMap();
function mountSky(canvas,opts){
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

// src/foundry.js
// Right-handed, +Z toward the camera. Machine every ring from the same bevelled
// annular cross-section. Material numbers and motion groups travel with vertices.
function machineParts(fine=true) {
  const {sin,cos,PI,hypot,min,max,ceil}=Math, tau=2*PI;
  const vertices=[], indices=[];
  const steel=0,carbon=1,bronze=2,chrome=3,black=4,lamp=5,amber=6,glass=7;
  let group=0;
  function face(a,b,c,d,mat,ao=1) {
    const u=b.map((x,i)=>x-a[i]), v=c.map((x,i)=>x-a[i]);
    let x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
    const len=hypot(x,y,z); if(len<1e-10) return;
    x/=len;y/=len;z/=len;
    const base=vertices.length/9;
    for(const q of [a,b,c,d]) vertices.push(...q,x,y,z,mat,group,ao);
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  // Radial coordinates, including the angular chamfers at the parted ends.
  function band(r,R,z,h,mat,a=0,b=tau,bevel=.003,twist=0,ao=1) {
    const n=max(1,ceil((b-a)*(fine?44:22)*Math.min(1,R+.38)));
    const closed=b-a>tau-.00001;
    const e=min(bevel,(R-r)*.32,h*.48,(b-a)*r*.22);
    const point=(radius,ang,Z)=>[cos(ang)*radius,sin(ang)*radius,Z];
    function section(t) {
      const angle=a+(b-a)*t, inset=closed?0:e*(1-2*t);
      return [point(r,angle,z-h),point(r,angle,z-e),point(r+e,angle+inset/r,z),
        point(R-e,angle+twist+inset/R,z),point(R,angle+twist,z-e),point(R,angle+twist,z-h)];
    }
    let l=section(0);
    for(let i=1;i<=n;i++) {
      const k=section(i/n);
      for(let j=0;j<5;j++) face(l[j],l[j+1],k[j+1],k[j],mat,ao*(j===0||j===4?.44:1));
      l=k;
    }
    if(!closed) for(const q of [section(0),l]) {
      face(q[0],q[1],q[4],q[5],mat,ao*.51);face(q[1],q[2],q[3],q[4],mat,ao);
    }
  }
  function repeat(n,fn,shift=0) { for(let i=0;i<n;i++)fn(shift+i*tau/n,i,tau/n); }
  // A recessed socket and milled rim. The centre really sits below its lip.
  function socket(r,a,z,s) {
    const x=cos(a)*r,y=sin(a)*r;
    function pt(t,k,d){return [x+cos(t)*s*k,y+sin(t)*s*k,z+d*s];}
    repeat(6,(t,i,w)=>{
      face(pt(t,1,0),pt(t+w,1,0),pt(t+w,.75,.21),pt(t,.75,.21),chrome);
      face(pt(t,.75,.21),pt(t+w,.75,.21),pt(t+w,.42,.21),pt(t,.42,.21),steel);
      face(pt(t,.42,.21),pt(t+w,.42,.21),pt(t+w,0,.02),pt(t,0,.02),black);
    },a);
  }
  // Cast bulkhead, radial service trenches and bundles of conduits behind the drum.
  band(.018,5,-.49,.02,black);
  band(1,3.8,-.35,.08,carbon);
  repeat(12,(a,i,w)=>{
    band(1.08,3.55,-.17,.17,carbon,a+.02,a+w-.018,.025,.07);
    band(1.14,3.5,-.13,.08,steel,a+.07,a+w-.09,.014,.07,.52);
    band(1.24,3.15,-.076,.1,black,a+.12,a+w-.17,.012,.07);
    for(let j=0;j<4;j++) {
      const t=a+.13+j*.053;
      band(1.1,2.9,-.025,.055,j===1?bronze:steel,t,t+.031,.015,.08,.63);
    }
    for(let j=0;j<3;j++)band(1.26+j*.31,1.32+j*.31,.005,.12,carbon,a+.1,a+w-.12,.009,.007);
    band(1.28,2.35,-.085,.04,i%3?lamp:amber,a+.047,a+.053,.001,.054);
  },.12);
  band(.77,1.17,-.042,.30,steel);
  band(.86,1.14,.006,.057,black);
  band(1.025,1.052,.03,.04,bronze);
  repeat(96,(a,i,w)=>band(.93,1.019,.026,.042,i%4?carbon:steel,a,a+w*.7,.005,.017));
  // Six fixed yokes hold the rotor. Multiple planes give pronounced parallax.
  repeat(6,(a,i,w)=>{
    group=16+i;
    band(.879,1.34,.105,.22,carbon,a-.185,a+.185,.023);
    band(.907,1.29,.146,.05,steel,a-.147,a+.147,.012);
    band(.933,1.28,.151,.02,black,a-.075,a+.075,.003);
    for(const k of [-1,1]) {
      socket(1.005,a+k*.111,.146,.023);socket(1.226,a+k*.111,.146,.023);
      band(.974,1.22,.16,.013,bronze,a+k*.044-.008,a+k*.044+.008,.003);
    }
    band(1.05,1.184,.161,.01,amber,a-.006,a+.006,.001);
    band(.977,1.014,.067,.08,chrome,a+.21,a+w-.21,.006);
  },PI/6);
  group=0;
  // Stepped back plate, outer gimbal, worn titanium shoe plates and index lights.
  band(.2,.945,-.13,.25,black);
  group=1;
  band(.664,.911,.016,.14,carbon);
  band(.697,.872,.057,.064,steel);
  band(.852,.874,.063,.012,bronze);
  band(.883,.896,.079,.068,chrome);
  band(.671,.685,.048,.04,lamp);
  repeat(18,(a,i,w)=>{
    band(.707,.839,.111,.062,i%3?carbon:steel,a+.015,a+w-.015,.009,.035);
    band(.735,.818,.115,.01,black,a+.047,a+w-.073,.002,.026);
    if(i%3===0) {
      for(let j=0;j<5;j++)band(.744,.809,.124,.012,steel,a+.059+j*.041,a+.082+j*.041,.004,.026);
    } else {
      band(.749,.801,.119,.012,steel,a+.059,a+w-.085,.004,.02);
      band(.765,.777,.123,.008,i%2?lamp:amber,a+.078,a+w-.11,.001,.004);
    }
    socket(.778,a+w-.032,.112,.016);
    if(fine)for(let j=0;j<12;j++)band(.844,j%4?.85:.858,.066,.012,chrome,a+j*w/12,a+j*w/12+.004,.0005);
  });
  group=2;
  band(.471,.651,-.021,.07,bronze);
  band(.563,.608,-.012,.03,lamp);
  repeat(48,(a,i,w)=>{
    band(.48,.65,.07,.108,i%3?steel:chrome,a,a+w*.63,.007,.125);
    if(fine)band(.503,.624,.072,.006,carbon,a+.019,a+.046,.002,.087);
  });
  band(.64,.657,.098,.137,chrome);
  band(.623,.637,.087,.071,carbon);
  repeat(12,(a,i,w)=>band(.631,.636,.089,.008,lamp,a+.022,a+w-.064,.001));
  group=3;
  band(.361,.486,.06,.12,black);
  band(.397,.462,.088,.044,bronze);
  band(.454,.48,.104,.04,steel);
  band(.38,.392,.096,.028,lamp);
  repeat(12,(a,i,w)=>{
    band(.405,.471,.125,.04,carbon,a+.012,a+w-.012,.006,-.046);
    socket(.434,a+.037,.125,.013);
    band(.427,.44,.128,.008,steel,a+.088,a+w-.103,.003);
    band(.429,.436,.131,.006,i%3?lamp:amber,a+.1,a+w-.138,.001);
  });
  band(.348,.374,.101,.12,chrome);
  // Iris leaves extend behind a fixed mask. The motion group stores the blade azimuth.
  repeat(12,(a,i,w)=>{
    group=4+i;
    band(.014,.41,.039,.034,steel,a-.007,a+w+.007,.004,.51);
    band(.066,.38,.042,.006,carbon,a+.019,a+.07,.001,.429);
    band(.211,.371,.043,.007,bronze,a+.09,a+.105,.001,.205);
  });
  group=0;
  band(.272,.37,-.025,.122,black);
  band(.3,.315,-.018,.07,lamp);
  repeat(36,(a,i,w)=>band(.275,.324,-.004,.045,steel,a,a+w*.61,.002,.04));
  band(.243,.269,-.043,.09,bronze);
  band(.23,.243,-.058,.07,chrome);
  // Convex optical window. Surface normals are reconstructed analytically in the shader.
  repeat(84,(a,i,w)=>{
    const lens=(t,k)=>[.232*k*cos(t),.232*k*sin(t),-.129+.103*Math.sqrt(1-k*k)];
    for(let j=0;j<12;j++)face(lens(a,j/12),lens(a,(j+1)/12),lens(a+w,(j+1)/12),lens(a+w,j/12),glass);
  });
  // Submit the foreground first. Early depth rejection avoids shading the
  // bulkhead behind the rotor and the hidden face of the optical window.
  const ordered=new Uint32Array(indices.length);
  let at=0;
  for(let pass=0;pass<3;pass++) for(let i=0;i<indices.length;i+=6){
    const z=vertices[indices[i+2]*9+2];
    if((z>.06?0:z>-.1?1:2)!==pass) continue;
    for(let j=0;j<6;j++) ordered[at++]=indices[i+j];
  }
  return {vertices:new Float32Array(vertices),indices:ordered};
}

// src/optics.js
// The rotor, shutter and service bay share one draw call and depth buffer.
const vertexOptics = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 part;
uniform vec4 pose, framing, motion, energy;
uniform vec2 focus;
out vec3 P,N,eye;
out vec2 stock;
flat out float material;
out float occlusion;
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  vec3 pt=position,n=normal;
  float id=part.y;
  if(id>.5 && id<3.5){
    float a=id<1.5 ? motion.x : id<2.5 ? motion.y : motion.z;
    pt.xy=spin(a)*pt.xy; n.xy=spin(a)*n.xy;
    pt.z+=min(abs(a)*.16,.065);
  } else if(id>15.5){
    float az=(id-15.5)*1.04719755;
    float travel=.1*(1.-smoothstep(.16,.31,energy.x))+.34*smoothstep(.906,.994,energy.x);
    pt.xy+=travel*vec2(cos(az),sin(az));
    pt.z+=travel*.19;
  } else if(id>=3.5){
    float az=(id-3.5)*.523598776;
    pt.xy+=.342*motion.w*vec2(cos(az),sin(az));
    // Recess the leaf tips under the turbine instead of covering its light slots.
    pt.z-=.105*smoothstep(.35,.47,length(pt.xy));
    pt.xy=spin(.39*motion.w)*pt.xy;
    n.xy=spin(.39*motion.w)*n.xy;
  }
  P=pt; N=n; stock=position.xy; material=part.x; occlusion=part.z;
  vec3 q=pt-vec3(focus,0.);
  q.xy=spin(pose.z)*q.xy;
  q.xz=spin(pose.x)*q.xz;
  q.yz=spin(pose.y)*q.yz;
  vec3 cam=vec3(0.,0.,pose.w);
  cam.yz=spin(-pose.y)*cam.yz;
  cam.xz=spin(-pose.x)*cam.xz;
  cam.xy=spin(-pose.z)*cam.xy;
  eye=cam+vec3(focus,0.)-pt;
  float d=pose.w-q.z;
  gl_Position=vec4(q.xy*framing.xy*pose.w+framing.zw*d,d*.96-.22,d);
}`;

const fragmentOptics = `#version 300 es
precision highp float;
in vec3 P,N,eye;
in vec2 stock;
flat in float material;
in float occlusion;
uniform vec3 spectrum;
uniform vec4 energy;
uniform vec2 screen;
out vec4 pixel;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float sq(float t){return t*t;}
float shine(vec3 R,vec3 a,float gloss){return pow(max(dot(R,normalize(a)),0.),gloss);}
// ACES-style filmic shoulder; highlights roll towards white instead of clipping blue.
vec3 film(vec3 x){return sqrt(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.));}
vec3 crystal(float r,float p,vec3 V){
  float s=r/.232, a=atan(P.y,P.x), time=p*13.;
  vec2 u=P.xy*24.;
  float warp=noise(u*1.1+vec2(time,-time*.32));
  float flow=noise(u*2.4-vec2(warp*2.,time));
  float streak=sin(55.*s-6.*time+warp*6.+flow*2.);
  float veins=pow(1.-abs(streak),4.);
  float belt=exp(-sq((s-.64+.039*sin(9.*a+time)+.043*flow)*12.));
  float rays=pow(.5+.5*sin(a*57.+s*5.+time+3.*warp),5.);
  float center=.006/(.002+sq(s));
  vec3 n=normalize(vec3(P.xy,.52*sqrt(max(.0001,1.-s*s))));
  vec3 R=reflect(-V,n);
  float glass=shine(R,vec3(-.51,.46,1.),75.)+.65*shine(R,vec3(.6,.17,1.),135.);
  vec3 core=spectrum*(center*2.9+(.09+.94*belt+.68*veins+.26*rays)*(.38+flow));
  core+=vec3(1.,.94,.83)*(center+.2*belt*veins);
  return vec3(.008,.014,.021)+glass*vec3(.55,.71,.8)+core*energy.z*energy.w;
}
void main(){
  float p=energy.x, electric=energy.y, fire=energy.z, glow=energy.w;
  vec3 V=normalize(eye), n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  float r=length(P.xy), a=atan(P.y,P.x);
  vec2 axis=P.xy/max(.001,r);
  float id=material;
  vec3 col;
  if(id>6.5){ col=crystal(r,p,V); }
  else if(id>4.5){
    float warm=step(5.5,id);
    float wave=.5+.5*cos(a*3.+p*18.-r*5.);
    float on=mix(electric*(.42+.6*wave)+fire*.45,.46+.47*wave,warm);
    col=mix(spectrum,vec3(1.,.255,.045),warm)*glow*on*1.8;
  }else{
    vec3 tint=vec3(.46,.54,.61);
    float polish=1.;
    if(id>.5){tint=vec3(.11,.148,.18);polish=.47;}
    if(id>1.5){tint=vec3(.65,.30,.13);polish=.94;}
    if(id>2.5){tint=vec3(.68,.75,.79);polish=1.5;}
    if(id>3.5){tint=vec3(.032,.044,.059);polish=.19;}
    // Grain follows the cut, not the screen. Fade the finest grooves at distance.
    float cut=length(stock),aa=1.-smoothstep(.0004,.0035,fwidth(cut));
    float brush=(noise(vec2(cut*1820.,stock.x*26.))-.5)*aa;
    float brushed=(noise(stock*251.)-.5)*.14+brush*.38;
    float scuff=smoothstep(.73,.91,noise(stock*vec2(29.,820.)))*aa;
    n=normalize(n+vec3(axis*(brushed*.27+scuff*.045),0.));
    vec3 R=reflect(-V,n);
    float f=pow(1.-clamp(dot(n,V),0.,1.),3.);
    vec3 key=normalize(vec3(-.46+.37*sin(p*8.),.69,.78));
    float sweep=dot(P.xy,vec2(.76,.65))-.75+1.47*smoothstep(.025,.46,p);
    float strip=exp(-sq(sweep*6.))+.16*exp(-sq((sweep-.27)*40.));
    float soft=shine(R,vec3(-.38,.42,1.),16.);
    float glint=shine(R,vec3(.7,-.55,.64),38.);
    float rim=shine(R,key,65.)+shine(R,vec3(.85,.15,-.5),22.);
    float anis=pow(abs(dot(axis,vec2(.88,.475))),13.);
    float diffuse=.024+.12*max(dot(n,key),0.)*(.24+.7*max(0.,axis.y));
    float lamps=.045+electric*.12+.75*strip+fire*.1;
    vec3 env=vec3(.68,.82,1.)*(diffuse+(.12*soft+.14*anis+.6*rim+.17*f)*polish);
    env+=vec3(1.,.47,.2)*(.075*max(axis.x,0.)+.7*glint)*polish;
    // Narrow reflected softboxes and grazing light across the chamfers.
    env+=vec3(.74,.89,1.)*polish*(.41*strip+.56*exp(-sq((R.x+.37*R.y+.18)*33.)))*(.14+soft);
    env+=spectrum*glow*(fire*.063/(.065+r*r)*(.4+max(dot(n,vec3(-axis,.2)),0.)*3.)
        +electric*(.09*exp(-abs(r-.57)*18.)+.07*exp(-abs(r-.38)*42.)));
    float depth=mix(.28,1.,smoothstep(-.16,.13,P.z));
    float cavity=1.-.63*smoothstep(1.03,1.72,r);
    // Contact shadows where the clamp feet overlap the rim. As they retract,
    // exposed metal catches the key light before the shot dissolves.
    float yoke=.1*(1.-smoothstep(.16,.31,p))+.34*smoothstep(.906,.994,p);
    float underFoot=smoothstep(.806,.89,r-yoke)*(1.-smoothstep(1.31,1.46,r-yoke));
    float side=abs(fract(a*.95492966)-.5);
    float contact=underFoot*(1.-smoothstep(.152,.235,side))*(1.-smoothstep(.066,.105,P.z));
    float seam=exp(-abs(r-.659)*62.)+exp(-abs(r-.477)*62.);
    float shade=(1.-contact*.84)*(1.-seam*.58*(1.-smoothstep(.02,.088,P.z)));
    col=tint*env*(.43+lamps)*occlusion*depth*cavity*shade*(1.+brushed+scuff*.27);
  }
  vec2 uv=gl_FragCoord.xy/screen-.5;
  float vignette=1.-.87*smoothstep(.09,.59,length(uv));
  float grain=hash(gl_FragCoord.xy+floor(p*157.))-.5;
  col*=vignette*(.63+smoothstep(0.,.11,p)*.66);
  pixel=vec4(film(col)+grain*.026,1.);
}`;

// src/renderer.js
function shotAt(p,w,h) {
  const {min,max,sin,exp}=Math;
  const ramp=(a,b)=>{const k=min(1,max(0,(p-a)/(b-a)));return k*k*(3-2*k);};
  const kick=a=>p<a?0:exp(-(p-a)*82);
  const out=ramp(.037,.53), settle=ramp(.51,.81), ignite=ramp(.711,.729);
  const hit=kick(.31)+kick(.43)+kick(.52)+2*kick(.72);
  const radius=min(w*.439,h*.395)*(1+2.67*(1-out)**1.35+.17*(1-settle)+.049*ramp(.8,1));
  const x=w*.5+hit*sin(p*530)*h*.003, y=h*(.50-.069*out+.004*hit*sin(376*p));
  // Camera starts close enough to see the machining marks. Lens axis settles
  // exactly on the optical centre before the flare from the final ignition.
  return {w,h,p,x,y,r:radius,burst:kick(.72),hit,
    pose:[-.57*(1-out)+.08*(1-settle),.48*(1-out)-.16*(1-settle),-.365*(1-out)+.036*(1-settle),2.12+out*1.17],
    focus:[(.665-.39*p)*(1-out),(.294+.29*p)*(1-out)],
    motion:[-1.31*(1-ramp(.087,.31)),2.39*(1-ramp(.166,.43)),-1.81*(1-ramp(.302,.52)),ramp(.52,.714)],
    electric:ramp(.08,.126)*(.51+.49*ramp(.31,.54)),
    fire:.18*ramp(.535,.703)+ignite*(.52+.63*kick(.72)+.035*sin(72*p))};
}

function outputSize(w,h,dpr,quality) {
  const [limit,scale]={low:[1300000,1],auto:[3600000,1.6],high:[5600000,2],ultra:[8294400,2.5]}[quality];
  const ratio=Math.min(scale,Math.max(quality==='ultra'?1.3:1,dpr),Math.sqrt(limit/(w*h)),8192/Math.max(w,h));
  return [Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio))];
}

function createRenderer(canvas,opts) {
  const glass=canvas.nextElementSibling;
  const low=opts.quality==='low'||(opts.quality==='auto'&&(navigator.hardwareConcurrency||8)<=4);
  let gl;
  try { gl=canvas.getContext('webgl2',{alpha:false,antialias:!low,depth:true,stencil:false,preserveDrawingBuffer:false}); }
  catch { gl=null; }
  const resources=[];
  let active=false, drawModel, scale=1, slow=0, last=0;
  function release(){while(resources.length)resources.pop()();}
  function setup(){
    const program=gl.createProgram(); resources.push(()=>gl.deleteProgram(program));
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexOptics],[gl.FRAGMENT_SHADER,fragmentOptics]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const mesh=machineParts(!low), count=mesh.indices.length;
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    resources.push(()=>gl.deleteVertexArray(vao));
    for(const [target,data] of [[gl.ARRAY_BUFFER,mesh.vertices],[gl.ELEMENT_ARRAY_BUFFER,mesh.indices]]){
      const buf=gl.createBuffer(); resources.push(()=>gl.deleteBuffer(buf));
      gl.bindBuffer(target,buf);gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
    }
    const u=Object.fromEntries(['pose','motion','focus','framing','screen','energy','spectrum'].map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.uniform3fv(u.spectrum,{ice:[.095,.655,1],solar:[1,.348,.052],violet:[.49,.245,1]}[opts.theme]);
    gl.enable(gl.DEPTH_TEST);gl.clearColor(.008,.017,.028,1);
    return s=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4fv(u.pose,s.pose);gl.uniform4fv(u.motion,s.motion);gl.uniform2fv(u.focus,s.focus);
      gl.uniform4f(u.framing,s.r*2/s.w,s.r*2/s.h,s.x*2/s.w-1,1-s.y*2/s.h);
      gl.uniform2f(u.screen,canvas.width,canvas.height);
      gl.uniform4f(u.energy,s.p,s.electric,s.fire,opts.glow);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
    };
  }
  if(gl)try{drawModel=setup();active=true;}catch(error){
    release();console.warn('[AETHER] WebGL 2 setup failed; using compatibility mode.',error);
  }
  function draw(p) {
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    const [W,H]=outputSize(w,h,window.devicePixelRatio||1,low?'low':opts.quality);
    if(glass.width!==W||glass.height!==H){glass.width=W;glass.height=H;}
    if(active && gl.isContextLost()) active=false;
    if(!active) gl?.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(active && opts.quality==='auto') {
      if(last && (p-last)*opts.duration>.042)slow++;else slow=Math.max(0,slow-1);
      if(slow>=5 && scale>.69){scale*=.81;slow=0;}
      last=p;
    }
    const s=shotAt(p,w,h);
    if(active){
      const X=Math.max(1,Math.round(W*scale)),Y=Math.max(1,Math.round(H*scale));
      if(canvas.width!==X||canvas.height!==Y){canvas.width=X;canvas.height=Y;}
      drawModel(s);
    }
    s.flat=!active;
    return s;
  }
  return {draw,dispose(){
    if(gl){gl.useProgram(null);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);release();}
    canvas.width=canvas.height=glass.width=glass.height=1;
  }};
}

// src/hud.js
// A transparent optical pass keeps typography at display resolution even when
// the automatic preset reduces the size of the 3D buffer.
function createHud(canvas,opts,t) {
  const c=canvas.getContext('2d'),{sin,cos,PI,min,max,exp}=Math, tau=PI*2;
  const astral=createAstral(c,opts);
  const clamp=v=>min(1,max(0,v));
  const [accent,blue]={ice:['#bcedff','#469eff'],solar:['#ffdead','#ff823a'],violet:['#e6d9ff','#9266ff']}[opts.theme];
  const welcome=greeting(opts,t,new Date().getHours()), labels=scenes.map(k=>t(k));
  let seed=819;
  const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const motes=Array.from({length:Math.round((opts.quality==='low'?76:215)*opts.density)},()=>[random(),random(),random(),random()]);
  function glow(x,y,rx,ry,color,strength,angle=0){
    if(strength<.002)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.28,color+'76');g.addColorStop(.69,color+'16');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.globalAlpha=clamp(strength*opts.glow);c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(x,y,X,Y,color,alpha,width=1){
    c.globalAlpha=clamp(alpha);c.lineWidth=width;c.strokeStyle=color;
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function text(str,x,y,size,alpha,maxWidth,align='center',color='#f4f9ff',family='system-ui,"Microsoft YaHei",sans-serif'){
    c.font=`500 ${size}px ${family}`;c.fillStyle=color;c.textAlign=align;
    c.globalAlpha=clamp(alpha);c.fillText(str,x,y,maxWidth);
  }
  // Compatibility cut for clients without a depth buffer. Draw onto the glass
  // instead of trying to request a second context type on a WebGL canvas.
  function backup({x,y,r,p,w,h,motion,electric,fire,focus}){
    c.fillStyle='#03070c';c.fillRect(0,0,w,h);c.save();
    c.translate(x-r*focus[0],y+r*focus[1]);c.rotate(-.19*(1-min(p*2,1)));
    const metal=c.createLinearGradient(-r,-r,r,r);
    ['#020506','#263341','#8b989e','#101820','#07090d','#726153','#242d35','#05070a'].forEach((color,i)=>metal.addColorStop(i/7,color));
    for(const [R,width,n,a] of [[1.5,.85,12,0],[.91,.17,18,motion[0]],[.69,.18,48,motion[1]],[.49,.099,12,motion[2]],[.364,.05,1,0]]){
      for(let i=0;i<n;i++){
        const u=a+i*tau/n,v=u+tau/n*.96;
        for(const [d,k,color] of [[0,width,metal],[.025,.006,'#040813'],[-.026,.008,i%4?accent:'#ffb065']]){
          c.beginPath();c.arc(0,0,(R+d)*r,u,v);c.lineWidth=k*r;c.strokeStyle=color;c.globalAlpha=d<0?.12+electric*.6:.8;c.stroke();
        }
      }
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      c.save();c.rotate(a+.3*motion[3]);c.translate(motion[3]*.32*r,0);
      c.beginPath();c.moveTo(0,0);c.arc(0,0,.34*r,-.01,tau/12);c.closePath();
      c.fillStyle=metal;c.fill();c.lineWidth=1;c.strokeStyle='#04080c';c.stroke();c.restore();
    }
    glow(0,0,r*.28,r*.28,accent,fire*1.5);c.restore();
  }
  return s=>{
    const {w,h,x,y,r,p,burst,hit,electric,fire}=s;
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);
    c.save();c.textBaseline='middle';
    if(s.flat)backup(s);
    const ignition=clamp((p-.53)*10), reveal=clamp((p-.73)*17);
    c.globalCompositeOperation='lighter';
    // Raking light across the chamber. The out-of-focus dust moves at different
    // speeds across the lens, with hot fragments emitted only at impact.
    glow(.25*w,.13*h,.49*w,.18*h,'#88bad8',.116+.043*sin(p*12),.46);
    glow(.87*w,.64*h,.42*w,.18*h,'#e89050',.063+.06*hit,-.59);
    glow(x,y,r*1.42,r*1.32,blue,(.09*electric+.11*fire)*clamp(p*3));
    for(const [a,b,d,v] of motes){
      const u=(a+.13*p*d+.014*sin(p*9+b*21))%1, z=(b+1-.195*d*p)%1;
      const size=(.35+1.5*d*d)*max(.7,h/1000);
      if(v>.946)glow(w*u,h*z,size*5,size*5,accent,.13*d);
      else{
        c.globalAlpha=(.07+v*.32)*(.61+.35*sin(a*19+p*17));c.fillStyle=v<.31?'#ffb67f':accent;
        c.fillRect(w*u,h*z,size,size);
      }
    }
    for(const [when,distance,angle] of [[.31,.84,2.83],[.43,.63,.29],[.52,.47,2.38],[.72,.23,0]]){
      const age=(p-when)*8; if(age<0||age>.96)continue;
      const flare=exp(-age*6.5),big=when===.72;
      const X=x+cos(angle)*r*distance,Y=y+sin(angle)*r*distance;
      if(!big)glow(X,Y,r*.45,r*.19,'#ffa650',.61*flare,angle);
      for(let j=0;j<motes.length*(big?.48:.23);j++){
        const [a,b,d,v]=motes[j],q=age-v*.083;if(q<0)continue;
        const theta=big?a*tau:angle+(a-.5)*2.66;
        const k=r*q*(.45+d*1.24),length=r*(.004+.051*d)*exp(-q*4);
        const U=(big?x:X)+cos(theta)*k,V=(big?y:Y)+sin(theta)*k+q*q*r*.45;
        line(U,V,U+cos(theta)*length,V+sin(theta)*length,big?accent:b<.55?'#ff9b46':'#ffe3ad',(.42+b)*exp(-q*4),.45+b*1.4);
      }
    }
    if(ignition){
      glow(x,y,r*.66,r*.66,blue,.39*fire);
      glow(x,y,r*(.142+burst*.22),r*(.142+burst*.22),accent,fire);
      glow(x,y,r*2.13,r*.038,blue,.48*fire);
      glow(x,y,r*1.47,r*.0056,accent,.53*fire+.2*burst);
      for(let i=0;i<7;i++){
        const d=(i-3)*r*.34;if(!d)continue;
        glow(x+d,y+d*.11,r*.046*(i+1),r*.041*(i+1),i%2?blue:'#ffbd79',burst*.12);
      }
      const wave=clamp((p-.718)/.102);
      if(wave>0&&wave<1){
        const R=r*(.24+wave*1.47),g=c.createRadialGradient(x,y,R*.7,x,y,R);
        g.addColorStop(0,blue+'00');g.addColorStop(.9,accent+'5a');g.addColorStop(1,accent+'00');
        c.globalAlpha=.55*(1-wave);c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
      }
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    const center=skyFrame(w,h), settle=clamp((p-.74)/.10);
    const mix=settle*settle*(3-2*settle);
    astral({...s,x:x+(center.x-x)*mix,y:y+(center.y-y)*mix,r:min(r,h*.43)*(1-mix)+center.r*mix,wall:false});
    c.save();c.translate(w*.5,h*.94);c.scale(w*.44,h*.36);
    const fade=c.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'#020509f7');fade.addColorStop(.44,'#020508cb');fade.addColorStop(1,'#02050800');
    c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore();
    const scene=sceneAt(p);
    const inscription='"Songti SC",STSong,SimSun,Georgia,serif';
    const response=s.pulse>0&&!s.prompt&&(p<.73||s.stage===2);
    if(response)text(t(['awake','aligned','opening'][s.stage]),w*.5,h*.855,Math.max(14,h*.022),Math.min(1,s.pulse*3),w*.83,'center','#ffe1a7',inscription);
    if(opts.hud && h>360){
      const opacity=clamp((p-.04)*11)*(1-reveal);
      if(!s.prompt&&!response)text(labels[scene],w*.5,h*.855,max(15,h*.022),opacity,w*.78,'center','#ffe0a0',inscription);
    }
    if(reveal){
      const font=min(w*.072,h*.057,76), gap=font*(.96+.33*reveal);
      for(let i=0;i<6;i++)text('AETHER'[i],w*.5+gap*(i-2.5),h*(.776+.019*(1-reveal)),font,reveal,gap,'center','#ffebc2',inscription);
      const alpha=clamp((p-.764)*19)*(s.stage===2?clamp((s.since-1.15)*6):1);
      text(welcome,w*.5,h*.853,max(11,min(23,h*.023)),alpha,w*.87,'center',accent,inscription);
    }
    c.restore();
  };
}

// src/audio.js
// A short steel-on-steel transient. Inharmonic modes decay independently of
// the intro duration; the mechanism changes speed but its alloy stays the same.
function strikeBuffer(rate, pitch, seed) {
  const data=new Float32Array(Math.ceil(rate*.28))
  const modes=[[1,.46,19],[2.71,.23,27],[4.17,.19,38],[6.44,.18,50],[9.13,.1,71]]
  let previous=0
  for(let i=0;i<data.length;i++) {
    const t=i/rate
    const sample=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1
    const attack=Math.min(1,t*4200)
    let value=(sample-previous)*Math.exp(-147*t)*.54
    previous=sample
    for(const [ratio,amp,decay] of modes) {
      value+=amp*Math.sin(t*6.2831853*pitch*ratio)*Math.exp(-decay*t)
    }
    data[i]=attack*value*Math.min(1,(data.length-i)/128)
  }
  return data
}

function createAudio(opts = {}) {
  const settings = opts && typeof opts === 'object' ? opts : {}
  let disposed = false
  let blocked = false
  const silent = () => ({ dispose() {}, cue() {}, blocked: () => blocked })
  if (settings.sound === false || settings.reduced || settings.volume===0) return silent()

  const AudioContextCtor = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!AudioContextCtor) { blocked=true; return silent() }

  const duration = Math.min(32, Math.max(8, Number.isFinite(settings.duration) ? settings.duration : 18))
  const volume = Math.min(1, Math.max(0, Number.isFinite(settings.volume) ? settings.volume : 0.38))
  let context
  try { context = new AudioContextCtor() } catch (_) { blocked=true; return silent() }

  const nodes = []
  const timers = []
  const track = node => (nodes.push(node), node)
  let seed=117
  const noise=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1
  const clock = () => globalThis.performance?.now() ?? Date.now()
  let started = clock(), pausedAt=null
  let playCue, pending
  function schedule(elapsed) {
    const now = context.currentTime
    const at = fraction => now + duration * fraction - elapsed
    const master = track(context.createGain())
    const compressor = track(context.createDynamicsCompressor())
    compressor.threshold.setValueAtTime(-18, now)
    compressor.knee.setValueAtTime(18, now)
    compressor.ratio.setValueAtTime(8, now)
    compressor.attack.setValueAtTime(0.003, now)
    compressor.release.setValueAtTime(0.22, now)
    master.gain.setValueAtTime(0.0001, now)
    master.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.32), now + 0.04)
    master.connect(compressor).connect(context.destination)

    // A dense room followed by diffuse stereo reflections beyond the gate.
    const convolver = track(context.createConvolver())
    const impulseLength = Math.floor(context.sampleRate * 2.4)
    const impulse = context.createBuffer(2, impulseLength, context.sampleRate)
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel)
      for (let i = 0; i < impulseLength; i += 1) {
        const t = i / impulseLength
        data[i] = noise() * (1 - t) ** 3 * (.32 + .68 * Math.max(0, 1 - 6 * t))
      }
    }
    convolver.buffer = impulse
    const wet = track(context.createGain())
    const opening = Math.max(0, Math.min(1, (elapsed / duration - .52) / .2))
    wet.gain.setValueAtTime(.24 + opening * .64, Math.max(now, at(.52)))
    if (opening < 1) wet.gain.linearRampToValueAtTime(.88, at(.72))
    convolver.connect(wet).connect(master)
    const reverbSend = track(context.createGain())
    reverbSend.gain.setValueAtTime(0.34, now)
    reverbSend.connect(convolver)

    function panFor(fraction, offset = 0) {
      const panner = track(context.createStereoPanner())
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, Math.sin(fraction * Math.PI * 4) * 0.38 + offset)), at(fraction))
      return panner
    }
    const samples=[347,619,935].map((pitch,i)=>{
      const raw=strikeBuffer(context.sampleRate,pitch,521+i)
      const buffer=context.createBuffer(1,raw.length,context.sampleRate)
      buffer.getChannelData(0).set(raw)
      return buffer
    })
    function strike(t,index,level,pan,rate) {
      if (t < now) return
      const src=track(context.createBufferSource()), bus=track(context.createGain())
      const pos=track(context.createStereoPanner())
      pos.pan.setValueAtTime(pan,t)
      bus.gain.setValueAtTime(level,t)
      src.buffer=samples[index]; src.playbackRate.setValueAtTime(rate,t)
      src.connect(bus).connect(pos).connect(master); bus.connect(reverbSend)
      src.start(t)
    }
    function metal(start, length, base, level, pan = 0, latch = 0) {
      if(latch){
        strike(at(start),0,latch,pan,.78+base/470)
        strike(at(start)+.026,1,latch*.48,pan*.82,1.08)
        strike(at(start)+.068,2,latch*.21,pan*.67,.86)
      }
      const t = at(start), end = t + duration * length
      if (t < now) return
      const out = track(context.createGain())
      const panner = panFor(start, pan)
      const dry = track(context.createGain())
      const osc = track(context.createOscillator())
      const overtone = track(context.createOscillator())
      const env = Math.max(0.0001, level)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(base, t)
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, base * 0.72), end)
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(base * 2.71, t)
      overtone.frequency.exponentialRampToValueAtTime(base * 1.9, end)
      out.gain.setValueAtTime(0.0001, t)
      out.gain.linearRampToValueAtTime(env, t + Math.min(0.012, duration * length * 0.12))
      out.gain.exponentialRampToValueAtTime(0.0001, end)
      dry.gain.setValueAtTime(0.64, t)
      osc.connect(out); overtone.connect(out)
      out.connect(dry).connect(panner).connect(master)
      out.connect(reverbSend)
      osc.start(t); overtone.start(t)
      osc.stop(end + 0.03); overtone.stop(end + 0.03)
    }
    function servo(start, length, from, to, level, pan = 0) {
      const t = at(start), end = t + duration * length
      if (t < now) return
      const osc = track(context.createOscillator())
      const filter = track(context.createBiquadFilter())
      const gain = track(context.createGain())
      const panner = panFor(start, pan)
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(from, t)
      osc.frequency.exponentialRampToValueAtTime(to, end)
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(260, t)
      filter.frequency.exponentialRampToValueAtTime(1800, end)
      filter.Q.setValueAtTime(1.7, t)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(level, t + duration * length * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(filter).connect(gain).connect(panner).connect(master)
      osc.start(t); osc.stop(end + 0.03)
    }
    function air(start, length, level, low, high, pan = 0) {
      const t = at(start), end = t + duration * length
      if (t < now) return
      const size = Math.max(1, Math.ceil(context.sampleRate * (end - t)))
      const buffer = context.createBuffer(1, size, context.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < size; i += 1) data[i] = noise() * (1 - i / size)
      const source = track(context.createBufferSource())
      const filter = track(context.createBiquadFilter())
      const gain = track(context.createGain())
      const panner = panFor(start, pan)
      source.buffer = buffer
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(low, t)
      filter.frequency.exponentialRampToValueAtTime(high, end)
      filter.Q.setValueAtTime(0.75, t)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(level, t + (end - t) * 0.2)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      source.connect(filter).connect(gain).connect(panner).connect(master)
      gain.connect(reverbSend)
      source.start(t); source.stop(end + 0.02)
    }

    // The D harmonic series unfolds from a narrow drone into two moving banks.
    function partial(start, end, hz, level, side, attack) {
      const t = Math.max(now, start)
      if (end - t < .04) return
      const voice = track(context.createOscillator())
      const env = track(context.createGain())
      const pos = track(context.createStereoPanner())
      voice.frequency.setValueAtTime(hz, t)
      voice.frequency.linearRampToValueAtTime(hz * (1 + side * .002), end)
      pos.pan.setValueAtTime(side * .15, t)
      pos.pan.linearRampToValueAtTime(side, t + (end - t) * .65)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(level, t + Math.min(attack, (end - t) * .55))
      env.gain.exponentialRampToValueAtTime(.0001, end)
      voice.connect(env).connect(pos).connect(master)
      env.connect(convolver)
      voice.start(t); voice.stop(end)
    }
    for (const [start, finish, harmonics] of [
      [0, .65, [1, 2, 3, 6]], [.31, .83, [2, 3, 5, 9]],
      [.52, 1, [1, 3, 4, 5, 8, 9]], [.72, 1, [2, 4, 6, 10, 12]]
    ]) {
      harmonics.forEach((h, i) => partial(at(start + i * .009), at(finish), 146.83 * h,
        .15 / Math.sqrt(h), (i % 2 ? 1 : -1) * (start < .52 ? .36 : .96), duration * (finish - start) * .42))
    }
    // Gesture responses use real seconds, independent of the film's duration.
    playCue = index => {
      const t = context.currentTime, side = [-.65, .65, 0][index]
      const root = 146.83 * [3, 4, 6][index]
      strike(t, index, .38, side, .96)
      for (const [ratio, delay, level] of [[1, 0, .34], [1.5, .064, .18], [2, .12, .1]]) {
        partial(t + delay, t + 1.45, root * ratio, level, ratio === 1 ? side : -side, .012)
      }
      if (index === 2) {
        for (const sign of [-1, 1]) partial(t + .14, t + 2.4, 293.66 + sign * .6, .2, sign, .32)
      }
    }

    // .09 power: low relay thud and a hydraulic motor winding under load.
    metal(0.015, 0.15, 58, 0.62, -0.45, .6)
    metal(0.09, 0.11, 94, 0.35, 0.45)
    servo(0.09, 0.21, 54, 150, 0.12, -0.2)
    air(0.09, 0.2, 0.08, 180, 900, 0.25)

    // A decelerating escapement before each latch, with a foreground double hit.
    for (const [cue,side] of [[.31,-.72],[.43,.55],[.52,-.13]]) {
      for(let i=1;i<=5;i++) strike(at(cue-.061*Math.sqrt(i/5)),2,.24-i*.026,side,.77+i*.083)
    }
    // .31 outer lock, .43 middle engagement, .52 inner closure: heavy, offset ratchets.
    metal(0.31, 0.22, 112, 0.8, -0.7, 1)
    metal(0.335, 0.18, 226, 0.3, 0.55)
    servo(0.31, 0.2, 82, 235, 0.13, 0.45)
    metal(0.43, 0.2, 146, 0.95, 0.52, 1)
    metal(0.455, 0.15, 294, 0.32, -0.6)
    servo(0.43, 0.19, 94, 285, 0.15, -0.45)
    metal(0.52, 0.24, 72, 1.1, -0.1, 1.15)
    metal(0.545, 0.18, 188, 0.42, 0.65)
    air(0.48, 0.24, 0.09, 320, 2100, 0.1)

    // .52-.72 iris opens: rising pressure, layered mechanical spin and metal sweep.
    servo(0.52, 0.2, 62, 420, 0.17, -0.5)
    servo(0.56, 0.16, 125, 760, 0.095, 0.5)
    metal(0.62, 0.15, 318, 0.42, -0.55)
    metal(0.68, 0.14, 430, 0.36, 0.55)
    air(0.57, 0.17, 0.07, 240, 1600, -0.3)

    // .72 ignition: sub impact, broadband crack, and a restrained rising body.
    metal(0.72, 0.28, 42, 1.25, 0, 1.2)
    metal(0.724, 0.22, 86, 0.72, -0.15)
    metal(0.73, 0.17, 172, 0.4, 0.18)
    air(0.72, 0.23, 0.15, 380, 3600, 0)
    servo(0.72, 0.25, 70, 260, 0.11, 0)
    metal(0.84, 0.26, 64, 0.42, 0.2)
    metal(0.86, 0.22, 128, 0.24, -0.2)

    // .91 release: global ramp leaves the convolved impact as a short spatial tail.
    air(.89,.085,.14,2400,280,.27)
    strike(at(.91),1,.32,.1,.65)
    master.gain.setValueAtTime(Math.max(0.0001, volume * 0.32), Math.max(now + .04, at(.91)))
    master.gain.exponentialRampToValueAtTime(0.0001, at(1))
  }
  function dispose() {
    if (disposed) return
    disposed = true
    timers.splice(0).forEach(timer => globalThis.clearTimeout(timer))
    nodes.splice(0).forEach(node => {
      try { node.disconnect() } catch (_) {}
      if (typeof node.stop === 'function') { try { node.stop() } catch (_) {} }
    })
    try { context.close().catch(() => {}) } catch (_) {}
  }
  // Never queue the score on a frozen clock. Unlocking joins the current scene.
  function ready() {
    if (disposed || pausedAt!==null || context.state !== 'running') return
    const elapsed = (clock() - started) / 1000
    if (elapsed >= duration - .05) return dispose()
    blocked = false
    try {
      if (!playCue) schedule(elapsed)
      if (pending && elapsed - pending.time < .25) playCue(pending.index)
      pending = undefined
    } catch { blocked = true; dispose() }
  }
  function resume() {
    if (context.state === 'running') return ready()
    blocked = true
    try { Promise.resolve(context.resume()).then(ready, () => {}) } catch {}
  }
  const used = new Set()
  function cue(index) {
    if (disposed || !Number.isInteger(index) || index < 0 || index > 2 || used.has(index)) return
    used.add(index)
    pending = { index, time: (clock() - started) / 1000 }
    resume()
  }
  function hold(){
    if(disposed||pausedAt!==null)return
    pausedAt=clock()
    try { context.suspend().catch(()=>{}) } catch {}
  }
  function unhold(){
    if(disposed||pausedAt===null)return
    started+=clock()-pausedAt;pausedAt=null
    // Queue resume even if the preceding suspend is still in flight.
    try { Promise.resolve(context.resume()).then(ready,()=>{blocked=true}) } catch {blocked=true}
  }
  timers.push(globalThis.setTimeout(dispose, (duration + (settings.interactive?30:0) + 1.2) * 1000))
  resume()
  return { dispose, cue, hold, unhold, blocked: () => blocked }
}

// src/core.js
const defaults = Object.freeze({
  mode:'always', duration:18, interactive:true, wallpaper:true, strength:.52, speed:.55, theme:'ice', quality:'ultra', density:1, glow:1,
  hud:true, reduced:false, sound:true, volume:0.38, callsign:'', welcome:''
});

function normalize(raw) {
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

function restoredPreferences(prior){
  const saved=prior && prior.interactive===undefined ? {...prior,duration:18} : prior;
  const prefs=normalize(saved);
  if(saved?.strength===.24 && !saved.centeredSky) prefs.strength=defaults.strength;
  return prefs;
}

function cinematicPreset(value) {
  const {mode,theme,callsign,welcome,reduced,interactive,wallpaper,strength,speed}=normalize(value);
  return {...defaults,mode,theme,callsign,welcome,reduced,interactive,wallpaper,strength,speed};
}

function localDay(now) {
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
}

function shouldPlay(mode, last, today) {
  return mode === 'always' || (mode === 'daily' && last !== today) || (mode === 'once' && !last);
}

function greeting(opts, t, hour) {
  if (opts.welcome.trim()) return opts.welcome.trim();
  const key = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  return t(key) + (opts.callsign.trim() || t('commander')) + t('punctuation');
}

const scenes = ['seed','converge','orbit','scan','online','release'];
function sceneAt(p) {
  return [0.09,0.31,0.52,0.72,0.91,Infinity].findIndex(end => p < end);
}

// Only the third cue holds film time. Ambient effects use wall time.
function gateClock(ms,enabled){
  const mark=.53*ms;
  let arrival=null, release=null;
  return (now,enter=false)=>{
    if(enabled && arrival===null && now>=mark)arrival=now;
    if(arrival===null)return {elapsed:now,waiting:false};
    const deadline=arrival+30000;
    if(release===null&&(enter||now>=deadline))release=Math.min(now,deadline);
    return {elapsed:mark+(release===null?0:Math.max(0,now-release)),waiting:release===null,
      remaining:Math.max(0,deadline-now),end:ms-mark+(release??deadline)};
  };
}
function play(canvas, options, t, finish) {
  const opts = normalize(options);
  opts.reduced ||= !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (opts.reduced) { opts.duration = 1.15; opts.sound = false; }
  const ms = opts.duration * 1000;
  let done = false, frame, timer, renderer, audio, flat = false;
  const panel=canvas.parentElement, action=panel.querySelector('.ae-action');
  let current=-1, completed=-1, lastPulse=-Infinity, start;
  const clock=gateClock(ms,opts.interactive&&!opts.reduced);
  let holding=false;
  function arm(end){
    clearTimeout(timer);
    timer=setTimeout(()=>close('complete'),Math.max(0,start+end-performance.now())+250);
  }
  function open(now){
    if(!holding||done)return;
    const state=clock(now-start,true);
    holding=false;completed=2;current=-1;lastPulse=now;
    action.hidden=true;panel.focus({preventScroll:true});arm(state.end);
    try{audio?.unhold?.();audio?.cue?.(2);}catch{}
  }
  function press(){
    const now=performance.now();
    if(done || current<0 || current===2 || activeGate((now-start)/ms,completed)!==current)return;
    completed=current; current=-1; lastPulse=now;
    action.hidden=true; panel.focus({preventScroll:true});
    try{audio?.cue?.(completed);}catch{}
  }
  function keydown(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||![' ','ArrowRight','Enter'].includes(e.key))return;
    if(e.target.closest?.('.ae-skip') && e.key!=='ArrowRight')return;
    e.preventDefault();e.stopPropagation();
    if(holding){if(e.key==='Enter'&&!e.repeat)open(performance.now());return;}
    if(!e.repeat && (gates[current]?.[2]===e.key || (e.target===action && e.key!=='ArrowRight')))press();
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
    arm(ms+(opts.interactive&&!opts.reduced?30000:0));
    const interval = opts.quality === 'low' ? 32 : 10;
    let last = -Infinity;
    function tick(now) {
      if (done) return;
      try {
        const real=Math.max(0,now-start), state=clock(real);
        if(state.waiting&&!holding){
          holding=true;panel.focus({preventScroll:true});arm(state.end);try{audio?.hold?.();}catch{}
        }else if(holding&&!state.waiting)open(now);
        const elapsed=state.elapsed;
        if (elapsed >= ms) return close('complete');
        if (now-last >= interval) {
          last = now;
          const p = opts.reduced ? .84 : elapsed/ms;
          const shot=renderer.draw(p);
          shot.time=real/1000;
          shot.pulse=Math.max(0,1-(now-lastPulse)/1150);
          shot.stage=completed;
          shot.since=(now-lastPulse)/1000;
          const next=holding?2:opts.interactive&&!opts.reduced?activeGate(p,completed):-1;
          if(next!==current){
            current=next; action.hidden=next<0;action.disabled=next===2;
            if(next>=0){
              const label=t(gates[next][3]);
              action.textContent=label;
              action.dataset.key=t(['keySpace','keyRight','keyEnter'][next]);
              action.setAttribute('aria-label',label+' · '+action.dataset.key);
              action.setAttribute('aria-keyshortcuts',['Space','ArrowRight','Enter'][next]);
            }
          }
          if(holding){
            action.dataset.key=t('keyEnter')+'  ·  '+Math.ceil(state.remaining/1000)+' s';
            action.style.setProperty('--left',state.remaining/300+'%');
          }else if(current>=0)action.style.setProperty('--left',100*(gates[current][1]-p)/(gates[current][1]-gates[current][0])+'%');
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

// src/plugin.js
// The client loader supplies React. Each activation gets its own settings and launch guard.
function createPlugin(React, css) {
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

    return createPlugin(require('react'),".ae-flight{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:none;margin:0;padding:0;background:#01040b;color:#bdeaff;pointer-events:auto;overflow:hidden;box-sizing:border-box;cursor:pointer;-webkit-app-region:no-drag;user-select:none;z-index:1220;color-scheme:dark}\n.ae-flight::backdrop{background:transparent}\n.ae-flight{isolation:isolate}\n.ae-flight canvas{display:block;width:100%;height:100%;pointer-events:none}\n.ae-flight canvas.ae-glass{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:1}\n.ae-flight{--ae-light:#a0e9ff;--ae-gold:#ffda93;cursor:default;outline:none}\n.ae-flight button{appearance:none;position:absolute;z-index:2;cursor:pointer;border:0;border-radius:0;background:transparent;box-shadow:none;color:var(--ae-light);text-shadow:0 2px 5px #000,0 0 13px #071b35;font:500 13px/1.4 Consolas,'Microsoft YaHei',sans-serif;letter-spacing:.18em;min-height:44px}\n.ae-flight button.ae-action[hidden]{display:none}\n.ae-flight button:focus-visible{outline:1px dashed var(--ae-light);outline-offset:3px}\n.ae-flight button:hover,.ae-flight button:focus-visible{color:white;text-shadow:0 0 12px var(--ae-gold),0 1px 4px black}\n.ae-flight .ae-skip{right:3%;bottom:max(1.6%,env(safe-area-inset-bottom));padding:0 12px}\n.ae-flight .ae-skip:before{content:'';display:inline-block;width:26px;height:7px;margin-right:12px;transform:skewX(-32deg);background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 6px);mask-image:linear-gradient(90deg,transparent,#000)}\n.ae-flight .ae-action{left:50%;bottom:max(8%,48px);transform:translateX(-50%);padding:5px 0 7px;display:grid;justify-items:center;gap:5px;width:max-content;max-width:92%;font:600 clamp(19px,2.45vh,32px)/1.3 'Songti SC','STSong','SimSun',Georgia,serif;letter-spacing:.32em;text-indent:.32em;color:#fff1cc;text-shadow:0 2px 5px black,0 0 17px #ffa33f88}\n.ae-flight .ae-action:disabled{opacity:1;cursor:default;pointer-events:none}\n.ae-flight .ae-action:before{content:attr(data-key);font:600 14px/1.3 Consolas,'Microsoft YaHei',sans-serif;letter-spacing:.22em;text-indent:.22em;color:var(--ae-light)}\n\n.ae-flight .ae-action:after{content:'';height:7px;width:min(68vw,440px);max-width:100%;background:linear-gradient(90deg,transparent,var(--ae-gold)) left center/calc(var(--left,100%) * .46) 1px no-repeat,linear-gradient(270deg,transparent,var(--ae-gold)) right center/calc(var(--left,100%) * .46) 1px no-repeat,radial-gradient(circle,var(--ae-gold) 2px,transparent 3px) center/8px 7px no-repeat,repeating-linear-gradient(90deg,#ffd98e66 0 1px,transparent 1px 8px) center/100% 3px no-repeat;mask-image:linear-gradient(90deg,transparent,#000 19% 81%,transparent)}\n.ae-flight[data-spectrum=solar]{--ae-light:#ffc987}\n.ae-flight[data-spectrum=violet]{--ae-light:#dcbcff}\n@media(max-height:480px){.ae-flight .ae-action{bottom:42px;gap:0;font-size:17px}.ae-flight .ae-skip{bottom:0}}\n@media(max-width:540px){.ae-flight .ae-skip{right:1%;bottom:0;font-size:12px}}\n.ae-wall{position:fixed;inset:0;width:100%;height:100%;pointer-events:none!important;user-select:none;mask-image:radial-gradient(circle at center,#0009, #000 32vmin);background:radial-gradient(ellipse at 50% 50%,#34146180,transparent 52%),radial-gradient(ellipse at left bottom,#1686a888,transparent 45%)}\n.ae-wall[data-spectrum=solar]{background:radial-gradient(ellipse at 50% 50%,#93371196,transparent 55%)}\n.ae-wall[data-spectrum=violet]{background:radial-gradient(ellipse at 50% 50%,#6619ae96,transparent 55%)}\n.ae-prefs{max-width:720px;display:flex;flex-direction:column;gap:12px;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;padding-bottom:16px}\n.ae-prefs h2{font-size:16px;line-height:24px;font-weight:500;margin:0}\n.ae-prefs p,.ae-prefs output{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px;margin:0}\n.ae-prefs .ae-box{display:grid;gap:14px;border:.5px solid var(--dsw-alias-settings-card-stroke);border-radius:14px;background:var(--dsw-alias-settings-card-fill);padding:14px}\n.ae-prefs .ae-actions,.ae-prefs label,.ae-prefs .ae-slider{display:flex;align-items:center;flex-wrap:wrap;gap:10px}\n.ae-prefs label{justify-content:space-between}\n.ae-prefs .ae-slider{font:12px monospace;flex-wrap:nowrap;max-width:100%}\n.ae-prefs input[type=range]{width:128px;max-width:55vw;cursor:pointer}\n.ae-prefs input[type=checkbox]{width:18px;height:18px;cursor:pointer}\n.ae-prefs button,.ae-prefs select,.ae-prefs input[type=text]{border:1px solid var(--dsw-alias-settings-card-stroke);border-radius:9px;padding:6px 11px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit;max-width:100%;min-width:0;box-sizing:border-box}\n.ae-prefs button,.ae-prefs select{cursor:pointer}\n.ae-prefs button:first-child{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}\n.ae-prefs button:hover{opacity:.8}\n.ae-prefs :focus-visible{outline:2px solid var(--dsw-alias-label-primary);outline-offset:2px}\n.ae-prefs input:disabled{opacity:.5}\n.ae-prefs .ae-warn{color:var(--dsw-alias-state-warn-label)}\n");
  }
});
