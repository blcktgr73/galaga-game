import { COLORS } from './config.js'

export class Bullet {
  constructor(x, y, vx, vy, isPlayer, piercing = false) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy
    this.isPlayer = isPlayer
    this.piercing = piercing
    this.width = isPlayer ? 4 : 6
    this.height = isPlayer ? 12 : 8
    this.active = true
  }

  update() {
    this.x += this.vx; this.y += this.vy
    if (this.y < -20 || this.y > 740 || this.x < -20 || this.x > 500) this.active = false
  }

  draw(ctx) {
    ctx.fillStyle = this.isPlayer ? COLORS.bullet : COLORS.enemyBullet
    if (this.isPlayer) {
      ctx.shadowBlur = 6; ctx.shadowColor = COLORS.bullet
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height)
      ctx.shadowBlur = 0
    } else {
      ctx.beginPath()
      ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
