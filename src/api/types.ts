// Espelho dos DTOs da API (palpitheon-api). O ASP.NET serializa em camelCase.

export interface CurrentUser {
  id: string
  userName: string
}

export interface VotingStatus {
  votingOpen: boolean
  updatedAt: string
}

export interface CategoryNominee {
  id: number
  name: string
  description: string | null
  imageUrl: string | null
  isWinner: boolean
}

export interface Category {
  id: number
  name: string
  description: string | null
  displayOrder: number
  nominees: CategoryNominee[]
}

export interface PickNominee {
  id: number
  name: string
  imageUrl: string | null
}

export interface PickCard {
  categoryId: number
  categoryName: string
  /** null quando o usuário não palpitou na categoria. */
  pick: PickNominee | null
  winnerNomineeId: number | null
  /** null enquanto a categoria não tem vencedor; false se errou ou não palpitou. */
  isHit: boolean | null
}

export interface PicksPage {
  userId: string
  userName: string
  /** Acertos (RF09). */
  hits: number
  /** Categorias com vencedor definido (RF09). */
  decidedCategories: number
  cards: PickCard[]
}

export interface RankingEntry {
  /** DENSE_RANK: empates dividem a posição (1º, 1º, 2º). */
  position: number
  userId: string
  userName: string
  hits: number
}

export interface Ranking {
  decidedCategories: number
  entries: RankingEntry[]
}
