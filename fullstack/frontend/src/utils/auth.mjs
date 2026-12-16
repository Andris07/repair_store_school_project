import { api } from '@utils/http.mjs';
import { useAuthStore } from '@stores/AuthStore.js';

export function errorMessage(error, fallback = `Valami hiba történt, próbáld újra.`)
{
  const data = error?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat()[0];
  if (data?.message) return data.message;
  if (error?.code === `ERR_NETWORK`) return `A szerver nem érhető el.`;
  return fallback;
}

/**
 * @param {{ email: string, password: string, remember: boolean }} credentials
 * @returns {Promise<object>} logged in user
 */
export async function login(credentials)
{
  try
  {
    const {data} = await api.post(`login`, { email: credentials.email, password: credentials.password });
    useAuthStore().setSession(data.token, data.user);
    return data.user;
  }
  catch (e)
  {
    throw new Error(e?.response?.status === 401 ? `Hibás e-mail cím vagy jelszó.` : errorMessage(e));
  }
}

/**
 * @param {{ name: string, email: string, phone: string|null, password: string }} payload
 */
export async function register(payload)
{
  try
  {
    const {data} = await api.post(`register`, payload)
    return data.user;
  }
  catch (e)
  {
    throw new Error(errorMessage(e));
  }
}

export async function logout()
{
  const auth = useAuthStore();

  try
  {
    await api.post(`logout`);
  }
  catch
  {
    // client can log out even if the server is unavailable
  }
  finally
  {
    auth.clear();
  }
}

export function homeFor(role)
{
  return { customer: `/dashboard`, admin: `/admin`, worker: `/worker/jobs` }[role] ?? `/`;
}
