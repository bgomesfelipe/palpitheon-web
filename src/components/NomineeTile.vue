<!-- Indicado no modal da categoria: imagem 3:4, nome e descrição. Vira botão com a votação aberta. -->
<script setup lang="ts">
import type { CategoryNominee } from '@/api/types'
import NomineeImage from './NomineeImage.vue'

const props = defineProps<{
  nominee: CategoryNominee
  interactive: boolean
  /** É o palpite escolhido (só com a votação aberta). */
  selected: boolean
  saving?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ select: [] }>()

function onClick() {
  if (props.interactive && !props.disabled) emit('select')
}
</script>

<template>
  <component
    :is="interactive ? 'button' : 'div'"
    :type="interactive ? 'button' : undefined"
    class="nominee-tile"
    :class="{
      'ds-highlight': interactive || selected,
      'is-active': selected,
      'is-saving': saving,
    }"
    :disabled="interactive ? disabled : undefined"
    :aria-current="interactive && selected ? 'true' : undefined"
    @click="onClick"
  >
    <span class="nominee-tile__frame">
      <NomineeImage :src="nominee.imageUrl" />
    </span>
    <span class="nominee-tile__name">{{ nominee.name }}</span>
    <span v-if="nominee.description" class="nominee-tile__desc">{{ nominee.description }}</span>
    <span v-if="saving" class="nominee-tile__saving" role="status">Salvando…</span>
  </component>
</template>

<style scoped>
.nominee-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 12px 10px 16px;
  color: var(--c-text);
  text-align: center;
}

.nominee-tile__frame {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  border: 1px solid var(--c-line-2);
  background: var(--c-slot);
  box-shadow:
    inset 0 0 0 1px rgba(0, 0, 0, 0.6),
    0 10px 20px rgba(0, 0, 0, 0.55);
}

.nominee-tile.is-active .nominee-tile__frame {
  border-color: var(--c-detail);
}

/* O nome do indicado em destaque: maior e mais encorpado que a descrição. */
.nominee-tile__name {
  margin-top: 10px;
  font-size: 1.24rem;
  font-weight: 500;
  line-height: 1.2;
}

.nominee-tile__desc {
  margin-top: 4px;
  font-size: 0.92rem;
  line-height: 1.25;
}

.nominee-tile__saving {
  margin-top: 6px;
  font-size: 0.95rem;
}

.nominee-tile.is-saving {
  cursor: progress;
}

.nominee-tile:disabled:not(.is-saving) {
  opacity: 0.6;
}
</style>
