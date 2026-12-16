<script setup>
import { Check } from '@lucide/vue';

defineProps(
{
  number: { type: Number, required: true },
  title: { type: String, required: true },
  done: { type: Boolean, default: false }
});
</script>

<template>
  <section data-slot="booking-step" class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5" :aria-label="title">
    <h2 class="flex items-center gap-2.5 text-[15px] leading-5 font-semibold text-text">
      <span :class="['grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold', done ? 'bg-ok text-surface' : 'bg-accent text-accent-text']" aria-hidden="true">
        <Check v-if="done" class="size-3.5" stroke-width="3" />
        <template v-else>{{ number }}</template>
      </span>
      {{ title }}
    </h2>
    <slot />
  </section>
</template>
