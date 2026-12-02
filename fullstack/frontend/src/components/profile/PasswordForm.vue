<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import FormField from '@components/reusable/FormField.vue';
import { passwordSchema, validate } from '@utils/validators.mjs';

defineProps(
{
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
const values = reactive({ currentPassword: ``, password: ``, passwordConfirm: `` });
const touched = reactive({ currentPassword: false, password: false, passwordConfirm: false });
const submitted = ref(false);

const errors = computed(() => validate(values, passwordSchema));
const visibleError = (field) => (touched[field] || submitted.value ? (errors.value[field] ?? ``) : ``);

// parent calls this after a successful save so passwords don't stay in the inputs
function reset()
{
  values.currentPassword = ``;
  values.password = ``;
  values.passwordConfirm = ``;
  submitted.value = false;
  Object.keys(touched).forEach((key) => (touched[key] = false));
}

defineExpose({ reset });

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
    currentPassword: values.currentPassword,
    password: values.password
  });
}
</script>

<template>
  <form ref="formElement" novalidate class="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5" aria-labelledby="password-form-title" @submit.prevent="onSubmit">
    <h2 id="password-form-title" class="font-heading text-xl leading-7 font-semibold text-text">Jelszó módosítása</h2>

    <p v-if="error" role="alert" class="rounded-sm border border-danger bg-danger-soft px-3.5 py-2.5 text-sm leading-5 text-danger">
      {{ error }}
    </p>

    <FormField
      v-model="values.currentPassword"
      label="Jelenlegi jelszó"
      type="password"
      name="currentPassword"
      autocomplete="current-password"
      :error="visibleError('currentPassword')"
      @blur="touched.currentPassword = true"
    />

    <FormField
      v-model="values.password"
      label="Új jelszó"
      type="password"
      name="password"
      autocomplete="new-password"
      hint="Legalább 8 karakter, betűvel és számmal."
      :error="visibleError('password')"
      @blur="touched.password = true"
    />

    <FormField
      v-model="values.passwordConfirm"
      label="Új jelszó megerősítése"
      type="password"
      name="passwordConfirm"
      autocomplete="new-password"
      :error="visibleError('passwordConfirm')"
      @blur="touched.passwordConfirm = true"
    />

    <div class="flex justify-end">
      <button type="submit" :disabled="loading" class="cursor-pointer rounded-sm bg-accent px-5 py-2.5 text-[15px] leading-5 font-semibold text-accent-text transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-60">
        {{ loading ? `Mentés…` : `Jelszó módosítása` }}
      </button>
    </div>
  </form>
</template>
