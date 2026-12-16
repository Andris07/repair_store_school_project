<script setup>
import { computed, onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import FilterTabs from '@components/reusable/FilterTabs.vue';
import SearchField from '@components/reusable/SearchField.vue';
import DataTable from '@components/reusable/DataTable.vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import FormDialog from '@components/reusable/FormDialog.vue';
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue';
import ButtonLink from '@components/reusable/ButtonLink.vue';
import UserForm from '@components/admin/UserForm.vue';
import { useAuthStore } from '@stores/AuthStore.js';
import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { roleLabels } from '@utils/navigation.mjs';
import { del, get } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const auth = useAuthStore();
const users = ref([]);
const loading = ref(true);
const filter = ref(`all`);
const search = ref(``);

const formOpen = ref(false);
const editing = ref(null);
const saving = ref(false);
const formError = ref(``);

const removing = ref(null);
const confirmOpen = ref(false);

const roleBadges =
{
  admin: { name: roleLabels.admin, fontColor: `danger`, backgroundColor: `danger-soft` },
  worker: { name: roleLabels.worker, fontColor: `info`, backgroundColor: `info-soft` },
  customer: { name: roleLabels.customer, fontColor: `text-muted`, backgroundColor: `surface-2` }
};

const tabs = computed(() =>
[
  { key: `all`, label: `Mind`, count: users.value.length },
  { key: `customer`, label: `Ügyfelek`, count: users.value.filter((u) => u.role === `customer`).length },
  { key: `worker`, label: `Dolgozók`, count: users.value.filter((u) => u.role === `worker`).length },
  { key: `admin`, label: `Adminok`, count: users.value.filter((u) => u.role === `admin`).length }
]);

const rows = computed(() =>
{
  const q = search.value.trim().toLowerCase();
  return users.value.filter((u) => filter.value === `all` || u.role === filter.value).filter((u) => !q || [u.name, u.email, u.phone].some((v) => v?.toLowerCase().includes(q)));
});

const columns =
[
  { key: `name`, label: `Név` },
  { key: `email`, label: `E-mail` },
  { key: `phone`, label: `Telefon` },
  { key: `role`, label: `Szerepkör` },
  { key: `info`, label: `Adatok` },
  { key: `actions`, label: `Művelet` }
];

async function load()
{
  const response = await get(`admin/users`);
  users.value = response?.data ?? [];
  loading.value = false;
}

function open(user = null)
{
  editing.value = user;
  formError.value = ``;
  formOpen.value = true;
}

async function save(payload)
{
  saving.value = true;
  formError.value = ``;
  try
  {
    if (payload.id) await api.put(`admin/users/${payload.id}`, payload);
    else await api.post(`admin/users`, payload);
    toast.success(payload.id ? `A felhasználó mentve.` : `A felhasználó létrejött.`);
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

function askRemove(user)
{
  removing.value = user;
  confirmOpen.value = true;
}

async function remove()
{
  const ok = await del(`admin/users/${removing.value.id}`);
  confirmOpen.value = false;
  if (ok)
  {
    toast.success(`A felhasználó törölve.`);
    await load();
  }
}

onMounted(load);
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Felhasználók és dolgozók" subtitle="Fiókok megtekintése, szerepkörök és dolgozói adatok kezelése.">
        <template #actions>
          <button type="button" class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" @click="open()">
            + Új felhasználó
          </button>
        </template>
      </PageHeader>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs v-model="filter" :options="tabs" label="Szűrés szerepkör szerint" />
        <SearchField v-model="search" label="Keresés" placeholder="Keresés névre, e-mailre…" class="w-full sm:w-72 [&_label]:sr-only" />
      </div>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <DataTable v-else :columns="columns" :rows="rows" caption="Felhasználók" empty-text="Nincs találat." class="[&_thead_tr]:bg-surface-2">
        <template #cell-name="{ row }"><span class="font-semibold whitespace-nowrap">{{ row.name }}</span></template>
        <template #cell-phone="{ row }"><span class="whitespace-nowrap">{{ row.phone ?? `–` }}</span></template>
        <template #cell-role="{ row }"><StatusBadge :status="roleBadges[row.role] ?? { name: row.role }" /></template>
        <template #cell-info="{ row }">
          <span class="text-text-muted">
            <template v-if="row.role === `worker`">{{ row.specialization ?? `Dolgozó` }}</template>
            <template v-else-if="row.role === `customer`">{{ row.vehiclesCount }} autó · {{ row.appointmentsCount }} foglalás</template>
            <template v-else>Adminisztrátor</template>
          </span>
        </template>
        <template #cell-actions="{ row }">
          <div class="flex gap-2">
            <ButtonLink @click="open(row)">Szerkeszt</ButtonLink>
            <ButtonLink v-if="row.id !== auth.user?.id" variant="danger" @click="askRemove(row)">Törlés</ButtonLink>
          </div>
        </template>
      </DataTable>
    </div>

    <FormDialog v-model:open="formOpen" :title="editing ? `Felhasználó szerkesztése` : `Új felhasználó`">
      <template #default="{ close }">
        <UserForm :user="editing" :loading="saving" :error="formError" @submit="save" @cancel="close" />
      </template>
    </FormDialog>

    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Felhasználó törlése"
      :message="removing ? `Biztosan törlöd ${removing.name} fiókját? Az autói és foglalásai is törlődnek.` : ''"
      confirm-text="Törlés"
      danger
      @confirm="remove"
    />
  </BaseLayout>
</template>

<route lang="yaml">
name: admin-users
meta:
  title: Felhasználók és dolgozók
</route>
