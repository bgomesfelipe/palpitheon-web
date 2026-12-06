<script setup lang="ts">
import { reactive, ref } from 'vue'
import { errorCodes, errorMessage } from '@/api/errors'
import DsButton from '@/components/DsButton.vue'
import DsField from '@/components/DsField.vue'
import DsPanel from '@/components/DsPanel.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { validateNewPassword } from '@/utils/forms'

const auth = useAuthStore()
const ui = useUiStore()

const currentPassword = ref('')
const newPassword = ref('')
const confirmation = ref('')
const errors = reactive({
  current: null as string | null,
  next: null as string | null,
  confirmation: null as string | null,
  form: null as string | null,
})
const submitting = ref(false)

async function submit() {
  errors.current = currentPassword.value ? null : 'Informe a senha atual.'
  errors.next = validateNewPassword(newPassword.value)
  errors.confirmation = newPassword.value === confirmation.value ? null : 'As senhas não conferem.'
  errors.form = null
  if (errors.current || errors.next || errors.confirmation) return

  submitting.value = true
  try {
    await auth.changePassword(currentPassword.value, newPassword.value)
    currentPassword.value = ''
    newPassword.value = ''
    confirmation.value = ''
    ui.notify('Senha alterada.')
  } catch (error) {
    const codes = errorCodes(error)
    if (codes.includes('passwordmismatch')) errors.current = errorMessage(error)
    else if (codes.some((code) => code.startsWith('password'))) errors.next = errorMessage(error)
    else errors.form = errorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="account">
    <PageHeader title="Conta" subtitle="Seus dados de acesso ao bolão." />

    <div class="account__grid">
      <DsPanel class="account__panel">
        <h2 class="account__heading">Jogador</h2>
        <p class="account__name">{{ auth.user?.userName }}</p>
        <p class="account__hint">O username só pode ser alterado pelo admin do bolão.</p>
      </DsPanel>

      <DsPanel as="form" class="account__panel" novalidate @submit.prevent="submit">
        <h2 class="account__heading">Alterar senha</h2>
        <div class="account__fields">
          <DsField
            v-model="currentPassword"
            label="Senha atual"
            type="password"
            autocomplete="current-password"
            :error="errors.current"
          />
          <DsField
            v-model="newPassword"
            label="Nova senha"
            type="password"
            autocomplete="new-password"
            :error="errors.next"
          />
          <DsField
            v-model="confirmation"
            label="Confirme a nova senha"
            type="password"
            autocomplete="new-password"
            :error="errors.confirmation"
          />
          <p v-if="errors.form" class="ds-error" role="alert">{{ errors.form }}</p>
          <DsButton type="submit" variant="confirm" block :loading="submitting">
            {{ submitting ? 'Salvando…' : 'Salvar nova senha' }}
          </DsButton>
        </div>
      </DsPanel>
    </div>
  </section>
</template>

<style scoped>
.account {
  max-width: 920px;
  margin: 0 auto;
}

.account__grid {
  display: grid;
  gap: 24px;
  align-items: start;
}

.account__heading {
  margin-bottom: 14px;
  font-family: var(--font-display);
  font-size: 0.85rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.account__name {
  font-size: 1.7rem;
  overflow-wrap: anywhere;
}

.account__hint {
  margin-top: 10px;
  font-size: 0.98rem;
}

.account__fields {
  display: grid;
  gap: 18px;
}

@media (min-width: 1024px) {
  .account__grid {
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 40px;
  }
}
</style>
