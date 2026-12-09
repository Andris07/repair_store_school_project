<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import SelectField from '@components/reusable/SelectField.vue';
import TextAreaField from '@components/reusable/TextAreaField.vue';
import { statusCodes } from '@utils/statuses.mjs';
import { repairSchema, validate } from '@utils/validators.mjs';

// Admin: create / edit a repair job and assign it to a worker.
const props = defineProps(
{
  repair:
  {
    type: Object,
    default: null
  },
  appointments:
  {
    type: Array,
    default: () => []
  },
  employees:
  {
    type: Array,
    default: () => []
  },
  loading:
  {
    type: Boolean,
    default: false
  },
  error:
  {
    type: String,
    default: ``
  }
});

const emit = defineEmits([`submit`, `cancel`]);

const isEdit = computed(() => Boolean(props.repair));

const formElement = ref(null);
const values = reactive(
{
  appointmentId: props.repair?.appointmentId ?? null,
  employeeId: props.repair?.employeeId ?? null,
  description: props.repair?.description ?? ``,
  status: props.repair?.status ?? `pending`
});
const touched = reactive({ appointmentId: false, employeeId: false, description: false });
const submitted = ref(false);

const errors = computed(() => validate(values, repairSchema));
const visibleError = (field) => (touched[field] || submitted.value ? (errors.value[field] ?? ``) : ``);

const appointmentOptions = computed(() => props.appointments.map((a) => ({ value: a.id, label: a.label })));
const employeeOptions = computed(() => props.employees.map((e) =>
({
  value: e.id,
  label: e.specialization ? `${e.name} – ${e.specialization}` : e.name
})));
const statusOptions = Object.entries(statusCodes).map(([value, status]) => ({ value, label: status.name }));

async function onSubmit()
{
  submitted.value = true;

  if (Object.keys(errors.value).length > 0)
  {
    await nextTick();
    formElement.value?.querySelector(`[aria-invalid="true"]`)?.focus();
    return;
  }

  emit(`submit`,
  {
    id: props.repair?.id ?? null,
    appointmentId: values.appointmentId,
    employeeId: values.employeeId,
    description: values.description.trim(),
    status: values.status
  });
}
</script>

<template>
  <form ref="formElement" novalidate class="flex flex-col gap-5" @submit.prevent="onSubmit">
    <p v-if="error" role="alert" class="rounded-sm border border-danger bg-danger-soft px-3.5 py-2.5 text-sm leading-5 text-danger">
      {{ error }}
    </p>

    <SelectField
      v-model="values.appointmentId"
      label="Foglalás"
      name="appointmentId"
      :options="appointmentOptions"
      placeholder="Válassz foglalást…"
      :disabled="isEdit"
      :hint="isEdit ? 'Meglévő javítás foglalása nem módosítható.' : ''"
      :error="visibleError('appointmentId')"
      @blur="touched.appointmentId = true"
    />

    <SelectField
      v-model="values.employeeId"
      label="Felelős dolgozó"
      name="employeeId"
      :options="employeeOptions"
      placeholder="Válassz dolgozót…"
      :error="visibleError('employeeId')"
      @blur="touched.employeeId = true"
    />

    <TextAreaField
      v-model="values.description"
      label="Feladatok"
      name="description"
      :rows="4"
      placeholder="Pl. első fékbetétek cseréje, féktárcsák ellenőrzése."
      :error="visibleError('description')"
      @blur="touched.description = true"
    />

    <SelectField
      v-if="isEdit"
      v-model="values.status"
      label="Állapot"
      name="status"
      :options="statusOptions"
    />

    <div class="flex flex-wrap justify-end gap-2 pt-1">
      <button type="button" class="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2.5 text-[15px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent" @click="emit('cancel')">
        Mégse
      </button>
      <button type="submit" :disabled="loading" class="cursor-pointer rounded-sm bg-accent px-5 py-2.5 text-[15px] leading-5 font-semibold text-accent-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60">
        {{ loading ? `Mentés…` : isEdit ? `Mentés` : `Javítás létrehozása` }}
      </button>
    </div>
  </form>
</template>
