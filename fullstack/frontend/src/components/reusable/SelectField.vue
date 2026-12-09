<script setup>
import { computed, useId } from 'vue';

const model = defineModel({ type: [String, Number], default: null });

const props = defineProps(
{
  label:
  {
    type: String,
    required: true
  },
  options:
  {
    type: Array,
    default: () => []
  },
  placeholder:
  {
    type: String,
    default: `Válassz…`
  },
  name:
  {
    type: String,
    default: undefined
  },
  error:
  {
    type: String,
    default: ``
  },
  hint:
  {
    type: String,
    default: ``
  },
  optional:
  {
    type: Boolean,
    default: false
  },
  disabled:
  {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits([`blur`]);

const id = useId();
const hintId = `${id}-hint`;
const errorId = `${id}-error`;

const describedBy = computed(() =>
{
  if (props.error) return errorId;
  if (props.hint) return hintId;
  return undefined;
});

const selected = computed(
{
  get: () => (model.value === null || model.value === undefined ? `` : String(model.value)),
  set: (value) =>
  {
    const option = props.options.find((o) => String(o.value) === value);
    model.value = option ? option.value : null;
  }
});
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="flex items-baseline justify-between text-sm leading-5 font-medium text-text">
      <span>{{ label }}</span>
      <span v-if="optional" class="font-normal text-text-muted">opcionális</span>
    </label>

    <select
      :id="id"
      v-model="selected"
      :name="name"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :class="[
        'w-full cursor-pointer rounded-sm border bg-surface px-3.5 py-3 text-base leading-6 text-text',
        'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-default disabled:opacity-60',
        error ? 'border-danger' : 'border-border',
        selected === '' ? 'text-text-muted' : ''
      ]"
      @blur="emit('blur')"
    >
      <option value="" :disabled="!optional">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="String(option.value)" :disabled="option.disabled" class="text-text">
        {{ option.label }}
      </option>
    </select>

    <p v-if="error" :id="errorId" class="text-sm leading-5 text-danger">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="text-sm leading-5 text-text-muted">{{ hint }}</p>
  </div>
</template>
