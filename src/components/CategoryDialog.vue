<!--
  Modal da categoria (wireframes de indicados):
  - votação aberta: "Escolha seu indicado:" e os indicados viram botões;
  - fechada sem vencedor: "Indicados:" só leitura;
  - com vencedor: "Vencedor:" em destaque e os demais em "Indicados:".
  Com a votação fechada, o modal não mostra nada sobre o palpite do dono da página (acerto, erro ou escolha).
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'
import type { Category, CategoryNominee, PickCard } from '@/api/types'
import NomineeImage from './NomineeImage.vue'
import NomineeTile from './NomineeTile.vue'

const props = defineProps<{
  category: Category
  card: PickCard
  editable: boolean
  savingNomineeId?: number | null
  error?: string | null
  /** Título da lista no modo de escolha (padrão: "Escolha seu indicado:"). */
  chooseLabel?: string
}>()
const emit = defineEmits<{ close: []; choose: [nominee: CategoryNominee] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()
const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null

const pickId = computed(() => props.card.pick?.id ?? null)

/** O vencedor vem do card (atualizado pelo polling), não do catálogo em cache. */
const winner = computed(() => {
  if (props.editable || props.card.winnerNomineeId === null) return null
  return props.category.nominees.find((nominee) => nominee.id === props.card.winnerNomineeId) ?? null
})

const nominees = computed(() => {
  const winnerId = winner.value?.id
  return winnerId === undefined ? props.category.nominees : props.category.nominees.filter((n) => n.id !== winnerId)
})

const isSaving = computed(() => props.savingNomineeId != null)
const listLabel = computed(() => (props.editable ? (props.chooseLabel ?? 'Escolha seu indicado:') : 'Indicados:'))

/** Clique no fundo escuro (fora do painel) fecha o modal. */
function onDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) emit('close')
}

onMounted(() => dialog.value?.showModal())

onBeforeUnmount(() => {
  dialog.value?.close()
  if (opener?.isConnected) opener.focus()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="category-dialog"
    :aria-labelledby="titleId"
    @cancel.prevent="emit('close')"
    @click="onDialogClick"
  >
    <div class="category-dialog__frame">
      <div class="category-dialog__bar">
        <button type="button" class="category-dialog__close ds-highlight" aria-label="Fechar" @click="emit('close')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
      </div>

      <header class="category-dialog__head">
        <h2 :id="titleId" class="category-dialog__title">{{ category.name }}</h2>
        <p v-if="category.description" class="category-dialog__desc">{{ category.description }}</p>
      </header>

      <p v-if="error" class="category-dialog__error ds-error" role="alert">{{ error }}</p>

      <section v-if="winner" class="category-dialog__winner">
        <h3 class="ds-label category-dialog__label is-centered">Vencedor:</h3>
        <figure class="winner">
          <span class="winner__frame">
            <NomineeImage :src="winner.imageUrl" :alt="winner.name" />
          </span>
          <figcaption class="winner__caption">
            <span class="winner__name">{{ winner.name }}</span>
            <span v-if="winner.description" class="winner__desc">{{ winner.description }}</span>
          </figcaption>
        </figure>
      </section>

      <section class="category-dialog__nominees">
        <h3 v-if="nominees.length" class="ds-label category-dialog__label">{{ listLabel }}</h3>
        <ul v-if="nominees.length" class="nominee-grid">
          <li v-for="nominee in nominees" :key="nominee.id">
            <NomineeTile
              :nominee="nominee"
              :interactive="editable"
              :selected="editable && nominee.id === pickId"
              :saving="savingNomineeId === nominee.id"
              :disabled="isSaving"
              @select="emit('choose', nominee)"
            />
          </li>
        </ul>
        <p v-else-if="!winner" class="category-dialog__note">Nenhum indicado cadastrado nesta categoria ainda.</p>

      </section>
    </div>
  </dialog>
</template>

<style scoped>
/* Mobile: tela cheia. */
.category-dialog {
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 0;
  background: var(--tex-noise), var(--c-bg);
  color: var(--c-text);
}

.category-dialog[open] {
  animation: dialog-in 0.2s var(--ease);
}

.category-dialog::backdrop {
  background: rgba(0, 0, 0, 0.8);
}

.category-dialog__frame {
  --pad: 18px;

  position: relative;
  min-height: 100%;
  padding: 0 var(--pad) calc(36px + env(safe-area-inset-bottom));
}

.category-dialog__bar {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  justify-content: flex-end;
  margin: 0 calc(-1 * var(--pad));
  padding: calc(8px + env(safe-area-inset-top)) 8px 4px;
  background: linear-gradient(var(--c-bg) 62%, transparent);
}

.category-dialog__close {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  color: var(--c-text);
}

.category-dialog__close svg {
  width: 30px;
  height: 30px;
}

.category-dialog__head {
  margin-top: -6px;
}

.category-dialog__title {
  font-size: clamp(1.85rem, 1.5rem + 1.5vw, 2.5rem);
  overflow-wrap: anywhere;
}

.category-dialog__desc {
  max-width: 70ch;
  margin-top: 10px;
}

.category-dialog__error {
  margin-top: 16px;
  padding: 10px 14px;
  border: 1px solid #5c1f19;
  background: rgba(80, 20, 14, 0.25);
}

.category-dialog__label {
  margin: 30px 0 14px;
}

.category-dialog__label.is-centered {
  text-align: center;
}

.category-dialog__note {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  margin-top: 20px;
}

.nominee-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 10px;
}

/* Vencedor em destaque, com uma linha marrom em volta */
.winner {
  display: grid;
  justify-items: center;
  margin: 0;
  text-align: center;
}

.winner__frame {
  display: block;
  width: min(300px, 80%);
  aspect-ratio: 1;
  border: 1px solid var(--c-detail);
  background: var(--c-slot);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7);
}

.winner__caption {
  display: grid;
  justify-items: center;
  gap: 4px;
  margin-top: 18px;
}

.winner__name {
  color: var(--c-text);
  font-size: 1.6rem;
  font-weight: 500;
  line-height: 1.2;
}

.winner__desc {
  font-size: 0.98rem;
}

@media (min-width: 600px) {
  .nominee-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px 14px;
  }
}

/* Desktop: painel centralizado com uma linha simples em volta. */
@media (min-width: 900px) {
  .category-dialog {
    width: min(1000px, calc(100% - 64px));
    height: auto;
    max-height: calc(100% - 64px);
    margin: auto;
    border: 1px solid var(--c-line-2);
    background:
      var(--tex-noise),
      var(--tex-grunge),
      var(--c-panel);
    box-shadow: 0 40px 110px rgba(0, 0, 0, 0.85);
  }

  .category-dialog__frame {
    --pad: 48px;

    min-height: 0;
    padding-bottom: 44px;
  }

  .category-dialog__bar {
    padding: 14px 14px 0;
    background: linear-gradient(var(--c-panel) 55%, transparent);
  }

  .nominee-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px 16px;
  }
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
</style>
