<template>
  <div class="loading-container">
    <div class="loading-content">
      <h2>Chargement en cours…</h2>
      <div class="loading-bar">
        <div class="loading-progress"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, authReady } from '../lib/firebase'
import { getSession } from '../lib/db'

const router = useRouter()

onMounted(async () => {
  // Ensure lottie-player web component is available
  const tagId = 'lottie-player-script'
  if (typeof window !== 'undefined' && !document.getElementById(tagId)) {
    const s = document.createElement('script')
    s.id = tagId
    s.src = 'https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js'
    s.async = true
    document.head.appendChild(s)
  }

  // 1) Vérifie la session locale Dexie (token + uid)
  const session = await getSession()
  if (session && session.uid && session.token) {
    router.replace('/app/home')
    return
  }
  // 2) Fallback éventuel sur l'état Auth (au cas où la session n'existe pas encore)
  try { await authReady } catch (_) {}
  const user = auth.currentUser
  router.replace(user ? '/app/home' : '/login')
})
</script>

<style scoped>
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--color-bg, #f8f9fa);
  padding: 1rem;
}

.loading-content {
  text-align: center;
  max-width: 300px;
  width: 100%;
}

.loading-content h2 {
  color: var(--color-text, #333);
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
}

.loading-bar {
  width: 100%;
  height: 4px;
  background-color: var(--color-border, #e9ecef);
  border-radius: 2px;
  overflow: hidden;
}

.loading-progress {
  height: 100%;
  width: 50%;
  background-color: var(--color-primary, #3b82f6);
  animation: loading 1.5s ease-in-out infinite;
}

@keyframes loading {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(200%);
  }
}
</style>
