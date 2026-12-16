<script setup>
import { computed, markRaw, onMounted, ref, shallowRef } from 'vue'
import { useDark, useLocalStorage } from '@vueuse/core'
import { useRouter } from 'vue-router'
import { toast } from '@utils/notification.mjs'
import { componentDemos, appointments as seedAppointments, services, vehicles, statusCodes } from '../dev/componentDemos.js'

const isDark = useDark()
const background = useLocalStorage('tester-bg', 'bg-bg')
const activeTab = useLocalStorage('tester-tab', 'all')
const router = useRouter()
const loaded = ref(false)
const components = shallowRef({})
const loadErrors = ref({})
const log = ref([])
const models = ref({})
const previewPath = ref('')
const appointments = ref(seedAppointments.map((a) => ({ ...a })))
const selectedVehicle = ref(vehicles[0].id)
const selectedServices = ref([services[0].id, services[1].id])
const bookingDate = ref('')
const activeFilter = ref('all')
const filters = [
  { key: 'all', label: 'Mind', count: 6 },
  { key: 'pending', label: 'Függőben', count: 2 },
  { key: 'progress', label: 'Folyamatban', count: 1 },
  { key: 'done', label: 'Elkészült', count: 1 }
]

const loaders = import.meta.glob([
  '/src/components/**/*.vue',
  '/src/layouts/*.vue'
])

onMounted(async () => {
  const ok = {}
  const failed = {}
  await Promise.all(componentDemos.map(async (demo) => {
    try {
      // The demo registry imports the exact component used by each card.
      ok[demo.name] = markRaw(demo.component)
    } catch (error) {
      failed[demo.name] = error?.message ?? String(error)
    }
  }))
  // Also eagerly import the rest of the component tree to catch unresolved imports.
  await Promise.all(Object.entries(loaders).map(async ([path, load]) => {
    try { await load() }
    catch (error) { failed[path.split('/').pop().replace('.vue', '')] = error?.message ?? String(error) }
  }))
  components.value = ok
  loadErrors.value = failed
  loaded.value = true
})

const demoByName = computed(() => Object.fromEntries(componentDemos.map((d) => [d.name, d])))
const available = computed(() => componentDemos.map((d) => d.name))
const withoutComponent = computed(() => componentDemos.filter((d) => !components.value[d.name]).map((d) => d.name))
const tabs = computed(() => [
  { key: 'all', label: 'Minden komponens' },
  ...componentDemos.map((d) => ({ key: d.name, label: d.name })),
  { key: 'system', label: 'Rendszerkép' },
  { key: 'pages', label: 'Oldalak' }
])
const currentTab = computed(() => tabs.value.some((t) => t.key === activeTab.value) ? activeTab.value : 'all')
const shownDemos = computed(() => currentTab.value === 'all' ? componentDemos : componentDemos.filter((d) => d.name === currentTab.value))
const pages = computed(() => router.getRoutes()
  .filter((r) => r.path !== '/:path(.*)*' && !r.path.includes(':'))
  .map((r) => ({ path: r.path, name: String(r.name ?? ''), title: r.meta?.title ?? '' }))
  .sort((a,b) => a.path.localeCompare(b.path)))

