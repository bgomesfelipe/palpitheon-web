<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { picksApi } from '@/api/endpoints'
import { errorMessage, isApiError } from '@/api/errors'
import type { PicksPage } from '@/api/types'
import DsButton from '@/components/DsButton.vue'
import PicksBoard from '@/components/PicksBoard.vue'
import StateMessage from '@/components/StateMessage.vue'
import { usePolling } from '@/composables/usePolling'
import { POLL_INTERVAL_MS } from '@/config'
import { useCatalogStore } from '@/stores/catalog'
import { useUiStore } from '@/stores/ui'
import { useVotingStore } from '@/stores/voting'
import { quoted } from '@/utils/names'

const props = defineProps<{ userName: string }>()

const router = useRouter()
const catalog = useCatalogStore()
const ui = useUiStore()
const voting = useVotingStore()

const page = ref<PicksPage | null>(null)
const loadError = ref<string | null>(null)
const notFound = ref(false)
const openCategoryId = ref<number | null>(null)

async function fetchPage() {
  page.value = await picksApi.ofUser(props.userName)
}

function handleError(error: unknown) {
  if (isApiError(error, 403)) {
    // RN04: a votação (re)abriu.
    ui.notify('Os palpites dos outros só ficam visíveis depois que a votação fecha.')
    void router.replace({ name: 'my-picks' })
  } else if (isApiError(error, 404)) {
    notFound.value = true
    page.value = null
  } else if (!page.value) {
    loadError.value = errorMessage(error)
  }
}

async function load() {
  loadError.value = null
  notFound.value = false
  try {
    await Promise.all([fetchPage(), catalog.load()])
  } catch (error) {
    handleError(error)
  }
}

onMounted(load)

// Do ranking para outro jogador sem sair da rota: recarrega.
watch(
  () => props.userName,
  () => {
    page.value = null
    openCategoryId.value = null
    void load()
  },
)

// RF11: acertos atualizam conforme os vencedores são marcados.
usePolling(() => fetchPage().catch(handleError), POLL_INTERVAL_MS, () => page.value !== null)

watch(
  () => page.value?.userName,
  (name) => {
    if (name) document.title = `${name} · Palpitheon`
  },
)
</script>

<template>
  <PicksBoard
    v-if="page"
    v-model:open-category-id="openCategoryId"
    :title="`Palpites de ${quoted(page.userName)}`"
    intro="Selecione um card para visualizar mais detalhes da categoria escolhida."
    :page="page"
    :categories-by-id="catalog.byId"
    :editable="false"
    :show-results="true"
    :voting-open="voting.open"
    @missing-category="catalog.load().catch(() => {})"
  >
    <template #before>
      ‹ 
      <RouterLink :to="{ name: 'ranking' }" class="back-link">Ranking</RouterLink>
    </template>
  </PicksBoard>

  <div v-else-if="notFound" class="not-found">
    <StateMessage kind="empty" message="Jogador não encontrado." />
    <DsButton :to="{ name: 'ranking' }">Voltar ao ranking</DsButton>
  </div>
  <StateMessage v-else-if="loadError" kind="error" :message="loadError" @retry="load" />
  <StateMessage v-else kind="loading" />
</template>

<style scoped>
.back-link {
  display: inline-block;
  margin-bottom: 10px;
  font-size: 1.05rem;
  text-decoration-line: underline;
}

.back-link:hover {
  text-decoration: underline;
}

.not-found {
  display: grid;
  justify-items: center;
  padding-bottom: 32px;
}
</style>
