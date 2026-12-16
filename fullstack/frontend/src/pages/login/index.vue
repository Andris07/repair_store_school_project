<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AuthLayout from '@layouts/AuthLayout.vue';
import AuthCard from '@components/auth/AuthCard.vue';
import { homeFor, login } from '@utils/auth.mjs';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const error = ref(``);

const notice = computed(() => (route.query.registered ? `Sikeres regisztráció! Most már bejelentkezhetsz.` : ``));

async function handleLogin(credentials)
{
  loading.value = true;
  error.value = ``;

  try
  {
    const user = await login(credentials)
    const redirect = typeof route.query.redirect === `string` ? route.query.redirect : null
    await router.push(redirect && user.role === `customer` && !redirect.startsWith(`/admin`) && !redirect.startsWith(`/worker`) ? redirect : homeFor(user.role))
  }
  catch (e)
  {
    error.value = e.message
  }
  finally
  {
    loading.value = false
  }
}

function handleForgotPassword()
{
  // email based password reset is not implemented and isn't needed for this project
  error.value = `Új jelszóért fordulj a szerviz adminisztrátorához.`
}
</script>

<template>
  <AuthLayout>
    <AuthCard
      mode="login"
      :loading="loading"
      :error="error"
      :notice="notice"
      @login="handleLogin"
      @forgot-password="handleForgotPassword"
    />
  </AuthLayout>
</template>

<route lang="yaml">
name: login
meta:
  title: Bejelentkezés
</route>
