<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import FormField from '@components/reusable/FormField.vue';
import TextAreaField from '@components/reusable/TextAreaField.vue';
import ServiceCard from '@components/services/ServiceCard.vue';
import { serviceSchema, validate } from '@utils/validators.mjs';

const props = defineProps({
  // existing service when editing, null when creating
  service:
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
  },
  // live ServiceCard preview under the form
  preview:
  {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits([`submit`, `cancel`]);

const isEdit = computed(() => Boolean(props.service));

const formElement = ref(null);
const values = reactive(
{
  name: props.service?.name ?? ``,
  description: props.service?.description ?? ``,
  price: props.service?.price !== undefined && props.service?.price !== null ? String(props.service.price) : ``,
  duration_minutes: props.service?.duration_minutes ? String(props.service.duration_minutes) : ``
});
const touched = reactive({ name: false, price: false, duration_minutes: false });
const submitted = ref(false);

const errors = computed(() => validate(values, serviceSchema));
const visibleError = (field) => (touched[field] || submitted.value ? (errors.value[field] ?? ``) : ``);

const result = computed(() =>
({
  id: props.service?.id ?? null,
  name: values.name.trim(),
  description: values.description.trim() === `` ? null : values.description.trim(),
  price: values.price.trim() === `` ? null : Number(values.price),
  duration_minutes: values.duration_minutes.trim() === `` ? null : Number(values.duration_minutes)
}));

const previewService = computed(() => ({ ...result.value, name: result.value.name || `Szolgáltatás neve` }));

async function onSubmit()
{
  submitted.value = true;

  if (Object.keys(errors.value).length > 0)
  {
    await nextTick();
    formElement.value?.querySelector(`[aria-invalid="true"]`)?.focus();
    return;
  }

  emit(`submit`, result.value);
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
      v-model="values.name"
      label="Megnevezés"
      name="name"
      placeholder="Olajcsere"
      :error="visibleError('name')"
      @blur="touched.name = true"
    />

    <TextAreaField
      v-model="values.description"
      label="Leírás"
      name="description"
      :rows="3"
      placeholder="Mit tartalmaz a szolgáltatás?"
      optional
    />

    <div class="grid gap-5 sm:grid-cols-2">
      <FormField
        v-model="values.price"
        label="Ár (Ft)"
        name="price"
        inputmode="numeric"
        placeholder="15000"
        :error="visibleError('price')"
        @blur="touched.price = true"
      />
      <FormField
        v-model="values.duration_minutes"
        label="Időtartam (perc)"
        name="duration_minutes"
        inputmode="numeric"
        placeholder="60"
        optional
        :error="visibleError('duration_minutes')"
        @blur="touched.duration_minutes = true"
      />
    </div>

    <div v-if="preview" class="flex flex-col gap-1.5">
      <span class="text-sm leading-5 font-medium text-text-muted">Előnézet</span>
      <ServiceCard :service="previewService" compact />
    </div>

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
        {{ loading ? `Mentés…` : isEdit ? `Mentés` : `Létrehozás` }}
      </button>
    </div>
  </form>
</template>
