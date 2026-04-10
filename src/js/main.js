import { Game } from './game.js'
import { GAME_CONFIG } from './config.js'
import { auth } from './firebase-init.js'
import { onAuthStateChanged } from 'firebase/auth'
import { getCurrentUser, getIsAdmin, loginWithGoogle, logout } from './auth.js'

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

// Auth UI elements
const authOverlay = document.getElementById('auth-overlay')
const topBar = document.getElementById('top-bar')
const loginBtn = document.getElementById('login-btn')
const logoutBtn = document.getElementById('logout-btn')
const adminBtn = document.getElementById('admin-btn')

loginBtn.addEventListener('click', loginWithGoogle)
logoutBtn.addEventListener('click', async () => {
  await logout()
})
adminBtn.addEventListener('click', () => { location.href = '/admin.html' })

function showLoggedIn(user) {
  authOverlay.style.display = 'none'
  topBar.style.display = 'flex'
  document.getElementById('user-avatar').src = user.photoURL || ''
  document.getElementById('user-name').textContent = user.displayName || user.email
  if (getIsAdmin()) {
    adminBtn.classList.remove('hidden')
  } else {
    adminBtn.classList.add('hidden')
  }
}

function showLoggedOut() {
  authOverlay.style.display = 'flex'
  topBar.style.display = 'none'
  adminBtn.classList.add('hidden')
}

// Listen to auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    showLoggedIn(user)
  } else {
    showLoggedOut()
  }
})

const game = new Game(canvas)
game.start()
