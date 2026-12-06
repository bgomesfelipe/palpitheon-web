<!-- Moldura das telas de login e cadastro: logo grande e painel com o formulário. -->
<script setup lang="ts">
import { EVENT_NAME } from '@/config'
import AppLogo from './AppLogo.vue'
import DsPanel from './DsPanel.vue'

defineProps<{ title: string }>()
</script>

<template>
  <main class="auth-screen">
    <div class="auth-screen__brand">
      <AppLogo size="lg" :link="false" />
      <p class="auth-screen__tagline">Bolão do {{ EVENT_NAME }}</p>
    </div>

    <DsPanel class="auth-screen__panel">
      <h1 class="auth-screen__title">{{ title }}</h1>
      <div class="ds-rule auth-screen__rule" aria-hidden="true" />
      <slot />
    </DsPanel>

    <div v-if="$slots.footer" class="auth-screen__footer">
      <slot name="footer" />
    </div>
  </main>
</template>

<style scoped>
.auth-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  min-height: 100dvh;
  padding: calc(36px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom));
}

.auth-screen__brand {
  display: grid;
  justify-items: center;
  gap: 8px;
  text-align: center;
}

.auth-screen__tagline {
  font-family: var(--font-display);
  font-size: 0.82rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.auth-screen__panel {
  width: min(430px, 100%);
  padding: 26px 26px 30px;
}

.auth-screen__title {
  font-size: 1.75rem;
  text-align: center;
}

.auth-screen__rule {
  margin: 12px 0 20px;
}

.auth-screen__footer {
  display: grid;
  gap: 8px;
  max-width: 430px;
  text-align: center;
}
</style>
