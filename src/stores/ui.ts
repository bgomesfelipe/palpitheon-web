import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

export type ToastTone = 'info' | 'error'

export interface Toast {
  id: number
  message: string
  tone: ToastTone
}

export interface ConfirmRequest {
  id: number
  message: string
  confirmLabel: string
  cancelLabel: string
  resolve: (confirmed: boolean) => void
}

/** Avisos rápidos (toast) e o pop-up de confirmação SIM/NÃO (pop_up.jpg). */
export const useUiStore = defineStore('ui', () => {
  let nextId = 1

  const toast = ref<Toast | null>(null)
  let toastTimer: number | undefined

  function notify(message: string, tone: ToastTone = 'info', durationMs = 3200) {
    window.clearTimeout(toastTimer)
    toast.value = { id: nextId++, message, tone }
    toastTimer = window.setTimeout(() => {
      toast.value = null
    }, durationMs)
  }

  function dismissToast() {
    window.clearTimeout(toastTimer)
    toast.value = null
  }

  const confirmation = shallowRef<ConfirmRequest | null>(null)

  /** Abre o pop-up e resolve com true (SIM) ou false (NÃO, Esc ou clique fora). */
  function confirm(message: string, labels: { confirm?: string; cancel?: string } = {}): Promise<boolean> {
    confirmation.value?.resolve(false) // só um pop-up por vez
    return new Promise((resolve) => {
      confirmation.value = {
        id: nextId++,
        message,
        confirmLabel: labels.confirm ?? 'Sim',
        cancelLabel: labels.cancel ?? 'Não',
        resolve,
      }
    })
  }

  function answerConfirmation(confirmed: boolean) {
    const current = confirmation.value
    confirmation.value = null
    current?.resolve(confirmed)
  }

  return { toast, notify, dismissToast, confirmation, confirm, answerConfirmation }
})
