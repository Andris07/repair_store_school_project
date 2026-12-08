<script setup>
import { computed, reactive, ref } from 'vue'
import FormField from '@components/reusable/FormField.vue'
import SelectField from '@components/reusable/SelectField.vue'
import { ROLES, roleLabels } from '@utils/navigation.mjs'

const props = defineProps({
  user: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: `` }
})

const emit = defineEmits([`submit`, `cancel`])

const isEdit = computed(() => Boolean(props.user))
const submitted = ref(false)

const values = reactive(
{
  name: props.user?.name ?? ``,
  email: props.user?.email ?? ``,
  phone: props.user?.phone ?? ``,
  role: props.user?.role ?? `customer`,
  specialization: props.user?.specialization ?? ``,
  password: ``
})

const roleOptions = ROLES.map((value) => ({ value, label: roleLabels[value] }))

const errors = computed(() =>
{
  const e = {}
  if (!values.name.trim()) e.name = `Add meg a nevet.`
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) e.email = `Adj meg egy érvényes e-mail címet.`
  if (!isEdit.value && values.password.length < 8) e.password = `A jelszó legalább 8 karakter legyen.`
  if (isEdit.value && values.password && values.password.length < 8) e.password = `A jelszó legalább 8 karakter legyen.`
  return e
})

const show = (field) => (submitted.value ? errors.value[field] ?? `` : ``)

function onSubmit()
{
  submitted.value = true
  if (Object.keys(errors.value).length) return

  emit(`submit`,
  {
    id: props.user?.id ?? null,
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim() || null,
    role: values.role,
    specialization: values.role === `worker` ? values.specialization.trim() || null : null,
    password: values.password || null
  })
}
</script>

<template>
  <form novalidate class="flex flex-col gap-4" @submit.prevent="onSubmit">
    <p v-if="error" role="alert" class="rounded-sm border border-danger bg-danger-soft px-3 py-2 text-sm text-danger">{{ error }}</p>
    <FormField v-model="values.name" label="Név" name="name" autocomplete="name" :error="show('name')" />
    <FormField v-model="values.email" label="E-mail cím" type="email" name="email" autocomplete="email" :error="show('email')" />
    <FormField v-model="values.phone" label="Telefonszám" type="tel" name="phone" optional placeholder="+36 30 123 4567" />
    <SelectField v-model="values.role" label="Szerepkör" :options="roleOptions" />
    <FormField v-if="values.role === 'worker'" v-model="values.specialization" label="Szakterület" name="specialization" optional placeholder="pl. Futómű és fék" />
    <FormField
      v-model="values.password"
      :label="isEdit ? 'Új jelszó' : 'Jelszó'"
      type="password"
      name="password"
      autocomplete="new-password"
      :optional="isEdit"
      :hint="isEdit ? 'Hagyd üresen, ha nem változik.' : ''"
      :error="show('password')"
    />
    <div class="flex justify-end gap-2 pt-2">
      <button type="button" class="cursor-pointer rounded-sm border border-border px-4 py-2.5 text-sm font-semibold hover:bg-surface-2" @click="emit('cancel')">Mégse</button>
      <button
        type="submit"
        :disabled="loading"
        class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm font-semibold text-accent-text hover:opacity-90 disabled:opacity-50"
      >
        {{ loading ? 'Mentés…' : isEdit ? 'Mentés' : 'Létrehozás' }}
      </button>
    </div>
  </form>
</template>
