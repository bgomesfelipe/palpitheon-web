<!-- Página inexistente, no estilo da tela de morte do jogo. -->
<script setup lang="ts">
import DsButton from '@/components/DsButton.vue'
</script>

<template>
  <section class="not-found">
    <div class="not-found__band">
      <h1 class="not-found__title">Você se perdeu</h1>
    </div>
    <p class="not-found__text">A página que você procura não existe.</p>
    <DsButton :to="{ name: 'my-picks' }">Voltar aos palpites</DsButton>
  </section>
</template>

<style scoped>
.not-found {
  display: grid;
  justify-items: center;
  gap: 22px;
  padding: 48px 0 32px;
  text-align: center;
}

.not-found__band {
  width: 100%;
  padding: 34px 12px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.88) 28%, rgba(0, 0, 0, 0.88) 72%, transparent);
}

.not-found__title {
  color: #a10d0d;
  font-family: var(--font-display);
  font-size: clamp(2.3rem, 8vw, 4.6rem);
  letter-spacing: 0.08em;
  animation: died 2.2s var(--ease) both;
}

.not-found__text {
  font-size: 1.1rem;
}

@keyframes died {
  from {
    opacity: 0;
    letter-spacing: 0.02em;
    transform: scale(0.96);
  }
}
</style>
