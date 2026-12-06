<!-- Campo de formulário: rótulo, input e mensagem de erro. Atributos extras vão para o input. -->
<script setup lang="ts">
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ required: true })
defineProps<{ label: string; error?: string | null }>()

const id = useId()
const errorId = `${id}-error`
</script>

<template>
  <div class="ds-field" :class="{ 'has-error': !!error }">
    <label class="ds-field__label" :for="id">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="ds-field__input"
      v-bind="$attrs"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? errorId : undefined"
    />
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

.ds-field__message {
  color: var(--c-danger-text);
  font-size: 0.95rem;
  line-height: 1.35;
}
</style>
