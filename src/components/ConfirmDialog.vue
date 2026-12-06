<!-- Pop-up SIM/NÃO no estilo de base ui/pop_up.jpg ("What is your decision?"). -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId, useTemplateRef } from 'vue'

defineProps<{ message: string; confirmLabel: string; cancelLabel: string }>()
const emit = defineEmits<{ answer: [confirmed: boolean] }>()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const yesButton = useTemplateRef<HTMLButtonElement>('yes')
const noButton = useTemplateRef<HTMLButtonElement>('no')
const messageId = useId()
const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
let answered = false

function answer(confirmed: boolean) {
  if (answered) return
  answered = true
  emit('answer', confirmed)
}

/** Clique no fundo escuro (fora da faixa) vale como NÃO. */
function onDialogClick(event: MouseEvent) {
  if (event.target === dialog.value) answer(false)
}

/** Setas trocam a opção em foco, como no jogo. */
function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  const target = document.activeElement === yesButton.value ? noButton.value : yesButton.value
  target?.focus()
}

/** O mouse também move o "cursor" do menu, para só uma opção ficar realçada. */
function focusOnHover(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
}

onMounted(() => {
  dialog.value?.showModal()
  yesButton.value?.focus()
})

onBeforeUnmount(() => {
  if (dialog.value?.open) dialog.value.close()
  if (previouslyFocused?.isConnected) previouslyFocused.focus()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="confirm"
    :aria-labelledby="messageId"
    @cancel.prevent="answer(false)"
    @click="onDialogClick"
    @keydown="onKeydown"
  >
    <div class="confirm__band">
      <p :id="messageId" class="confirm__message">{{ message }}</p>
      <div class="confirm__divider" aria-hidden="true" />
      <div class="confirm__options">
        <button ref="yes" type="button" class="confirm__option ds-highlight" @click="answer(true)" @mouseenter="focusOnHover">
          {{ confirmLabel }}
        </button>
        <button ref="no" type="button" class="confirm__option ds-highlight" @click="answer(false)" @mouseenter="focusOnHover">
          {{ cancelLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
/* No celular ocupa a largura toda; no computador, para em 860px, centralizado. */
.confirm {
  width: 100%;
  max-width: 860px;
  max-height: none;
  margin: auto;
  padding: 0;
  overflow: visible;
  border: 0;
  background: transparent;
  color: var(--c-text);
}

.confirm[open] {
  animation: confirm-in 0.18s var(--ease);
}

.confirm::backdrop {
  background: rgba(0, 0, 0, 0.55);
}

.confirm__band {
  position: relative;
  padding: 16px 0 12px;
  background:
    var(--tex-noise),
    linear-gradient(90deg, transparent, var(--c-bg) 9%, var(--c-bg) 91%, transparent);
}

.confirm__band::before,
.confirm__band::after,
.confirm__divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--c-line-2) 14%, var(--c-line-2) 86%, transparent);
}

.confirm__band::before,
.confirm__band::after {
  content: '';
  position: absolute;
  right: 0;
  left: 0;
}

.confirm__band::before {
  top: 6px;
}

.confirm__band::after {
  bottom: 6px;
}

.confirm__message {
  max-width: 760px;
  margin: 0 auto;
  padding: 10px 20px 14px;
  font-size: clamp(1.25rem, 1.1rem + 0.8vw, 1.65rem);
  line-height: 1.3;
  text-align: center;
}

.confirm__options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  /*gap: 12px;*/
  max-width: 760px;
  margin: 0 auto;
  padding: 10px 20px 8px;
}

.confirm__option {
  min-height: 50px;
  padding: 6px 24px;
  font-size: 1.4rem;
  letter-spacing: 0.08em;
  text-align: center;
  text-transform: uppercase;
}

@keyframes confirm-in {
  from {
    opacity: 0;
  }
}
</style>
