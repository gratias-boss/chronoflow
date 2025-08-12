import { createRouter, createWebHistory } from 'vue-router'

const HomeView = () => import('../views/app/HomeView.vue')
const AboutView = () => import('../views/app/AboutView.vue')
const TimeDashboard = () => import('../views/app/TimeDashboard.vue')
const MoneyDashboard = () => import('../views/app/MoneyDashboard.vue')
const BudgetPlanner = () => import('../views/app/BudgetPlanner.vue')
const CombinedDashboard = () => import('../views/app/CombinedDashboard.vue')
const SharePage = () => import('../views/app/SharePage.vue')
const Settings = () => import('../views/app/Settings.vue')
const Login = () => import('../views/Login.vue')
const Loading = () => import('../views/Loading.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'loading-root', component: Loading },
    // Routes de l'app (vues sous views/app/)
    { path: '/app/home', name: 'home', component: HomeView },
    { path: '/app/about', name: 'about', component: AboutView },
    { path: '/app/time', name: 'time', component: TimeDashboard },
    { path: '/app/money', name: 'money', component: MoneyDashboard },
    { path: '/app/budget', name: 'budget', component: BudgetPlanner },
    { path: '/app/combined', name: 'combined', component: CombinedDashboard },
    { path: '/app/share', name: 'share', component: SharePage },
    { path: '/app/settings', name: 'settings', component: Settings },
    { path: '/login', name: 'login', component: Login },
    { path: '/loading', name: 'loading', component: Loading },
  ],
})

export default router
