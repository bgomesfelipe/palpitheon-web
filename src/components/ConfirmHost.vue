<!-- Mostra o pop-up pedido por ui.confirm(), de qualquer lugar do app. -->
<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import ConfirmDialog from './ConfirmDialog.vue'

const ui = useUiStore()
</script>

<template>
  <ConfirmDialog
    v-if="ui.confirmation"
    :key="ui.confirmation.id"
    :message="ui.confirmation.message"
    :confirm-label="ui.confirmation.confirmLabel"
    :cancel-label="ui.confirmation.cancelLabel"
    @answer="ui.answerConfirmation"
  />
</template>
