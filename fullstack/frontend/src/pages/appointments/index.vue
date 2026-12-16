<script setup>
import { computed, onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import FilterTabs from '@components/reusable/FilterTabs.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue';
import RepairProgressCard from '@components/repairs/RepairProgressCard.vue';
import { formatDateTime, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { get, patch } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const appointments = ref([]);
const loading = ref(true);
const filter = ref(`all`);

const cancelling = ref(null);
const confirmOpen = ref(false);
const busy = ref(false);

const isUpcoming = (a) => [`pending`, `approved`, `progress`].includes(a.status);

const tabs = computed(() =>
[
  { key: `all`, label: `Mind`, count: appointments.value.length },
  { key: `upcoming`, label: `Aktuális`, count: appointments.value.filter(isUpcoming).length },
  { key: `past`, label: `Korábbi`, count: appointments.value.filter((a) => !isUpcoming(a)).length }
]);

const rows = computed(() =>
{
  if (filter.value === `upcoming`) return appointments.value.filter(isUpcoming);
  if (filter.value === `past`) return appointments.value.filter((a) => !isUpcoming(a));
  return appointments.value;
});

const tracked = computed(() => appointments.value.filter((a) => [`approved`, `progress`].includes(a.status)));

const columns =
[
  { key: `date`, label: `Időpont` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `worker`, label: `Szerelő` },
  { key: `status`, label: `Állapot` },
  { key: `actions`, label: `Művelet`, align: `right` }
];

async function load()
{
  const response = await get(`appointments`);
  appointments.value = response?.data ?? [];
  loading.value = false;
}

function askCancel(row)
{
  cancelling.value = row;
  confirmOpen.value = true;
}

async function cancel()
{
  busy.value = true;
  const ok = await patch(`appointments/${cancelling.value.id}/cancel`);
  busy.value = false;
  confirmOpen.value = false;
  if (ok)
  {
    toast.success(`A foglalást lemondtad.`);
    await load();
  }
}

onMounted(load);
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Foglalásaim" subtitle="Korábbi és aktuális foglalásaid, a javítások állapotával.">
        <template #actions>
          <RouterLink to="/booking" class="rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            + Új időpont
          </RouterLink>
        </template>
      </PageHeader>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <template v-else>
        <div v-if="tracked.length" class="grid gap-4 md:grid-cols-2">
          <RepairProgressCard v-for="item in tracked" :key="item.id" :appointment="item" />
        </div>

        <FilterTabs v-model="filter" :options="tabs" label="Foglalások szűrése" />

        <DataTable :columns="columns" :rows="rows" caption="Foglalásaim" empty-text="Nincs a szűrésnek megfelelő foglalás.">
          <template #cell-date="{ row }"><span class="font-semibold whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
          <template #cell-vehicle="{ row }"><span class="whitespace-nowrap">{{ vehicleName(row.vehicle) }} · <span class="text-text-muted">{{ row.vehicle?.plate }}</span></span></template>
          <template #cell-service="{ row }">{{ row.service?.name }}</template>
          <template #cell-worker="{ row }">{{ row.repair?.employee?.name ?? '–' }}</template>
          <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
          <template #cell-actions="{ row }">
            <button
              v-if="[`pending`, `approved`].includes(row.status)"
              type="button"
              class="cursor-pointer rounded-sm border border-danger px-3 py-1.5 text-[12px] leading-4 font-semibold text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-accent"
              @click="askCancel(row)"
            >
              Lemondás
            </button>
          </template>
        </DataTable>
      </template>
    </div>

    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Foglalás lemondása"
      :message="cancelling ? `Biztosan lemondod a(z) ${formatDateTime(cancelling.date)} időpontra szóló foglalást?` : ''"
      confirm-text="Lemondás"
      cancel-text="Mégse"
      danger
      :busy="busy"
      @confirm="cancel"
    />
  </BaseLayout>
</template>

<route lang="yaml">
name: appointments
meta:
  title: Foglalásaim
  role: customer
</route>
