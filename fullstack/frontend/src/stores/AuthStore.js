import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@utils/http.mjs';

export const useAuthStore = defineStore(
  'auth', () =>
  {
    const token = ref(``);
    const user = ref(null);

    const isLoggedIn = computed(() => token.value !== `` && user.value !== null);
    const role = computed(() => user.value?.role ?? null);

    function applyToken()
    {
      if (token.value) api.defaults.headers.common.Authorization = `Bearer ${token.value}`;
      else delete api.defaults.headers.common.Authorization;
    }

    function setSession(newToken, newUser)
    {
      token.value = newToken ?? ``;
      user.value = newUser ?? null;
      applyToken();
    }

    function clear()
    {
      setSession(``, null);
    }

    // after refreshing the page the token is still in localStorage, so we need to apply it to the axios instance
    applyToken();

    return { token, user, isLoggedIn, role, setSession, clear, applyToken };
  },
  {
    persist: { pick: ['token', 'user'], afterHydrate: (ctx) => ctx.store.applyToken() }
  }
)
