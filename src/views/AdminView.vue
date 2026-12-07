<!--
  Controle do admin: abrir/fechar a votação (RF13) e marcar, trocar ou remover o vencedor (RF15).
  Mesmo layout de Meus Palpites: painel lateral com a votação e os cards de categoria, que abrem o modal.
  Vencedores só mudam com a votação fechada (RN06); com ela aberta, o modal fica só leitura.
-->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { adminApi } from '@/api/endpoints'
import { errorMessage, isApiError } from '@/api/errors'
import type { CategoryNominee, PickCard } from '@/api/types'
import CategoryCard from '@/components/CategoryCard.vue'
import CategoryDialog from '@/components/CategoryDialog.vue'
import DsButton from '@/components/DsButton.vue'
import DsPanel from '@/components/DsPanel.vue'
import PageHeader from '@/components/PageHeader.vue'
import StateMessage from '@/components/StateMessage.vue'
import { useCatalogStore } from '@/stores/catalog'
import { useUiStore } from '@/stores/ui'
import { useVotingStore } from '@/stores/voting'

const catalog = useCatalogStore()
const voting = useVotingStore()
const ui = useUiStore()

const loaded = ref(false)
const loadError = ref<string | null>(null)
const togglingVoting = ref(false)
const openCategoryId = ref<number | null>(null)
const savingNomineeId = ref<number | null>(null)
const dialogError = ref<string | null>(null)

const editable = computed(() => voting.open === false)

/** Cada categoria vira um card no formato de Meus Palpites, com o vencedor no lugar do palpite. */
const cards = computed<PickCard[]>(() =>
  catalog.categories.map((category) => {
    const winner = category.nominees.find((nominee) => nominee.isWinner) ?? null
    return {
      categoryId: category.id,
      categoryName: category.name,
      pick: winner && { id: winner.id, name: winner.name, imageUrl: winner.imageUrl },
      winnerNomineeId: winner?.id ?? null,
      isHit: null,
    }
  }),
)
const decided = computed(() => cards.value.filter((card) => card.winnerNomineeId !== null).length)

const openCard = computed(() => cards.value.find((card) => card.categoryId === openCategoryId.value) ?? null)
const openCategory = computed(() =>
  openCategoryId.value === null ? null : (catalog.byId.get(openCategoryId.value) ?? null),
)

const intro = computed(() =>
  editable.value
    ? 'Selecione um card de categoria para marcar, trocar ou remover o vencedor.'
    : 'Os vencedores só podem ser definidos com a votação encerrada.',
)

async function load() {
  loadError.value = null
  try {
    await Promise.all([catalog.load(), voting.refresh()])
    loaded.value = true
  } catch (error) {
    loadError.value = errorMessage(error)
  }
}

onMounted(load)

watch(openCategoryId, () => {
  dialogError.value = null
})

async function toggleVoting() {
  if (voting.open === null || togglingVoting.value) return
  const open = !voting.open
  const question = open
    ? 'Abrir a votação? Os jogadores poderão registrar e trocar palpites.'
    : 'Encerrar a votação? Ninguém mais poderá registrar ou trocar palpites.'
  if (!(await ui.confirm(question))) return

  togglingVoting.value = true
  try {
    await adminApi.setVoting(open)
    await voting.refresh()
    ui.notify(open ? 'Votação aberta.' : 'Votação encerrada.')
  } catch (error) {
    ui.notify(errorMessage(error), 'error')
  } finally {
    togglingVoting.value = false
  }
}

