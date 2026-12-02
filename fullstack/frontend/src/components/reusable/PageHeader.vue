<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: `` }
})
</script>

<template>
  <header data-slot="page-header" class="flex flex-wrap items-end justify-between gap-4">
    <div class="flex min-w-0 flex-col gap-1">
      <h1 class="font-heading text-[32px] leading-10 font-semibold text-text">{{ title }}</h1>
      <p v-if="subtitle" class="text-sm leading-5 text-text-muted">{{ subtitle }}</p>
    </div>

    <div v-if="$slots.actions" class="flex flex-wrap gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
