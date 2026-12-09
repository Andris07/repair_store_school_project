<script setup>
import { computed, useId } from 'vue'

const model = defineModel({ type: String, default: '' })

const props = defineProps({
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  rows: { type: Number, default: 4 },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  optional: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  name: { type: String, default: undefined }
})

const emit = defineEmits(['blur'])
const id = useId()
const describedBy = computed(() => (props.error ? `${id}-error` : props.hint ? `${id}-hint` : undefined))
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="flex items-baseline justify-between text-sm leading-5 font-medium text-text">
      <span>{{ label }}</span>
      <span v-if="optional" class="font-normal text-text-muted">opcionális</span>
    </label>
    <textarea
      :id="id"
      v-model="model"
      :name="name"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :class="[
        'w-full resize-y rounded-sm border bg-surface px-3.5 py-3 text-base leading-6 text-text placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-60',
        error ? 'border-danger' : 'border-border'
      ]"
      @blur="emit('blur')"
    />
    <p v-if="error" :id="`${id}-error`" class="text-sm leading-5 text-danger">{{ error }}</p>
    <p v-else-if="hint" :id="`${id}-hint`" class="text-sm leading-5 text-text-muted">{{ hint }}</p>
  </div>
</template>
