<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import SelectField from '@components/reusable/SelectField.vue';
import RepairDetailPanel from '@components/repairs/RepairDetailPanel.vue';
import RepairProgressCard from '@components/repairs/RepairProgressCard.vue';
import { repairCode, vehicleName } from '@utils/format.mjs';
import { statusCodes } from '@utils/statuses.mjs';
import { useWorkerRepairs } from '@utils/workerRepairs.mjs';

const route = useRoute();
const router = useRouter();
const { repairs, loading, saving, load, save } = useWorkerRepairs();

const selectedId = ref(Number(route.query.id) || null);
const selected = computed(() => repairs.value.find((r) => r.id === selectedId.value) ?? null);

const options = computed(() => repairs.value.map((r) =>
({
  value: r.id,
  label: `${repairCode(r.id)} · ${vehicleName(r.vehicle)} (${r.vehicle?.plate}) · ${statusCodes[r.status]?.name ?? r.status}`
})));

const progress = computed(() => selected.value &&
({
  status: selected.value.status,
  vehicle: selected.value.vehicle,
  service: selected.value.service,
  note: selected.value.note
}));

watch(selectedId, (id) => router.replace({ query: id ? { id } : {} }));

onMounted(async () =>
{
  await load();
  if (!selected.value) selectedId.value = repairs.value.find((r) => r.status !== `done`)?.id ?? repairs.value[0]?.id ?? null;
});
</script>

<template>
  <BaseLayout>
    <div class="flex max-w-4xl flex-col gap-6">
      <PageHeader title="Javítás részletei" subtitle="A gépjármű és a javítás adatai, állapotkezelés." />

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>
      <p v-else-if="!repairs.length" class="text-sm text-text-muted">Jelenleg nincs hozzád rendelt javítás.</p>

      <template v-else>
        <SelectField v-model="selectedId" label="Javítás" :options="options" class="max-w-xl" />

        <div v-if="selected" class="grid items-start gap-4 lg:grid-cols-2">
          <div class="flex flex-col gap-4">
            <RepairProgressCard :appointment="progress" />
            <section class="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5 text-[13px] leading-5" aria-label="Ügyfél elérhetősége">
              <h2 class="text-[15px] font-semibold">Ügyfél</h2>
              <p class="font-medium">{{ selected.customer?.name }}</p>
              <p class="text-text-muted">{{ selected.customer?.phone ?? 'Nincs telefonszám' }} · {{ selected.customer?.email }}</p>
            </section>
          </div>
          <RepairDetailPanel :repair="selected" :busy="saving" @save="save" />
        </div>
      </template>
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: worker-repairs
meta:
  title: Javítás részletei
</route>
