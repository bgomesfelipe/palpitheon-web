import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/cinzel'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ds.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { setUnauthorizedHandler } from './api/http'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useUiStore } from './stores/ui'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Sessão perdida no meio do uso (cookie expirou ou o admin removeu o usuário): volta para o login.
setUnauthorizedHandler(() => {
  const auth = useAuthStore(pinia)
  if (!auth.user) return
  auth.forget()

  const current = router.currentRoute.value
  if (current.meta.guestOnly) return
  useUiStore(pinia).notify('Sua sessão expirou. Entre de novo.', 'error')
  void router.replace({ name: 'login', query: { redirect: current.fullPath } })
})

// No iOS/Safari o :active só dispara se a página tiver algum listener de toque.
document.addEventListener('touchstart', () => {}, { passive: true })

app.mount('#app')
