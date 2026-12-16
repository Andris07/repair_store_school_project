<script setup>
import { onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import StatCard from '@components/reusable/StatCard.vue';
import TableCard from '@components/reusable/TableCard.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import { formatDateTime, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { get } from '@utils/requests.mjs';

const data = ref(null);

const pendingColumns =
[
  { key: `date`, label: `Időpont` },
  { key: `customer`, label: `Ügyfél` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `status`, label: `Állapot` }
];

const progressColumns =
[
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `worker`, label: `Dolgozó` },
  { key: `status`, label: `Állapot` }
];

onMounted(async () =>
{
  data.value = await get(`admin/dashboard`);
})
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Dashboard" subtitle="A foglalások és a folyamatban lévő javítások összefoglalója.">
        <template #actions>
          <RouterLink to="/admin/appointments" class="rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            Foglalások kezelése
          </RouterLink>
        </template>
      </PageHeader>

      <p v-if="!data" class="text-sm text-text-muted">Betöltés…</p>

      <template v-else>
        <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Jóváhagyásra vár" :value="data.stats.pending" hint="Függő foglalás" :highlight="data.stats.pending > 0" />
          <StatCard label="Ma" :value="data.stats.today" hint="Időpont" />
          <StatCard label="Folyamatban" :value="data.stats.progress" hint="Javítás" />
          <StatCard label="E héten elkészült" :value="data.stats.doneThisWeek" hint="Javítás" />
        </div>

        <div class="grid grid-cols-3 gap-4">
          <RouterLink to="/admin/repairs" class="rounded-xl border border-border bg-surface p-4 hover:bg-surface-2">
            <p class="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">Dolgozóra vár</p>
            <p class="font-heading text-2xl font-semibold">{{ data.counts.unassigned }}</p>
          </RouterLink>
          <RouterLink to="/admin/users" class="rounded-xl border border-border bg-surface p-4 hover:bg-surface-2">
            <p class="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">Ügyfelek</p>
            <p class="font-heading text-2xl font-semibold">{{ data.counts.customers }}</p>
          </RouterLink>
          <RouterLink to="/admin/users" class="rounded-xl border border-border bg-surface p-4 hover:bg-surface-2">
            <p class="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">Dolgozók</p>
            <p class="font-heading text-2xl font-semibold">{{ data.counts.workers }}</p>
          </RouterLink>
        </div>

        <div class="grid gap-4 xl:grid-cols-2">
          <TableCard title="Jóváhagyásra váró foglalások" link-label="Összes" link-to="/admin/appointments">
            <DataTable :columns="pendingColumns" :rows="data.pending" caption="Jóváhagyásra váró foglalások" empty-text="Nincs függő foglalás.">
              <template #cell-date="{ row }"><span class="font-semibold whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
              <template #cell-customer="{ row }">{{ row.customer?.name }}</template>
              <template #cell-vehicle="{ row }">{{ vehicleName(row.vehicle) }}</template>
              <template #cell-service="{ row }">{{ row.service?.name }}</template>
              <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
            </DataTable>
          </TableCard>

          <TableCard title="Folyamatban lévő javítások" link-label="Javítások" link-to="/admin/repairs">
            <DataTable :columns="progressColumns" :rows="data.inProgress" caption="Folyamatban lévő javítások" empty-text="Nincs folyamatban lévő javítás.">
              <template #cell-vehicle="{ row }"><span class="font-semibold">{{ vehicleName(row.vehicle) }}</span> · {{ row.vehicle?.plate }}</template>
              <template #cell-service="{ row }">{{ row.service?.name }}</template>
              <template #cell-worker="{ row }">{{ row.repair?.employee?.name ?? `–` }}</template>
              <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
            </DataTable>
          </TableCard>
        </div>
      </template>
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: admin
meta:
  title: Dashboard
</route>
