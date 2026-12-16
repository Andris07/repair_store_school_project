<script setup>
import { ref } from 'vue'
import { Menu } from '@lucide/vue'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@components/ui/sheet'
import AppLogo from '@components/reusable/AppLogo.vue'
import ThemeToggle from '@components/reusable/ThemeToggle.vue'
import { useAuthStore } from '@stores/AuthStore.js'
import { homeFor } from '@utils/auth.mjs'

defineProps(
{
  links:
  {
    type: Array,
    default: () =>
    [
      {
        label: `Főoldal`,
        to: `/`
      },
      {
        label: `Szolgáltatások`,
        to: `/services`
      }
    ]
  },
  loginTo:
  {
    type: String,
    default: `/login`
  },
  registerTo:
  {
    type: String,
    default: `/register`
  }
});

const open = ref(false);
const auth = useAuthStore();

const linkClass = (isActive) =>
[
  `rounded-sm px-3 py-2 text-sm leading-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent`,
  isActive ? `text-accent` : `text-text-muted hover:text-text`
];
</script>

<template>
  <header data-slot="public-header" class="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
      <AppLogo />

      <nav class="hidden items-center gap-1 md:flex" aria-label="Fő navigáció">
        <RouterLink v-for="link in links" :key="link.to" v-slot="{ isExactActive, href, navigate }" :to="link.to" custom>
          <a :href :aria-current="isExactActive ? `page` : undefined" :class="linkClass(isExactActive)" @click="navigate">
            {{ link.label }}
          </a>
        </RouterLink>
      </nav>

      <div class="hidden items-center gap-2 md:flex">
        <ThemeToggle />
        <RouterLink v-if="auth.isLoggedIn" :to="homeFor(auth.role)" class="rounded-sm bg-accent px-4 py-2 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Fiókom
        </RouterLink>

        <template v-else>
        <RouterLink :to="loginTo" class="rounded-sm border border-border px-4 py-2 text-sm leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent">
          Bejelentkezés
        </RouterLink>
        <RouterLink :to="registerTo" class="rounded-sm bg-accent px-4 py-2 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          Regisztráció
        </RouterLink>
        </template>
      </div>

      <Sheet v-model:open="open">
        <SheetTrigger as-child>
          <button type="button" class="grid size-9 cursor-pointer place-items-center rounded-sm border border-border text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent md:hidden">
            <Menu class="size-5" aria-hidden="true" />
            <span class="sr-only">Navigációs menü</span>
          </button>
        </SheetTrigger>
        <SheetContent side="right" class="flex flex-col gap-6 bg-surface p-5">
          <SheetTitle class="sr-only">Navigáció</SheetTitle>
          <AppLogo @click="open = false" />
          <nav class="flex flex-col gap-1" aria-label="Fő navigáció">
            <RouterLink v-for="link in links" :key="link.to" v-slot="{ isExactActive, href, navigate }" :to="link.to" custom>
              <a :href :aria-current="isExactActive ? 'page' : undefined" :class="linkClass(isExactActive)" @click="(event) => { navigate(event); open = false }">
                {{ link.label }}
              </a>
            </RouterLink>
          </nav>
          <div class="mt-auto flex flex-col gap-2">
            <ThemeToggle class="self-start" />
            <RouterLink v-if="auth.isLoggedIn" :to="homeFor(auth.role)" class="rounded-sm bg-accent px-4 py-2.5 text-center text-sm font-semibold text-accent-text hover:opacity-90" @click="open = false">
              Fiókom
            </RouterLink>
            <template v-else>
            <RouterLink :to="loginTo" class="rounded-sm border border-border px-4 py-2.5 text-center text-sm font-semibold text-text hover:bg-surface-2" @click="open = false">
              Bejelentkezés
            </RouterLink>
            <RouterLink :to="registerTo" class="rounded-sm bg-accent px-4 py-2.5 text-center text-sm font-semibold text-accent-text hover:opacity-90" @click="open = false">
              Regisztráció
            </RouterLink>
            </template>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  </header>
</template>
