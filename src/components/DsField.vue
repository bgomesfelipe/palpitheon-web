<!-- Campo de formulário: rótulo, input e mensagem de erro. Atributos extras vão para o input.
     Campos type="password" ganham um botão para mostrar/ocultar a senha. -->
<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ required: true })
defineProps<{ label: string; error?: string | null }>()

const attrs = useAttrs()
const id = useId()
const errorId = `${id}-error`

const isPassword = computed(() => attrs.type === 'password')
const revealed = ref(false)
const inputType = computed(() => (isPassword.value && revealed.value ? 'text' : (attrs.type as string | undefined)))
</script>

<template>
  <div class="ds-field" :class="{ 'has-error': !!error }">
    <label class="ds-field__label" :for="id">{{ label }}</label>
    <div class="ds-field__control">
      <input
        :id="id"
        v-model="model"
        class="ds-field__input"
        :class="{ 'ds-field__input--with-toggle': isPassword }"
        v-bind="$attrs"
        :type="inputType"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? errorId : undefined"
      />
      <button
        v-if="isPassword"
        type="button"
        class="ds-field__toggle"
        :aria-label="revealed ? 'Ocultar senha' : 'Mostrar senha'"
        :title="revealed ? 'Ocultar senha' : 'Mostrar senha'"
        :aria-pressed="revealed"
        :aria-controls="id"
        @click="revealed = !revealed"
      >
        <svg v-if="!revealed" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.9 3.9" />
          <path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          <path d="M3 3l18 18" />
        </svg>
      </button>
    </div>
    <p v-if="error" :id="errorId" class="ds-field__message">{{ error }}</p>
  </div>
</template>

<style scoped>
.ds-field {
  display: grid;
  gap: 6px;
}

.ds-field__label {
  font-size: 1.02rem;
  letter-spacing: 0.02em;
}

.ds-field__control {
  position: relative;
}

.ds-field__input {
  width: 100%;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid var(--c-line);
  border-bottom-color: var(--c-line-2);
  border-radius: 0;
  background: rgba(0, 0, 0, 0.42);
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.5);
  color: var(--c-text);
  caret-color: var(--c-text);
  font-size: 1.12rem; /* 16px ou mais: o iOS não dá zoom ao focar */
  transition: border-color 0.15s var(--ease);
}

.ds-field__input--with-toggle {
  padding-right: 52px;
}

/* O Edge tem um botão de revelar próprio; escondido para não duplicar. */
.ds-field__input::-ms-reveal {
  display: none;
}

.ds-field__input:focus {
  outline: none;
  border-color: var(--c-detail);
}

.ds-field__input:-webkit-autofill {
  -webkit-text-fill-color: var(--c-text);
  box-shadow: inset 0 0 0 1000px var(--c-slot);
}

.has-error .ds-field__input {
  border-color: #7a2a22;
}

.ds-field__toggle {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 48px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  background: none;
  color: var(--c-text);
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.15s var(--ease);
}

.ds-field__toggle:hover,
.ds-field__toggle:focus-visible {
  opacity: 1;
}

.ds-field__toggle:focus-visible {
  outline: 1px solid var(--c-detail);
  outline-offset: -4px;
}

.ds-field__toggle svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.ds-field__message {
  color: var(--c-danger-text);
  font-size: 0.95rem;
  line-height: 1.35;
}
</style>
