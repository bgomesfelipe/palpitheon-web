<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { rankingApi } from '@/api/endpoints'
import { errorMessage } from '@/api/errors'
import type { Ranking } from '@/api/types'
import DsPanel from '@/components/DsPanel.vue'
import PageHeader from '@/components/PageHeader.vue'
import StateMessage from '@/components/StateMessage.vue'
import { usePolling } from '@/composables/usePolling'
import { EVENT_NAME, POLL_INTERVAL_MS } from '@/config'
import { useAuthStore } from '@/stores/auth'
import { useVotingStore } from '@/stores/voting'

const auth = useAuthStore()
const voting = useVotingStore()

const LOCKED_MESSAGE = `O ranking só estará disponível quando o ${EVENT_NAME} começar.`

const ranking = ref<Ranking | null>(null)
const loadError = ref<string | null>(null)

/** Com a votação aberta a página abre, mas o ranking fica oculto até a cerimônia (a votação fecha). */
const locked = computed(() => voting.open === true)

const subtitle = computed(() => {
  if (locked.value || !ranking.value) return undefined
  const decided = ranking.value.decidedCategories
  return decided === 0
    ? 'Nenhuma categoria apurada ainda: todos empatados por enquanto.'
    : `Categorias apuradas: ${decided}. Selecione um jogador para ver os palpites.`
})

async function fetchRanking() {
  ranking.value = await rankingApi.get()
}

async function load() {
  loadError.value = null
  try {
    await fetchRanking()
  } catch (error) {
    loadError.value = errorMessage(error)
  }
}

// Com a votação aberta, a página só mostra o aviso; carrega o ranking quando ela fecha (o status vem do polling do App).
// Se o status ainda não chegou (null), tenta carregar: a API mostra o ranking de qualquer jeito.
watch(
  locked,
  (isLocked) => {
    if (isLocked) {
      ranking.value = null
    } else if (!ranking.value) {
      void load()
    }
  },
  { immediate: true },
)

// RF11: o ranking muda quando um vencedor é marcado, trocado ou removido.
usePolling(fetchRanking, POLL_INTERVAL_MS, () => ranking.value !== null && !locked.value)

function picksRoute(userName: string): RouteLocationRaw {
  return userName === auth.user?.userName ? { name: 'my-picks' } : { name: 'user-picks', params: { userName } }
}
</script>

<template>
  <section class="ranking">
    <PageHeader title="Ranking" :subtitle="subtitle" />

    <StateMessage v-if="locked" kind="empty" :message="LOCKED_MESSAGE" />

    <template v-else-if="ranking">
      <DsPanel class="ranking__panel">
        <table class="ranking-table">
          <caption class="visually-hidden">
            Jogadores por número de acertos
          </caption>
          <thead>
            <tr>
              <th scope="col" class="col-pos">Pos.</th>
              <th scope="col" class="col-user">Usuário</th>
              <th scope="col" class="col-hits">Acertos</th>
            </tr>
            <!-- Linha vazia entre os títulos e os jogadores, como no "Book of the Guilty" (ranking.jpeg). -->
            <tr class="ranking-table__gap" aria-hidden="true">
              <td colspan="3">&nbsp;</td>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="entry in ranking.entries"
              :key="entry.userId"
              :class="{ 'is-me': entry.userId === auth.user?.id }"
            >
              <td class="col-pos">{{ entry.position }}</td>
              <td class="col-user">
                <RouterLink :to="picksRoute(entry.userName)" class="user-link" >
                  <span class="user-link__name">{{ entry.userName }}</span>
                  <svg
                    class="user-link__icon"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.4"
                    aria-hidden="true"
                  >
                    <path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5" />
                    <path d="M12 9.5v3.2a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V4.8a.8.8 0 0 1 .8-.8h3.2" />
                  </svg>
                  <span v-if="entry.userId === auth.user?.id" class="user-link__me">(você)</span>
                </RouterLink>
              </td>
              <td class="col-hits">{{ entry.hits }}/{{ ranking.decidedCategories }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!ranking.entries.length" class="ranking__empty">Nenhum jogador ainda.</p>
      </DsPanel>
    </template>

    <StateMessage v-else-if="loadError" kind="error" :message="loadError" @retry="load" />
    <StateMessage v-else kind="loading" />
  </section>
</template>

<style scoped>
.ranking {
  max-width: 820px;
  margin: 0 auto;
}

.ranking__panel {
  padding: 22px 14px 18px;
}

.ranking-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 1.12rem;
  font-variant-numeric: lining-nums tabular-nums;
}

/* Todas as linhas internas iguais (mesma cor e espessura), como em ranking.jpeg. A moldura do painel fecha
   a tabela em cima e embaixo. */
.ranking-table th,
.ranking-table td {
  border-bottom: 1px solid var(--c-line);
}

.ranking-table tbody tr:last-child td {
  border-bottom: 0;
}

.ranking-table th {
  padding: 8px 10px;
  font-weight: 400;
  text-align: left;
}

.ranking-table td {
  padding: 10px;
}

.col-pos {
  width: 3.6rem;
}

.col-hits {
  width: 5.2rem;
  text-align: right !important;
}

.col-user {
  overflow: hidden;
}

/* "Nome [ícone] (você)": só o nome é sublinhado. */
.user-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  text-decoration: none;
}

.user-link__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-decoration-line: underline;
  text-decoration-thickness: 1px;
  text-decoration-color: rgb(235 232 227 / 0.45);
}

.user-link__me {
  flex: none;
  color: var(--c-text-2);
  font-size: 0.95rem;
}

.user-link__icon {
  flex: none;
  width: 15px;
  height: 15px;
  color: var(--c-text);
}

/* O seu nome é o único texto do site em dourado; o "(você)" fica em cinza. */
.is-me .user-link,
.is-me .user-link__icon {
  color: var(--c-gold);
}

.is-me .user-link__me {
  color: var(--c-text-2);
}

.is-me .user-link__name {
  text-decoration-color: rgb(217 168 62 / 0.55);
}

/* Em telas estreitas o "(você)" cortaria o nome; o dourado já marca a linha (o texto segue para leitor de tela). */
@media (max-width: 479.98px) {
  .user-link__me {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.ranking__empty {
  padding: 20px 10px 6px;
  text-align: center;
}

@media (min-width: 768px) {
  .ranking__panel {
    padding: 30px 30px 24px;
  }

  .ranking-table {
    font-size: 1.2rem;
  }

  .col-pos {
    width: 5rem;
  }

  .col-hits {
    width: 8rem;
  }
}
</style>
