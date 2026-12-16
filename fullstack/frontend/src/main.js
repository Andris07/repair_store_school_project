import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { router } from '@/router/index.js'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { api } from '@utils/http.mjs'
import { useAuthStore } from '@stores/AuthStore.js'

import App from '@/App.vue'

import '@assets/main.css'

const pinia = createPinia().use(piniaPluginPersistedstate)
const app = createApp(App).use(pinia)

// expired / invalid token (after db seed for example): log out and return to sign in
api.interceptors.response.use(undefined, (error) =>
{
  const auth = useAuthStore(pinia)
  const isAuthCall = /(^|\/)(login|register)$/.test(error?.config?.url ?? ``)

  if (error?.response?.status === 401 && auth.isLoggedIn && !isAuthCall)
  {
    auth.clear()
    router.push({ name: `login`, query: { redirect: router.currentRoute.value.fullPath } })
  }

  return Promise.reject(error)
})

app.use(router).mount('#app')
