<script setup>
import { onMounted, ref } from 'vue';
import PublicHeader from '@components/public/PublicHeader.vue';
import PublicFooter from '@components/public/PublicFooter.vue';
import SectionHeading from '@components/public/SectionHeading.vue';
import CtaBanner from '@components/public/CtaBanner.vue';
import { formatDuration, formatPrice } from '@utils/format.mjs';
import { get } from '@utils/requests.mjs';

const services = ref([]);
const loading = ref(true);

onMounted(async () =>
{
  const response = await get(`services`);
  services.value = response?.data ?? [];
  loading.value = false;
})

const duration = (s) => s.minDuration === s.maxDuration ? formatDuration(s.maxDuration) : `${formatDuration(s.minDuration)} – ${formatDuration(s.maxDuration)}`;
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg">
    <PublicHeader />

    <main class="flex-1">
      <section class="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 lg:px-8" aria-labelledby="services-title">
        <SectionHeading
          eyebrow="Szolgáltatások"
          title="Javítás és karbantartás egy helyen"
          description="Az árak tájékoztató jellegű kezdőárak, a pontos összeget az átvizsgálás után egyeztetjük."
          heading-id="services-title"
        />

        <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

        <ul v-else class="grid gap-4 md:grid-cols-2">
          <li v-for="service in services" :key="service.id" class="flex gap-4 rounded-xl border border-border bg-surface p-5">
            <span class="grid size-10 shrink-0 place-items-center rounded-md bg-accent-soft" aria-hidden="true">
              <span class="size-3.5 rounded-[3px] bg-accent" />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-2">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h3 class="font-heading text-xl leading-7 font-semibold text-text">{{ service.name }}</h3>
                <span class="text-[15px] leading-5 font-semibold text-text">{{ formatPrice(service.price) }}-tól</span>
              </div>
              <p class="text-sm leading-5 text-text-muted">{{ service.description }}</p>
              <div class="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span class="text-[13px] leading-5 text-text-muted">Időtartam: {{ duration(service) }}</span>
                <RouterLink :to="{ path: '/booking', query: { service: service.id } }" class="rounded-sm text-[13px] leading-5 font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent">
                  Időpontot kérek →
                </RouterLink>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <CtaBanner title="Nem találod, amire szükséged van?" description="Foglalj diagnosztikát, és megkeressük a hiba okát." :action="{ label: 'Időpontot foglalok', to: '/booking' }" />
    </main>

    <PublicFooter />
  </div>
</template>

<route lang="yaml">
name: services
meta:
  title: Szolgáltatások
  public: true
</route>
