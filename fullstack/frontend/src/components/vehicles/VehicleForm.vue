<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import FormField from '@components/reusable/FormField.vue';
import { validate, vehicleSchema } from '@utils/validators.mjs';

const props = defineProps({
  // existing vehicle when editing, null when adding a new one
  vehicle:
  {
    type: Object,
    default: null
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

const isEdit = computed(() => Boolean(props.vehicle));

const formElement = ref(null);
const values = reactive(
{
  plate: props.vehicle?.plate ?? ``,
  make: props.vehicle?.make ?? ``,
  model: props.vehicle?.model ?? ``,
  year: props.vehicle?.year ? String(props.vehicle.year) : ``,
  note: props.vehicle?.note ?? ``
});
const touched = reactive({ plate: false, make: false, model: false, year: false });
const submitted = ref(false);

const errors = computed(() => validate(values, vehicleSchema));
const visibleError = (field) => (touched[field] || submitted.value ? (errors.value[field] ?? ``) : ``);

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
    id: props.vehicle?.id ?? null,
    plate: values.plate.trim().toUpperCase().replace(/\s+/, `-`),
    make: values.make.trim(),
    model: values.model.trim(),
    year: values.year.trim() === `` ? null : Number(values.year),
    note: values.note.trim() === `` ? null : values.note.trim()
  });
}
</script>

<template>
  <form ref="formElement" novalidate class="flex flex-col gap-5" @submit.prevent="onSubmit">
    <p
      v-if="error"
      role="alert"
      class="rounded-sm border border-danger bg-danger-soft px-3.5 py-2.5 text-sm leading-5 text-danger"
    >
      {{ error }}
    </p>

    <FormField
      v-model="values.plate"
      label="Rendszám"
      name="plate"
      autocomplete="off"
      placeholder="ABC-123"
      :error="visibleError('plate')"
      @blur="touched.plate = true"
    />

    <div class="grid gap-5 sm:grid-cols-2">
      <FormField
        v-model="values.make"
        label="Gyártó"
        name="make"
        placeholder="Toyota"
        :error="visibleError('make')"
        @blur="touched.make = true"
      />
      <FormField
        v-model="values.model"
        label="Típus"
        name="model"
        placeholder="Corolla"
        :error="visibleError('model')"
        @blur="touched.model = true"
      />
    </div>

    <FormField
      v-model="values.year"
      label="Évjárat"
      name="year"
      inputmode="numeric"
      placeholder="2018"
      optional
      :error="visibleError('year')"
      @blur="touched.year = true"
    />

    <FormField
      v-model="values.note"
      label="Megjegyzés"
      name="note"
      placeholder="pl. téli gumi a csomagtartóban"
      optional
    />

    <div class="flex flex-wrap justify-end gap-2 pt-1">
      <button
        type="button"
        class="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2.5 text-[15px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
        @click="emit('cancel')"
      >
        Mégse
      </button>
      <button
        type="submit"
        :disabled="loading"
        class="cursor-pointer rounded-sm bg-accent px-5 py-2.5 text-[15px] leading-5 font-semibold text-accent-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60"
      >
        {{ loading ? `Mentés…` : isEdit ? `Mentés` : `Hozzáadás` }}
      </button>
    </div>
  </form>
</template>
