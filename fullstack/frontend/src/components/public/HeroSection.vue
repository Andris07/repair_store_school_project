<script setup>
import { Check } from '@lucide/vue';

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
  lead:
  {
    type: String,
    default: ``
  },
  primaryAction:
  {
    type: Object,
    default: null
  },
  secondaryAction:
  {
    type: Object,
    default: null
  },
  bullets: 
  {
    type: Array,
    default: () => []
  }
});
</script>

<template>
  <section data-slot="hero-section" class="border-b border-border">
    <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-8 lg:py-20">
      <div class="flex flex-col gap-5">
        <p v-if="eyebrow" class="text-[12px] leading-4 font-semibold tracking-[0.08em] text-accent uppercase">{{ eyebrow }}</p>
        <h1 class="font-heading text-[36px] leading-[1.15] font-semibold text-balance text-text sm:text-[44px]">{{ title }}</h1>
        <p v-if="lead" class="max-w-xl text-base leading-6 text-text-muted">{{ lead }}</p>

        <div v-if="primaryAction || secondaryAction" class="flex flex-wrap gap-3 pt-1">
          <RouterLink v-if="primaryAction" :to="primaryAction.to" class="rounded-sm bg-accent px-5 py-3 text-[15px] leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            {{ primaryAction.label }}
          </RouterLink>
          <RouterLink v-if="secondaryAction" :to="secondaryAction.to" class="rounded-sm border border-border px-5 py-3 text-[15px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent">
            {{ secondaryAction.label }}
          </RouterLink>
        </div>

        <ul v-if="bullets.length" class="flex flex-col gap-2 pt-2">
          <li v-for="bullet in bullets" :key="bullet" class="flex items-center gap-2 text-sm leading-5 text-text-muted">
            <Check class="size-4 shrink-0 text-ok" aria-hidden="true" />
            {{ bullet }}
          </li>
        </ul>
      </div>

      <div v-if="$slots.aside">
        <slot name="aside" />
      </div>
    </div>
  </section>
</template>
