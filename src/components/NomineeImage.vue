<!-- Imagem de indicado. Sem URL ou se ela falhar, mostra um "slot vazio" no lugar da imagem quebrada. -->
<script setup lang="ts">
import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{ src?: string | null; alt?: string }>(), { src: null, alt: '' })

const failed = ref(false)
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <span class="nominee-image">
    <img v-if="src && !failed" :src="src" :alt="alt" loading="lazy" decoding="async" @error="failed = true" />
    <svg
      v-else
      class="nominee-image__empty"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      stroke-width="1.1"
      aria-hidden="true"
    >
      <path d="M20 3 37 20 20 37 3 20Z" />
      <path d="M20 10.5 29.5 20 20 29.5 10.5 20Z" opacity="0.65" />
      <circle cx="20" cy="20" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  </span>
</template>

<style scoped>
.nominee-image {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--c-slot);
}

.nominee-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.nominee-image__empty {
  width: 36%;
  max-width: 54px;
  color: var(--c-line-2);
}
</style>
