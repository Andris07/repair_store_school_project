<script setup>
import { computed, onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import StatCard from '@components/reusable/StatCard.vue';
import FilterTabs from '@components/reusable/FilterTabs.vue';
import SearchField from '@components/reusable/SearchField.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import FormDialog from '@components/reusable/FormDialog.vue';
import ButtonLink from '@components/reusable/ButtonLink.vue';
import { api } from '@utils/http.mjs';
import { formatDateTime, repairCode, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { get, patch } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const appointments = ref([]);
const stats = ref(null);
const loading = ref(true);
const busyId = ref(null);

const filter = ref(`all`);
const search = ref(``);
const opened = ref(null);
const detailOpen = ref(false);

const groups =
{
  all: () => true,
  pending: (a) => a.status === `pending`,
  approved: (a) => a.status === `approved`,
  progress: (a) => a.status === `progress`,
  done: (a) => a.status === `done`,
  cancelled: (a) => [`cancelled`, `rejected`].includes(a.status)
};

const tabs = computed(() =>
[
  { key: `all`, label: `Mind` },
  { key: `pending`, label: `Függőben` },
  { key: `approved`, label: `Jóváhagyva` },
  { key: `progress`, label: `Folyamatban` },
  { key: `done`, label: `Elkészült` },
  { key: `cancelled`, label: `Lemondva` }
].map((tab) => ({ ...tab, count: appointments.value.filter(groups[tab.key]).length })));

const rows = computed(() =>
{
  const q = search.value.trim().toLowerCase();
  return appointments.value.filter(groups[filter.value]).filter((a) => !q || [a.customer?.name, a.vehicle?.plate, vehicleName(a.vehicle)].some((v) => v?.toLowerCase().includes(q)));
});

const columns =
[
  { key: `customer`, label: `Ügyfél` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `date`, label: `Időpont` },
  { key: `status`, label: `Állapot` },
  { key: `actions`, label: `Művelet` }
];

async function load()
{
  const response = await get(`admin/appointments`);
  appointments.value = response?.data ?? [];
  stats.value = response?.stats ?? null;
  loading.value = false;
}

async function decide(row, action)
{
  busyId.value = row.id;
  const response = await patch(`admin/appointments/${row.id}/${action}`);
  busyId.value = null;
  if (response)
  {
    toast.success(action === `approve` ? `Foglalás jóváhagyva.` : `Foglalás elutasítva.`);
    if (opened.value?.id === row.id) detailOpen.value = false;
    await load();
  }
}

function open(row)
{
  opened.value = row;
  detailOpen.value = true;
}

async function exportCsv()
{
  try
  {
    const { data } = await api.get(`admin/appointments/export`, { responseType: `blob` });
    const url = URL.createObjectURL(data);
    const link = Object.assign(document.createElement(`a`), { href: url, download: `foglalasok.csv` });
    link.click();
    URL.revokeObjectURL(url);
  }
  catch
  {
    toast.error(`Az exportálás nem sikerült.`);
  }
}

onMounted(load);
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Foglalások" subtitle="Beérkezett időpontfoglalások jóváhagyása és kezelése.">
        <template #actions>
          <button
            type="button"
            class="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2.5 text-sm leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
            @click="exportCsv"
          >
            Exportálás
          </button>
        </template>
      </PageHeader>

      <div v-if="stats" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Jóváhagyásra vár" :value="stats.pending" hint="Függő foglalás" />
        <StatCard label="Ma" :value="stats.today" hint="Időpont" />
        <StatCard label="Folyamatban" :value="stats.progress" hint="Javítás" />
        <StatCard label="E héten elkészült" :value="stats.doneThisWeek" hint="Javítás" />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs v-model="filter" :options="tabs" label="Foglalások szűrése állapot szerint" />
        <SearchField v-model="search" label="Keresés" placeholder="Keresés névre, rendszámra…" class="w-full sm:w-72 [&_label]:sr-only" />
      </div>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <DataTable
        v-else
        :columns="columns"
        :rows="rows"
        caption="Foglalások"
        empty-text="Nincs a szűrésnek megfelelő foglalás."
        class="[&_thead_tr]:bg-surface-2"
      >
        <template #cell-customer="{ row }"><span class="font-semibold whitespace-nowrap">{{ row.customer?.name }}</span></template>
        <template #cell-vehicle="{ row }"><span class="block whitespace-nowrap">{{ vehicleName(row.vehicle) }}</span><span class="block text-[12px] text-text-muted">{{ row.vehicle?.plate }}</span></template>
        <template #cell-service="{ row }">{{ row.service?.name }}</template>
        <template #cell-date="{ row }"><span class="whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
        <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <template v-if="row.status === 'pending'">
              <ButtonLink variant="primary" :disabled="busyId === row.id" @click="decide(row, 'approve')">Jóváhagy</ButtonLink>
              <ButtonLink variant="danger" :disabled="busyId === row.id" @click="decide(row, 'reject')">Elutasít</ButtonLink>
            </template>
            <ButtonLink v-else @click="open(row)">Megnyit</ButtonLink>
          </div>
        </template>
      </DataTable>
    </div>

    <FormDialog v-model:open="detailOpen" :title="opened ? `Foglalás – ${opened.customer?.name}` : 'Foglalás'">
      <template v-if="opened" #default="{ close }">
        <dl class="flex flex-col gap-2 rounded-md bg-surface-2 px-4 py-3 text-[13px] leading-5">
          <div class="flex justify-between gap-4"><dt class="text-text-muted">Állapot</dt><dd><StatusBadge :status="statusOf(opened.status)" /></dd></div>
          <div class="flex justify-between gap-4"><dt class="text-text-muted">Ügyfél</dt><dd class="text-right font-medium">{{ opened.customer?.name }}<br><span class="text-text-muted">{{ opened.customer?.phone }} · {{ opened.customer?.email }}</span></dd></div>
          <div class="flex justify-between gap-4"><dt class="text-text-muted">Gépjármű</dt><dd class="font-medium">{{ vehicleName(opened.vehicle) }} ({{ opened.vehicle?.year }}) · {{ opened.vehicle?.plate }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-text-muted">Szolgáltatás</dt><dd class="font-medium">{{ opened.service?.name }}</dd></div>
          <div class="flex justify-between gap-4"><dt class="text-text-muted">Időpont</dt><dd class="font-medium">{{ formatDateTime(opened.date) }}</dd></div>
          <div class="flex justify-between gap-4">
            <dt class="text-text-muted">Javítás</dt>
            <dd class="text-right font-medium">{{ opened.repair ? `${repairCode(opened.repair.id)} · ${opened.repair.employee?.name ?? ''}` : 'Még nincs dolgozóhoz rendelve' }}</dd>
          </div>
        </dl>
        <p v-if="opened.repair?.note" class="text-[13px] text-text-muted">Szerelő megjegyzése: {{ opened.repair.note }}</p>
        <div class="flex flex-wrap justify-end gap-2">
          <ButtonLink v-if="opened.status === 'approved'" variant="danger" @click="decide(opened, 'reject')">Elutasít</ButtonLink>
          <RouterLink
            v-if="opened.status === 'approved' && !opened.repair"
            :to="{ path: '/admin/repairs', query: { assign: opened.id } }"
            class="rounded-sm border border-accent bg-accent px-3 py-1.5 text-[12px] leading-4 font-semibold text-accent-text hover:opacity-90"
          >
            Dolgozóhoz rendelés
          </RouterLink>
          <ButtonLink @click="close">Bezárás</ButtonLink>
        </div>
      </template>
    </FormDialog>
  </BaseLayout>
</template>

<route lang="yaml">
name: admin-appointments
meta:
  title: Foglalások
</route>
