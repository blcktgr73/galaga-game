import { Game } from './game.js'
import { GAME_CONFIG } from './config.js'

const canvas = document.getElementById('gameCanvas')
canvas.width = GAME_CONFIG.canvas.width
canvas.height = GAME_CONFIG.canvas.height

// Responsive resize
function resize() {
  const aspect = canvas.width / canvas.height
  let w = window.innerWidth, h = window.innerHeight
  if (w / h > aspect) w = h * aspect
  else h = w / aspect
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
}
window.addEventListener('resize', resize)
resize()

const game = new Game(canvas)
game.start()
