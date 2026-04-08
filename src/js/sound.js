// Procedural sound generation using Web Audio API
export class SoundManager {
  constructor() {
    this.ctx = null
    this.enabled = true
  }

  init() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)()
  }

  ensure() {
    if (!this.ctx) this.init()
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }

  toggle() { this.enabled = !this.enabled; return this.enabled }

  _play(freq, type, duration, vol = 0.15) {
    if (!this.enabled || !this.ctx) return
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, this.ctx.currentTime)
    o.frequency.exponentialRampToValueAtTime(freq * 0.5, this.ctx.currentTime + duration)
    g.gain.setValueAtTime(vol, this.ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration)
    o.connect(g).connect(this.ctx.destination)
    o.start(); o.stop(this.ctx.currentTime + duration)
  }

  shoot() { this._play(880, 'square', 0.08, 0.08) }
  explosion() { this._play(150, 'sawtooth', 0.3, 0.12) }
  powerup() { this._play(523, 'sine', 0.15, 0.1); setTimeout(() => this._play(784, 'sine', 0.15, 0.1), 100) }
  hit() { this._play(200, 'triangle', 0.1, 0.1) }
  bossWarning() { this._play(100, 'sawtooth', 0.5, 0.15); setTimeout(() => this._play(100, 'sawtooth', 0.5, 0.15), 600) }
  menuSelect() { this._play(660, 'sine', 0.08, 0.08) }
  gameOver() { this._play(300, 'sawtooth', 0.5, 0.15); setTimeout(() => this._play(200, 'sawtooth', 0.7, 0.12), 400) }
  stageClear() { this._play(523, 'sine', 0.15, 0.1); setTimeout(() => this._play(659, 'sine', 0.15, 0.1), 150); setTimeout(() => this._play(784, 'sine', 0.3, 0.12), 300) }
}
