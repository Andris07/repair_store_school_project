<script setup>
/**
 * test.vue – komponens- és rendszer-tesztelő (/test).
 *
 * - Komponensek: a reusable / auth / layout / vehicles / booking / services / repairs / profile / admin / public mappák
 *   és a layoutok futásidőben töltődnek be; a betöltési hibát (pl. rossz import) kiírja. Demók: @/dev/componentDemos.js
 * - Rendszer fül: mock backend (memóriában) + szerepkör-váltó, így az összes oldal backend nélkül kipróbálható.
 */
import { computed, markRaw, onMounted, ref, shallowRef } from 'vue'
import { useDark, useLocalStorage } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@stores/AuthStore.js'
import {
  MOCK_PASSWORD,
  actionButtons,
  baseAppointments,
  demos,
  installMockApi,
  mockAccounts,
  mockLoginAs,
  mockLog,
  mockLogout,
  mockState,
  resetMockDb,
  statusCodes,
  today,
  uninstallMockApi
} from '@/dev/componentDemos.js'

const isDark = useDark()
const background = useLocalStorage('tester-bg', 'bg-bg')
const activeTab = useLocalStorage('tester-tab', 'all')
const auth = useAuthStore()
const router = useRouter()

// ---------- betöltés ----------
const loaders = import.meta.glob([
  '/src/components/reusable/*.vue',
  '/src/components/auth/*.vue',
  '/src/components/layout/*.vue',
  '/src/layouts/*.vue',
  '/src/components/vehicles/*.vue',
  '/src/components/booking/*.vue',
  '/src/components/services/*.vue',
  '/src/components/repairs/*.vue',
  '/src/components/profile/*.vue',
  '/src/components/admin/*.vue',
  '/src/components/public/*.vue'
])
const components = shallowRef({})
const loadErrors = ref({})
const loaded = ref(false)

onMounted(async () => {
  installMockApi() // a Rendszer fül alapból a mock szerverrel dolgozik
  const ok = {}
  const failed = {}
  await Promise.all(
    Object.entries(loaders).map(async ([path, load]) => {
      const name = path.split('/').pop().replace('.vue', '')
      try {
        const module = await load()
        ok[name] = markRaw(module.default)
      } catch (e) {
        failed[name] = e?.message ?? String(e)
      }
    })
  )
  components.value = ok
  loadErrors.value = failed
  loaded.value = true
})

// ---------- fülek ----------
const bigDemos = ['BaseSidebar', 'BaseHeader', 'BaseLayout', 'AuthLayout']
const available = computed(() => Object.keys(components.value).sort())
const demoable = computed(() => available.value.filter((n) => demos[n]))
const withoutDemo = computed(() => available.value.filter((n) => !demos[n]))
const hasAll = computed(() => ['StatusBadge', 'ActionButton', 'AppointmentSummaryCard'].every((n) => components.value[n]))

const tabs = computed(() => {
  const list = [{ key: 'system', label: 'Rendszer' }, { key: 'all', label: 'Mind' }]
  demoable.value.forEach((n) => list.push({ key: n, label: n }))
  if (hasAll.value) list.push({ key: 'together', label: 'Együtt' })
  return list
})
const currentTab = computed(() => (tabs.value.some((t) => t.key === activeTab.value) ? activeTab.value : 'system'))
const shownNames = computed(() => (['system', 'together'].includes(currentTab.value) ? [] : currentTab.value === 'all' ? demoable.value : demoable.value.filter((n) => n === currentTab.value)))
const showTogether = computed(() => hasAll.value && ['all', 'together'].includes(currentTab.value))

function groupsOf(name) {
  const groups = []
  for (const variant of demos[name].variants) {
    let group = groups.find((g) => g.name === variant.group)
    if (!group) groups.push((group = { name: variant.group, items: [] }))
    group.items.push(variant)
  }
  return groups
}

