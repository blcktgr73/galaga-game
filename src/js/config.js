export const GAME_CONFIG = {
  canvas: { width: 480, height: 720 },
  player: { speed: 5, fireRate: 300, maxLives: 5, invincibleTime: 2000 },
  enemies: {
    grunt:   { hp: 1, speed: 2, score: 100 },
    rusher:  { hp: 1, speed: 8, score: 150 },
    shooter: { hp: 2, speed: 1, score: 200, fireRate: 2000 },
    zigzag:  { hp: 1, speed: 3, score: 250, amplitude: 60, frequency: 0.03 },
    heavy:   { hp: 5, speed: 0.5, score: 500, fireRate: 3000 },
    boss:    { hp: 50, speed: 1, score: 5000 },
  },
  powerups: { duration: 30000, spawnRate: 0.1 },
  combo: { maxMultiplier: 5, timeout: 2000 },
  stages: { total: 10, bossEvery: 5 },
  touch: { hitRadius: 60, offsetY: -45 },
}

export const COLORS = {
  bg: '#0a0a2e',
  player: '#00e5ff',
  playerGlow: '#00b8d4',
  bullet: '#ffeb3b',
  enemyBullet: '#ff5252',
  grunt: '#8bc34a',
  rusher: '#ff9800',
  shooter: '#e91e63',
  zigzag: '#9c27b0',
  heavy: '#607d8b',
  boss: '#f44336',
  powerup: '#ffd700',
  text: '#ffffff',
  hud: '#ffffffcc',
  shield: '#2196f3',
}

export const STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  STAGE_CLEAR: 'STAGE_CLEAR',
  GAME_COMPLETE: 'GAME_COMPLETE',
}
