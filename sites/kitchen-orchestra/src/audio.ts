// Every kitchen sound, cooked live with the Web Audio API. No audio files were harmed.
// The AudioContext is only created inside unlock(), which the app calls from a click.
import { INSTRUMENTS, STEPS, type InstrumentId, type Pattern } from './kitchen'

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

export interface SequencerState {
  pattern: Pattern
  bpm: number
  swing: number // 0..60, percent of a 16th note that odd steps are delayed by
  muted: Set<InstrumentId>
}

export class KitchenEngine {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuf: AudioBuffer | null = null
  analyser: AnalyserNode | null = null

  private timer: number | null = null
  private uiTimeouts = new Set<number>()
  private nextTime = 0
  private step = 0

  get ready(): boolean {
    return this.ctx !== null
  }

  /** Call from a user gesture only. Safe to call many times. */
  unlock(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
      if (!Ctor) throw new Error('This browser cannot cook sound (no Web Audio).')
      const ctx = new Ctor()
      const comp = ctx.createDynamicsCompressor()
      comp.threshold.value = -14
      comp.ratio.value = 4
      const master = ctx.createGain()
      master.gain.value = 0.7
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      master.connect(comp)
      comp.connect(analyser)
      analyser.connect(ctx.destination)

      const len = ctx.sampleRate
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1

      this.ctx = ctx
      this.master = master
      this.analyser = analyser
      this.noiseBuf = buf
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  setVolume(v: number) {
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02)
  }

  /** Play one instrument now (for auditioning a pad or an appliance). */
  audition(id: InstrumentId) {
    const ctx = this.unlock()
    this.trigger(id, ctx.currentTime + 0.01)
  }

  start(getState: () => SequencerState, onStep: (step: number, hits: InstrumentId[]) => void) {
    const ctx = this.unlock()
    this.stop()
    this.step = 0
    this.nextTime = ctx.currentTime + 0.06
    const lookahead = 0.12
    const tick = () => {
      const c = this.ctx
      if (!c) return
      // After a background tab wakes up, skip ahead instead of firing a backlog of pots all at once.
      if (this.nextTime < c.currentTime - 0.05) this.nextTime = c.currentTime + 0.03
      while (this.nextTime < c.currentTime + lookahead) {
        const st = getState()
        const sixteenth = 60 / st.bpm / 4
        const swingDelay = this.step % 2 === 1 ? sixteenth * (st.swing / 100) * 0.66 : 0
        const when = this.nextTime + swingDelay
        const hits = INSTRUMENTS.filter((i) => st.pattern[i.id][this.step] && !st.muted.has(i.id)).map((i) => i.id)
        for (const id of hits) this.trigger(id, when)
        const step = this.step
        const delay = Math.max(0, (when - c.currentTime) * 1000)
        const t = window.setTimeout(() => {
          this.uiTimeouts.delete(t)
          onStep(step, hits)
        }, delay)
        this.uiTimeouts.add(t)
        this.nextTime += sixteenth
        this.step = (this.step + 1) % STEPS
      }
    }
    tick()
    this.timer = window.setInterval(tick, 25)
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    for (const t of this.uiTimeouts) window.clearTimeout(t)
    this.uiTimeouts.clear()
  }

  dispose() {
    this.stop()
    if (this.ctx) void this.ctx.close()
    this.ctx = null
    this.master = null
    this.analyser = null
  }

  // ---------------------------------------------------------------- recipes

  private trigger(id: InstrumentId, t: number) {
    switch (id) {
      case 'kettle': return this.kettle(t)
      case 'timer': return this.eggTimer(t)
      case 'cutlery': return this.cutlery(t)
      case 'pan': return this.sizzle(t)
      case 'pot': return this.potLid(t)
      case 'blender': return this.blender(t)
      case 'fridge': return this.fridge(t)
      case 'cupboard': return this.cupboard(t)
    }
  }

  private env(t: number, peak: number, attack: number, decay: number): GainNode {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
    g.connect(this.master!)
    return g
  }

  private osc(type: OscillatorType, freq: number, t: number, dur: number, out: AudioNode): OscillatorNode {
    const o = this.ctx!.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    o.connect(out)
    o.start(t)
    o.stop(t + dur + 0.05)
    return o
  }

