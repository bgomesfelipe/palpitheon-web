import { defineStore } from 'pinia'
import { ref } from 'vue'
import { votingApi } from '@/api/endpoints'

export const useVotingStore = defineStore('voting', () => {
  /** Votação aberta? null enquanto o status ainda não foi carregado. */
  const open = ref<boolean | null>(null)
  let pending: Promise<void> | null = null

  /** Busca o status na API. Chamadas simultâneas compartilham a mesma requisição. */
  function refresh(): Promise<void> {
    pending ??= votingApi
      .status()
      .then((status) => {
        open.value = status.votingOpen
      })
      .finally(() => {
        pending = null
      })
    return pending
  }

  async function ensureLoaded() {
    if (open.value === null) await refresh()
  }

  function reset() {
    open.value = null
  }

  return { open, refresh, ensureLoaded, reset }
})
