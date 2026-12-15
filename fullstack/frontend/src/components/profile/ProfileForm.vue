<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import FormField from '@components/reusable/FormField.vue';
import { profileSchema, validate } from '@utils/validators.mjs';

const props = defineProps(
{
  user:
  {
    type: Object,
    required: true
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

const emit = defineEmits([`submit`]);

const formElement = ref(null);
const values = reactive({ name: ``, email: ``, phone: `` });
const touched = reactive({ name: false, email: false, phone: false });
const submitted = ref(false);

function reset()
{
  values.name = props.user.name ?? ``;
  values.email = props.user.email ?? ``;
  values.phone = props.user.phone ?? ``;
  submitted.value = false;
  Object.keys(touched).forEach((key) => (touched[key] = false));
}

// refill when the saved user comes back from the server
watch(() => props.user, reset, { immediate: true });

const errors = computed(() => validate(values, profileSchema));
const visibleError = (field) => (touched[field] || submitted.value ? (errors.value[field] ?? ``) : ``);

const dirty = computed(() =>
{
  return values.name !== (props.user.name ?? ``) || values.email !== (props.user.email ?? ``) || values.phone !== (props.user.phone ?? ``)
});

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
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim() === `` ? null : values.phone.trim()
  });
}
</script>

<template>
  <form ref="formElement" novalidate class="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5" aria-labelledby="profile-form-title" @submit.prevent="onSubmit">
    <h2 id="profile-form-title" class="font-heading text-xl leading-7 font-semibold text-text">Személyes adatok</h2>

    <p v-if="error" role="alert" class="rounded-sm border border-danger bg-danger-soft px-3.5 py-2.5 text-sm leading-5 text-danger">
      {{ error }}
    </p>

    <FormField
      v-model="values.name"
      label="Teljes név"
      name="name"
      autocomplete="name"
      :error="visibleError('name')"
      @blur="touched.name = true"
    />

    <FormField
      v-model="values.email"
      label="E-mail cím"
      type="email"
      name="email"
      autocomplete="email"
      inputmode="email"
      :error="visibleError('email')"
      @blur="touched.email = true"
    />

    <FormField
      v-model="values.phone"
      label="Telefonszám"
      type="tel"
      name="phone"
      autocomplete="tel"
      inputmode="tel"
      placeholder="+36 30 123 4567"
      optional
      :error="visibleError('phone')"
      @blur="touched.phone = true"
    />

    <div class="flex flex-wrap justify-end gap-2">
      <button type="button" :disabled="!dirty" class="cursor-pointer rounded-sm border border-border bg-surface px-4 py-2.5 text-[15px] leading-5 font-semibold text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50" @click="reset">
        Visszaállítás
      </button>
      <button type="submit" :disabled="loading || !dirty" class="cursor-pointer rounded-sm bg-accent px-5 py-2.5 text-[15px] leading-5 font-semibold text-accent-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60">
        {{ loading ? `Mentés…` : `Mentés` }}
      </button>
    </div>
  </form>
</template>
