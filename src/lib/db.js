import Dexie from 'dexie'

// DB IndexedDB via Dexie
// stores:
// - session: clé unique 'id' (toujours 'current'), { uid, token, createdAt }
const db = new Dexie('chronoflow')
db.version(1).stores({
  session: '&id, uid, token, createdAt'
})

export async function setSession({ uid, token }) {
  await db.session.put({ id: 'current', uid, token, createdAt: Date.now() })
}

export async function getSession() {
  return db.session.get('current')
}

export async function clearSession() {
  try { await db.session.delete('current') } catch (_) {}
}

export { db }
