<script setup>
import PublicHeader from '@components/public/PublicHeader.vue';
import PublicFooter from '@components/public/PublicFooter.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg">
    <PublicHeader />
    <main class="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <p class="font-heading text-[64px] leading-none font-semibold text-accent">404</p>
      <h1 class="font-heading text-[28px] leading-9 font-semibold">Ez az oldal nem található</h1>
      <p class="text-sm text-text-muted">Lehet, hogy elírtad a címet, vagy az oldal megszűnt.</p>
      <RouterLink to="/" class="rounded-sm bg-accent px-5 py-3 text-sm font-semibold text-accent-text hover:opacity-90">Vissza a főoldalra</RouterLink>
    </main>
    <PublicFooter />
  </div>
</template>

<route lang="yaml">
name: not-found
meta:
  title: Nem található
  public: true
</route>
