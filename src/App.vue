<script setup lang="ts">
import { computed, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppToast from '@/components/AppToast.vue'
import ConfirmHost from '@/components/ConfirmHost.vue'
import SvgDefs from '@/components/SvgDefs.vue'
import { usePolling } from '@/composables/usePolling'
import { POLL_INTERVAL_MS } from '@/config'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useVotingStore } from '@/stores/voting'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const voting = useVotingStore()
const ui = useUiStore()

/**
 * "auth": login e cadastro, sem cabeçalho e sem a "janela".
 * "app": telas com login.
 * "none": sem usuário numa tela protegida, por um instante (saindo, sessão expirada), até o
 * redirecionamento para o login. Não mostra nada para a tela anterior não "piscar".
 */
const layout = computed(() => {
  if (route.meta.guestOnly) return 'auth'
  return auth.user ? 'app' : 'none'
})

// Status da votação (RF11): carrega ao entrar, acompanha a cada 30 s e é esquecido ao sair.
watch(
  () => auth.user?.id,
  (userId) => {
    if (userId) voting.refresh().catch(() => {})
    else voting.reset()
  },
  { immediate: true },
)
usePolling(() => voting.refresh(), POLL_INTERVAL_MS, () => auth.user !== null)

// Se a votação abrir com o usuário numa tela que exige votação fechada, volta para Meus Palpites.
watch(
  () => voting.open,
  (open) => {
    if (open && route.meta.requiresVotingClosed) {
      ui.notify('A votação foi aberta: os palpites dos outros ficam ocultos.')
      void router.replace({ name: 'my-picks' })
    }
  },
)
</script>

<template>
  <SvgDefs />

  <RouterView v-if="layout === 'auth'" />
  <template v-else-if="layout === 'app'">
    <AppHeader />
    <main class="app-main">
      <div class="app-window">
        <RouterView />
      </div>
    </main>
  </template>

  <AppToast />
  <ConfirmHost />
</template>

<style scoped>
.app-main {
  padding: 20px 16px calc(56px + env(safe-area-inset-bottom));
}

.app-window {
  position: relative;
  max-width: var(--content-max);
  margin: 0 auto;
}

@media (min-width: 768px) {
  .app-main {
    padding: 28px 32px 64px;
  }
}

/* Desktop: o conteúdo fica numa janela cinza quase preta de borda rasgada sobre o fundo preto,
   como a janela do inventário (base ui/menu_itens.jpg). */
@media (min-width: 1024px) {
  .app-main {
    padding: 8px 32px 72px;
  }

  .app-window {
    padding: 44px 56px 56px;
    isolation: isolate;
  }

  .app-window::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      var(--tex-noise),
      var(--tex-grunge),
      var(--c-panel);
    box-shadow:
      0 30px 90px rgba(0, 0, 0, 0.7),
      inset 0 0 70px rgba(0, 0, 0, 0.65);
    filter: url(#ds-rough-edge);
    will-change: transform; /* camada própria: o filtro não é refeito ao rolar */
    pointer-events: none;
  }
}
</style>
