import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { categoriesApi } from '@/api/endpoints'
import type { Category } from '@/api/types'

/**
 * Categorias com os indicados (nome, descrição, imagem), usadas pelo modal de cada categoria.
 * Elas quase não mudam, então não entram no polling; o vencedor vem dos cards de palpites.
 */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const byId = computed(() => new Map(categories.value.map((category) => [category.id, category])))
  let pending: Promise<void> | null = null

  function load(): Promise<void> {
    pending ??= categoriesApi
      .list()
      .then((list) => {
        categories.value = list
      })
      .finally(() => {
        pending = null
      })
    return pending
  }

  return { categories, byId, load }
})
