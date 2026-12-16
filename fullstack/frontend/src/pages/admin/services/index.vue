<script setup>
import { onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import DataTable from '@components/reusable/DataTable.vue';
import FormDialog from '@components/reusable/FormDialog.vue';
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue';
import ButtonLink from '@components/reusable/ButtonLink.vue';
import ServiceForm from '@components/services/ServiceForm.vue';
import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { formatDuration, formatPrice } from '@utils/format.mjs';
import { del, get } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const services = ref([]);
const loading = ref(true);

const formOpen = ref(false);
const editing = ref(null);
const saving = ref(false);
const formError = ref(``);

const removing = ref(null);
const confirmOpen = ref(false);

const columns =
[
  { key: `name`, label: `Szolgáltatás` },
  { key: `description`, label: `Leírás` },
  { key: `price`, label: `Ár (-tól)`, align: `right` },
  { key: `duration`, label: `Időtartam` },
  { key: `appointmentsCount`, label: `Foglalások`, align: `right` },
  { key: `actions`, label: `Művelet` }
];

const duration = (s) => s.minDuration === s.maxDuration ? formatDuration(s.maxDuration) : `${formatDuration(s.minDuration)} – ${formatDuration(s.maxDuration)}`;

async function load()
{
  const response = await get(`admin/services`);
  services.value = response?.data ?? [];
  loading.value = false;
}

function open(service = null)
{
  editing.value = service;
  formError.value = ``;
  formOpen.value = true;
}

async function save(payload)
{
  saving.value = true;
  formError.value = ``;
  try
  {
    if (payload.id) await api.put(`admin/services/${payload.id}`, payload);
    else await api.post(`admin/services`, payload);
    toast.success(`A szolgáltatás mentve.`);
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

function askRemove(service)
{
  removing.value = service;
  confirmOpen.value = true;
}

async function remove()
{
  const ok = await del(`admin/services/${removing.value.id}`);
  confirmOpen.value = false;
  if (ok)
  {
    toast.success(`A szolgáltatás törölve.`);
    await load();
  }
}

onMounted(load);
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Szolgáltatások" subtitle="A szerviz által kínált szolgáltatások és áraik kezelése.">
        <template #actions>
          <button type="button" class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" @click="open()">
            + Új szolgáltatás
          </button>
        </template>
      </PageHeader>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <DataTable v-else :columns="columns" :rows="services" caption="Szolgáltatások" class="[&_thead_tr]:bg-surface-2">
        <template #cell-name="{ row }"><span class="font-semibold">{{ row.name }}</span></template>
        <template #cell-description="{ row }"><span class="line-clamp-2 max-w-sm text-text-muted">{{ row.description }}</span></template>
        <template #cell-price="{ row }"><span class="whitespace-nowrap">{{ formatPrice(row.price) }}</span></template>
        <template #cell-duration="{ row }"><span class="whitespace-nowrap">{{ duration(row) }}</span></template>
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <ButtonLink @click="open(row)">Szerkeszt</ButtonLink>
            <ButtonLink variant="danger" @click="askRemove(row)">Törlés</ButtonLink>
          </div>
        </template>
      </DataTable>
    </div>

    <FormDialog v-model:open="formOpen" :title="editing ? `Szolgáltatás szerkesztése` : `Új szolgáltatás`">
      <template #default="{ close }">
        <ServiceForm :service="editing" :loading="saving" :error="formError" @submit="save" @cancel="close" />
      </template>
    </FormDialog>

    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Szolgáltatás törlése"
      :message="removing ? `Biztosan törlöd: ${removing.name}?` : ''"
      confirm-text="Törlés"
      danger
      @confirm="remove"
    />
  </BaseLayout>
</template>

<route lang="yaml">
name: admin-services
meta:
  title: Szolgáltatások
</route>
