import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useVotingStore } from '@/stores/voting'
import AdminView from '@/views/AdminView.vue'
import AccountView from '@/views/AccountView.vue'
import LoginView from '@/views/LoginView.vue'
import MyPicksView from '@/views/MyPicksView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import RankingView from '@/views/RankingView.vue'
import SignupView from '@/views/SignupView.vue'
import UserPicksView from '@/views/UserPicksView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título da aba do navegador. */
    title?: string
    /** Login e cadastro: sem cabeçalho; quem já está logado vai para Meus Palpites. */
    guestOnly?: boolean
    /** Ranking e palpites dos outros: só com a votação fechada (RN04). */
    requiresVotingClosed?: boolean
    /** Só para admin; os outros vão para a página não encontrada. */
    requiresAdmin?: boolean
  }
}

// Views importadas direto (sem lazy loading): o app é pequeno, e assim uma aba aberta antes de
// um novo deploy não quebra ao navegar procurando um chunk que não existe mais.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/entrar', name: 'login', component: LoginView, meta: { title: 'Entrar', guestOnly: true } },
    { path: '/cadastro', name: 'signup', component: SignupView, meta: { title: 'Criar conta', guestOnly: true } },
    { path: '/', name: 'my-picks', component: MyPicksView, meta: { title: 'Meus Palpites' } },
    {
      path: '/ranking',
      name: 'ranking',
      component: RankingView,
      meta: { title: 'Ranking' },
    },
    {
      path: '/palpites/:userName',
      name: 'user-picks',
      component: UserPicksView,
      props: true,
      meta: { title: 'Palpites', requiresVotingClosed: true },
    },
    { path: '/conta', name: 'account', component: AccountView, meta: { title: 'Conta' } },
    { path: '/admin', name: 'admin', component: AdminView, meta: { title: 'Admin', requiresAdmin: true } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: 'Página não encontrada' } },
  ],
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.init()

  if (to.meta.guestOnly) return auth.user ? { name: 'my-picks' } : true

  // RF02: sem login, nenhuma página fica acessível.
  if (!auth.user) {
    return to.name === 'my-picks' ? { name: 'login' } : { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'user-picks' && to.params.userName === auth.user.userName) return { name: 'my-picks' }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'not-found', params: { pathMatch: to.path.slice(1).split('/') }, replace: true }
  }

  if (to.meta.requiresVotingClosed) {
    const voting = useVotingStore()
    try {
      await voting.ensureLoaded()
    } catch {
      // Sem o status, a página tenta carregar e a API decide (403 nos palpites dos outros).
    }
    if (voting.open === true) {
      useUiStore().notify('Disponível quando a votação fechar.')
      return { name: 'my-picks' }
    }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Palpitheon` : 'Palpitheon'
})

export default router
