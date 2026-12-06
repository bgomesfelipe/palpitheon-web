import { onBeforeUnmount, onMounted, toValue, watch, type MaybeRefOrGetter } from 'vue'

/**
 * Executa `task` a cada `intervalMs` enquanto `enabled` for verdadeiro e a aba estiver visível.
 * Ao voltar para a aba (ex.: celular desbloqueado durante a cerimônia), executa na hora,
 * já que o navegador segura os timers de abas em segundo plano.
 * Os erros ficam com quem chama: aqui eles são ignorados para o polling seguir rodando.
 */
export function usePolling(
  task: () => unknown,
  intervalMs: number,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  let timer: number | undefined
  let running = false

  async function run() {
    if (running) return
    running = true
    try {
      await task()
    } catch {
      // A próxima rodada tenta de novo.
    } finally {
      running = false
    }
  }

  function stop() {
    window.clearInterval(timer)
    timer = undefined
  }

  function start() {
    stop()
    timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void run()
    }, intervalMs)
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible' && toValue(enabled)) void run()
  }

  watch(
    () => toValue(enabled),
    (on) => (on ? start() : stop()),
    { immediate: true },
  )

  onMounted(() => document.addEventListener('visibilitychange', onVisibilityChange))
  onBeforeUnmount(() => {
    stop()
    document.removeEventListener('visibilitychange', onVisibilityChange)
  })
}
