export class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y; this.color = color
    const angle = Math.random() * Math.PI * 2
    const speed = Math.random() * 4 + 1
    this.vx = Math.cos(angle) * speed
    this.vy = Math.sin(angle) * speed
    this.life = 1
    this.decay = Math.random() * 0.03 + 0.02
    this.size = Math.random() * 3 + 1
  }
  update() { this.x += this.vx; this.y += this.vy; this.life -= this.decay; this.vy += 0.05 }
  draw(ctx) {
    ctx.globalAlpha = this.life
    ctx.fillStyle = this.color
    ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size)
    ctx.globalAlpha = 1
  }
}

export class ParticleSystem {
  constructor() { this.particles = [] }

  emit(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) this.particles.push(new Particle(x, y, color))
  }

  update() {
    this.particles = this.particles.filter(p => { p.update(); return p.life > 0 })
  }

  draw(ctx) { this.particles.forEach(p => p.draw(ctx)) }
}
