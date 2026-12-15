<script setup>
import { ChevronRight } from '@lucide/vue';

defineProps(
{
  title:
  {
    type: String,
    required: true
  },
  linkLabel:
  {
    type: String,
    default: ``
  },
  linkTo:
  {
    type: [String, Object],
    default: null
  }
});
</script>

<template>
  <section data-slot="table-card" class="overflow-hidden rounded-xl border border-border bg-surface" :aria-label="title">
    <header class="flex items-center justify-between gap-3 px-5 py-4">
      <h2 class="font-heading text-lg leading-7 font-semibold text-text">{{ title }}</h2>
      <slot name="header-action">
        <RouterLink v-if="linkTo && linkLabel" :to="linkTo" class="inline-flex items-center gap-0.5 rounded-sm text-[13px] leading-5 font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
          {{ linkLabel }}
          <ChevronRight class="size-4" aria-hidden="true" />
        </RouterLink>
      </slot>
    </header>
    <div class="border-t border-border [&_[data-slot=data-table]]:rounded-none [&_[data-slot=data-table]]:border-0 [&_thead_tr]:bg-surface-2">
      <slot />
    </div>
  </section>
</template>
