<script setup>
defineProps({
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
  action:
  {
    type: Object,
    default: null
  }
});
</script>

<template>
  <section data-slot="cta-banner" class="bg-accent text-accent-text">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-10 lg:px-8">
      <div class="flex flex-col gap-1">
        <h2 class="font-heading text-[28px] leading-9 font-semibold">{{ title }}</h2>
        <p v-if="description" class="text-sm leading-5 opacity-85">{{ description }}</p>
      </div>
      <slot name="actions">
        <RouterLink v-if="action" :to="action.to" class="rounded-sm bg-text px-5 py-3 text-[15px] leading-5 font-semibold text-bg hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text">
          {{ action.label }}
        </RouterLink>
      </slot>
    </div>
  </section>
</template>
