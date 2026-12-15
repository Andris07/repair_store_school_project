<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import BaseSidebar from '@components/layout/BaseSidebar.vue'
import { useAuthStore } from '@stores/AuthStore.js'
import { logout } from '@utils/auth.mjs'

const props = defineProps({
  // logged in user if not defined
  role:
  {
    type: String,
    default: ``
  },
  userName:
  {
    type: String,
    default: ``
  }
})

const auth = useAuthStore()
const router = useRouter()

const currentRole = computed(() => props.role || auth.role || `customer`)
const currentName = computed(() => props.userName || auth.user?.name || ``)

async function handleLogout()
{
  await logout()
  await router.push(`/login`)
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg lg:flex-row">
    <BaseSidebar :role="currentRole" :user-name="currentName" @logout="handleLogout" />
    <main class="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <slot />
    </main>
  </div>
</template>
