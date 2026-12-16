<script setup>
import { formatPrice } from '@utils/format.mjs';

ódefineProps(
{
  service: { type: Object, required: true },
  to: { type: [String, Object], default: `/booking` }
});
</script>

<template>
  <article data-slot="service-tile" class="flex h-full flex-col gap-3 rounded-xl border border-border bg-bg p-5">
    <span class="grid size-8 place-items-center rounded-md bg-accent-soft" aria-hidden="true">
      <span class="size-3 rounded-[3px] bg-accent" />
    </span>
    <h3 class="text-[15px] leading-5 font-semibold text-text">{{ service.name }}</h3>
    <p class="text-[13px] leading-5 text-text-muted">{{ service.description }}</p>
    <div class="mt-auto flex items-center justify-between gap-3 pt-1">
      <span class="text-[13px] leading-5 font-semibold text-text">{{ formatPrice(service.price) }}-tól</span>
      <RouterLink :to="to" class="rounded-sm text-[13px] leading-5 font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
        Időpontot kérek →
      </RouterLink>
    </div>
  </article>
</template>
