import { GAME_CONFIG, COLORS } from './config.js'
import { Bullet } from './bullet.js'

class Enemy {
  constructor(x, y, cfg, type) {
    this.x = x; this.y = y; this.type = type
    this.hp = cfg.hp; this.maxHp = cfg.hp
    this.speed = cfg.speed; this.score = cfg.score
    this.fireRate = cfg.fireRate || 0
    this.lastFire = 0
    this.width = 24; this.height = 24
    this.active = true; this.time = 0
  }
  update() { this.time++; this.y += this.speed; if (this.y > 740) this.active = false }
  fire(playerX, playerY, now) { return [] }
  hit(dmg = 1) { this.hp -= dmg; if (this.hp <= 0) this.active = false; return this.hp <= 0 }

  draw(ctx) {
    ctx.fillStyle = this._color()
    ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height)
    if (this.maxHp > 2) this._drawHpBar(ctx)
  }

  _color() { return COLORS[this.type] || '#fff' }

  _drawHpBar(ctx) {
    const w = this.width; const h = 3
    const x = this.x - w / 2; const y = this.y - this.height / 2 - 6
    ctx.fillStyle = '#333'; ctx.fillRect(x, y, w, h)
    ctx.fillStyle = '#4caf50'; ctx.fillRect(x, y, w * (this.hp / this.maxHp), h)
  }
}

export class Grunt extends Enemy {
  constructor(x, y) { super(x, y, GAME_CONFIG.enemies.grunt, 'grunt') }
  draw(ctx) {
    ctx.fillStyle = COLORS.grunt
    ctx.beginPath(); ctx.moveTo(this.x, this.y + 12); ctx.lineTo(this.x - 12, this.y - 8); ctx.lineTo(this.x + 12, this.y - 8); ctx.closePath(); ctx.fill()
  }
}

export class Rusher extends Enemy {
  constructor(x, y) { super(x, y, GAME_CONFIG.enemies.rusher, 'rusher') }
  draw(ctx) {
    ctx.fillStyle = COLORS.rusher
    ctx.beginPath(); ctx.moveTo(this.x, this.y + 14); ctx.lineTo(this.x - 8, this.y - 10); ctx.lineTo(this.x + 8, this.y - 10); ctx.closePath(); ctx.fill()
  }
}

export class Shooter extends Enemy {
  constructor(x, y) { super(x, y, GAME_CONFIG.enemies.shooter, 'shooter') }
  fire(px, py, now) {
    if (!this.fireRate || now - this.lastFire < this.fireRate) return []
    this.lastFire = now
    const dx = px - this.x, dy = py - this.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1
    return [new Bullet(this.x, this.y, (dx / dist) * 3, (dy / dist) * 3, false)]
  }
  draw(ctx) {
    ctx.fillStyle = COLORS.shooter
    ctx.fillRect(this.x - 12, this.y - 10, 24, 20)
    ctx.fillStyle = '#fff'; ctx.fillRect(this.x - 3, this.y + 8, 6, 6)
  }
}

export class Zigzag extends Enemy {
  constructor(x, y) {
    super(x, y, GAME_CONFIG.enemies.zigzag, 'zigzag')
    this.startX = x
    this.amp = GAME_CONFIG.enemies.zigzag.amplitude
    this.freq = GAME_CONFIG.enemies.zigzag.frequency
  }
  update() { this.time++; this.y += this.speed; this.x = this.startX + Math.sin(this.time * this.freq) * this.amp; if (this.y > 740) this.active = false }
  draw(ctx) {
    ctx.fillStyle = COLORS.zigzag
    ctx.beginPath(); ctx.arc(this.x, this.y, 12, 0, Math.PI * 2); ctx.fill()
  }
}

export class Heavy extends Enemy {
  constructor(x, y) { super(x, y, GAME_CONFIG.enemies.heavy, 'heavy'); this.width = 32; this.height = 32 }
  fire(px, py, now) {
    if (now - this.lastFire < this.fireRate) return []
    this.lastFire = now
    return [-0.3, 0, 0.3].map(a => new Bullet(this.x, this.y + 16, Math.sin(a) * 2, 3, false))
  }
  draw(ctx) {
    ctx.fillStyle = COLORS.heavy
    ctx.fillRect(this.x - 16, this.y - 16, 32, 32)
    ctx.strokeStyle = '#aaa'; ctx.lineWidth = 2; ctx.strokeRect(this.x - 16, this.y - 16, 32, 32)
    this._drawHpBar(ctx)
  }
}

export class Boss extends Enemy {
  constructor(x, y) {
    super(x, y, GAME_CONFIG.enemies.boss, 'boss')
    this.width = 60; this.height = 40
    this.dir = 1; this.phase = 1
    this.laserActive = false; this.laserStart = 0
  }

  update() {
    this.time++
    // Move left-right at top
    this.x += this.speed * this.dir
    if (this.x > 420) this.dir = -1
    if (this.x < 60) this.dir = 1
    // Move to position
    if (this.y < 80) this.y += 1

    // Phase based on HP
    const hpPct = this.hp / this.maxHp
    if (hpPct <= 0.3) this.phase = 3
    else if (hpPct <= 0.6) this.phase = 2
    else this.phase = 1
  }

  fire(px, py, now) {
    if (now - this.lastFire < (this.phase === 1 ? 2000 : 1500)) return []
    this.lastFire = now

    if (this.phase === 1) {
      // 5-way spread
      return [-0.5, -0.25, 0, 0.25, 0.5].map(a => new Bullet(this.x, this.y + 20, Math.sin(a) * 3, 3, false))
    } else if (this.phase === 2) {
      // Circular
      const bullets = []
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 / 8) * i + this.time * 0.02
        bullets.push(new Bullet(this.x, this.y, Math.cos(a) * 2.5, Math.sin(a) * 2.5, false))
      }
      return bullets
    } else {
      // Aimed laser burst
      const dx = px - this.x, dy = py - this.y
      const dist = Math.sqrt(dx * dx + dy * dy) || 1
      const bullets = []
      for (let i = -2; i <= 2; i++) {
        bullets.push(new Bullet(this.x + i * 8, this.y + 20, (dx / dist) * 4, (dy / dist) * 4, false))
      }
      return bullets
    }
  }

  draw(ctx) {
    // Body
    ctx.fillStyle = COLORS.boss
    ctx.shadowBlur = 10; ctx.shadowColor = COLORS.boss
    ctx.fillRect(this.x - 30, this.y - 20, 60, 40)
    ctx.shadowBlur = 0

    // Wings
    ctx.fillStyle = '#c62828'
    ctx.fillRect(this.x - 40, this.y - 10, 15, 25)
    ctx.fillRect(this.x + 25, this.y - 10, 15, 25)

    // HP bar (full width)
    const bw = 200
    ctx.fillStyle = '#333'; ctx.fillRect(GAME_CONFIG.canvas.width / 2 - bw / 2, 10, bw, 8)
    ctx.fillStyle = this.phase === 3 ? '#f44336' : this.phase === 2 ? '#ff9800' : '#4caf50'
    ctx.fillRect(GAME_CONFIG.canvas.width / 2 - bw / 2, 10, bw * (this.hp / this.maxHp), 8)
  }
}
