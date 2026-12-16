<script setup>
import { computed, ref, watch } from 'vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import SelectField from '@components/reusable/SelectField.vue';
import TextAreaField from '@components/reusable/TextAreaField.vue';
import { formatDateTime, repairCode, vehicleName } from '@utils/format.mjs';
import { statusCodes, statusOf } from '@utils/statuses.mjs';

const props = defineProps(
{
  repair: { type: Object, required: true },
  busy: { type: Boolean, default: false }
});

const emit = defineEmits([`save`, `cancel`]);

const status = ref(props.repair.status);
const note = ref(props.repair.note ?? ``);

function reset()
{
  status.value = props.repair.status;
  note.value = props.repair.note ?? ``;
}

watch(() => props.repair, reset);

const statusOptions = [`approved`, `progress`, `done`].map((value) => ({ value, label: statusCodes[value].name }));
const dirty = computed(() => status.value !== props.repair.status || note.value !== (props.repair.note ?? ``));

const details = computed(() =>
[
  [`Ügyfél`, props.repair.customer?.name],
  [`Telefon`, props.repair.customer?.phone],
  [`Szolgáltatás`, props.repair.service?.name],
  [`Időpont`, formatDateTime(props.repair.date)],
  [`Leírás`, props.repair.description || props.repair.service?.description]
].filter(([, value]) => value));
</script>

<template>
  <section data-slot="repair-detail-panel" class="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5" :aria-label="`Javítás ${repairCode(repair.id)}`">
    <header class="flex items-start justify-between gap-3">
      <div>
        <h2 class="font-heading text-2xl leading-8 font-semibold text-text">Javítás {{ repairCode(repair.id) }}</h2>
        <p class="text-[13px] leading-5 text-text-muted">
          {{ vehicleName(repair.vehicle) }} · {{ repair.vehicle?.year }} · {{ repair.vehicle?.plate }}
        </p>
      </div>
      <StatusBadge :status="statusOf(repair.status)" />
    </header>

    <dl class="flex flex-col gap-2 rounded-md bg-surface-2 px-4 py-3 text-[13px] leading-5">
      <div v-for="[label, value] in details" :key="label" class="flex justify-between gap-4">
        <dt class="text-text-muted">{{ label }}</dt>
        <dd class="text-right font-medium text-text">{{ value }}</dd>
      </div>
    </dl>

    <form class="flex flex-col gap-4" @submit.prevent="emit('save', { id: repair.id, status, note: note.trim() || null })">
      <SelectField v-model="status" label="Állapot módosítása" :options="statusOptions" />
      <TextAreaField v-model="note" label="Megjegyzés" placeholder="Írd le a végzett munkát…" :rows="4" hint="Az ügyfél is látja a javítás állapotánál." />
      <div class="flex gap-2">
        <button type="submit" :disabled="busy || !dirty" class="flex-1 cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50">
          {{ busy ? `Mentés…` : `Mentés` }}
        </button>
        <button type="button" class="cursor-pointer rounded-sm border border-border px-4 py-2.5 text-sm leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent" @click="reset(); emit(`cancel`)">
          Mégse
        </button>
      </div>
    </form>
  </section>
</template>
