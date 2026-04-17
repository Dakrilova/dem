import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import RegisterPage from '../pages/RegisterPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import ApplicationsPage from '../pages/ApplicationsPage.vue'
import CreateApplicationPage from '../pages/CreateApplicationPage.vue'
import AdminPage from '../pages/AdminPage.vue'

const routes = [
  { path: '/', component: HomePage },
  { path: '/register', component: RegisterPage },
  { path: '/login', component: LoginPage },
  { path: '/applications', component: ApplicationsPage, meta: { requiresAuth: true } },
  { path: '/create-application', component: CreateApplicationPage, meta: { requiresAuth: true } },
  { path: '/admin', component: AdminPage, meta: { requiresAuth: true, requiresAdmin: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('user'))

  if (to.meta.requiresAuth && !user) {
    return next('/login')
  }

  if (to.meta.requiresAdmin && user?.role !== 'admin') {
    return next('/login')
  }

  if ((to.path === '/login' || to.path === '/register') && user?.role === 'admin') {
    return next('/admin')
  }

  if ((to.path === '/login' || to.path === '/register') && user?.role === 'user') {
    return next('/applications')
  }

  next()
})

export default router