<script setup>
import { onMounted, ref } from 'vue';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import ProfileForm from '@components/profile/ProfileForm.vue';
import PasswordForm from '@components/profile/PasswordForm.vue';
import { useAuthStore } from '@stores/AuthStore.js';
import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { roleLabels } from '@utils/navigation.mjs';
import { toast } from '@utils/notification.mjs';
import { get } from '@utils/requests.mjs';

// all role has access to this page
const auth = useAuthStore();
const profile = ref(auth.user ?? { name: ``, email: ``, phone: `` });

const saving = ref(false);
const profileError = ref(``);
const passwordSaving = ref(false);
const passwordError = ref(``);
const passwordForm = ref(null);

async function saveProfile(payload)
{
  saving.value = true;
  profileError.value = ``;
  try
  {
    const { data } = await api.put(`profile`, payload);
    profile.value = data.data;
    auth.setSession(auth.token, { ...auth.user, ...data.data });
    toast.success(`Az adataid mentve.`);
  }
  catch (error)
  {
    profileError.value = errorMessage(error);
  }
  finally
  {
    saving.value = false;
  }
}

async function savePassword(payload)
{
  passwordSaving.value = true;
  passwordError.value = ``;
  try
  {
    await api.put(`profile/password`, payload);
    passwordForm.value?.reset();
    toast.success(`A jelszavad megváltozott.`);
  }
  catch (error)
  {
    passwordError.value = errorMessage(error);
  }
  finally
  {
    passwordSaving.value = false;
  }
}

onMounted(async () =>
{
  const response = await get(`profile`);
  if (response?.data) profile.value = response.data;
});
</script>

<template>
  <BaseLayout>
    <div class="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Profilom" :subtitle="`Személyes adatok kezelése · ${roleLabels[auth.role] ?? ''}`" />

      <div v-if="profile.vehiclesCount !== undefined && auth.role === `customer`" class="grid grid-cols-2 gap-4">
        <div class="rounded-xl border border-border bg-surface p-4">
          <p class="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">Gépjárművek</p>
          <p class="font-heading text-[28px] leading-9 font-semibold">{{ profile.vehiclesCount }}</p>
        </div>
        <div class="rounded-xl border border-border bg-surface p-4">
          <p class="text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">Foglalások</p>
          <p class="font-heading text-[28px] leading-9 font-semibold">{{ profile.appointmentsCount }}</p>
        </div>
      </div>

      <ProfileForm :user="profile" :loading="saving" :error="profileError" @submit="saveProfile" />

      <PasswordForm ref="passwordForm" :loading="passwordSaving" :error="passwordError" @submit="savePassword" />
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: profile
meta:
  title: Profilom
</route>
