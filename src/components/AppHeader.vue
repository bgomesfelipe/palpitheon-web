<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AppLogo from './AppLogo.vue'
import NavMenu from './NavMenu.vue'
import type { NavItem } from './navigation'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const menuOpen = ref(false)
const burger = useTemplateRef<HTMLButtonElement>('burger')
const mobileMenu = useTemplateRef<HTMLElement>('mobileMenu')

const items = computed<NavItem[]>(() => [
  { key: 'my-picks', label: 'Meus Palpites', to: { name: 'my-picks' } },
  { key: 'ranking', label: 'Ranking', to: { name: 'ranking' } },
  { key: 'account', label: 'Conta', to: { name: 'account' } },
  ...(auth.isAdmin ? [{ key: 'admin', label: 'Admin', to: { name: 'admin' } }] : []),
  { key: 'logout', label: 'Sair', action: logout },
])

/** Item realçado no menu. Os palpites de outro jogador são abertos a partir do Ranking. */
const activeKey = computed(() => {
  switch (route.name) {
    case 'my-picks':
      return 'my-picks'
    case 'ranking':
    case 'user-picks':
      return 'ranking'
    case 'account':
      return 'account'
    case 'admin':
      return 'admin'
    default:
      return null
  }
})

async function logout() {
  menuOpen.value = false
  if (!(await ui.confirm('Deseja mesmo sair?'))) return
  try {
    await auth.logout()
  } catch {
    // Mesmo se a API falhar, o usuário sai do app.
  }
  await router.replace({ name: 'login' })
}

function closeMenu(returnFocus = false) {
  menuOpen.value = false
  if (returnFocus) burger.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu(true)
}

watch(menuOpen, async (open) => {
  if (open) {
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    mobileMenu.value?.querySelector<HTMLElement>('a, button')?.focus()
  } else {
    document.removeEventListener('keydown', onKeydown)
  }
})

watch(
  () => route.fullPath,
  () => closeMenu(),
)

onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="app-header">
    <div class="app-header__bar">
      <AppLogo class="app-header__logo" />

      <nav class="app-header__nav" aria-label="Navegação principal">
        <NavMenu :items="items" :active-key="activeKey" orientation="horizontal" />
      </nav>

      <button
        ref="burger"
        type="button"
        class="app-header__burger ds-highlight"
        :class="{ 'is-active': menuOpen }"
        :aria-expanded="menuOpen"
        aria-controls="app-menu"
        :aria-label="menuOpen ? 'Fechar menu' : 'Abrir menu'"
        @click="menuOpen = !menuOpen"
      >
        <span class="app-header__burger-bar" />
        <span class="app-header__burger-bar" />
        <span class="app-header__burger-bar" />
      </button>
    </div>

    <div class="ds-rule app-header__rule" aria-hidden="true" />

    <Transition name="menu">
      <div v-if="menuOpen" class="app-menu-layer">
        <div class="app-menu-layer__backdrop" @click="closeMenu()" />
        <nav id="app-menu" ref="mobileMenu" class="app-menu" aria-label="Navegação principal">
          <NavMenu :items="items" :active-key="activeKey" orientation="vertical" @navigate="closeMenu()" />
        </nav>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.app-header {
  position: relative;
  z-index: 30;
}

.app-header__bar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: var(--content-max);
  min-height: 84px;
  margin: 0 auto;
  padding: 14px 76px;
}

.app-header__nav {
  display: none;
}

.app-header__burger {
  position: absolute;
  top: 50%;
  right: 10px;
  display: grid;
  align-content: center;
  gap: 6px;
  width: 56px;
  height: 52px;
  padding: 0 12px;
  translate: 0 -50%;
}

.app-header__burger-bar {
  display: block;
  height: 3px;
  background: var(--c-text);
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.7);
}

.app-header__rule {
  max-width: var(--content-max);
  margin: 0 auto;
}

/* Menu do hambúrguer: abre por cima do conteúdo, no estilo de menu_principal.jpg. */
.app-menu-layer {
  position: absolute;
  top: 100%;
  right: 0;
  left: 0;
}

.app-menu-layer__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1;
  background: rgba(0, 0, 0, 0.62);
}

.app-menu {
  position: relative;
  z-index: 2;
  margin: 0 10px;
  padding: 12px 18px;
  border: 1px solid var(--c-line-2);
  background: var(--tex-noise), var(--c-bg); /* o mesmo fundo da página no celular */
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.8);
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.16s var(--ease);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

@media (min-width: 768px) {
  .app-header__bar {
    justify-content: space-between;
    min-height: 92px;
    padding: 18px 32px;
  }

  .app-header__nav {
    display: block;
  }

  .app-header__burger,
  .app-menu-layer {
    display: none;
  }
}

@media (min-width: 1024px) {
  .app-header__rule {
    margin-bottom: 18px;
    opacity: 0.8;
  }
}
</style>
