import { GAME_CONFIG, COLORS } from './config.js'
import { Bullet } from './bullet.js'

export class Player {
  constructor() {
    this.x = GAME_CONFIG.canvas.width / 2
    this.y = GAME_CONFIG.canvas.height - 60
    this.width = 30; this.height = 30
    this.speed = GAME_CONFIG.player.speed
    this.lives = 3
    this.score = 0
    this.fireRate = GAME_CONFIG.player.fireRate
    this.lastFire = 0
    this.invincible = false
    this.invincibleEnd = 0
    this.multiShot = false
    this.piercing = false
    this.shield = 0
    this.scoreMultiplier = 1
    this.powerupTimers = {}
    this.combo = 0
    this.lastKillTime = 0
  }

  update(input, now) {
    // Keyboard movement
    if (input.isLeft()) this.x -= this.speed
    if (input.isRight()) this.x += this.speed

    // Touch movement
    if (input.touch.active) {
      const targetX = input.touch.x
      const dx = targetX - this.x
      if (Math.abs(dx) > 2) this.x += Math.sign(dx) * Math.min(Math.abs(dx), this.speed * 1.5)
    }

    // Clamp
    this.x = Math.max(this.width / 2, Math.min(GAME_CONFIG.canvas.width - this.width / 2, this.x))

    // Invincibility
    if (this.invincible && now > this.invincibleEnd) this.invincible = false

    // Powerup timers
    for (const [key, end] of Object.entries(this.powerupTimers)) {
      if (now > end) {
        if (key === 'fireRate') this.fireRate = GAME_CONFIG.player.fireRate
        if (key === 'multiShot') this.multiShot = false
        if (key === 'piercing') this.piercing = false
        if (key === 'scoreX2') this.scoreMultiplier = 1
        delete this.powerupTimers[key]
      }
    }

    // Combo decay
    if (now - this.lastKillTime > GAME_CONFIG.combo.timeout) this.combo = 0
  }

  fire(now) {
    if (now - this.lastFire < this.fireRate) return []
    this.lastFire = now
    const bullets = [new Bullet(this.x, this.y - this.height / 2, 0, -8, true, this.piercing)]
    if (this.multiShot) {
      bullets.push(new Bullet(this.x - 10, this.y - this.height / 2, -1, -8, true, this.piercing))
      bullets.push(new Bullet(this.x + 10, this.y - this.height / 2, 1, -8, true, this.piercing))
    }
    return bullets
  }

  hit(now) {
    if (this.invincible) return false
    if (this.shield > 0) { this.shield--; return false }
    this.lives--
    this.invincible = true
    this.invincibleEnd = now + GAME_CONFIG.player.invincibleTime
    return this.lives <= 0
  }

  applyPowerup(type, now) {
    const dur = GAME_CONFIG.powerups.duration
    switch (type) {
      case 'fireRate': this.fireRate = GAME_CONFIG.player.fireRate * 0.5; this.powerupTimers.fireRate = now + dur; break
      case 'multiShot': this.multiShot = true; this.powerupTimers.multiShot = now + dur; break
      case 'piercing': this.piercing = true; this.powerupTimers.piercing = now + dur; break
      case 'shield': this.shield = 3; break
      case 'scoreX2': this.scoreMultiplier = 2; this.powerupTimers.scoreX2 = now + dur; break
      case 'life': this.lives = Math.min(this.lives + 1, GAME_CONFIG.player.maxLives); break
    }
  }

  addKill(score, now) {
    this.combo = Math.min(this.combo + 1, GAME_CONFIG.combo.maxMultiplier)
    this.lastKillTime = now
    const total = score * this.combo * this.scoreMultiplier
    this.score += total
    return total
  }

  draw(ctx, now) {
    if (this.invincible && Math.floor(now / 100) % 2 === 0) return

    ctx.save()
    ctx.translate(this.x, this.y)

    // Ship body
    ctx.fillStyle = COLORS.player
    ctx.shadowBlur = 8; ctx.shadowColor = COLORS.playerGlow
    ctx.beginPath()
    ctx.moveTo(0, -15); ctx.lineTo(-12, 12); ctx.lineTo(0, 6); ctx.lineTo(12, 12)
    ctx.closePath(); ctx.fill()
    ctx.shadowBlur = 0

    // Shield indicator
    if (this.shield > 0) {
      ctx.strokeStyle = COLORS.shield; ctx.lineWidth = 2; ctx.globalAlpha = 0.6
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke()
      ctx.globalAlpha = 1
    }

    ctx.restore()
  }
}
