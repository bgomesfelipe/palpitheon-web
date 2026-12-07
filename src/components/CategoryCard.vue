<!-- Card de categoria com o palpite, no formato dos itens do inventário (base ui/menu_itens.jpg). -->
<script setup lang="ts">
import type { PickCard } from '@/api/types'
import NomineeImage from './NomineeImage.vue'
import ResultTag from './ResultTag.vue'

withDefaults(defineProps<{ card: PickCard; showResult: boolean; emptyLabel?: string }>(), {
  emptyLabel: 'Nenhum indicado selecionado',
})
defineEmits<{ open: [] }>()
</script>

<template>
  <!-- A ordem no HTML (título, palpite, tag) é a lida pelo leitor de tela; a grade põe a tag ao lado do título. -->
  <button type="button" class="category-card ds-highlight" @click="$emit('open')">
    <span class="category-card__slot">
      <span class="category-card__image">
        <NomineeImage :src="card.pick?.imageUrl" />
      </span>
    </span>
    <span class="category-card__title" :title="card.categoryName">{{ card.categoryName }}</span>
    <span class="category-card__pick" :title="card.pick?.name">
      {{ card.pick?.name ?? emptyLabel }}
    </span>
    <ResultTag v-if="showResult && card.isHit !== null" :hit="card.isHit" class="category-card__tag" />
  </button>
</template>

<style scoped>
.category-card {
  --slot-width: 88px;

  display: grid;
  grid-template-columns: var(--slot-width) minmax(0, 1fr) auto;
  /* As linhas das pontas dividem a sobra: título e palpite ficam centralizados na altura do card. */
  grid-template-rows: minmax(12px, 1fr) auto auto minmax(12px, 1fr);
  column-gap: 16px;
  width: 100%;
  min-height: 92px;
  padding: 0 14px 0 0;
  color: var(--c-text);
  text-align: left;
}

/* No jogo, o realce da linha começa depois da coluna do ícone. */
.category-card::before {
  left: calc(var(--slot-width) + 1px);
}

.category-card__slot {
  grid-column: 1;
  grid-row: 1 / -1;
  display: grid;
  place-items: center;
  padding: 10px 10px 14px;
  border-right: 1px solid var(--c-line-2);
}

.category-card__image {
  display: block;
  width: 64px;
  height: 64px;
  box-shadow:
    0 0 0 1px var(--c-line),
    0 6px 14px rgba(0, 0, 0, 0.65);
}

/* Título e tag com baseline: a tag fica na linha de base da 1ª linha do título. */
.category-card__title {
  grid-column: 2;
  grid-row: 2;
  align-self: baseline;
  font-size: 1.32rem;
  line-height: 1.18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-card__pick {
  grid-column: 2 / -1;
  grid-row: 3;
  margin-top: 3px;
  font-size: 1.04rem;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Seletor composto para vencer o tamanho padrão do ResultTag sem depender da ordem do CSS. */
.category-card .category-card__tag {
  grid-column: 3;
  grid-row: 2;
  align-self: baseline;
  font-size: 0.92rem;
}

@media (min-width: 768px) {
  .category-card {
    --slot-width: 116px;

    min-height: 112px;
    column-gap: 24px;
    padding-right: 20px;
  }

  .category-card__image {
    width: 82px;
    height: 82px;
  }

  .category-card__title {
    font-size: 1.5rem;
  }

  .category-card__pick {
    font-size: 1.1rem;
  }

  .category-card .category-card__tag {
    font-size: 1.05rem;
  }
}

/* Desktop: mesmo fundo e sombra do painel de status (PlayerStatus). */
@media (min-width: 1024px) {
  .category-card {
    background: var(--tex-noise), var(--c-bg);
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.45);
  }
}
</style>
