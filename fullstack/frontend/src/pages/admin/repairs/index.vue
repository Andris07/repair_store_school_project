<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import FilterTabs from '@components/reusable/FilterTabs.vue';
import DataTable from '@components/reusable/DataTable.vue';
import TableCard from '@components/reusable/TableCard.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import FormDialog from '@components/reusable/FormDialog.vue';
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue';
import ButtonLink from '@components/reusable/ButtonLink.vue';
import RepairForm from '@components/repairs/RepairForm.vue';
import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { formatDateTime, repairCode, vehicleName } from '@utils/format.mjs';
import { statusOf } from '@utils/statuses.mjs';
import { del, get } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const route = useRoute();
const router = useRouter();

const repairs = ref([]);
const unassigned = ref([]);
const employees = ref([]);
const loading = ref(true);
const filter = ref(`all`);

const formOpen = ref(false);
const editing = ref(null);
const assignOnly = ref(null);
const saving = ref(false);
const formError = ref(``);

const removing = ref(null);
const confirmOpen = ref(false);

const tabs = computed(() =>
[
  { key: `all`, label: `Mind`, count: repairs.value.length }, ...[`approved`, `progress`, `done`].map((key) => ({ key, label: statusOf(key).name, count: repairs.value.filter((r) => r.status === key).length }))
]);
const rows = computed(() => filter.value === `all` ? repairs.value : repairs.value.filter((r) => r.status === filter.value));

const label = (a) => `${formatDateTime(a.date)} · ${a.customer?.name ?? ''} · ${vehicleName(a.vehicle)} (${a.vehicle?.plate}) · ${a.service?.name}`;

const appointmentOptions = computed(() =>
{
  const list = assignOnly.value ? unassigned.value.filter((a) => a.id === assignOnly.value) : unassigned.value;
  const options = list.map((a) => ({ id: a.id, label: label(a) }));
  if (editing.value) options.unshift({ id: editing.value.appointmentId, label: label(editing.value) });
  return options;
});

const columns =
[
  { key: `id`, label: `Azon.` },
  { key: `customer`, label: `Ügyfél` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `employee`, label: `Dolgozó` },
  { key: `date`, label: `Időpont` },
  { key: `status`, label: `Állapot` },
  { key: `actions`, label: `Művelet` }
];

const unassignedColumns =
[
  { key: `date`, label: `Időpont` },
  { key: `customer`, label: `Ügyfél` },
  { key: `vehicle`, label: `Gépjármű` },
  { key: `service`, label: `Szolgáltatás` },
  { key: `actions`, label: `Művelet` }
];

async function load()
{
  const response = await get(`admin/repairs`);
  repairs.value = response?.data ?? [];
  unassigned.value = response?.unassigned ?? [];
  employees.value = response?.employees ?? [];
  loading.value = false;
}

function openCreate(appointmentId = null)
{
  editing.value = null;
  assignOnly.value = appointmentId;
  formError.value = ``;
  formOpen.value = true;
}

function openEdit(repair)
{
  editing.value = repair;
  assignOnly.value = null;
  formError.value = ``;
  formOpen.value = true;
}

async function saveRepair(payload)
{
  saving.value = true;
  formError.value = ``;
  try
  {
    if (payload.id) await api.put(`admin/repairs/${payload.id}`, payload);
    else await api.post(`admin/repairs`, payload);
    toast.success(payload.id ? `A javítás mentve.` : `A javítás létrejött és a dolgozóhoz került.`);
    formOpen.value = false;
    await load();
  }
  catch (error)
  {
    formError.value = errorMessage(error);
  }
  finally
  {
    saving.value = false;
  }
}

function askRemove(repair)
{
  removing.value = repair;
  confirmOpen.value = true;
}

async function removeRepair()
{
  const ok = await del(`admin/repairs/${removing.value.id}`);
  confirmOpen.value = false;
  if (ok)
  {
    toast.success(`A javítás törölve, a foglalás újra hozzárendelésre vár.`);
    await load();
  }
}

onMounted(async () =>
{
  await load();
  const assign = Number(route.query.assign);
  if (assign && unassigned.value.some((a) => a.id === assign)) openCreate(assign);
  if (route.query.assign) router.replace({ query: {} });
});
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Javítások" subtitle="Munkák létrehozása, szerkesztése és dolgozóhoz rendelése.">
        <template #actions>
          <button
            type="button"
            :disabled="!unassigned.length"
            class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            @click="openCreate()"
          >
            + Új javítás
          </button>
        </template>
      </PageHeader>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <template v-else>
        <TableCard v-if="unassigned.length" :title="`Hozzárendelésre vár (${unassigned.length})`">
          <DataTable :columns="unassignedColumns" :rows="unassigned" caption="Jóváhagyott, dolgozóhoz még nem rendelt foglalások">
            <template #cell-date="{ row }"><span class="font-semibold whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
            <template #cell-customer="{ row }">{{ row.customer?.name }}</template>
            <template #cell-vehicle="{ row }"><span class="block whitespace-nowrap">{{ vehicleName(row.vehicle) }}</span><span class="block text-[12px] text-text-muted">{{ row.vehicle?.plate }}</span></template>
            <template #cell-service="{ row }">{{ row.service?.name }}</template>
            <template #cell-actions="{ row }"><ButtonLink variant="primary" @click="openCreate(row.id)">Hozzárendel</ButtonLink></template>
          </DataTable>
        </TableCard>

        <FilterTabs v-model="filter" :options="tabs" label="Javítások szűrése" />

        <DataTable :columns="columns" :rows="rows" caption="Javítások" empty-text="Nincs javítás ebben a csoportban." class="[&_thead_tr]:bg-surface-2">
          <template #cell-id="{ row }"><span class="font-semibold">{{ repairCode(row.id) }}</span></template>
          <template #cell-customer="{ row }">{{ row.customer?.name }}</template>
          <template #cell-vehicle="{ row }"><span class="block whitespace-nowrap">{{ vehicleName(row.vehicle) }}</span><span class="block text-[12px] text-text-muted">{{ row.vehicle?.plate }}</span></template>
          <template #cell-service="{ row }">{{ row.service?.name }}</template>
          <template #cell-employee="{ row }">{{ row.employee?.name }}</template>
          <template #cell-date="{ row }"><span class="whitespace-nowrap">{{ formatDateTime(row.date) }}</span></template>
          <template #cell-status="{ row }"><StatusBadge :status="statusOf(row.status)" /></template>
          <template #cell-actions="{ row }">
            <div class="flex gap-2">
              <ButtonLink @click="openEdit(row)">Szerkeszt</ButtonLink>
              <ButtonLink variant="danger" @click="askRemove(row)">Törlés</ButtonLink>
            </div>
          </template>
        </DataTable>
      </template>
    </div>

    <FormDialog v-model:open="formOpen" :title="editing ? `Javítás ${repairCode(editing.id)}` : 'Új javítás'" description="A javítást a kiválasztott dolgozó a Munkáim oldalon látja.">
      <template #default="{ close }">
        <RepairForm
          :repair="editing"
          :appointments="appointmentOptions"
          :employees="employees"
          :loading="saving"
          :error="formError"
          @submit="saveRepair"
          @cancel="close"
        />
      </template>
    </FormDialog>

    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Javítás törlése"
      :message="removing ? `Biztosan törlöd a(z) ${repairCode(removing.id)} javítást? A foglalás jóváhagyott állapotban marad.` : ''"
      confirm-text="Törlés"
      danger
      @confirm="removeRepair"
    />
  </BaseLayout>
</template>

<route lang="yaml">
name: admin-repairs
meta:
  title: Javítások
</route>
