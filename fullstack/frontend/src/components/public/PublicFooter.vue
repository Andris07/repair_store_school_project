<script setup>
import AppLogo from '@components/reusable/AppLogo.vue';

defineProps(
{
  links:
  {
    type: Array,
    default: () =>
    [
      {
        label: `Szolgáltatások`,
        to: `/services`
      },
      {
        label: `Bejelentkezés`,
        to: `/login`
      },
      {
        label: `Regisztráció`,
        to: `/register`
      }
    ]
  }
});

const year = new Date().getFullYear();
const title = import.meta.env.VITE_APP_NAME ?? `Autószerviz`;
</script>

<template>
  <footer data-slot="public-footer" class="border-t border-border bg-surface">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 lg:px-8">
      <div class="flex flex-col gap-1">
        <AppLogo size="sm" />
        <p class="text-xs leading-4 text-text-muted">© {{ year }} {{ title }}</p>
      </div>
      <nav aria-label="Lábléc" class="flex flex-wrap gap-x-5 gap-y-2">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="rounded-sm text-[13px] leading-5 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-accent">
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </footer>
</template>
