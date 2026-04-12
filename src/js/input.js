import { GAME_CONFIG } from './config.js'

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas
    this.keys = {}
    this.touch = { active: false, x: 0, y: 0 }
    this._touchStarted = false
    this.isMobile = 'ontouchstart' in window

    window.addEventListener('keydown', e => { this.keys[e.key] = true; e.preventDefault() })
    window.addEventListener('keyup', e => { this.keys[e.key] = false })

    canvas.addEventListener('touchstart', e => this._onTouchStart(e), { passive: false })
    canvas.addEventListener('touchmove', e => this._onTouchMove(e), { passive: false })
    canvas.addEventListener('touchend', () => { this.touch.active = false })
    canvas.addEventListener('touchcancel', () => { this.touch.active = false })
  }

  _getCanvasPos(touchEvent) {
    const rect = this.canvas.getBoundingClientRect()
    const scaleX = this.canvas.width / rect.width
    const scaleY = this.canvas.height / rect.height
    const t = touchEvent.touches[0]
    return { x: (t.clientX - rect.left) * scaleX, y: (t.clientY - rect.top) * scaleY }
  }

  _onTouchStart(e) {
    e.preventDefault()
    const pos = this._getCanvasPos(e)
    this.touch.active = true
    this._touchStarted = true
    this.touch.x = pos.x
    this.touch.y = pos.y
  }

  _onTouchMove(e) {
    e.preventDefault()
    if (!this.touch.active) return
    const pos = this._getCanvasPos(e)
    this.touch.x = pos.x
    this.touch.y = pos.y
  }

  isLeft() { return this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A'] }
  isRight() { return this.keys['ArrowRight'] || this.keys['d'] || this.keys['D'] }
  isFire() { return this.keys[' '] || this.touch.active }
  isPause() { return this.keys['Escape'] || this.keys['p'] || this.keys['P'] }
  isRestart() { return this.keys['r'] || this.keys['R'] }
  isEnter() { return this.keys['Enter'] || this.keys[' '] }

  consumeKey(key) { const v = this.keys[key]; this.keys[key] = false; return v }
  consumePause() { return this.consumeKey('Escape') || this.consumeKey('p') || this.consumeKey('P') }
  consumeEnter() { return this.consumeKey('Enter') }
  consumeTouch() { const v = this._touchStarted; this._touchStarted = false; return v }
}
