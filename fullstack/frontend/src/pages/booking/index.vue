<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseLayout from '@layouts/BaseLayout.vue';
import PageHeader from '@components/reusable/PageHeader.vue';
import SelectField from '@components/reusable/SelectField.vue';
import BookingStep from '@components/booking/BookingStep.vue';
import { formatLongDate, formatPrice, formatShortDate, toDateKey, vehicleName } from '@utils/format.mjs';
import { get, post } from '@utils/requests.mjs';
import { toast } from '@utils/notification.mjs';

const route = useRoute();
const router = useRouter();

const vehicles = ref([]);
const services = ref([]);
const slots = ref([]);
const loading = ref(true);
const slotsLoading = ref(false);
const sending = ref(false);

const vehicleId = ref(null);
const serviceId = ref(null);
const date = ref(``);
const time = ref(``);

// next 15 days, excluding weekends, for the date select field
const dateOptions = computed(() =>
{
  const days = [];
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  while (days.length < 15)
  {
    if (day.getDay() !== 0 && day.getDay() !== 6) days.push({ value: toDateKey(day), label: formatLongDate(day) });
    day.setDate(day.getDate() + 1);
  }
  return days;
})

const vehicleOptions = computed(() => vehicles.value.map((v) => ({ value: v.id, label: `${vehicleName(v)} · ${v.plate}` })));
const vehicle = computed(() => vehicles.value.find((v) => v.id === vehicleId.value) ?? null);
const service = computed(() => services.value.find((s) => s.id === serviceId.value) ?? null);
const ready = computed(() => vehicle.value && service.value && date.value && time.value);

async function loadSlots()
{
  time.value = ``;
  if (!date.value) return;
  slotsLoading.value = true;
  const response = await get(`slots`, { date: date.value });
  slots.value = response?.slots ?? [];
  slotsLoading.value = false;
  // first free appointment is preselected, if any
  time.value = slots.value.find((s) => s.available)?.time ?? ``;
}

watch(date, loadSlots);

async function submit()
{
  if (!ready.value) return;
  sending.value = true;
  const response = await post(`appointments`, { vehicleId: vehicleId.value, serviceId: serviceId.value, date: date.value, time: time.value });
  sending.value = false;

  if (response)
  {
    toast.success(`Foglalás elküldve! Jóváhagyás után visszaigazolást kapsz.`);
    await router.push(`/appointments`);
  }
  else
  {
    await loadSlots();
  }
}

onMounted(async () =>
{
  const [v, s] = await Promise.all([get(`vehicles`), get(`services`)]);
  vehicles.value = v?.data ?? [];
  services.value = s?.data ?? [];
  vehicleId.value = vehicles.value[0]?.id ?? null;
  serviceId.value = Number(route.query.service) || services.value[0]?.id || null;

  // first day with available slots (e.g., late afternoon is already tomorrow's date)
  for (const option of dateOptions.value.slice(0, 5))
  {
    const response = await get(`slots`, { date: option.value }, { silent: true });
    if (response?.slots?.some((s) => s.available))
    {
      date.value = option.value;
      break;
    }
  }
  if (!date.value) date.value = dateOptions.value[0]?.value ?? ``;
  loading.value = false;
})
</script>

