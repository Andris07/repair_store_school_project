<script setup>
import { computed } from 'vue';
import StatusBadge from '@components/reusable/StatusBadge.vue';
import { statusCodes, statusOf, statusSteps } from '@utils/statuses.mjs';
import { vehicleName } from '@utils/format.mjs';

const props = defineProps(
{
  appointment:
  {
    type: Object,
    required: true
  },
  bare:
  {
    type: Boolean,
    default: false
  },
  compact:
  {
    type: Boolean,
    default: false
  }
});

const status = computed(() => statusOf(props.appointment.status));
const current = computed(() => statusSteps.indexOf(props.appointment.status));
const note = computed(() => props.appointment.repair?.note ?? props.appointment.note ?? ``);

const steps = computed(() => statusSteps.map((key, index) =>
({
  key,
  name: statusCodes[key].name,
  state: index < current.value || props.appointment.status === `done` ? `done` : index === current.value ? `current` : `todo`
})));
</script>

<template>
  <article data-slot="repair-progress-card" :class="[`flex flex-col gap-4`, bare ? `` : `rounded-xl border border-border bg-surface p-5 shadow-xs`]">
    <header class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h3 class="truncate text-[15px] leading-5 font-semibold text-text">
          {{ vehicleName(appointment.vehicle) }}<template v-if="!compact"> · {{ appointment.vehicle?.plate }}</template>
        </h3>
        <p class="text-[13px] leading-5 text-text-muted">
          <template v-if="compact">{{ appointment.vehicle?.plate }} · </template>{{ appointment.service?.name }}
        </p>
      </div>
      <StatusBadge :status="status" />
    </header>

    <ol class="grid grid-cols-4 gap-1.5" aria-label="A javítás lépései">
      <li v-for="step in steps" :key="step.key" class="flex flex-col gap-2" :aria-current="step.state === `current` ? `step` : undefined">
        <span :class="[`h-1.5 rounded-full`, step.state === `done` ? `bg-ok` : step.state === `current` ? `bg-accent` : `bg-border`]" aria-hidden="true"/>
        <span v-if="!compact" :class="[`text-[12px] leading-4`, step.state === `todo` ? `text-text-muted` : `text-text`]">
          {{ step.name }}
        </span>
      </li>
    </ol>

    <div v-if="note" :class="compact ? `text-[13px] leading-5 text-text-muted` : `rounded-md bg-surface-2 px-4 py-3`">
      <p v-if="!compact" class="text-[11px] leading-4 font-medium tracking-[0.08em] text-text-muted uppercase">Szerelő megjegyzése</p>
      <p :class="compact ? `` : `mt-1 text-[13px] leading-5 text-text`"><template v-if="compact">Szerelő: </template>{{ note }}</p>
    </div>
  </article>
</template>
