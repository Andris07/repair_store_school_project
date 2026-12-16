<script setup>
import { computed, onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import StatCard from '@components/reusable/StatCard.vue';
import SectionCard from '@components/reusable/SectionCard.vue';
import TableCard from '@components/reusable/TableCard.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import RepairProgressCard from '@components/repairs/RepairProgressCard.vue';
import { useAuthStore } from '@stores/AuthStore.js';
import { formatDateTime, formatShortDate, formatWeekdayTime, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { get } from '@utils/requests.mjs';

const auth = useAuthStore();
const data = ref(null);
const loading = ref(true);

// "Kiss Péter" -> "Péter"
const firstName = computed(() => (auth.user?.name ?? ``).trim().split(/\s+/).at(-1));

const vehicles = computed(() => data.value?.vehicles ?? []);
const appointments = computed(() => data.value?.appointments ?? []);
const active = computed(() => data.value?.activeRepair ?? null);
const next = computed(() => data.value?.nextAppointment ?? null);
const brands = computed(() => [...new Set(vehicles.value.map((v) => v.make))].join(`, `));

const columns =
[
  { key: `date`, label: `Dátum` },
  { key: `vehicle`, label: `Autó` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `status`, label: `Állapot` }
];

onMounted(async () =>
{
  data.value = await get(`dashboard`);
  loading.value = false;
});
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader :title="`Üdv, ${firstName}!`" subtitle="Itt látod az aktuális foglalásaidat és javításaidat.">
        <template #actions>
          <RouterLink to="/booking" class="hidden rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:inline-flex">
            + Új időpont
          </RouterLink>
        </template>
      </PageHeader>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <template v-else-if="data">
        <div class="hidden gap-4 sm:grid sm:grid-cols-3">
          <StatCard label="Aktív javítás" :value="data.stats.activeRepairs" :hint="active ? vehicleName(active.vehicle) : 'Nincs folyamatban lévő javítás'" />
          <StatCard label="Következő időpont" :value="next ? formatShortDate(next.date) : '–'" :hint="next ? formatWeekdayTime(next.date) : 'Nincs közelgő foglalás'" />
          <StatCard label="Gépjárműveim" :value="data.stats.vehicles" :hint="brands || 'Még nincs autód'" />
        </div>

        <div class="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <SectionCard title="Aktuális javítás" link-label="Részletek" link-to="/appointments">
            <RepairProgressCard v-if="active" :appointment="active" bare />
            <p v-else class="text-sm leading-5 text-text-muted">
              Jelenleg nincs folyamatban lévő javításod.
              <RouterLink to="/booking" class="font-semibold text-accent hover:underline">Foglalj időpontot!</RouterLink>
            </p>
          </SectionCard>

          <SectionCard title="Gépjárműveim" link-label="Kezelés" link-to="/vehicles" class="hidden sm:flex">
            <ul class="flex flex-col gap-2">
              <li v-for="vehicle in vehicles" :key="vehicle.id" class="flex items-center gap-3 rounded-md border border-border p-2.5">
                <span class="h-9 w-12 shrink-0 rounded-sm bg-surface-2" aria-hidden="true" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-[13px] leading-5 font-semibold text-text">{{ vehicleName(vehicle) }}</p>
                  <p class="text-[12px] leading-4 text-text-muted">{{ vehicle.year }} · {{ vehicle.plate }}</p>
                </div>
                <RouterLink :to="{ path: '/vehicles', query: { edit: vehicle.id } }" class="text-[12px] font-medium text-accent hover:underline">Szerkeszt</RouterLink>
              </li>
            </ul>
            <RouterLink to="/vehicles?new=1" class="rounded-sm border border-border px-4 py-2 text-center text-[13px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent">
              + Autó hozzáadása
            </RouterLink>
          </SectionCard>
        </div>

        <RouterLink to="/booking" class="rounded-sm bg-accent px-4 py-3 text-center text-sm leading-5 font-semibold text-accent-text hover:opacity-90 sm:hidden">
          + Új időpont
        </RouterLink>

        <!-- desktop: table -->
        <TableCard title="Közelgő és korábbi foglalások" link-label="Összes" link-to="/appointments" class="hidden sm:block">
          <DataTable :columns="columns" :rows="appointments" caption="Közelgő és korábbi foglalások" empty-text="Még nincs foglalásod.">
            <template #cell-date="{ row }"><span class="font-semibold whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
            <template #cell-vehicle="{ row }">{{ vehicleName(row.vehicle) }}</template>
            <template #cell-service="{ row }">{{ row.service?.name }}</template>
            <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
          </DataTable>
        </TableCard>

        <!-- mobile: cards -->
        <section class="flex flex-col gap-3 sm:hidden" aria-label="Foglalásaim">
          <h2 class="font-heading text-lg leading-7 font-semibold">Foglalásaim</h2>
          <article v-for="row in appointments" :key="row.id" class="flex flex-col gap-1 rounded-xl border border-border bg-surface p-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-semibold">{{ formatDateTime(row.date) }}</span>
              <StatusBadge :status="statusOf(row.status)" />
            </div>
            <p class="text-[13px] text-text-muted">{{ vehicleName(row.vehicle) }} · {{ row.service?.name }}</p>
          </article>
        </section>
      </template>
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: dashboard
meta:
  title: Áttekintő
  role: customer
</route>