// ---------- Rendszer fül: mock szerver, szerepkörök, oldalak ----------
const roleHome = { admin: '/admin', worker: '/worker/jobs', customer: '/dashboard' }
const accountOf = (role) => mockAccounts.find((a) => a.role === role)
const busy = ref(false)

async function loginAs(role, go = true) {
  busy.value = true
  try {
    await mockLoginAs(accountOf(role).email)
    if (go) await router.push(roleHome[role])
  } finally {
    busy.value = false
  }
}
function logoutNow() {
  mockLogout()
}
function toggleMock() {
  if (mockState.active) uninstallMockApi()
  else installMockApi()
}
function resetData() {
  resetMockDb()
}

const pages = computed(() =>
  router
    .getRoutes()
    .filter((r) => r.path !== '/:path(.*)*' && !r.path.includes(':') && r.path !== '/test')
    .map((r) => {
      const role = r.meta?.role ?? (r.path.startsWith('/admin') ? 'admin' : r.path.startsWith('/worker') ? 'worker' : null)
      const guest = ['login', 'register'].includes(String(r.name))
      const open = ['index', 'services'].includes(String(r.name)) || r.meta?.public === true
      return { path: r.path, name: String(r.name ?? ''), title: r.meta?.title ?? '', role, guest, open }
    })
    .sort((a, b) => a.path.localeCompare(b.path))
)

async function openPage(p) {
  if (p.guest) logoutNow()
  else if (p.role && auth.role !== p.role) await loginAs(p.role, false)
  else if (!p.open && !auth.isLoggedIn) await loginAs('customer', false)
  await router.push(p.path)
}
const roleText = (p) => (p.guest ? 'vendég' : p.role ?? (p.open ? 'nyilvános' : 'bejelentkezett'))

// ---------- eseménynapló + v-model ----------
const log = ref([])
function addLog(source, event, data) {
  const stamp = new Date().toLocaleTimeString('hu-HU')
  let text
  try {
    text = JSON.stringify(data)
  } catch {
    text = String(data)
  }
  log.value = [{ id: crypto.randomUUID(), stamp, source, event, text }, ...log.value].slice(0, 30)
}

const models = ref({})
function listenersFor(name, variantKey, variant) {
  const listeners = {}
  for (const event of demos[name].events ?? []) {
    const camel = event.replace(/-(\w)/g, (_, c) => c.toUpperCase())
    const handler = 'on' + camel.charAt(0).toUpperCase() + camel.slice(1)
    listeners[handler] = (data) => addLog(name, event, data)
  }
  if (demos[name].model) {
    // a legtöbb komponens `modelValue`-t használ; a párbeszédablakok `open`-t (modelProp: 'open')
    const prop = demos[name].modelProp ?? 'modelValue'
    listeners[prop] = models.value[variantKey] ?? variant.props[prop] ?? (demos[name].modelProp ? false : '')
    listeners[`onUpdate:${prop}`] = (v) => {
      models.value = { ...models.value, [variantKey]: v }
    }
  }
  return { ...variant.props, ...listeners }
}

// ---------- "Együtt" szakasz ----------
const appointments = ref(baseAppointments.map((a) => ({ ...a })))
const statusOf = (a) => statusCodes[a.status]
function handleAction({ key, payload }) {
  const row = appointments.value.find((a) => a.id === payload.id)
  if (!row) return
  if (key === 'approve') row.status = 'approved'
  else if (key === 'reject') row.status = 'rejected'
  addLog('Együtt', key, payload)
}
function resetAppointments() {
  appointments.value = baseAppointments.map((a) => ({ ...a }))
}
const summaryCards = computed(() => [
  { label: 'Mai foglalások', description: 'Mára szólók', filter: (a) => a.date === today },
  { label: 'Függőben', description: 'Jóváhagyásra vár', filter: { status: 'pending' } },
  { label: 'Folyamatban', description: 'Épp dolgozunk rajta', filter: { status: 'progress' } },
  { label: 'Elkészült', description: 'Átvehető', filter: { status: 'done' } }
])
const rowActions = (a) => (a.status === 'pending' ? ['approve', 'reject', 'open'] : ['open'])

