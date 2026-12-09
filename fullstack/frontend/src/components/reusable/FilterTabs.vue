<script setup>
const model = defineModel({ type: [String, Number, null], default: null })

defineProps({
  options:
  {
    type: Array,
    required: true,
    validator: (options) => options.every((o) => o && `key` in o && typeof o.label === `string`)
  },
  label: { type: String, default: `Szűrés` }
})
</script>

<template>
  <div data-slot="filter-tabs" role="group" :aria-label="label" class="flex flex-wrap gap-2">
    <button
      v-for="option in options"
      :key="option.key ?? `all`"
      type="button"
      :aria-pressed="model === option.key"
      :class="[
        'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] leading-5 font-semibold transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        model === option.key
          ? 'border-text bg-text text-bg'
          : 'border-border bg-surface text-text hover:bg-surface-2'
      ]"
      @click="model = option.key"
    >
      {{ option.label }}
      <span
        v-if="option.count !== undefined"
        :class="['text-[12px] font-medium', model === option.key ? 'opacity-80' : 'text-text-muted']"
      >{{ option.count }}</span>
    </button>
  </div>
</template>
