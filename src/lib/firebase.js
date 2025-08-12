// Firebase v9+ (modular) configuration for Vite
import { initializeApp, getApps } from 'firebase/app'
import { getAuth, connectAuthEmulator, setPersistence, inMemoryPersistence } from 'firebase/auth'
import {
  getFirestore,
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
  CACHE_SIZE_UNLIMITED,
} from 'firebase/firestore'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'
import { getStorage, connectStorageEmulator } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialize only once (HMR safe)
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)

export const auth = getAuth(app)
// Firestore v12+: config via initializeFirestore pour éviter le changement de settings après démarrage
let db
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      cacheSizeBytes: CACHE_SIZE_UNLIMITED,
      tabManager: persistentMultipleTabManager(),
    }),
  })
} catch (e) {
  console.warn('⚠️ Persistance multi-onglets indisponible, fallback mémoire:', e?.message || e)
  try {
    db = initializeFirestore(app, { localCache: memoryLocalCache() })
  } catch (e2) {
    console.warn('⚠️ initializeFirestore mémoire indisponible, fallback getFirestore()', e2?.message || e2)
    db = getFirestore(app)
  }
}
export { db }
export const rtdb = getDatabase(app)
export const storage = getStorage(app)
export default app

// Persistance Firestore configurée via initializeFirestore ci-dessus

// Auth sans stockage navigateur (pas de localStorage/sessionStorage)
// L'utilisateur devra se reconnecter après fermeture complète du navigateur.
export const authReady = setPersistence(auth, inMemoryPersistence)
  .catch((e) => {
    console.warn('⚠️ Échec configuration persistence inMemory:', e?.message || e)
  })

// Connexion conditionnelle aux émulateurs selon Vite env
if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true' || import.meta.env.VITE_USE_FIREBASE_EMULATOR === true) {
  connectAuthEmulator(auth, 'http://localhost:9099')
  connectFirestoreEmulator(db, 'localhost', 8080)
  connectDatabaseEmulator(rtdb, 'localhost', 9000)
  connectStorageEmulator(storage, 'localhost', 9199)
}