const backgrounds = [
  { key: 'bg-bg', label: 'Háttér' },
  { key: 'bg-surface', label: 'Felület' },
  { key: 'bg-surface-2', label: 'Felület 2' }
]
</script>

<template>
  <div class="mx-auto flex min-h-dvh max-w-6xl flex-col gap-6 bg-bg p-4 text-text lg:p-8">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <h1 class="font-heading text-[32px] leading-10 font-semibold">Komponens-tesztelő</h1>
          <p class="text-sm leading-5 text-text-muted">
            Komponens-demók és a teljes rendszer kipróbálása backend nélkül (mock szerver).
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex gap-1 rounded-md border border-border bg-surface-2 p-1" role="group" aria-label="Háttér">
            <button
              v-for="b in backgrounds"
              :key="b.key"
              type="button"
              :aria-pressed="background === b.key"
              :class="[
                'cursor-pointer rounded-sm border px-3 py-1.5 text-sm leading-5 font-medium',
                background === b.key ? 'border-border bg-surface text-text' : 'border-transparent text-text-muted hover:text-text'
              ]"
              @click="background = b.key"
            >
              {{ b.label }}
            </button>
          </div>
          <button
            type="button"
            class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm leading-5 font-medium text-text-muted hover:text-text"
            @click="isDark = !isDark"
          >
            {{ isDark ? 'Világos mód' : 'Sötét mód' }}
          </button>
        </div>
      </header>

      <p v-if="!loaded" class="text-sm text-text-muted">Komponensek betöltése…</p>

      <template v-else>
        <div
          v-if="Object.keys(loadErrors).length"
          role="alert"
          class="flex flex-col gap-1 rounded-sm border border-danger bg-danger-soft px-4 py-3 text-sm leading-5 text-danger"
        >
          <p class="font-semibold">Nem sikerült betölteni:</p>
          <p v-for="(message, name) in loadErrors" :key="name">
            <strong>{{ name }}</strong> – {{ message }}
          </p>
          <p class="text-xs">Gyakori ok: a komponens importja (pl. <code>@utils/resolveColor.mjs</code>) nem található.</p>
        </div>

        <p
          v-if="!available.length"
          class="rounded-sm border border-border bg-surface px-4 py-6 text-center text-sm text-text-muted"
        >
          Még nincs betölthető komponens.
        </p>

        <template v-else>
          <nav class="flex flex-wrap gap-1 border-b border-border pb-3" aria-label="Komponensek">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              :aria-current="currentTab === tab.key ? 'true' : undefined"
              :class="[
                'cursor-pointer rounded-sm border px-3 py-1.5 text-[15px] leading-5 font-semibold',
                currentTab === tab.key ? 'border-accent bg-accent-soft text-accent' : 'border-transparent text-text-muted hover:text-text'
              ]"
              @click="activeTab = tab.key"
            >
              {{ tab.label }}
            </button>
          </nav>

          <section v-if="currentTab === 'system'" class="flex flex-col gap-6">
            <div class="flex flex-col gap-1">
              <h2 class="font-heading text-2xl leading-8 font-semibold">Rendszer (mock backend)</h2>
              <p class="text-sm leading-5 text-text-muted">
                A kérések a memóriában futó hamis szerverre mennek. Válassz szerepkört, majd nyisd meg az oldalakat – a teljes folyamat
                (foglalás → jóváhagyás → javítás kiosztása → dolgozói munka → ügyfélnézet) végigvihető. Oldalfrissítés után a mock leáll
                (lásd a magyarázatot a válaszban), a böngésző „vissza” gombjával térhetsz vissza ide.
              </p>
            </div>

            <div class="grid gap-4 md:grid-cols-2">
              <div class="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
                <h3 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">Bejelentkezett felhasználó</h3>
                <p class="text-[15px] leading-5 font-semibold">
                  {{ auth.isLoggedIn ? `${auth.user.name} (${auth.role})` : 'Vendég (nincs bejelentkezve)' }}
                </p>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="a in mockAccounts"
                    :key="a.role"
                    type="button"
                    :disabled="busy"
                    class="cursor-pointer rounded-sm border border-accent bg-accent px-3 py-1.5 text-sm font-semibold text-accent-text hover:opacity-90 disabled:opacity-50"
                    @click="loginAs(a.role)"
                  >
                    {{ a.label }}
                  </button>
                  <button type="button" class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface-2" @click="logoutNow">
                    Kijelentkezés
                  </button>
                </div>
                <p class="text-xs leading-4 text-text-muted">
                  A belépő oldalon is működnek: admin@example.com / gabor@example.com / peter@example.com, jelszó: <code>{{ MOCK_PASSWORD }}</code>.
                </p>
              </div>

              <div class="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
                <h3 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">Mock szerver</h3>
                <p class="text-[15px] leading-5 font-semibold">{{ mockState.active ? 'Aktív' : 'Kikapcsolva (a kérések a valódi backendre mennek)' }}</p>
                <div class="flex flex-wrap items-center gap-2">
                  <button type="button" class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface-2" @click="toggleMock">
                    {{ mockState.active ? 'Kikapcsolás' : 'Bekapcsolás' }}
                  </button>
                  <button type="button" class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface-2" @click="resetData">
                    Adatok visszaállítása
                  </button>
                  <label class="flex items-center gap-2 text-sm text-text-muted">
                    Késleltetés
                    <input v-model.number="mockState.latency" type="number" min="0" step="100" class="w-20 rounded-sm border border-border bg-bg px-2 py-1 text-text" />
                    ms
                  </label>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <h3 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">Oldalak</h3>
              <ul class="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
                <li v-for="p in pages" :key="p.path" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div class="flex flex-col">
                    <span class="font-mono text-sm font-semibold">{{ p.path }}</span>
                    <span class="text-sm text-text-muted">{{ p.title || '–' }} · {{ roleText(p) }}</span>
                  </div>
                  <button type="button" class="cursor-pointer rounded-sm border border-accent bg-accent px-3 py-1.5 text-sm font-semibold text-accent-text hover:opacity-90" @click="openPage(p)">
                    Megnyitás
                  </button>
                </li>
              </ul>
            </div>

            <div class="flex flex-col gap-2">
              <h3 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">Mock kérésnapló (a backend szerződése)</h3>
              <p v-if="!mockLog.length" class="text-sm text-text-muted">Még nem volt kérés.</p>
              <ul v-else class="flex max-h-72 flex-col divide-y divide-border overflow-auto rounded-lg border border-border bg-surface font-mono text-xs leading-5">
                <li v-for="entry in mockLog" :key="entry.id" class="flex flex-wrap gap-x-3 px-3 py-1.5">
                  <span class="text-text-muted">{{ entry.stamp }}</span>
                  <span class="w-14 font-semibold">{{ entry.method }}</span>
                  <span>{{ entry.url }}</span>
                  <span :class="entry.status >= 400 ? 'text-danger' : 'text-ok'">{{ entry.status }}</span>
                </li>
              </ul>
            </div>
          </section>

          <section v-for="name in shownNames" :key="name" class="flex flex-col gap-4">
            <div class="flex flex-col gap-1">
              <h2 class="font-heading text-2xl leading-8 font-semibold">{{ name }}</h2>
              <p class="text-sm leading-5 text-text-muted">{{ demos[name].description }}</p>
            </div>
            <div :class="['flex flex-col gap-6 rounded-xl border border-border p-6', background]">
              <div v-for="group in groupsOf(name)" :key="group.name" class="flex flex-col gap-3">
                <h3 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">{{ group.name }}</h3>
                <div class="flex flex-wrap items-start gap-4">
                  <div
                    v-for="variant in group.items"
                    :key="variant.label"
                    :class="['flex flex-col gap-1.5', demos[name].itemClass, bigDemos.includes(name) ? 'w-full' : '']"
                  >
                    <div v-if="demos[name].opener || demos[name].triggers" class="flex flex-wrap gap-2">
                      <button
                        v-if="demos[name].opener"
                        type="button"
                        class="cursor-pointer rounded-sm border border-accent bg-accent px-3 py-1.5 text-sm font-semibold text-accent-text hover:opacity-90"
                        @click="models = { ...models, [name + group.name + variant.label]: true }"
                      >
                        Megnyitás
                      </button>
                      <button
                        v-for="t in demos[name].triggers ?? []"
                        :key="t.label"
                        type="button"
                        class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-text hover:bg-surface-2"
                        @click="t.run()"
                      >
                        {{ t.label }}
                      </button>
                    </div>
                    <div v-if="!demos[name].noRender" :class="bigDemos.includes(name) ? 'max-h-[640px] w-full overflow-auto rounded-lg border border-border' : 'contents'">
                      <component
                        :is="components[name]"
                        v-bind="listenersFor(name, name + group.name + variant.label, variant)"
                      >
                        <template v-if="variant.slot">{{ variant.slot }}</template>
                      </component>
                    </div>
                    <span class="text-xs leading-4 text-text-muted">{{ variant.label }}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section v-if="showTogether" class="flex flex-col gap-4">
            <div class="flex items-end justify-between gap-4">
              <div class="flex flex-col gap-1">
                <h2 class="font-heading text-2xl leading-8 font-semibold">Együtt</h2>
                <p class="text-sm leading-5 text-text-muted">
                  A három komponens együtt: a Jóváhagy / Elutasít gomb átírja az állapotot, a kártyák számolnak.
                </p>
              </div>
              <button
                type="button"
                class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm leading-5 font-medium text-text-muted hover:text-text"
                @click="resetAppointments"
              >
                Visszaállítás
              </button>
            </div>

            <div :class="['flex flex-col gap-6 rounded-xl border border-border p-6', background]">
              <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <component
                  :is="components.AppointmentSummaryCard"
                  v-for="card in summaryCards"
                  :key="card.label"
                  :label="card.label"
                  :description="card.description"
                  :appointments="appointments"
                  :filter="card.filter"
                />
              </div>

              <ul class="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
                <li v-for="a in appointments" :key="a.id" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div class="flex flex-col">
                    <span class="text-[15px] leading-5 font-semibold">{{ a.customer }} · {{ a.plate }}</span>
                    <span class="text-sm leading-5 text-text-muted">{{ a.service }} · {{ a.date }}</span>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <component :is="components.StatusBadge" :status="statusOf(a)" />
                    <component
                      :is="components.ActionButton"
                      v-for="key in rowActions(a)"
                      :key="key"
                      :action="actionButtons[key]"
                      :payload="{ id: a.id }"
                      @action="handleAction"
                    />
                  </div>
                </li>
              </ul>
            </div>
          </section>

          <p v-if="withoutDemo.length" class="text-sm leading-5 text-text-muted">
            Demó nélküli komponensek: <strong>{{ withoutDemo.join(', ') }}</strong> – vedd fel a <code>demos</code> objektumba.
          </p>

          <section class="flex flex-col gap-2">
            <h2 class="text-[13px] leading-4 font-medium tracking-[0.04em] text-text-muted uppercase">Eseménynapló</h2>
            <p v-if="!log.length" class="text-sm text-text-muted">Még nem történt esemény – kattints egy gombra.</p>
            <ul v-else class="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface font-mono text-xs leading-5">
              <li v-for="entry in log" :key="entry.id" class="flex flex-wrap gap-x-3 px-3 py-1.5">
                <span class="text-text-muted">{{ entry.stamp }}</span>
                <span class="font-semibold">{{ entry.source }}</span>
                <span class="text-accent">{{ entry.event }}</span>
                <span class="text-text-muted">{{ entry.text }}</span>
              </li>
            </ul>
          </section>
        </template>
      </template>
  </div>
</template>

<route lang="yaml">
name: test
meta:
  title: Komponens-tesztelő
  public: true
</route>
