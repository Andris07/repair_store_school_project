<script setup>
defineProps(
{
  eyebrow:
  {
    type: String,
    default: ``
  },
  title:
  {
    type: String,
    required: true
  },
  description:
  {
    type: String,
    default: ``
  },
  headingId:
  {
    type: String,
    default: undefined
  }
});
</script>

<template>
  <div data-slot="section-heading" class="flex flex-wrap items-end justify-between gap-4">
    <div class="flex max-w-2xl flex-col gap-2">
      <p v-if="eyebrow" class="text-[12px] leading-4 font-semibold tracking-[0.08em] text-accent uppercase">{{ eyebrow }}</p>
      <h2 :id="headingId" class="font-heading text-[28px] leading-9 font-semibold text-text">{{ title }}</h2>
      <p v-if="description" class="text-sm leading-5 text-text-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
