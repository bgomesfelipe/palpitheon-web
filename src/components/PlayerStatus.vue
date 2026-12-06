<!-- Resumo do jogador, como o painel de status do inventário: votação, palpites e acertos (RF09). -->
<script setup lang="ts">
import DsPanel from './DsPanel.vue'

defineProps<{
  userName: string
  picked: number
  total: number
  votingOpen: boolean | null
  showResults: boolean
  hits: number
  decided: number
}>()
</script>

<template>
  <DsPanel as="aside" class="player-status" aria-label="Resumo dos palpites">
    <p class="player-status__name">{{ userName }}</p>
    <dl class="player-status__stats">
      <div class="player-status__row">
        <dt>Votação</dt>
        <dd>{{ votingOpen === null ? '—' : votingOpen ? 'Aberta' : 'Encerrada' }}</dd>
      </div>
      <div class="player-status__row">
        <dt>Palpites</dt>
        <dd>{{ picked }}/{{ total }}</dd>
      </div>
      <div v-if="showResults" class="player-status__row">
        <dt>Acertos</dt>
        <dd>{{ hits }}/{{ decided }}</dd>
      </div>
    </dl>
  </DsPanel>
</template>

<style scoped>
/* Sempre à vista: no celular fica preso no topo da tela; no desktop, na coluna lateral.
   No celular o fundo é o mesmo da página (parece sem fundo), só para esconder os cards que passam por baixo. */
.player-status {
  position: sticky;
  top: env(safe-area-inset-top, 0px);
  z-index: 5;
  padding: 14px 16px 12px;
  background: var(--tex-noise), var(--c-bg);
}

.player-status__name {
  margin-bottom: 10px;
  padding: 2px 8px 10px;
  border-bottom: 1px solid var(--c-line);
  font-size: 1.22rem;
  text-align: center;
  overflow-wrap: anywhere;
}

/* Mobile: três colunas compactas (rótulo em cima, valor embaixo). */
.player-status__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
  gap: 8px;
  text-align: center;
}

.player-status__row {
  display: grid;
  gap: 1px;
}

.player-status__row dt {
  font-size: 0.92rem;
}

.player-status__row dd {
  font-size: 1.3rem;
  font-variant-numeric: lining-nums tabular-nums;
}

/* Desktop: coluna lateral, uma linha por atributo, como no jogo. */
@media (min-width: 1024px) {
  /* Sombra sutil para o painel parecer apoiado sobre a janela. */
  .player-status {
    top: 24px;
    padding: 22px 22px 14px;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.45);
  }

  .player-status__name {
    margin-bottom: 6px;
    border: 1px solid var(--c-line);
    padding: 6px 10px;
  }

  .player-status__stats {
    grid-template-columns: 1fr;
    gap: 0;
    text-align: left;
  }

  .player-status__row {
    grid-template-columns: 1fr auto;
    align-items: baseline;
    padding: 9px 4px;
    border-bottom: 1px solid var(--c-line);
  }

  .player-status__row:last-child {
    border-bottom: 0;
  }

  .player-status__row dt {
    font-size: 1.15rem;
  }
}
</style>
