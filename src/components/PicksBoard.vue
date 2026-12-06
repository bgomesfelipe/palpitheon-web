<!-- Tela de palpites compartilhada por "Meus Palpites" e "Palpites de fulano". -->
<script setup lang="ts">
import { computed, watch } from 'vue'
import type { Category, CategoryNominee, PickCard, PicksPage } from '@/api/types'
import CategoryCard from './CategoryCard.vue'
import CategoryDialog from './CategoryDialog.vue'
import PageHeader from './PageHeader.vue'
import PlayerStatus from './PlayerStatus.vue'
import StateMessage from './StateMessage.vue'

const props = defineProps<{
  title: string
  intro: string
  page: PicksPage
  categoriesById: Map<number, Category>
  editable: boolean
  showResults: boolean
  votingOpen: boolean | null
  savingNomineeId?: number | null
  dialogError?: string | null
}>()
const emit = defineEmits<{
  choose: [card: PickCard, nominee: CategoryNominee]
  /** A categoria aberta não está no catálogo carregado (o admin acabou de criá-la). */
  missingCategory: []
}>()

/** Categoria com o modal aberto. */
const openCategoryId = defineModel<number | null>('openCategoryId', { default: null })

const openCard = computed(() => props.page.cards.find((card) => card.categoryId === openCategoryId.value) ?? null)
const openCategory = computed(() =>
  openCategoryId.value === null ? null : (props.categoriesById.get(openCategoryId.value) ?? null),
)
const picked = computed(() => props.page.cards.filter((card) => card.pick !== null).length)

watch([openCard, openCategory], ([card, category]) => {
  if (card && !category) emit('missingCategory')
})

function choose(nominee: CategoryNominee) {
  if (openCard.value) emit('choose', openCard.value, nominee)
}
</script>

<template>
  <div class="picks-board">
    <PageHeader :title="title" :subtitle="intro">
      <template #before>
        <slot name="before" />
      </template>
    </PageHeader>

    <div class="picks-board__layout">
      <PlayerStatus
        class="picks-board__status"
        :user-name="page.userName"
        :picked="picked"
        :total="page.cards.length"
        :voting-open="votingOpen"
        :show-results="showResults"
        :hits="page.hits"
        :decided="page.decidedCategories"
      />

      <ul v-if="page.cards.length" class="pick-list">
        <li v-for="card in page.cards" :key="card.categoryId" class="pick-list__item">
          <CategoryCard :card="card" :show-result="showResults" @open="openCategoryId = card.categoryId" />
        </li>
      </ul>
      <StateMessage v-else kind="empty" class="pick-list" message="Nenhuma categoria cadastrada ainda." />
    </div>

    <CategoryDialog
      v-if="openCard && openCategory"
      :category="openCategory"
      :card="openCard"
      :editable="editable"
      :saving-nominee-id="savingNomineeId"
      :error="dialogError"
      @close="openCategoryId = null"
      @choose="choose"
    />
  </div>
</template>

<style scoped>
.picks-board__layout {
  display: grid;
  gap: 22px;
}

/* Linha ornamentada entre os itens, como no inventário. */
.pick-list__item {
  position: relative;
  padding-bottom: 12px;
}

.pick-list__item::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 12px;
  background: var(--rule-ornate);
  pointer-events: none;
}

@media (min-width: 1024px) {
  .picks-board__layout {
    grid-template-columns: minmax(0, 1fr) 300px;
    align-items: start;
    gap: 48px;
  }

  .picks-board__status {
    grid-column: 2;
    grid-row: 1;
  }

  .pick-list {
    grid-column: 1;
    grid-row: 1;
  }
}
</style>
