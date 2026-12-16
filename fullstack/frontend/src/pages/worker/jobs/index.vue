<script setup>
import { computed, onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import FilterTabs from '@components/reusable/FilterTabs.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import RepairDetailPanel from '@components/repairs/RepairDetailPanel.vue';
import { repairCode, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { useWorkerRepairs } from '@utils/workerRepairs.mjs';

const { repairs, loading, saving, load, save } = useWorkerRepairs();

const filter = ref(`active`);
const selectedId = ref(null);

const filters =
{
  active: (r) => [`approved`, `progress`].includes(r.status),
  approved: (r) => r.status === `approved`,
  progress: (r) => r.status === `progress`,
  done: (r) => r.status === `done`
};

const tabs = computed(() =>
[
  { key: `active`, label: `Aktív` },
  { key: `approved`, label: `Jóváhagyva` },
  { key: `progress`, label: `Folyamatban` },
  { key: `done`, label: `Elkészült` }
].map((tab) => ({ ...tab, count: repairs.value.filter(filters[tab.key]).length })));

const rows = computed(() => repairs.value.filter(filters[filter.value]));
const selected = computed(() => repairs.value.find((r) => r.id === selectedId.value) ?? null);

const columns =
[
  { key: `id`, label: `Azon.` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `status`, label: `Állapot` }
];

async function onSave(payload)
{
  await save(payload);
}

onMounted(async () =>
{
  await load();
  selectedId.value = rows.value[0]?.id ?? repairs.value[0]?.id ?? null;
})
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Munkáim" subtitle="A hozzád rendelt javítások." />

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <div v-else class="grid items-start gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <div class="flex flex-col gap-4">
          <FilterTabs v-model="filter" :options="tabs" label="Javítások szűrése" />
          <DataTable
            :columns="columns"
            :rows="rows"
            :selected-key="selectedId"
            clickable
            caption="Hozzám rendelt javítások"
            empty-text="Ebben a csoportban nincs javítás."
            class="[&_table]:min-w-0 [&_thead_tr]:bg-surface-2"
            @row-click="(row) => (selectedId = row.id)"
          >
            <template #cell-id="{ row }"><span class="font-semibold">{{ repairCode(row.id) }}</span></template>
            <template #cell-vehicle="{ row }"><span class="whitespace-nowrap">{{ vehicleName(row.vehicle) }} · {{ row.vehicle?.plate }}</span></template>
            <template #cell-service="{ row }">{{ row.service?.name }}</template>
            <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
          </DataTable>
        </div>

        <RepairDetailPanel v-if="selected" :repair="selected" :busy="saving" class="lg:sticky lg:top-8" @save="onSave" @cancel="() => {}" />
        <p v-else class="rounded-xl border border-dashed border-border p-6 text-center text-sm text-text-muted">
          Válassz egy javítást a listából.
        </p>
      </div>
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: worker-jobs
meta:
  title: Munkáim
</route>
