<template>
  <main class="login-container">
    <!-- Arrière-plan dégradé -->
    <div class="login-bg"></div>
    
    <!-- Animation Lottie du panier -->
    <div class="lottie-bg">
      <div class="lottie-bg-inner">
        <Vue3LottieComponent :animation-data="shoppingCart" :height="400" :width="400" />
      </div>
    </div>
    
    <!-- Formes décoratives -->
    <div class="decorative-shapes">
      <div class="shape-1"></div>
      <div class="shape-2"></div>
    </div>
    
    <section class="login-content">
      <!-- Côté gauche : Présentation de l'application -->
      <div class="login-presentation">
        <div>
          <div class="brand-header">
            <span class="brand-name">ChronoFlow</span>
          </div>
          <h1 class="login-title">
            Gérez votre temps et votre argent <span class="brand-accent">intelligemment</span>
          </h1>
          
          <p class="login-subtitle">
            ChronoFlow est bien plus qu'une application - c'est votre partenaire pour une meilleure organisation personnelle et professionnelle.
          </p>
          
          <div class="feature-list">
            <div v-for="(feature, index) in features" :key="index" class="feature-item">
              <div class="feature-icon">
                <div class="feature-icon-inner">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <p class="feature-text">{{ feature }}</p>
            </div>
          </div>
        </div>
        
        <div class="login-actions">
          <button 
            @click="signInGoogle" 
            :disabled="loading"
            class="login-button"
          >
            <span v-if="!loading" class="login-button-text">
              <svg class="login-button-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.26-1.66 3.7-5.5 3.7-3.32 0-6.03-2.74-6.03-6.1S8.68 5.6 12 5.6c1.9 0 3.18.8 3.9 1.5l2.66-2.57C17.18 3.1 14.8 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10c5.78 0 9.6-4.06 9.6-9.77 0-.66-.07-1.16-.17-1.66H12z"/>
                <path fill="#4285F4" d="M23.64 12.2c0-.66-.07-1.16-.17-1.66H12v3.9h6.5c-.24 1.26-1.66 3.7-5.5 3.7-3.32 0-6.03-2.74-6.03-6.1S8.68 5.6 12 5.6c1.9 0 3.18.8 3.9 1.5l2.66-2.57C17.18 3.1 14.8 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10c5.78 0 9.6-4.06 9.6-9.77z"/>
              </svg>
              <span>Commencer avec Google</span>
            </span>
            <span v-else class="login-button-text">
              <div class="loading-spinner"></div>
              <span>Connexion en cours...</span>
            </span>
          </button>
          
          <p class="terms-text">
            En vous connectant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
          </p>
        </div>
      </div>

      <!-- Côté droit : Animation et détails -->
      <div class="login-features">
        <!-- Carte avec animation -->
        <div class="login-card">
          <div class="card-badge">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          
          <h2 class="card-title">Tout ce dont vous avez besoin en un seul endroit</h2>
          
          <!-- Animation Lottie au centre -->
          <div class="card-animation">
            <Vue3LottieComponent :animation-data="shoppingCart" :height="250" :width="250" />
          </div>
          
          <!-- Fonctionnalités en grille -->
          <div class="features-grid">
            <div v-for="(feature, index) in keyFeatures" :key="index" class="feature-card">
              <div class="feature-card-content">
                <div class="feature-card-icon">
                  <component :is="iconComponents[feature.icon]" />
                </div>
                <span class="feature-card-title">{{ feature.title }}</span>
              </div>
              <p class="feature-card-description">{{ feature.description }}</p>
            </div>
          </div>
          
          <!-- Bandeau PWA -->
          <div class="pwa-banner">
            <div class="pwa-banner-content">
              <svg class="pwa-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <div>
                <h4>Disponible en PWA</h4>
                <p>Installez l'application sur votre appareil pour une expérience optimale, même hors ligne.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../lib/firebase'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { Vue3Lottie } from 'vue3-lottie'
import shoppingCartData from '../assets/shopping-cart.json'
import './Login.css'

// Enregistrement du composant Vue3Lottie
const Vue3LottieComponent = Vue3Lottie

const router = useRouter()
const loading = ref(false)
const shoppingCart = ref(shoppingCartData)

// Liste des fonctionnalités à afficher
const features = [
  'Suivez vos dépenses et revenus en temps réel',
  'Gérez votre temps avec des rappels intelligents',
  'Planifiez votre budget mensuel',
  'Synchronisation sur tous vos appareils'
]

// Fonctionnalités clés avec icônes
const keyFeatures = [
  {
    title: 'Gestion des finances',
    description: 'Suivez vos dépenses et économisez de l\'argent',
    icon: 'CurrencyDollarIcon'
  },
  {
    title: 'Gestion du temps',
    description: 'Planifiez vos journées efficacement',
    icon: 'ClockIcon'
  },
  {
    title: 'Budgets',
    description: 'Créez et suivez vos budgets',
    icon: 'BanknotesIcon'
  },
  {
    title: 'Collaboration',
    description: 'Collaborez et partagez des projets',
    icon: 'UserGroupIcon'
  }
]

// Composants d'icônes
const iconComponents = {
  CurrencyDollarIcon: {
    template: `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    `
  },
  ClockIcon: {
    template: `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    `
  },
  BanknotesIcon: {
    template: `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    `
  },
  UserGroupIcon: {
    template: `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    `
  }
}

// Connexion avec Google
const signInGoogle = async () => {
  try {
    loading.value = true
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
    router.push('/dashboard')
  } catch (error) {
    console.error('Erreur lors de la connexion avec Google:', error)
    alert('Échec de la connexion. Veuillez réessayer.')
  } finally {
    loading.value = false
  }
}
</script>

