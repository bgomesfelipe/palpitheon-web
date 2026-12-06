<!-- ACERTOU / ERROU, nas cores dos atributos do jogo (base ui/atributo_azul_vermelho.jpg). -->
<script setup lang="ts">
defineProps<{ hit: boolean }>()
</script>

<template>
  <span class="result-tag" :class="hit ? 'is-hit' : 'is-miss'">{{ hit ? 'Acertou' : 'Errou' }}</span>
</template>

<style scoped>
.result-tag {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.2;
  text-transform: uppercase;
  white-space: nowrap;
}

.is-hit {
  color: var(--c-hit);
}

.is-miss {
  color: var(--c-miss);
}
</style>