<template>
  <BaseLayout>
    <div class="flex flex-col gap-6">
      <PageHeader title="Időpontfoglalás" subtitle="Három egyszerű lépésben foglalhatsz időpontot." />

      <p v-if="loading" class="text-sm text-text-muted">Betöltés…</p>

      <div v-else class="grid items-start gap-4 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <div class="flex flex-col gap-4">
          <BookingStep :number="1" title="Gépjármű" :done="Boolean(vehicle)">
            <SelectField v-if="vehicles.length" v-model="vehicleId" label="Gépjármű" :options="vehicleOptions" class="[&_label]:sr-only" />
            <p v-else class="text-sm text-text-muted">
              Még nincs rögzített autód.
              <RouterLink to="/vehicles?new=1" class="font-semibold text-accent hover:underline">Autó hozzáadása</RouterLink>
            </p>
          </BookingStep>

          <BookingStep :number="2" title="Szolgáltatás" :done="Boolean(service) && Boolean(vehicle)">
            <fieldset class="flex flex-col gap-2">
              <legend class="sr-only">Szolgáltatás kiválasztása</legend>
              <label
                v-for="item in services"
                :key="item.id"
                :class="
                [
                  'flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent',
                  item.id === serviceId ? `border-accent bg-accent-soft` : `border-border bg-bg hover:bg-surface-2`
                ]"
              >
                <input v-model="serviceId" type="radio" name="service" :value="item.id" class="size-4 accent-accent" />
                <span class="min-w-0 flex-1">
                  <span class="block text-[13px] leading-5 font-semibold text-text">{{ item.name }}</span>
                  <span class="block truncate text-[12px] leading-4 text-text-muted">{{ item.description }}</span>
                </span>
                <span class="shrink-0 text-[13px] leading-5 font-semibold text-text">{{ formatPrice(item.price) }}-tól</span>
              </label>
            </fieldset>
          </BookingStep>

          <BookingStep :number="3" title="Időpont" :done="Boolean(ready)">
            <SelectField v-model="date" label="Dátum" :options="dateOptions" />
            <div class="flex flex-col gap-2">
              <p class="text-[13px] leading-5 font-medium text-text">Szabad időpontok</p>
              <p v-if="slotsLoading" class="text-sm text-text-muted">Betöltés…</p>
              <div v-else class="flex flex-wrap gap-2" role="radiogroup" aria-label="Szabad időpontok">
                <button
                  v-for="slot in slots"
                  :key="slot.time"
                  type="button"
                  role="radio"
                  :aria-checked="slot.time === time"
                  :disabled="!slot.available"
                  :class="
                  [
                    'min-w-16 cursor-pointer rounded-sm border px-3 py-2 text-[13px] leading-4 font-medium focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:line-through disabled:opacity-40',
                    slot.time === time ? `border-accent bg-accent text-accent-text` : `border-border bg-surface text-text hover:bg-surface-2`
                  ]"
                  @click="time = slot.time"
                >
                  {{ slot.time }}
                </button>
              </div>
              <p v-if="!slotsLoading && slots.length && !slots.some((s) => s.available)" class="text-[13px] text-danger">
                Erre a napra már nincs szabad időpont, válassz másik napot.
              </p>
            </div>
          </BookingStep>
        </div>

        <aside class="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-8" aria-label="Foglalás összegzése">
          <h2 class="text-[15px] leading-5 font-semibold text-text">Foglalás összegzése</h2>
          <dl class="flex flex-col text-[13px] leading-5">
            <div class="flex justify-between gap-3 border-b border-border py-2.5">
              <dt class="text-text-muted">Gépjármű</dt>
              <dd class="text-right font-semibold">{{ vehicle ? vehicleName(vehicle) : '–' }}</dd>
            </div>
            <div class="flex justify-between gap-3 border-b border-border py-2.5">
              <dt class="text-text-muted">Szolgáltatás</dt>
              <dd class="text-right font-semibold">{{ service?.name ?? '–' }}</dd>
            </div>
            <div class="flex justify-between gap-3 border-b border-border py-2.5">
              <dt class="text-text-muted">Időpont</dt>
              <dd class="text-right font-semibold">{{ date && time ? `${formatShortDate(date)}, ${time}` : '–' }}</dd>
            </div>
            <div class="flex justify-between gap-3 py-2.5">
              <dt class="text-text-muted">Becsült ár</dt>
              <dd class="text-right font-semibold">{{ service ? `${formatPrice(service.price)}-tól` : '–' }}</dd>
            </div>
          </dl>
          <button
            type="button"
            :disabled="!ready || sending"
            class="cursor-pointer rounded-sm bg-accent px-4 py-2.5 text-sm leading-5 font-semibold text-accent-text hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            @click="submit"
          >
            {{ sending ? `Küldés…` : `Foglalás elküldése` }}
          </button>
          <p class="rounded-md bg-info-soft px-3 py-2.5 text-[12px] leading-4 text-info">
            A foglalást az adminisztrátor jóváhagyása után kapod meg visszaigazolásként.
          </p>
        </aside>
      </div>
    </div>
  </BaseLayout>
</template>

<route lang="yaml">
name: booking
meta:
  title: Időpontfoglalás
  role: customer
</route>
