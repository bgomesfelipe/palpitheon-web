<!-- Título da página com subtítulo e linha, como o "Inventory / Select an item to examine" do jogo. -->
<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <header class="page-header">
    <slot name="before" />
    <h1 class="page-header__title">{{ title }}</h1>
    <p v-if="subtitle" class="page-header__subtitle">{{ subtitle }}</p>
    <div class="ds-rule page-header__rule" aria-hidden="true" />
  </header>
</template>

<style scoped>
.page-header {
  margin-bottom: 22px;
}

.page-header__title {
  color: var(--c-text);
  font-size: clamp(1.95rem, 1.55rem + 1.6vw, 2.6rem);
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}

.page-header__subtitle {
  max-width: 64ch;
  margin-top: 10px;
  font-size: 1.06rem;
}

.page-header__rule {
  margin-top: 18px;
}
</style>
