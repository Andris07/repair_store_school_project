<script setup>
import { ChevronRight } from '@lucide/vue'

defineProps({
  title: { type: String, required: true },
  linkLabel: { type: String, default: `` },
  linkTo: { type: [String, Object], default: null }
})
</script>

<template>
  <section data-slot="section-card" class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5" :aria-label="title">
    <header class="flex items-center justify-between gap-3">
      <h2 class="font-heading text-lg leading-7 font-semibold text-text">{{ title }}</h2>
      <slot name="header-action">
        <RouterLink
          v-if="linkTo && linkLabel"
          :to="linkTo"
          class="inline-flex items-center gap-0.5 rounded-sm text-[13px] leading-5 font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {{ linkLabel }}
          <ChevronRight class="size-4" aria-hidden="true" />
        </RouterLink>
      </slot>
    </header>

    <slot />
  </section>
</template>
