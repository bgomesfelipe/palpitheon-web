import type { RouteLocationRaw } from 'vue-router'

export interface NavItem {
  key: string
  label: string
  /** Link para uma rota... */
  to?: RouteLocationRaw
  /** ...ou uma ação (ex.: Sair). */
  action?: () => void
  /** Item visível, mas indisponível (cinza, como o "System" do menu do jogo). */
  disabled?: boolean
}
