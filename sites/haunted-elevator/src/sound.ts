// Every sound is made live with Web Audio. Nothing starts until the player switches sound on with a click.

export class Sfx {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private humGain: GainNode | null = null
  enabled = false

  /** Call from a click handler. */
  enable() {
    this.enabled = true
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return
      const ctx = new Ctor()
      const master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
      // The motor hum runs all the time at zero volume and swells while the car moves.
      const hum = ctx.createOscillator()
      hum.type = 'sawtooth'
      hum.frequency.value = 52
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 180
      const humGain = ctx.createGain()
      humGain.gain.value = 0
      hum.connect(lp).connect(humGain).connect(master)
      hum.start()
      this.ctx = ctx
      this.master = master
      this.humGain = humGain
    }
    void this.ctx?.resume()
  }

  disable() {
    this.enabled = false
    this.hum(false)
    void this.ctx?.suspend()
  }

  close() {
    void this.ctx?.close()
    this.ctx = null
    this.master = null
    this.humGain = null
  }

  private ready(): { ctx: AudioContext; out: GainNode } | null {
    if (!this.enabled || !this.ctx || !this.master) return null
    return { ctx: this.ctx, out: this.master }
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.2, slideTo?: number) {
    const r = this.ready()
    if (!r) return
    const t0 = r.ctx.currentTime + start
    const osc = r.ctx.createOscillator()
    const g = r.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(g).connect(r.out)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }

  private noise(dur: number, vol: number, freq: number) {
    const r = this.ready()
    if (!r) return
    const len = Math.floor(r.ctx.sampleRate * dur)
    const buf = r.ctx.createBuffer(1, len, r.ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = r.ctx.createBufferSource()
    src.buffer = buf
    const f = r.ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = freq
    const g = r.ctx.createGain()
    g.gain.value = vol
    src.connect(f).connect(g).connect(r.out)
    src.start()
  }

  hum(on: boolean) {
    if (!this.ctx || !this.humGain) return
    const t = this.ctx.currentTime
    this.humGain.gain.cancelScheduledValues(t)
    this.humGain.gain.setTargetAtTime(on && this.enabled ? 0.07 : 0, t, 0.15)
  }

  click() {
    this.tone(1400, 0, 0.04, 'square', 0.05)
  }
  ding() {
    this.tone(1318.5, 0, 0.9, 'sine', 0.18)
    this.tone(1046.5, 0.18, 1.1, 'sine', 0.16)
  }
  tick() {
    this.tone(220, 0, 0.05, 'triangle', 0.06)
  }
  thunk() {
    this.noise(0.18, 0.35, 400)
  }
  coin() {
    this.tone(880, 0, 0.12, 'triangle', 0.12)
    this.tone(1320, 0.08, 0.22, 'triangle', 0.12)
  }
  wail() {
    this.tone(720, 0, 1.4, 'sawtooth', 0.07, 180)
    this.tone(730, 0.05, 1.4, 'sine', 0.08, 170)
    this.noise(0.5, 0.25, 1200)
  }
  bell() {
    for (let i = 0; i < 6; i++) this.tone(1900 + (i % 2) * 120, i * 0.09, 0.08, 'square', 0.05)
  }
  chime() {
    ;[523.3, 659.3, 784, 1046.5].forEach((f, i) => this.tone(f, i * 0.14, 0.7, 'sine', 0.14))
  }
  gameOver() {
    ;[392, 311.1, 261.6, 196].forEach((f, i) => this.tone(f, i * 0.32, 0.9, 'triangle', 0.14))
  }
}
