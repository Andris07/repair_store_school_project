<script setup>
import { useDark, useToggle } from '@vueuse/core';

const isDark = useDark();
const toggle = useToggle(isDark);
</script>

<template>
  <button type="button" data-slot="theme-toggle" :aria-pressed="isDark" class="cursor-pointer rounded-full border border-border px-3 py-1.5 text-[13px] leading-4 font-medium text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-accent" @click="toggle()">
    <span :class="isDark ? `` : `text-text`">Világos</span> / <span :class="isDark ? `text-text` : ``">Sötét</span>
    <span class="sr-only">téma váltása</span>
  </button>
</template>
