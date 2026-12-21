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
export function infallPoint(w,h,r,angle,u){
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

export function createAstral(c, opts = {}) {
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
