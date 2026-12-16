<script setup>
import { computed, onMounted, ref } from 'vue';
import PublicHeader from '@components/public/PublicHeader.vue';
import PublicFooter from '@components/public/PublicFooter.vue';
import HeroSection from '@components/public/HeroSection.vue';
import SectionHeading from '@components/public/SectionHeading.vue';
import ProcessSteps from '@components/public/ProcessSteps.vue';
import CtaBanner from '@components/public/CtaBanner.vue';
import ServiceTile from '@components/public/ServiceTile.vue';
import RepairProgressCard from '@components/repairs/RepairProgressCard.vue';
import { get } from '@utils/requests.mjs';

const services = ref([]);
const featured = computed(() => services.value.slice(0, 6));

// hero card mock data
const demoRepair =
{
  status: `progress`,
  vehicle: { make: `Toyota`, model: `Corolla`, plate: `ABC-123` },
  service: { name: `Olajcsere és szűrőcsere` },
  note: `Olajszűrő cserélve, az olajszint ellenőrzése folyamatban.`
};

const steps =
[
  { title: `Regisztrálj és add meg az autód`, description: `Hozd létre a fiókod, majd rögzítsd a gépjárműved adatait.` },
  { title: `Válassz szolgáltatást és időpontot`, description: `Kiválasztod, mire van szükséged, és mikor érsz rá.` },
  { title: `Kövesd a javítást`, description: `A foglalás jóváhagyása után a státuszt végig látod.` }
];

onMounted(async () =>
{
  const response = await get(`services`, undefined, { silent: true });
  services.value = response?.data ?? [];
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg">
    <PublicHeader />

    <main class="flex-1">
      <HeroSection
        eyebrow="Online időpontfoglalás"
        title="Foglalj időpontot. Kövesd az autód javítását."
        lead="Add meg az autód adatait, válaszd ki a szolgáltatást és az időpontot – a javítás állapotát pedig bármikor megnézheted."
        :primary-action="{ label: 'Időpontot foglalok', to: '/booking' }"
        :secondary-action="{ label: 'Szolgáltatások', to: '/services' }"
        :bullets="['Több autó kezelése egy fiókban', 'Javítási állapot valós időben', 'Egyszerű, gyors időpontfoglalás']"
      >
        <template #aside>
          <RepairProgressCard :appointment="demoRepair" class="mx-auto max-w-md lg:ml-auto" />
        </template>
      </HeroSection>

      <section class="border-b border-border bg-surface" aria-labelledby="services-heading">
        <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 lg:px-8">
          <SectionHeading eyebrow="Szolgáltatások" title="Amiben segíteni tudunk" heading-id="services-heading">
            <template #actions>
              <RouterLink to="/services" class="rounded-sm border border-border bg-surface px-4 py-2 text-sm leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent">
                Összes szolgáltatás
              </RouterLink>
            </template>
          </SectionHeading>

          <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li v-for="service in featured" :key="service.id">
              <ServiceTile :service="service" :to="{ path: '/booking', query: { service: service.id } }" />
            </li>
          </ul>
          <p v-if="!featured.length" class="text-sm text-text-muted">A szolgáltatások betöltése…</p>
        </div>
      </section>

      <section class="border-b border-border" aria-labelledby="process-heading">
        <div class="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 lg:px-8">
          <SectionHeading eyebrow="Folyamat" title="Három lépésben a javításig" heading-id="process-heading" />
          <ProcessSteps :steps="steps" />
        </div>
      </section>

      <CtaBanner title="Készen állsz az első foglalásra?" description="A regisztráció ingyenes és pár perc alatt kész.">
        <template #actions>
          <RouterLink to="/register" class="rounded-sm bg-surface px-5 py-3 text-[15px] leading-5 font-semibold text-accent hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface">
            Regisztráció
          </RouterLink>
        </template>
      </CtaBanner>
    </main>

    <PublicFooter />
  </div>
</template>

<route lang="yaml">
name: index
meta:
  title: Főoldal
  public: true
</route>