const backgrounds = [
  { key: 'bg-bg', label: 'Háttér' },
  { key: 'bg-surface', label: 'Felület' },
  { key: 'bg-surface-2', label: 'Felület 2' }
]
const groupsOf = (demo) => {
  const groups = []
  for (const variant of demo.variants) {
    const groupName = variant.group ?? 'Alap'
    let group = groups.find((g) => g.name === groupName)
    if (!group) groups.push((group = { name: groupName, items: [] }))
    group.items.push(variant)
  }
  return groups
}
function addLog(source, event, data) {
  let serialized
  try { serialized = JSON.stringify(data) } catch { serialized = String(data) }
  log.value = [{ id: `${Date.now()}-${Math.random()}`, stamp: new Date().toLocaleTimeString('hu-HU'), source, event, text: serialized ?? '' }, ...log.value].slice(0, 40)
}
function listenersFor(demo, key, variant) {
  const listeners = {}
  for (const event of demo.events ?? []) {
    const camel = event.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    const handler = `on${camel.charAt(0).toUpperCase()}${camel.slice(1)}`
    listeners[handler] = (data) => addLog(demo.name, event, data)
  }
  if (demo.model) {
    const prop = demo.modelProp ?? 'modelValue'
    listeners[prop] = Object.prototype.hasOwnProperty.call(models.value, key)
      ? models.value[key]
      : (variant.props?.[prop] ?? (demo.modelProp ? false : null))
    listeners[`onUpdate:${prop}`] = (value) => { models.value = { ...models.value, [key]: value } }
  }
  return { ...(variant.props ?? {}), ...listeners }
}
function openDialog(key) { models.value = { ...models.value, [key]: true } }
function triggerToast(kind) {
  if (kind === 'success') toast.success('Sikeresen mentve – ez csak tesztértesítés.')
  if (kind === 'error') toast.error('Nem sikerült a mentés – teszt hibaüzenet.')
  if (kind === 'info') toast.info('Új foglalás érkezett – tesztértesítés.')
}
function updateAppointment(id, status) {
  const row = appointments.value.find((a) => a.id === id)
  if (row) row.status = status
  addLog('Rendszerkép', 'status-change', { id, status })
}
function resetSystem() {
  appointments.value = seedAppointments.map((a) => ({ ...a }))
  selectedVehicle.value = vehicles[0].id
  selectedServices.value = [services[0].id, services[1].id]
  bookingDate.value = ''
  activeFilter.value = 'all'
}
const visibleAppointments = computed(() => appointments.value.filter((a) => activeFilter.value === 'all' || a.status === activeFilter.value))
const statusFor = (key) => statusCodes[key] ?? { name: key, fontColor: 'text-muted', backgroundColor: 'surface-2' }
const selectedVehicleData = computed(() => vehicles.find((v) => v.id === selectedVehicle.value) ?? null)
const selectedServiceData = computed(() => services.filter((s) => selectedServices.value.includes(s.id)))
const bookingTotal = computed(() => selectedServiceData.value.reduce((sum, s) => sum + Number(s.price || 0), 0))
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-[1440px] flex-col gap-6 bg-bg p-4 text-text lg:p-8">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="font-heading text-[32px] leading-10 font-semibold">Frontend tesztközpont</h1>
        <p class="max-w-3xl text-sm leading-5 text-text-muted">
          A frontend komponenseinek izolált demói és egy backend nélküli, közös rendszerpróba.
          Minden adat lokális mintaadat; a műveletek nem mentenek adatbázisba.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="flex gap-1 rounded-md border border-border bg-surface-2 p-1" role="group" aria-label="Háttér">
          <button v-for="b in backgrounds" :key="b.key" type="button"
            :aria-pressed="background === b.key"
            :class="['cursor-pointer rounded-sm border px-3 py-1.5 text-sm font-medium', background === b.key ? 'border-border bg-surface text-text' : 'border-transparent text-text-muted hover:text-text']"
            @click="background = b.key">{{ b.label }}</button>
        </div>
        <button type="button" class="cursor-pointer rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-medium text-text-muted hover:text-text" @click="isDark = !isDark">
          {{ isDark ? 'Világos mód' : 'Sötét mód' }}
        </button>
      </div>
    </header>

    <div v-if="!loaded" class="rounded-lg border border-border bg-surface p-6 text-sm text-text-muted">Komponensek betöltése…</div>
    <template v-else>
      <div v-if="Object.keys(loadErrors).length" role="alert" class="flex flex-col gap-1 rounded-sm border border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
        <p class="font-semibold">Betöltési hibák</p>
        <p v-for="(message, name) in loadErrors" :key="name"><strong>{{ name }}</strong> – {{ message }}</p>
      </div>

      <nav class="flex flex-wrap gap-1 border-b border-border pb-3" aria-label="Teszt nézetek">
        <button v-for="tab in tabs" :key="tab.key" type="button"
          :aria-current="currentTab === tab.key ? 'true' : undefined"
          :class="['cursor-pointer rounded-sm border px-3 py-1.5 text-sm font-semibold', currentTab === tab.key ? 'border-accent bg-accent-soft text-accent' : 'border-transparent text-text-muted hover:text-text']"
          @click="activeTab = tab.key">{{ tab.label }}</button>
      </nav>

      <section v-if="currentTab === 'pages'" class="flex flex-col gap-4">
        <div><h2 class="font-heading text-2xl font-semibold">Router oldalak</h2><p class="text-sm text-text-muted">Paraméter nélküli regisztrált útvonalak. Az előnézet iframe-ben nyílik meg.</p></div>
        <ul class="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
          <li v-for="p in pages" :key="p.path" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div><p class="font-mono text-sm font-semibold">{{ p.path }}</p><p class="text-sm text-text-muted">{{ p.title || '–' }}<template v-if="p.name"> · {{ p.name }}</template></p></div>
            <div class="flex gap-2">
              <button class="rounded-sm border border-border px-3 py-1.5 text-sm" @click="previewPath = previewPath === p.path ? '' : p.path">{{ previewPath === p.path ? 'Bezárás' : 'Előnézet' }}</button>
              <RouterLink :to="p.path" class="rounded-sm border border-accent bg-accent px-3 py-1.5 text-sm font-semibold text-accent-text">Megnyitás</RouterLink>
            </div>
          </li>
        </ul>
        <iframe v-if="previewPath" :key="previewPath" :src="previewPath" :title="`Előnézet: ${previewPath}`" class="h-[720px] w-full rounded-lg border border-border bg-bg" />
      </section>

      <section v-else-if="currentTab === 'system'" class="flex flex-col gap-6">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div><h2 class="font-heading text-2xl font-semibold">Rendszerkép – backend nélkül</h2><p class="text-sm text-text-muted">Nyilvános kezdőoldal + foglalási folyamat + admin foglaláskezelés, közös mintaadatokkal.</p></div>
          <button class="rounded-sm border border-border bg-surface px-3 py-1.5 text-sm font-medium" @click="resetSystem">Tesztadatok visszaállítása</button>
        </div>

        <div :class="['flex flex-col gap-6 rounded-xl border border-border p-5 sm:p-7', background]">
          <component :is="components.PublicHeader" />
          <component :is="components.HeroSection" eyebrow="Prémium autószerviz" title="Gondoskodunk az autódról." lead="Foglalj időpontot online, válassz szolgáltatást, és kövesd a javítás minden lépését." :primaryAction="{label:'Időpontfoglalás',to:'/booking'}" :secondaryAction="{label:'Szolgáltatások',to:'/services'}" :bullets="['Átlátható szolgáltatások','Egyszerű online foglalás','Valós idejű státuszkövetés']"><template #aside><div class="rounded-xl border border-border bg-surface p-6"><p class="text-sm font-semibold">Szerviz, egyszerűen.</p><p class="mt-2 text-sm text-text-muted">Foglalás, ügyintézés és javításkövetés egy helyen.</p></div></template></component>
          <component :is="components.SectionHeading" eyebrow="Szolgáltatásaink" title="Amiben segíthetünk" description="Néhány gyakori szervizszolgáltatás a tesztadatokból." />
          <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <component :is="components.ServiceTile" v-for="service in services" :key="service.id" :service="service" />
          </div>
          <component :is="components.ProcessSteps" :steps="[
            {title:'Válaszd ki az autót',description:'Rögzítsd vagy válaszd ki a gépjárműved.'},
            {title:'Válassz szolgáltatást',description:'Tekintsd át a munkadíjat és a várható időt.'},
            {title:'Foglalj időpontot',description:'Válassz egy szabad napot és idősávot.'}
          ]" />
          <component :is="components.CtaBanner" title="Készen állsz az időpontfoglalásra?" description="A teljes foglalási folyamat kipróbálható ezen az oldalon." :action="{label:'Ugrás a foglaláshoz',to:'/booking'}" />
          <component :is="components.PublicFooter" />
        </div>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
          <section class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
            <div><h3 class="font-heading text-xl font-semibold">Ügyfél – időpontfoglalás</h3><p class="text-sm text-text-muted">A komponensek közötti állapotváltozás lokálisan működik.</p></div>
            <div class="grid gap-3 sm:grid-cols-3">
              <component :is="components.BookingStep" :number="1" title="Gépjármű" :done="!!selectedVehicleData" />
              <component :is="components.BookingStep" :number="2" title="Szolgáltatások" :done="selectedServices.length > 0" />
              <component :is="components.BookingStep" :number="3" title="Időpont" :done="!!bookingDate" />
            </div>
            <component :is="components.VehicleSelect" v-model="selectedVehicle" :vehicles="vehicles" label="Melyik autóhoz foglalsz?" />
            <component :is="components.ServiceSelect" v-model="selectedServices" :services="services" multiple searchable label="Milyen munkát kérsz?" />
            <component :is="components.AppointmentSlotPicker" v-model="bookingDate" :booked="[]" label="Válassz időpontot" hint="A naptárban választható napok és idősávok jelennek meg." />
            <component :is="components.BookingSummary" :vehicle="selectedVehicleData" :services="selectedServiceData" :dateTime="bookingDate" editable />
            <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-2 p-4 text-sm">
              <span class="text-text-muted">Kiválasztott szolgáltatások összesen</span><strong>{{ bookingTotal.toLocaleString('hu-HU') }} Ft</strong>
            </div>
            <p class="text-xs text-text-muted">Ez bemutató felület: a foglalás beküldése és szerveroldali ellenőrzése még nincs bekötve.</p>
          </section>

          <section class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
            <div><h3 class="font-heading text-xl font-semibold">Admin – foglalások</h3><p class="text-sm text-text-muted">A gombok az alábbi helyi tesztlistát módosítják.</p></div>
            <div class="grid grid-cols-2 gap-3">
              <component :is="components.AppointmentSummaryCard" label="Összes" :appointments="appointments" />
              <component :is="components.AppointmentSummaryCard" label="Függőben" :appointments="appointments" :filter="{status:'pending'}" />
              <component :is="components.AppointmentSummaryCard" label="Folyamatban" :appointments="appointments" :filter="{status:'progress'}" />
              <component :is="components.AppointmentSummaryCard" label="Elkészült" :appointments="appointments" :filter="{status:'done'}" />
            </div>
            <component :is="components.FilterTabs" v-model="activeFilter" :options="filters" label="Foglalások szűrése" />
            <ul class="flex flex-col divide-y divide-border rounded-lg border border-border">
              <li v-for="a in visibleAppointments" :key="a.id" class="flex flex-col gap-2 p-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div><p class="text-sm font-semibold">{{ a.customer }} · {{ a.plate }}</p><p class="text-xs text-text-muted">{{ a.service }} · {{ a.date }}</p></div>
                  <component :is="components.StatusBadge" :status="statusFor(a.status)" />
                </div>
                <div v-if="a.status === 'pending'" class="flex gap-2">
                  <component :is="components.ActionButton" :action="{key:'approve',name:'Jóváhagy',fontColor:'accent-text',backgroundColor:'accent'}" :payload="{id:a.id}" @action="updateAppointment(a.id,'approved')" />
                  <component :is="components.ActionButton" :action="{key:'reject',name:'Elutasít',fontColor:'danger',backgroundColor:'surface',borderColor:'danger'}" :payload="{id:a.id}" @action="updateAppointment(a.id,'rejected')" />
                </div>
              </li>
            </ul>
          </section>
        </div>
      </section>

      <template v-else>
        <section v-for="demo in shownDemos" :key="demo.name" class="flex flex-col gap-4">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div class="flex flex-col gap-1"><h2 class="font-heading text-2xl font-semibold">{{ demo.name }}</h2><p class="text-sm text-text-muted">{{ demo.description }}</p><p class="text-xs text-text-muted">{{ demo.path }}</p></div>
            <span class="text-xs text-text-muted">{{ demo.variants.length }} teszteset</span>
          </div>
          <div :class="['flex flex-col gap-6 rounded-xl border border-border p-5 sm:p-6', background]">
            <div v-for="group in groupsOf(demo)" :key="group.name" class="flex flex-col gap-3">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-text-muted">{{ group.name }}</h3>
              <div :class="['flex flex-wrap items-start gap-5', demo.layoutClass || '']">
                <div v-for="variant in group.items" :key="variant.label" :class="['flex min-w-0 flex-col gap-2', demo.itemClass || 'max-w-full', demo.layoutClass ? 'w-full' : '']">
                  <div v-if="demo.opener || demo.triggers" class="flex flex-wrap gap-2">
                    <button v-if="demo.opener" class="rounded-sm border border-accent bg-accent px-3 py-1.5 text-sm font-semibold text-accent-text" @click="openDialog(demo.name + group.name + variant.label)">Megnyitás</button>
                    <button v-for="trigger in demo.triggers || []" :key="trigger.label" class="rounded-sm border border-border bg-surface px-3 py-1.5 text-sm" @click="trigger.run()">{{ trigger.label }}</button>
                  </div>
                  <component v-if="!demo.noRender && components[demo.name]" :is="components[demo.name]" v-bind="listenersFor(demo, demo.name + group.name + variant.label, variant)">
                    <template v-if="variant.slot">{{ variant.slot }}</template>
                  </component>
                  <span v-if="variant.note" class="text-xs text-text-muted">{{ variant.note }}</span>
                  <span class="text-xs text-text-muted">{{ variant.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>

      <p v-if="withoutComponent.length" class="rounded-sm border border-danger bg-danger-soft p-3 text-sm text-danger">A demóregiszterben szerepel, de nem töltődött be: {{ withoutComponent.join(', ') }}</p>

      <section class="flex flex-col gap-2">
        <div class="flex items-center justify-between"><h2 class="text-xs font-semibold uppercase tracking-wider text-text-muted">Eseménynapló</h2><button class="text-xs text-text-muted underline" @click="log = []">Napló törlése</button></div>
        <p v-if="!log.length" class="text-sm text-text-muted">Még nem történt esemény. Próbálj ki egy műveletet valamelyik komponensen.</p>
        <ul v-else class="flex max-h-64 flex-col divide-y divide-border overflow-auto rounded-lg border border-border bg-surface font-mono text-xs">
          <li v-for="entry in log" :key="entry.id" class="flex flex-wrap gap-x-3 px-3 py-2"><span class="text-text-muted">{{ entry.stamp }}</span><strong>{{ entry.source }}</strong><span class="text-accent">{{ entry.event }}</span><span class="break-all text-text-muted">{{ entry.text }}</span></li>
        </ul>
      </section>
    </template>
  </main>
</template>

<route lang="yaml">
name: test-components
meta:
  title: Frontend tesztközpont
  public: true
</route>