/** Tocar num indicado o marca como vencedor; tocar no vencedor atual o remove. */
async function choose(nominee: CategoryNominee) {
  const card = openCard.value
  if (!card || !editable.value || savingNomineeId.value !== null) return

  const removing = card.winnerNomineeId === nominee.id
  const question = removing
    ? `Remover '${nominee.name}' como vencedor?`
    : card.pick
      ? `Trocar o vencedor para '${nominee.name}'?`
      : `Definir '${nominee.name}' como vencedor?`
  if (!(await ui.confirm(question))) return

  savingNomineeId.value = nominee.id
  dialogError.value = null
  try {
    if (removing) await adminApi.removeWinner(card.categoryId)
    else await adminApi.setWinner(card.categoryId, nominee.id)
    await catalog.load()
    openCategoryId.value = null
    ui.notify(removing ? 'Vencedor removido.' : 'Vencedor definido.')
  } catch (error) {
    if (isApiError(error, 409)) {
      dialogError.value = 'A votação está aberta: encerre-a antes de definir vencedores.'
      await voting.refresh().catch(() => {})
    } else {
      dialogError.value = errorMessage(error)
    }
  } finally {
    savingNomineeId.value = null
  }
}
</script>

<template>
  <div v-if="loaded" class="admin">
    <PageHeader title="Admin" :subtitle="intro" />

    <div class="admin__layout">
      <DsPanel as="aside" class="admin__status" aria-label="Controle da votação">
        <dl class="admin__stats">
          <div class="admin__row">
            <dt>Votação</dt>
            <dd>{{ voting.open === null ? '—' : voting.open ? 'Aberta' : 'Encerrada' }}</dd>
          </div>
          <div class="admin__row">
            <dt>Vencedores</dt>
            <dd>{{ decided }}/{{ cards.length }}</dd>
          </div>
        </dl>
        <DsButton variant="confirm" block :loading="togglingVoting" :disabled="voting.open === null" @click="toggleVoting">
          {{ voting.open ? 'Encerrar votação' : 'Abrir votação' }}
        </DsButton>
      </DsPanel>

      <ul v-if="cards.length" class="pick-list">
        <li v-for="card in cards" :key="card.categoryId" class="pick-list__item">
          <CategoryCard
            :card="card"
            :show-result="false"
            empty-label="Sem vencedor"
            @open="openCategoryId = card.categoryId"
          />
        </li>
      </ul>
      <StateMessage v-else kind="empty" class="pick-list" message="Nenhuma categoria cadastrada ainda." />
    </div>

    <CategoryDialog
      v-if="openCard && openCategory"
      :category="openCategory"
      :card="openCard"
      :editable="editable"
      choose-label="Escolha o vencedor:"
      :saving-nominee-id="savingNomineeId"
      :error="dialogError"
      @close="openCategoryId = null"
      @choose="choose"
    />
  </div>
  <StateMessage v-else-if="loadError" kind="error" :message="loadError" @retry="load" />
  <StateMessage v-else kind="loading" />
</template>

<style scoped>
.admin__layout {
  display: grid;
  gap: 22px;
}

/* Painel no mesmo estilo do resumo do jogador (PlayerStatus). */
.admin__status {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 5;
  display: grid;
  gap: 12px;
  padding: 14px 16px;
  background: var(--tex-noise), var(--c-bg);
}

.admin__stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  text-align: center;
}

.admin__row {
  display: grid;
  gap: 1px;
}

.admin__row dt {
  font-size: 0.92rem;
}

.admin__row dd {
  font-size: 1.3rem;
  font-variant-numeric: lining-nums tabular-nums;
}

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
  .admin__layout {
    grid-template-columns: minmax(0, 1fr) 300px;
    align-items: start;
    gap: 48px;
  }

  .admin__status {
    grid-column: 2;
    grid-row: 1;
    top: 24px;
    gap: 16px;
    padding: 22px;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.45);
  }

  .admin__stats {
    grid-template-columns: 1fr;
    gap: 0;
    text-align: left;
  }

  .admin__row {
    grid-template-columns: 1fr auto;
    align-items: baseline;
    padding: 9px 4px;
    border-bottom: 1px solid var(--c-line);
  }

  .admin__row dt {
    font-size: 1.15rem;
  }

  .pick-list {
    grid-column: 1;
    grid-row: 1;
  }
}
</style>
