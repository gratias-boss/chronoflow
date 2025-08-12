import { ref, onUnmounted } from 'vue'
import { auth } from '../lib/firebase'
import { setSession, clearSession } from '../lib/db'
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth'

const currentUser = ref(null)
let unsubscribe = null

// Abonnement global unique
function ensureSubscribed() {
  if (!unsubscribe) {
    unsubscribe = onAuthStateChanged(auth, (u) => {
      currentUser.value = u || null
    })
  }
}

export function useAuth() {
  ensureSubscribed()

  // Nettoyage si un composant souhaite se désabonner en unmount
  onUnmounted(() => {
    // On garde l'abonnement global pour l'app; ne rien faire ici
  })

  const provider = new GoogleAuthProvider()

  async function signInWithGoogle() {
    const cred = await signInWithPopup(auth, provider)
    const user = cred.user
    // Récupérer un token court terme (idToken) et stocker avec l'uid
    const token = await user.getIdToken()
    await setSession({ uid: user.uid, token })
  }

  async function signOut() {
    await fbSignOut(auth)
    await clearSession()
  }

  return { currentUser, signInWithGoogle, signOut }
}
