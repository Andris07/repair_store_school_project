<script setup>
import { nextTick, ref, watch } from 'vue';
import { X } from '@lucide/vue';

const open = defineModel(`open`, { type: Boolean, default: false });

defineProps({
  title:
  {
    type: String,
    required: true
  },
  description:
  {
    type: String,
    default: ``
  }
});

const emit = defineEmits([`close`]);
const dialog = ref(null);

watch(
  open,
  async (value) =>
  {
    await nextTick();
    if (!dialog.value) return;
    if (value && !dialog.value.open) dialog.value.showModal();
    if (!value && dialog.value.open) dialog.value.close();
  },
  { immediate: true }
);

function close()
{
  open.value = false;
  emit(`close`);
}

// esc key / native close
function onClose()
{
  if (open.value) close();
}

function onBackdrop(event)
{
  if (event.target === dialog.value) close();
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto max-h-[calc(100%-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-border bg-surface p-0 text-text backdrop:bg-black/50"
    @close="onClose"
    @click="onBackdrop"
  >
    <div v-if="open" class="flex flex-col gap-5 p-6">
      <header class="flex items-start justify-between gap-4">
        <div class="flex flex-col gap-1">
          <h2 class="font-heading text-xl leading-7 font-semibold">{{ title }}</h2>
          <p v-if="description" class="text-sm leading-5 text-text-muted">{{ description }}</p>
        </div>
        <button
          type="button"
          class="-mt-1 -mr-2 cursor-pointer rounded-sm p-1.5 text-text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
          @click="close"
        >
          <X class="size-5" aria-hidden="true" />
          <span class="sr-only">Bezárás</span>
        </button>
      </header>

      <slot :close="close" />
    </div>
  </dialog>
</template>
