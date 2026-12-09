import { api } from '@utils/http.mjs';
import { errorMessage } from '@utils/auth.mjs';
import { toast } from '@utils/notification.mjs';

export async function request(method, url, payload, { silent = false, params } = {})
{
  try
  {
    const { data } = await api.request({ method, url, data: payload, params });
    return data === `` || data === undefined || data === null ? true : data;
  }
  catch (error)
  {
    if (!silent) toast.error(errorMessage(error));
    return null;
  }
}

export const get = (url, params, options = {}) => request(`get`, url, undefined, { ...options, params });
export const post = (url, payload, options) => request(`post`, url, payload, options);
export const put = (url, payload, options) => request(`put`, url, payload, options);
export const patch = (url, payload, options) => request(`patch`, url, payload, options);
export const del = (url, options) => request(`delete`, url, undefined, options);

/** Laravel validation errors -> { field: message } */
export function fieldErrors(error)
{
  const errors = error?.response?.data?.errors ?? {};
  return Object.fromEntries(Object.entries(errors).map(([key, messages]) => [key, messages?.[0] ?? ``]));
}
