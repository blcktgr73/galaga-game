import { auth, db } from './firebase-init.js'
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { doc, setDoc, getDoc, collection, query, orderBy, limit, getDocs, serverTimestamp } from 'firebase/firestore'

const ADMIN_EMAILS = ['blcktgr73@gmail.com']

let currentUser = null
let isAdmin = false
let authReadyResolve
export const authReady = new Promise(resolve => { authReadyResolve = resolve })

export function getCurrentUser() { return currentUser }
export function getIsAdmin() { return isAdmin }

onAuthStateChanged(auth, async (user) => {
  currentUser = user
  if (user) {
    isAdmin = ADMIN_EMAILS.includes(user.email)
    await logUserVisit(user)
  } else {
    isAdmin = false
  }
  authReadyResolve()
})

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider()
  try {
    await signInWithPopup(auth, provider)
  } catch (err) {
    console.error('Login failed:', err)
  }
}

export async function logout() {
  try {
    await signOut(auth)
    currentUser = null
    isAdmin = false
  } catch (err) {
    console.error('Logout failed:', err)
  }
}

async function logUserVisit(user) {
  try {
    const userRef = doc(db, 'users', user.uid)
    await setDoc(userRef, {
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      lastVisit: serverTimestamp(),
    }, { merge: true })

    const logRef = doc(collection(db, 'users', user.uid, 'visits'))
    await setDoc(logRef, {
      timestamp: serverTimestamp(),
      userAgent: navigator.userAgent,
    })
  } catch (err) {
    console.error('Failed to log visit:', err)
  }
}

export async function getAdminUserList() {
  if (!isAdmin) return []

  try {
    const usersRef = collection(db, 'users')
    const q = query(usersRef, orderBy('lastVisit', 'desc'), limit(100))
    const snapshot = await getDocs(q)

    const users = []
    for (const docSnap of snapshot.docs) {
      const data = docSnap.data()

      // Get visit count
      const visitsRef = collection(db, 'users', docSnap.id, 'visits')
      const visitsSnap = await getDocs(visitsRef)

      users.push({
        uid: docSnap.id,
        email: data.email || '',
        displayName: data.displayName || '',
        photoURL: data.photoURL || '',
        lastVisit: data.lastVisit?.toDate?.() || null,
        visitCount: visitsSnap.size,
      })
    }
    return users
  } catch (err) {
    console.error('Failed to get user list:', err)
    return []
  }
}
