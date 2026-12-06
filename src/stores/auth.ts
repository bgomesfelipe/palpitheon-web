import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/api/endpoints'
import type { CurrentUser } from '@/api/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<CurrentUser | null>(null)
  let initialization: Promise<void> | null = null

  /** Descobre uma única vez, na primeira navegação, se o cookie ainda tem uma sessão válida. */
  function init(): Promise<void> {
    initialization ??= authApi
      .me()
      .then((me) => {
        user.value = me
      })
      .catch(() => {
        // 401 (sem sessão) ou API fora do ar: segue sem usuário, e o login mostra o erro se houver.
        user.value = null
      })
    return initialization
  }

  async function signIn(userName: string, password: string) {
    user.value = await authApi.signIn(userName.trim(), password)
  }

  /** A API já deixa o usuário logado depois do cadastro. */
  async function signUp(userName: string, password: string) {
    user.value = await authApi.signUp(userName.trim(), password)
  }

  async function logout() {
    try {
      await authApi.logout()
    } finally {
      user.value = null
    }
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    await authApi.changePassword(currentPassword, newPassword)
  }

  /** Sessão perdida (401 em alguma chamada): esquece o usuário sem chamar a API. */
  function forget() {
    user.value = null
  }

  return { user, init, signIn, signUp, logout, changePassword, forget }
})
