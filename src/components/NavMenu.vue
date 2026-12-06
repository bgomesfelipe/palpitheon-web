<!-- Itens de navegação: na horizontal (desktop) ou no menu vertical do hambúrguer (menu_principal.jpg). -->
<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { NavItem } from './navigation'

defineProps<{ items: NavItem[]; activeKey: string | null; orientation: 'horizontal' | 'vertical' }>()
const emit = defineEmits<{ navigate: [] }>()

function runAction(item: NavItem) {
  emit('navigate')
  item.action?.()
}
</script>

<template>
  <ul class="nav-menu" :class="`nav-menu--${orientation}`">
    <li v-for="item in items" :key="item.key" class="nav-menu__entry">
      <span v-if="item.disabled" class="nav-menu__item is-disabled" aria-disabled="true">{{ item.label }}</span>
      <RouterLink
        v-else-if="item.to"
        :to="item.to"
        class="nav-menu__item ds-highlight"
        :class="{ 'is-active': item.key === activeKey }"
        @click="emit('navigate')"
      >
        {{ item.label }}
      </RouterLink>
      <button v-else type="button" class="nav-menu__item ds-highlight" @click="runAction(item)">
        {{ item.label }}
      </button>
    </li>
  </ul>
</template>

<style scoped>
.nav-menu__item {
  display: block;
  color: var(--c-text);
  letter-spacing: 0.04em;
  text-decoration: none;
  text-transform: uppercase;
  white-space: nowrap;
}

.nav-menu__item.is-disabled {
  color: var(--c-text-muted);
  cursor: not-allowed;
}

/* Vertical: itens centralizados com divisórias, como no wireframe do hambúrguer. */
.nav-menu--vertical .nav-menu__entry + .nav-menu__entry {
  border-top: 1px solid var(--c-line);
}

.nav-menu--vertical .nav-menu__item {
  width: 100%;
  padding: 11px 12px;
  font-size: 1.35rem;
  text-align: center;
}

/* Horizontal */
.nav-menu--horizontal {
  display: flex;
  align-items: center;
  /*gap: 6px;*/
}

.nav-menu--horizontal .nav-menu__item {
  padding: 8px 24px;
  font-size: 1.18rem;
}
</style>
