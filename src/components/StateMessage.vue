<!-- Estados de carregando, erro (com "Tentar de novo") e vazio. -->
<script setup lang="ts">
import DsButton from './DsButton.vue'

defineProps<{ kind: 'loading' | 'error' | 'empty'; message?: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="state-message" :role="kind === 'error' ? 'alert' : 'status'">
    <span v-if="kind === 'loading'" class="state-message__mark" aria-hidden="true" />
    <p class="state-message__text" :class="{ 'ds-error': kind === 'error' }">
      {{ message ?? (kind === 'loading' ? 'Carregando…' : '') }}
    </p>
    <DsButton v-if="kind === 'error'" @click="$emit('retry')">Tentar de novo</DsButton>
  </div>
</template>

<style scoped>
.state-message {
  display: grid;
  justify-items: center;
  gap: 14px;
  padding: 48px 16px;
  text-align: center;
}

.state-message__text {
  max-width: 46ch;
  font-size: 1.1rem;
}

/* Losango marrom pulsando enquanto carrega */
.state-message__mark {
  width: 14px;
  height: 14px;
  rotate: 45deg;
  border: 1px solid var(--c-detail);
  animation: pulse 1.4s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}
</style>
