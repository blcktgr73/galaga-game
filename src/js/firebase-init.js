import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBUYOArlxX50F9_cwWhQFXivStNfgHhIlo",
  authDomain: "galaga-game-demo.firebaseapp.com",
  projectId: "galaga-game-demo",
  storageBucket: "galaga-game-demo.firebasestorage.app",
  messagingSenderId: "556024000568",
  appId: "1:556024000568:web:7b7f329007961de28536cd",
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
