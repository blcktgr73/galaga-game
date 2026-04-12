import { GAME_CONFIG, COLORS, STATES } from './config.js'

export class UIManager {
  constructor(ctx) { this.ctx = ctx; this.W = GAME_CONFIG.canvas.width; this.H = GAME_CONFIG.canvas.height }

  drawHUD(player, stage) {
    const c = this.ctx
    c.fillStyle = COLORS.hud; c.font = '16px monospace'; c.textAlign = 'left'
    c.fillText(`SCORE: ${player.score}`, 10, 30)
    if (player.combo > 1) { c.fillStyle = '#ffd700'; c.fillText(`x${player.combo}`, 10, 50) }

    c.fillStyle = COLORS.hud; c.textAlign = 'center'
    c.fillText(`STAGE ${stage}`, this.W / 2, 30)

    c.textAlign = 'right'
    for (let i = 0; i < player.lives; i++) {
      c.fillStyle = '#ff4444'; c.fillText('♥', this.W - 10 - i * 20, 30)
    }

    // Active powerups
    c.textAlign = 'left'; c.font = '12px monospace'
    let py = this.H - 20
    if (player.multiShot) { c.fillStyle = '#ffd700'; c.fillText('MULTI', 10, py); py -= 16 }
    if (player.piercing) { c.fillStyle = '#00e5ff'; c.fillText('PIERCE', 10, py); py -= 16 }
    if (player.shield > 0) { c.fillStyle = '#2196f3'; c.fillText(`SHIELD x${player.shield}`, 10, py); py -= 16 }
    if (player.scoreMultiplier > 1) { c.fillStyle = '#ff9800'; c.fillText('SCORE x2', 10, py) }
  }

  drawMenu() {
    const c = this.ctx
    this._overlay(0.85)
    c.fillStyle = '#00e5ff'; c.font = 'bold 40px monospace'; c.textAlign = 'center'
    c.fillText('GALAGA', this.W / 2, this.H / 2 - 80)
    c.fillStyle = '#fff'; c.font = '16px monospace'
    c.fillText('Press ENTER or TAP to Start', this.W / 2, this.H / 2)
    c.fillStyle = '#aaa'; c.font = '12px monospace'
    c.fillText('← → or A/D to Move', this.W / 2, this.H / 2 + 40)
    c.fillText('SPACE to Shoot', this.W / 2, this.H / 2 + 60)
    c.fillText('Mobile: Touch & Drag', this.W / 2, this.H / 2 + 80)
  }

  drawPause() {
    this._overlay(0.5)
    const c = this.ctx
    c.fillStyle = '#fff'; c.font = 'bold 30px monospace'; c.textAlign = 'center'
    c.fillText('PAUSED', this.W / 2, this.H / 2 - 20)
    c.font = '14px monospace'
    c.fillText('Press ESC or P to Resume', this.W / 2, this.H / 2 + 20)
  }

  drawGameOver(score, isHighScore) {
    this._overlay(0.8)
    const c = this.ctx
    c.fillStyle = '#ff4444'; c.font = 'bold 36px monospace'; c.textAlign = 'center'
    c.fillText('GAME OVER', this.W / 2, this.H / 2 - 60)
    c.fillStyle = '#fff'; c.font = '20px monospace'
    c.fillText(`Score: ${score}`, this.W / 2, this.H / 2 - 10)
    if (isHighScore) { c.fillStyle = '#ffd700'; c.fillText('NEW HIGH SCORE!', this.W / 2, this.H / 2 + 20) }
    c.fillStyle = '#aaa'; c.font = '14px monospace'
    c.fillText('Press R or TAP to Restart', this.W / 2, this.H / 2 + 60)
  }

  drawStageClear(stage, bonus) {
    this._overlay(0.6)
    const c = this.ctx
    c.fillStyle = '#4caf50'; c.font = 'bold 30px monospace'; c.textAlign = 'center'
    c.fillText(`STAGE ${stage} CLEAR!`, this.W / 2, this.H / 2 - 30)
    c.fillStyle = '#ffd700'; c.font = '18px monospace'
    c.fillText(`Bonus: +${bonus}`, this.W / 2, this.H / 2 + 10)
    c.fillStyle = '#aaa'; c.font = '14px monospace'
    c.fillText('Press ENTER or TAP to Continue', this.W / 2, this.H / 2 + 50)
  }

  drawGameComplete(score, isHighScore) {
    this._overlay(0.85)
    const c = this.ctx
    c.fillStyle = '#ffd700'; c.font = 'bold 40px monospace'; c.textAlign = 'center'
    c.fillText('CONGRATULATIONS!', this.W / 2, this.H / 2 - 80)
    c.fillStyle = '#4caf50'; c.font = 'bold 28px monospace'
    c.fillText('GAME COMPLETE', this.W / 2, this.H / 2 - 35)
    c.fillStyle = '#fff'; c.font = '20px monospace'
    c.fillText(`Final Score: ${score}`, this.W / 2, this.H / 2 + 10)
    if (isHighScore) { c.fillStyle = '#ffd700'; c.fillText('NEW HIGH SCORE!', this.W / 2, this.H / 2 + 40) }
    c.fillStyle = '#aaa'; c.font = '14px monospace'
    c.fillText('Press R or TAP to Play Again', this.W / 2, this.H / 2 + 80)
  }

  _overlay(alpha) {
    this.ctx.fillStyle = `rgba(0,0,0,${alpha})`
    this.ctx.fillRect(0, 0, this.W, this.H)
  }
}
