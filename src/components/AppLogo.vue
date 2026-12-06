<script setup lang="ts">
import { RouterLink } from 'vue-router'
import logoUrl from '@/assets/logo.png'

withDefaults(defineProps<{ size?: 'md' | 'lg'; link?: boolean }>(), { size: 'md', link: true })
</script>

<template>
  <RouterLink v-if="link" to="/" class="app-logo" :class="`app-logo--${size}`">
    <img :src="logoUrl" alt="Palpitheon" class="app-logo__img" />
  </RouterLink>
  <div v-else class="app-logo" :class="`app-logo--${size}`">
    <img :src="logoUrl" alt="Palpitheon" class="app-logo__img" />
  </div>
</template>

<style scoped>
.app-logo { display: inline-flex; align-items: center; justify-content: center; max-width: 100%; line-height: 1; text-decoration: none; }
/* A imagem tem proporção ~6,7:1 (1367×203); a altura define o tamanho e a largura nunca passa do espaço disponível. */
.app-logo__img { display: block; height: 34px; width: auto; max-width: 100%; object-fit: contain; }
.app-logo--lg .app-logo__img { height: clamp(40px, 11vw, 64px); }
a.app-logo:focus-visible { outline-offset: 6px; }
</style>
