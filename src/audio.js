// A short steel-on-steel transient. Inharmonic modes decay independently of
// the intro duration; the mechanism changes speed but its alloy stays the same.
export function strikeBuffer(rate, pitch, seed) {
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

export function createAudio(opts = {}) {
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
  timers.push(globalThis.setTimeout(dispose, (duration + 1.2) * 1000 + (settings.interactive ? maxWait : 0)))
  resume()
  return { dispose, cue, hold, unhold, blocked: () => blocked }
}
