<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { errorCodes, errorMessage } from '@/api/errors'
import AuthScreen from '@/components/AuthScreen.vue'
import DsButton from '@/components/DsButton.vue'
import DsField from '@/components/DsField.vue'
import { useAuthStore } from '@/stores/auth'
import { USERNAME_MAX_LENGTH, safeRedirect, validateNewPassword, validateUserName } from '@/utils/forms'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const userName = ref('')
const password = ref('')
const confirmation = ref('')
const errors = reactive({
  userName: null as string | null,
  password: null as string | null,
  confirmation: null as string | null,
  form: null as string | null,
})
const submitting = ref(false)

async function submit() {
  errors.userName = validateUserName(userName.value)
  errors.password = validateNewPassword(password.value)
  errors.confirmation = password.value === confirmation.value ? null : 'As senhas não conferem.'
  errors.form = null
  if (errors.userName || errors.password || errors.confirmation) return

  submitting.value = true
  try {
    await auth.signUp(userName.value, password.value)
    await router.replace(safeRedirect(route.query.redirect))
  } catch (error) {
    const codes = errorCodes(error)
    if (codes.some((code) => code.includes('username'))) errors.userName = errorMessage(error)
    else if (codes.some((code) => code.startsWith('password'))) errors.password = errorMessage(error)
    else errors.form = errorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <AuthScreen title="Criar conta">
    <form class="auth-form" novalidate @submit.prevent="submit">
      <DsField
        v-model="userName"
        label="Username"
        autocomplete="username"
        autocapitalize="none"
        spellcheck="false"
        :maxlength="USERNAME_MAX_LENGTH"
        :error="errors.userName"
      />
      <DsField
        v-model="password"
        label="Senha"
        type="password"
        autocomplete="new-password"
        :error="errors.password"
      />
      <DsField
        v-model="confirmation"
        label="Confirme a senha"
        type="password"
        autocomplete="new-password"
        :error="errors.confirmation"
      />
      <p v-if="errors.form" class="ds-error auth-form__error" role="alert">{{ errors.form }}</p>
      <DsButton type="submit" variant="confirm" block :loading="submitting">
        {{ submitting ? 'Criando conta…' : 'Criar conta' }}
      </DsButton>
    </form>

    <template #footer>
      <p>
        Já tem conta?
        <RouterLink :to="{ name: 'login', query: route.query }">Entrar</RouterLink>
      </p>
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
</style>
