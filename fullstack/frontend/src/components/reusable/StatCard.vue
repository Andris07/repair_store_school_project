<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: `` },
  highlight: { type: Boolean, default: false }
})
</script>

<template>
  <article
    data-slot="stat-card"
    :class="[
      'flex flex-col gap-1 rounded-xl border p-4',
      highlight ? 'border-accent bg-accent-soft' : 'border-border bg-surface'
    ]"
  >
    <h3 class="text-[11px] leading-4 font-medium tracking-[0.08em] text-text-muted uppercase">{{ label }}</h3>
    <p class="font-heading text-[28px] leading-9 font-semibold text-text">
      <slot>{{ value }}</slot>
    </p>
    <p v-if="hint" class="text-[13px] leading-4 text-text-muted">{{ hint }}</p>
  </article>
</template>
