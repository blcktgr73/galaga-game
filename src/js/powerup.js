import { COLORS, GAME_CONFIG } from './config.js'

const TYPES = ['fireRate', 'multiShot', 'piercing', 'shield', 'scoreX2', 'life']
const LABELS = { fireRate: 'F', multiShot: 'M', piercing: 'P', shield: 'S', scoreX2: '2x', life: '+1' }

export class PowerUp {
  constructor(x, y) {
    this.x = x; this.y = y
    this.type = TYPES[Math.floor(Math.random() * TYPES.length)]
    this.speed = 1.5
    this.size = 16
    this.active = true
    this.pulse = 0
  }

  update() {
    this.y += this.speed
    this.pulse += 0.1
    if (this.y > 740) this.active = false
  }

  draw(ctx) {
    const glow = Math.sin(this.pulse) * 4 + 4
    ctx.shadowBlur = glow; ctx.shadowColor = COLORS.powerup
    ctx.strokeStyle = COLORS.powerup; ctx.lineWidth = 2
    ctx.strokeRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size)
    ctx.shadowBlur = 0

    ctx.fillStyle = COLORS.powerup
    ctx.font = '10px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(LABELS[this.type], this.x, this.y + 4)
  }
}
