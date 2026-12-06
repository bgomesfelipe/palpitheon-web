<!-- Painel com uma linha simples em volta. -->
<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component :is="as" class="ds-panel">
    <slot />
  </component>
</template>

<style scoped>
.ds-panel {
  padding: 26px 24px;
  border: 1px solid var(--c-line-2);
}
</style>
