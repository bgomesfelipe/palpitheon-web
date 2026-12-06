<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { errorMessage } from '@/api/errors'
import AuthScreen from '@/components/AuthScreen.vue'
import DsButton from '@/components/DsButton.vue'
import DsField from '@/components/DsField.vue'
import { useAuthStore } from '@/stores/auth'
import { safeRedirect } from '@/utils/forms'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const userName = ref('')
const password = ref('')
const errors = reactive({ userName: null as string | null, password: null as string | null, form: null as string | null })
const submitting = ref(false)

async function submit() {
  errors.userName = userName.value.trim() ? null : 'Informe o username.'
  errors.password = password.value ? null : 'Informe a senha.'
  errors.form = null
  if (errors.userName || errors.password) return

  submitting.value = true
  try {
    await auth.signIn(userName.value, password.value)
    await router.replace(safeRedirect(route.query.redirect))
  } catch (error) {
    // A API já responde em português ("Username ou senha inválidos.", bloqueio por tentativas).
    errors.form = errorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthScreen title="Entrar">
    <form class="auth-form" novalidate @submit.prevent="submit">
      <DsField
        v-model="userName"
        label="Username"
        autocomplete="username"
        autocapitalize="none"
        spellcheck="false"
        :error="errors.userName"
      />
      <DsField
        v-model="password"
        label="Senha"
        type="password"
        autocomplete="current-password"
        :error="errors.password"
      />
      <p v-if="errors.form" class="ds-error auth-form__error" role="alert">{{ errors.form }}</p>
      <DsButton type="submit" variant="confirm" block :loading="submitting">
        {{ submitting ? 'Entrando…' : 'Entrar' }}
      </DsButton>
    </form>

    <template #footer>
      <p>
        Ainda não tem conta?
        <RouterLink :to="{ name: 'signup', query: route.query }">Criar conta</RouterLink>
      </p>
      <p class="auth-form__hint">Esqueceu a senha? Peça ao admin do bolão para redefinir.</p>
    </template>
  </AuthScreen>
</template>

<style scoped>
.auth-form {
  display: grid;
  gap: 18px;
}

.auth-form__error {
  text-align: center;
}

.auth-form__hint {
  font-size: 0.98rem;
}
</style>
