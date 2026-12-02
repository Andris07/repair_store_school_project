<script setup>
import { computed } from 'vue'

const props = defineProps({
  to: { type: String, default: `/` },
  size: { type: String, default: `md`, validator: (value) => [`sm`, `md`].includes(value) }
})

const title = import.meta.env.VITE_APP_NAME ?? `Autószerviz`
const initial = computed(() => title.trim().charAt(0).toUpperCase())
const sm = computed(() => props.size === `sm`)
</script>

<template>
  <RouterLink
    :to
    data-slot="app-logo"
    class="inline-flex items-center gap-2.5 rounded-sm text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  >
    <span
      :class="[
        'grid shrink-0 place-items-center rounded-sm bg-accent font-bold text-accent-text',
        sm ? 'size-6 text-xs' : 'size-7 text-sm'
      ]"
      aria-hidden="true"
    >{{ initial }}</span>
    <span :class="['truncate font-semibold', sm ? 'text-[13px]' : 'text-[15px]']">{{ title }}</span>
  </RouterLink>
</template>
