<!-- Aviso rápido no rodapé, numa faixa como as mensagens do jogo. -->
<script setup lang="ts">
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <div class="toast-region" role="status" aria-live="polite">
    <Transition name="toast">
      <p v-if="ui.toast" :key="ui.toast.id" class="toast" :class="`toast--${ui.toast.tone}`">
        {{ ui.toast.message }}
      </p>
    </Transition>
  </div>
</template>

<style scoped>
.toast-region {
  position: fixed;
  right: 0;
  bottom: calc(22px + env(safe-area-inset-bottom));
  left: 0;
  z-index: 100;
  display: flex;
  justify-content: center;
  padding: 0 12px;
  pointer-events: none;
}

.toast {
  position: relative;
  width: min(560px, 100%);
  padding: 14px 36px;
  background:
    var(--tex-noise),
    linear-gradient(90deg, transparent, var(--c-bg) 12%, var(--c-bg) 88%, transparent);
  color: var(--c-text);
  font-size: 1.12rem;
  text-align: center;
}

.toast::before,
.toast::after {
  content: '';
  position: absolute;
  right: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--c-detail) 20%, var(--c-detail) 80%, transparent);
  opacity: 0.6;
}

.toast::before {
  top: 3px;
}

.toast::after {
  bottom: 3px;
}

.toast--error {
  color: var(--c-danger-text);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s var(--ease),
    translate 0.25s var(--ease);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  translate: 0 8px;
}
</style>
