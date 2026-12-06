<!--
  Botão (ou link, com `to`) de ação.
  - "line": linha simples em volta.
  - "confirm": placa cor de ferrugem, como o ACCEPT da criação de personagem. Para enviar formulários.
-->
<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    to?: RouteLocationRaw
    type?: 'button' | 'submit'
    variant?: 'line' | 'confirm'
    block?: boolean
    disabled?: boolean
    loading?: boolean
  }>(),
  { to: undefined, type: 'button', variant: 'line' },
)
</script>

<template>
  <RouterLink
    v-if="to"
    :to="to"
    class="ds-button"
    :class="[`ds-button--${variant}`, { 'ds-highlight': variant === 'line', 'ds-button--block': block }]"
  >
    <slot />
  </RouterLink>
  <button
    v-else
    :type="type"
    class="ds-button"
    :class="[`ds-button--${variant}`, { 'ds-highlight': variant === 'line', 'ds-button--block': block }]"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <slot />
  </button>
</template>
