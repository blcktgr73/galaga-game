import { GAME_CONFIG, COLORS, STATES } from './config.js'
import { InputManager } from './input.js'
import { SoundManager } from './sound.js'
import { ParticleSystem } from './particles.js'
import { Player } from './player.js'
import { Grunt, Rusher, Shooter, Zigzag, Heavy, Boss } from './enemies.js'
import { PowerUp } from './powerup.js'
import { UIManager } from './ui.js'
import { checkCollision } from './collision.js'

export class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.input = new InputManager(canvas)
    this.sound = new SoundManager()
    this.particles = new ParticleSystem()
    this.ui = new UIManager(this.ctx)

    this.state = STATES.MENU
    this.player = new Player()
    this.enemies = []
    this.bullets = []
    this.powerups = []
    this.stars = this._createStars()
    this.stage = 1
    this.wave = 0
    this.waveTimer = 0
    this.wavesPerStage = 3
    this.enemiesInWave = 0
    this.stageBonus = 0
    this.damageTaken = false
    this.screenShake = 0
    this.highScore = parseInt(localStorage.getItem('galaga_highscore') || '0')
  }

  start() {
    const loop = (ts) => { this.update(ts); this.draw(); requestAnimationFrame(loop) }
    requestAnimationFrame(loop)
  }

  update(now) {
    // Stars always scroll
    this.stars.forEach(s => { s.y += s.speed; if (s.y > GAME_CONFIG.canvas.height) { s.y = 0; s.x = Math.random() * GAME_CONFIG.canvas.width } })

    switch (this.state) {
      case STATES.MENU:
        if (this.input.consumeEnter() || this.input.touch.active) {
          this.sound.ensure()
          this.sound.menuSelect()
          this._startGame()
        }
        break

      case STATES.PLAYING:
        if (this.input.consumePause()) { this.state = STATES.PAUSED; return }
        this._updatePlaying(now)
        break

      case STATES.PAUSED:
        if (this.input.consumePause()) this.state = STATES.PLAYING
        break

      case STATES.GAME_OVER:
        if (this.input.consumeKey('r') || this.input.consumeKey('R') || this.input.consumeEnter() || this.input.consumeTouch()) {
          this._startGame()
        }
        break

      case STATES.GAME_COMPLETE:
        if (this.input.consumeKey('r') || this.input.consumeKey('R') || this.input.consumeEnter() || this.input.consumeTouch()) {
          this._startGame()
        }
        break

      case STATES.STAGE_CLEAR:
        if (this.input.consumeEnter() || this.input.consumeTouch()) {
          this.stage++
          if (this.stage > GAME_CONFIG.stages.total) {
            this._saveHighScore()
            this.state = STATES.GAME_COMPLETE
          } else {
            this._startStage()
            this.state = STATES.PLAYING
          }
        }
        break
    }
  }

  _updatePlaying(now) {
    this.player.update(this.input, now)

    // Fire
    if (this.input.isFire()) {
      const newBullets = this.player.fire(now)
      if (newBullets.length) { this.sound.shoot(); this.bullets.push(...newBullets) }
    }

    // Enemies
    this.enemies.forEach(e => {
      e.update()
      const newBullets = e.fire(this.player.x, this.player.y, now)
      this.bullets.push(...newBullets)
    })

    // Bullets
    this.bullets.forEach(b => b.update())

    // Powerups
    this.powerups.forEach(p => p.update())

    // Particles
    this.particles.update()
    if (this.screenShake > 0) this.screenShake--

    // Collisions
    this._checkCollisions(now)

    // Remove inactive
    this.enemies = this.enemies.filter(e => e.active)
    this.bullets = this.bullets.filter(b => b.active)
    this.powerups = this.powerups.filter(p => p.active)

    // Wave spawning
    this._updateWaves(now)
  }

  _checkCollisions(now) {
    // Player bullets vs enemies
    for (const b of this.bullets) {
      if (!b.isPlayer || !b.active) continue
      for (const e of this.enemies) {
        if (!e.active) continue
        if (checkCollision(b, e)) {
          if (!b.piercing) b.active = false
          if (e.hit()) {
            const scored = this.player.addKill(e.score, now)
            this.particles.emit(e.x, e.y, COLORS[e.type] || '#fff', 20)
            this.sound.explosion()
            // Powerup drop
            if (Math.random() < GAME_CONFIG.powerups.spawnRate) {
              this.powerups.push(new PowerUp(e.x, e.y))
            }
          } else {
            this.sound.hit()
            this.particles.emit(b.x, b.y, '#fff', 5)
          }
        }
      }
    }

    // Enemy bullets vs player
    for (const b of this.bullets) {
      if (b.isPlayer || !b.active) continue
      if (checkCollision(b, this.player)) {
        b.active = false
        if (this.player.hit(now)) {
          this.sound.gameOver()
          this._saveHighScore()
          this.state = STATES.GAME_OVER
          return
        }
        this.sound.hit()
        this.screenShake = 10
        this.damageTaken = true
      }
    }

    // Enemies vs player
    for (const e of this.enemies) {
      if (!e.active) continue
      if (checkCollision(e, this.player)) {
        e.active = false
        this.particles.emit(e.x, e.y, COLORS[e.type] || '#fff', 20)
        if (this.player.hit(now)) {
          this.sound.gameOver()
          this._saveHighScore()
          this.state = STATES.GAME_OVER
          return
        }
        this.sound.hit()
        this.screenShake = 15
        this.damageTaken = true
      }
    }

    // Powerups vs player
    for (const p of this.powerups) {
      if (!p.active) continue
      if (Math.abs(p.x - this.player.x) < 20 && Math.abs(p.y - this.player.y) < 20) {
        p.active = false
        this.player.applyPowerup(p.type, now)
        this.sound.powerup()
      }
    }
  }

  _updateWaves(now) {
    if (this.enemies.length > 0) return // Wait for wave clear
    if (now - this.waveTimer < 1500) return // Delay between waves

    this.wave++
    this.waveTimer = now

    const isBossStage = this.stage % GAME_CONFIG.stages.bossEvery === 0

    if (isBossStage && this.wave > this.wavesPerStage) {
      // Boss wave
      if (this.wave === this.wavesPerStage + 1) {
        this.sound.bossWarning()
        this.enemies.push(new Boss(GAME_CONFIG.canvas.width / 2, -40))
      } else {
        // Boss defeated → stage clear
        this.stageBonus = this.damageTaken ? 0 : 1000
        this.player.score += this.stageBonus
        this.sound.stageClear()
        this.state = STATES.STAGE_CLEAR
        return
      }
    } else if (this.wave > this.wavesPerStage) {
      // Stage clear
      this.stageBonus = this.damageTaken ? 0 : 1000
      this.player.score += this.stageBonus
      this.sound.stageClear()
      this.state = STATES.STAGE_CLEAR
      return
    } else {
      this._spawnWave()
    }
  }

  _spawnWave() {
    const diff = this.stage
    const count = 3 + Math.floor(diff * 1.5)
    const types = this._getAvailableEnemyTypes()

    for (let i = 0; i < count; i++) {
      const Type = types[Math.floor(Math.random() * types.length)]
      const x = 40 + Math.random() * (GAME_CONFIG.canvas.width - 80)
      const y = -20 - Math.random() * 200
      this.enemies.push(new Type(x, y))
    }
  }

  _getAvailableEnemyTypes() {
    const types = [Grunt]
    if (this.stage >= 2) types.push(Rusher)
    if (this.stage >= 3) types.push(Shooter)
    if (this.stage >= 4) types.push(Zigzag)
    if (this.stage >= 6) types.push(Heavy)
    return types
  }

  _startGame() {
    this.player = new Player()
    this.enemies = []; this.bullets = []; this.powerups = []
    this.stage = 1
    this.state = STATES.PLAYING
    this._startStage()
  }

  _startStage() {
    this.wave = 0; this.waveTimer = 0
    this.wavesPerStage = 3 + Math.floor(this.stage / 2)
    this.damageTaken = false
    this.enemies = []; this.bullets = []; this.powerups = []
  }

  _saveHighScore() {
    if (this.player.score > this.highScore) {
      this.highScore = this.player.score
      localStorage.setItem('galaga_highscore', this.highScore.toString())
    }
  }

  _createStars() {
    return Array.from({ length: 80 }, () => ({
      x: Math.random() * GAME_CONFIG.canvas.width,
      y: Math.random() * GAME_CONFIG.canvas.height,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.7 + 0.3,
    }))
  }

  draw() {
    const c = this.ctx
    const W = GAME_CONFIG.canvas.width, H = GAME_CONFIG.canvas.height

    // Screen shake
    c.save()
    if (this.screenShake > 0) {
      c.translate(Math.random() * this.screenShake - this.screenShake / 2, Math.random() * this.screenShake - this.screenShake / 2)
    }

    // Background
    c.fillStyle = COLORS.bg; c.fillRect(0, 0, W, H)

    // Stars
    this.stars.forEach(s => {
      c.fillStyle = `rgba(255,255,255,${s.alpha})`
      c.fillRect(s.x, s.y, s.size, s.size)
    })

    if (this.state === STATES.MENU) {
      this.ui.drawMenu()
      c.restore()
      return
    }

    // Game objects
    this.powerups.forEach(p => p.draw(c))
    this.enemies.forEach(e => e.draw(c))
    this.bullets.forEach(b => b.draw(c))
    this.player.draw(c, performance.now())
    this.particles.draw(c)

    // HUD
    this.ui.drawHUD(this.player, this.stage)

    // Overlays
    if (this.state === STATES.PAUSED) this.ui.drawPause()
    if (this.state === STATES.GAME_OVER) this.ui.drawGameOver(this.player.score, this.player.score >= this.highScore)
    if (this.state === STATES.GAME_COMPLETE) this.ui.drawGameComplete(this.player.score, this.player.score >= this.highScore)
    if (this.state === STATES.STAGE_CLEAR) this.ui.drawStageClear(this.stage, this.stageBonus)

    c.restore()
  }
}
