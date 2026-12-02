<script setup>
defineProps(
{
  steps:
  {
    type: Array,
    required: true,
    validator: (steps) => steps.every((s) => typeof s?.title === `string`)
  }
});

const number = (index) => String(index + 1).padStart(2, `0`);
</script>

<template>
  <ol data-slot="process-steps" class="grid gap-8 md:grid-cols-3">
    <li v-for="(step, index) in steps" :key="step.title" class="flex flex-col gap-2 border-t-2 border-border pt-4">
      <span class="font-heading text-[28px] leading-9 font-semibold text-accent" aria-hidden="true">{{ number(index) }}</span>
      <h3 class="text-[17px] leading-6 font-semibold text-text">{{ step.title }}</h3>
      <p v-if="step.description" class="text-sm leading-5 text-text-muted">{{ step.description }}</p>
    </li>
  </ol>
</template>
