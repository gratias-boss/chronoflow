// Squelette de chiffrement (Web Crypto)
// TODO: implémenter PBKDF2/deriveKey depuis email, AES-GCM encrypt/decrypt
export async function deriveKeyFromEmail(email) {
  // placeholder - à implémenter
  return crypto.getRandomValues(new Uint8Array(16))
}

export async function encryptData(data, key) {
  // placeholder - à implémenter
  return btoa(JSON.stringify(data))
}

export async function decryptData(blob, key) {
  // placeholder - à implémenter
  return JSON.parse(atob(blob))
}
