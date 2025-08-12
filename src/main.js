import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// Configuration pour les éléments personnalisés comme lottie-player
if (app.config && app.config.compilerOptions) {
  const prev = app.config.compilerOptions.isCustomElement
  app.config.compilerOptions.isCustomElement = (tag) => {
    if (prev && prev(tag)) return true
    return tag === 'lottie-player'
  }
}

app.use(router)
app.mount('#app')
