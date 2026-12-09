<script setup>
import { nextTick, ref, watch } from 'vue'

const open = defineModel('open', { type: Boolean, default: false })

defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Megerősít' },
  cancelText: { type: String, default: 'Mégse' },
  danger: { type: Boolean, default: false },
  busy: { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel'])
const dialog = ref(null)

watch(
  open,
  async (value) => {
    await nextTick()
    if (!dialog.value) return
    if (value && !dialog.value.open) dialog.value.showModal()
    if (!value && dialog.value.open) dialog.value.close()
  },
  { immediate: true }
)

function cancel() {
  open.value = false
  emit('cancel')
}

function onClose() {
  if (open.value) {
    open.value = false
    emit('cancel')
  }
}

function onBackdrop(event) {
  if (event.target === dialog.value) cancel()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl border border-border bg-surface p-0 text-text backdrop:bg-black/50"
    @close="onClose"
    @click="onBackdrop"
  >
    <div class="flex flex-col gap-4 p-6">
      <h2 class="font-heading text-xl leading-7 font-semibold">{{ title }}</h2>
      <p v-if="message" class="text-sm leading-5 text-text-muted">{{ message }}</p>
      <div class="flex flex-wrap justify-end gap-2 pt-2">
        <button
          type="button"
          class="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2 text-[15px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
          @click="cancel"
        >
          {{ cancelText }}
        </button>
        <button
          type="button"
          :disabled="busy"
          :class="[
            'cursor-pointer rounded-sm border px-4 py-2 text-[15px] leading-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-60',
            danger ? 'border-danger bg-danger text-bg focus-visible:outline-danger' : 'border-accent bg-accent text-accent-text focus-visible:outline-accent'
          ]"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </dialog>
</template>
