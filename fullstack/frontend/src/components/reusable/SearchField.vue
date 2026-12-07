<script setup>
import { useId } from 'vue';
import { Search, X } from '@lucide/vue';

const model = defineModel({ type: String, default: `` });

defineProps(
{
  label:
  {
    type: String,
    default: `Keresés`
  },
  placeholder:
  {
    type: String,
    default: `Keresés…`
  }
});

const id = useId();
</script>

<template>
  <div data-slot="search-field" class="relative w-full sm:w-64">
    <label :for="id" class="sr-only">{{ label }}</label>
    <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
    <input
      :id="id"
      v-model="model"
      type="search"
      :placeholder="placeholder"
      autocomplete="off"
      class="w-full rounded-sm border border-border bg-surface py-2 pr-9 pl-9 text-sm leading-5 text-text placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent [&::-webkit-search-cancel-button]:hidden"
    />
    <button v-if="model" type="button" class="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-sm text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-accent" @click="model = ``">
      <X class="size-4" aria-hidden="true" />
      <span class="sr-only">Keresés törlése</span>
    </button>
  </div>
</template>
