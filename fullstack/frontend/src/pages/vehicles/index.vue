<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import FormDialog from '@components/reusable/FormDialog.vue';
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue';
import VehicleList from '@components/vehicles/VehicleList.vue';
import VehicleForm from '@components/vehicles/VehicleForm.vue';
import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { toast } from '@utils/notification.mjs';
import { del, get } from '@utils/requests.mjs';

const route = useRoute();
const router = useRouter();

const vehicles = ref([]);
const loading = ref(true);

const formOpen = ref(false);
// null = new vehicle
const editing = ref(null);
const saving = ref(false);
const formError = ref(``);

const removing = ref(null);
const confirmOpen = ref(false);

async function load()
{
  const response = await get(`vehicles`);
  vehicles.value = response?.data ?? [];
  loading.value = false;
}

function addVehicle()
{
  editing.value = null;
  formError.value = ``;
  formOpen.value = true;
}

function editVehicle(vehicle)
{
  editing.value = vehicle;
  formError.value = ``;
  formOpen.value = true;
}

async function saveVehicle(vehicle)
{
  saving.value = true;
  formError.value = ``;

  try
  {
    if (vehicle.id === null || vehicle.id === undefined) await api.post(`vehicles`, vehicle);
    else await api.put(`vehicles/${vehicle.id}`, vehicle);

    toast.success(vehicle.id ? `A gépjármű adatai mentve.` : `Gépjármű hozzáadva.`);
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

function askRemove(vehicle)
{
  removing.value = vehicle;
  confirmOpen.value = true;
}

async function removeVehicle()
{
  const ok = await del(`vehicles/${removing.value.id}`);
  confirmOpen.value = false;
  if (ok)
  {
    toast.success(`Gépjármű törölve.`);
    await load();
  }
}

onMounted(async () =>
{
  await load();

  if (route.query.new) addVehicle();
  const toEdit = vehicles.value.find((v) => String(v.id) === String(route.query.edit));
  if (toEdit) editVehicle(toEdit);
  if (route.query.new || route.query.edit) router.replace({ query: {} });
});
</script>

<template>
  <BaseLayout>
    <div class="mx-auto flex max-w-2xl flex-col gap-4">
      <PageHeader title="Gépjárműveim" subtitle="Itt veheted fel és szerkesztheted az autóid adatait.">
        <template #actions>
          <button type="button" class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-[15px] leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" @click="addVehicle">
            + Autó hozzáadása
          </button>
        </template>
      </PageHeader>

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>
      <VehicleList v-else :vehicles="vehicles" mode="scroll" height="32rem" editable removable @edit="editVehicle" @remove="askRemove" />
    </div>

    <FormDialog v-model:open="formOpen" :title="editing ? 'Gépjármű szerkesztése' : 'Új gépjármű'">
      <template #default="{ close }">
        <VehicleForm :vehicle="editing" :loading="saving" :error="formError" @submit="saveVehicle" @cancel="close" />
      </template>
    </FormDialog>

    <ConfirmDialog
      v-model:open="confirmOpen"
      title="Gépjármű törlése"
      :message="removing ? `Biztosan törlöd: ${removing.make} ${removing.model} (${removing.plate})?` : ''"
      confirm-text="Törlés"
      danger
      @confirm="removeVehicle"
    />
  </BaseLayout>
</template>

<route lang="yaml">
name: vehicles
meta:
  title: Gépjárműveim
  role: customer
</route>
