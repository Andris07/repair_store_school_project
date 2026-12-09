import { useAuthStore } from '@stores/AuthStore.js';
import { homeFor } from '@utils/auth.mjs';

const PUBLIC_ROUTES = [`index`, `services`, `login`, `register`, `not-found`];

const ROLE_PREFIXES =
{
  '/admin': 'admin',
  '/worker': 'worker'
};

export function authGuard(to)
{
  const auth = useAuthStore();
  const isPublic = PUBLIC_ROUTES.includes(String(to.name)) || to.meta?.public === true;

  if (!auth.isLoggedIn)
  {
    return isPublic ? true : { name: `login`, query: { redirect: to.fullPath } };
  }

  if ([`login`, `register`].includes(String(to.name))) return homeFor(auth.role);

  // role: /admin and /worker prefix, or lap meta.role field (user pages)
  const required = to.meta?.role
    ?? Object.entries(ROLE_PREFIXES).find(([prefix]) => to.path === prefix || to.path.startsWith(prefix + `/`))?.[1];
  if (required && auth.role !== required) return homeFor(auth.role);

  return true;
}
