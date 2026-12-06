<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { picksApi } from '@/api/endpoints'
import { errorMessage, isApiError } from '@/api/errors'
import type { CategoryNominee, PickCard, PicksPage } from '@/api/types'
import PicksBoard from '@/components/PicksBoard.vue'
import StateMessage from '@/components/StateMessage.vue'
import { usePolling } from '@/composables/usePolling'
import { EVENT_NAME, POLL_INTERVAL_MS } from '@/config'
import { useCatalogStore } from '@/stores/catalog'
import { useUiStore } from '@/stores/ui'
import { useVotingStore } from '@/stores/voting'

const voting = useVotingStore()
const catalog = useCatalogStore()
const ui = useUiStore()

const page = ref<PicksPage | null>(null)
const loadError = ref<string | null>(null)
const openCategoryId = ref<number | null>(null)
const savingNomineeId = ref<number | null>(null)
const dialogError = ref<string | null>(null)

const editable = computed(() => voting.open === true)
const showResults = computed(() => voting.open === false)

const intro = computed(() =>
  editable.value
    ? `Selecione um card de categoria e indique o participante que você considera o provável vencedor. Após o início do ${EVENT_NAME}, não será mais possível registrar ou alterar palpites.`
    : 'Selecione um card para visualizar mais detalhes da categoria escolhida.',
)

async function load() {
  loadError.value = null
  try {
    const [mine] = await Promise.all([picksApi.mine(), catalog.load(), voting.ensureLoaded()])
    page.value = mine
  } catch (error) {
    loadError.value = errorMessage(error)
  }
}

async function refreshPicks() {
  page.value = await picksApi.mine()
}

onMounted(load)

// RF11: com a votação fechada, os vencedores podem ser marcados a qualquer momento.
usePolling(refreshPicks, POLL_INTERVAL_MS, () => showResults.value && page.value !== null)

// A votação abriu ou fechou: recarrega para trocar entre o modo de escolha e o de resultado.
watch(
  () => voting.open,
  (now, before) => {
    if (before !== null && now !== before && page.value) refreshPicks().catch(() => {})
  },
)

watch(openCategoryId, () => {
  dialogError.value = null
})

async function choose(card: PickCard, nominee: CategoryNominee) {
  if (!editable.value || savingNomineeId.value !== null) return

  // Tocar no palpite atual só fecha o modal.
  if (card.pick?.id === nominee.id) {
    openCategoryId.value = null
    return
  }

  const question = card.pick ? `Trocar seu palpite para '${nominee.name}'?` : `Confirmar palpite em ${nominee.name}?`
  if (!(await ui.confirm(question))) return

  savingNomineeId.value = nominee.id
  dialogError.value = null
  try {
    await picksApi.set(card.categoryId, nominee.id)
    const target = page.value?.cards.find((c) => c.categoryId === card.categoryId)
    if (target) target.pick = { id: nominee.id, name: nominee.name, imageUrl: nominee.imageUrl }
    openCategoryId.value = null
    ui.notify('Palpite registrado.')
  } catch (error) {
    if (isApiError(error, 409)) {
      dialogError.value = 'A votação foi encerrada: não é mais possível registrar ou alterar palpites.'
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
  <PicksBoard
    v-if="page"
    v-model:open-category-id="openCategoryId"
    title="Meus Palpites"
    :intro="intro"
    :page="page"
    :categories-by-id="catalog.byId"
    :editable="editable"
    :show-results="showResults"
    :voting-open="voting.open"
    :saving-nominee-id="savingNomineeId"
    :dialog-error="dialogError"
    @choose="choose"
    @missing-category="catalog.load().catch(() => {})"
  />
  <StateMessage v-else-if="loadError" kind="error" :message="loadError" @retry="load" />
  <StateMessage v-else kind="loading" />
</template>