  private noise(t: number, dur: number, out: AudioNode): AudioBufferSourceNode {
    const src = this.ctx!.createBufferSource()
    src.buffer = this.noiseBuf
    src.connect(out)
    src.start(t, Math.random() * 0.5)
    src.stop(t + dur + 0.05)
    return src
  }

  private filter(type: BiquadFilterType, freq: number, q: number, out: AudioNode): BiquadFilterNode {
    const f = this.ctx!.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    f.connect(out)
    return f
  }

  /** Steam whistle: a sine that climbs as it boils, with a wobble and a breath of steam. */
  private kettle(t: number) {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.06)
    g.gain.setValueAtTime(0.22, t + 0.32)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    g.connect(this.master!)
    const o = this.osc('sine', 1650, t, 0.5, g)
    o.frequency.exponentialRampToValueAtTime(2150, t + 0.35)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 7
    const depth = ctx.createGain()
    depth.gain.value = 35
    lfo.connect(depth)
    depth.connect(o.frequency)
    lfo.start(t)
    lfo.stop(t + 0.55)
    const steam = this.env(t, 0.05, 0.08, 0.4)
    this.noise(t, 0.5, this.filter('bandpass', 2400, 3, steam))
  }

  /** Egg timer bell: a bright ding with a couple of overtones. */
  private eggTimer(t: number) {
    const parts: [number, number, number][] = [[1318, 0.22, 1.1], [2636, 0.08, 0.6], [3954, 0.05, 0.35], [5270, 0.025, 0.2]]
    for (const [f, peak, decay] of parts) this.osc('sine', f, t, decay, this.env(t, peak, 0.004, decay))
  }

  /** Cutlery: tiny inharmonic clinks, nudged so no two forks agree. */
  private cutlery(t: number) {
    const base = 2900 + Math.random() * 500
    for (const r of [1, 1.47, 2.09, 2.71]) {
      const d = 0.06 + Math.random() * 0.1
      this.osc('sine', base * r, t, d, this.env(t, 0.06, 0.002, d))
    }
    this.noise(t, 0.02, this.filter('highpass', 7000, 0.7, this.env(t, 0.08, 0.001, 0.02)))
  }

  /** Frying pan: a short burst of very hot, very high noise. */
  private sizzle(t: number) {
    const g = this.env(t, 0.16, 0.002, 0.09)
    const hp = this.filter('highpass', 6500, 0.8, g)
    this.noise(t, 0.12, this.filter('peaking', 9000, 1.5, hp))
  }

  /** Pot lid: a metallic clang (inharmonic partials) on top of a crack of noise. */
  private potLid(t: number) {
    const base = 210
    for (const [r, peak, d] of [[1, 0.12, 0.5], [2.76, 0.07, 0.35], [5.4, 0.05, 0.25], [8.93, 0.03, 0.18]] as const) {
      this.osc('triangle', base * r, t, d, this.env(t, peak, 0.002, d))
    }
    this.noise(t, 0.2, this.filter('bandpass', 1800, 0.9, this.env(t, 0.35, 0.002, 0.16)))
  }

  /** Blender: two detuned buzzes through a wobbling filter. */
  private blender(t: number) {
    const ctx = this.ctx!
    const g = this.env(t, 0.16, 0.02, 0.26)
    const lp = this.filter('lowpass', 900, 6, g)
    this.osc('sawtooth', 98, t, 0.3, lp)
    this.osc('square', 101.5, t, 0.3, lp)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 16
    const depth = ctx.createGain()
    depth.gain.value = 600
    lfo.connect(depth)
    depth.connect(lp.frequency)
    lfo.start(t)
    lfo.stop(t + 0.35)
  }

  /** Fridge: a low, tired hum with a little electrical buzz on top. */
  private fridge(t: number) {
    const g = this.ctx!.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42)
    g.connect(this.master!)
    this.osc('sine', 55, t, 0.42, g)
    this.osc('triangle', 110, t, 0.42, this.env(t, 0.08, 0.03, 0.35))
    this.osc('sawtooth', 220, t, 0.3, this.filter('lowpass', 500, 1, this.env(t, 0.03, 0.03, 0.25)))
  }

  /** Cupboard door: a falling thump (the kick) with a woody knock. */
  private cupboard(t: number) {
    const g = this.env(t, 0.9, 0.003, 0.32)
    const o = this.osc('sine', 150, t, 0.35, g)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16)
    this.noise(t, 0.04, this.filter('bandpass', 900, 2, this.env(t, 0.25, 0.001, 0.04)))
  }
}
