// frontend/src/dev/componentDemos.js
//
// A /test oldal (src/pages/test.vue) ebből dolgozik:
//   1. `demos`         – az egyes komponensek kipróbálandó állapotai (új komponens = új kulcs a `demos` objektumban)
//   2. mintaadatok     – a demókhoz és az "Együtt" szakaszhoz
//   3. mock backend    – `installMockApi()`: az axios `api` példány kérései a memóriában futó hamis szerverre mennek,
//                        így a TELJES frontend (összes oldal, minden szerepkörrel) backend nélkül kipróbálható.
//                        Az útvonalak és a válaszformátumok a frontend oldalai által hívott végpontokat követik –
//                        a `mockLog` a hívásokat is kiírja, ez a backend-fejlesztés "szerződése".
//
// Csak fejlesztéshez való, éles buildbe ne kerüljön be (a test.vue dinamikusan töltődik be a /test oldalról).

import { reactive } from 'vue'
import { AxiosError } from 'axios'
import { api } from '@utils/http.mjs'
import { statusCodes } from '@utils/statuses.mjs'
import { useAuthStore } from '@stores/AuthStore.js'

export { statusCodes }

// ====================================================================================================
// Közös mintaadatok a komponens-demókhoz
// ====================================================================================================
export const actionButtons = {
  approve: { key: 'approve', name: 'Jóváhagy', fontColor: 'accent-text', backgroundColor: 'accent', borderColor: 'accent' },
  reject: { key: 'reject', name: 'Elutasít', fontColor: 'danger', backgroundColor: 'surface', borderColor: 'danger' },
  open: { key: 'open', name: 'Megnyit', fontColor: 'text', backgroundColor: 'surface', borderColor: 'border' }
}

export const dayOffset = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return dayKey(d)
}
function dayKey(dateOrOffset) {
  const d = typeof dateOrOffset === 'number' ? new Date(Date.now() + dateOrOffset * 86400000) : dateOrOffset
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const today = dayOffset(0)

export const baseAppointments = [
  { id: 1, customer: 'Kiss Péter', plate: 'ABC-123', service: 'Olajcsere', date: dayOffset(0), status: 'pending' },
  { id: 2, customer: 'Nagy Anna', plate: 'DEF-456', service: 'Fékbetét', date: dayOffset(0), status: 'approved' },
  { id: 3, customer: 'Szabó Gábor', plate: 'GHI-789', service: 'Műszaki vizsga', date: dayOffset(1), status: 'pending' },
  { id: 4, customer: 'Tóth Éva', plate: 'JKL-012', service: 'Futómű', date: dayOffset(-1), status: 'progress' },
  { id: 5, customer: 'Varga Lajos', plate: 'MNO-345', service: 'Klíma töltés', date: dayOffset(-2), status: 'done' },
  { id: 6, customer: 'Kovács Bence', plate: 'PQR-678', service: 'Gumicsere', date: dayOffset(2), status: 'rejected' }
]
// a demókban sima tömb (nem ref), hogy a komponensek közvetlenül szűrhessék
const appointments = baseAppointments

const cars = [
  { id: 1, plate: 'ABC-123', make: 'Suzuki', model: 'Swift', year: 2018 },
  { id: 2, plate: 'DEF-456', make: 'Skoda', model: 'Octavia', year: 2020 },
  { id: 3, plate: 'GHI-789', make: 'Opel', model: 'Astra', year: 2015 },
  { id: 4, plate: 'JKL-012', make: 'Ford', model: 'Focus', year: 2012 },
  { id: 5, plate: 'MNO-345', make: 'VW', model: 'Golf', year: 2019 }
]

const bookedSlots = ['08:00', '08:30', '09:00', '10:00', '13:00'].flatMap((t) => [1, 2, 3].map((o) => `${dayKey(o)}T${t}`))

const svc = [
  { id: 1, name: 'Olajcsere', description: 'Motorolaj és olajszűrő csere, szintellenőrzés.', price: 18000, duration_minutes: 60 },
  { id: 2, name: 'Fékbetét csere', description: 'Első vagy hátsó fékbetét cseréje, fékrendszer-ellenőrzés.', price: 32000, duration_minutes: 90 },
  { id: 3, name: 'Műszaki vizsga felkészítés', description: 'Teljes átvizsgálás a műszaki vizsga előtt.', price: 25000, duration_minutes: 120 },
  { id: 4, name: 'Klímatöltés', description: 'Klímarendszer ellenőrzése és utántöltése.', price: 22000 }
]

const car = { plate: 'ABC-123', make: 'Suzuki', model: 'Swift', year: 2018 }
const repair = (status, extra = {}) => ({
  id: 1,
  status,
  date: '2026-11-12',
  vehicle: car,
  services: [{ name: 'Fékbetét csere' }, { name: 'Olajcsere' }],
  ...extra
})
const sumCar = car

const mockUser = { id: 7, name: 'Kiss Péter', email: 'peter@example.com', phone: '+36 30 123 4567', role: 'customer' }
const mockWorkerUser = { id: 2, name: 'Szabó Gábor', email: 'gabor@example.com', phone: '+36 20 555 1234', role: 'worker', specialization: 'Fékrendszer' }
const mockVehicle = { id: 1, plate: 'ABC-123', make: 'Suzuki', model: 'Swift', year: 2018, note: 'Téli gumi a csomagtartóban.' }
const mockService = { id: 2, name: 'Fékbetét csere', description: 'Első vagy hátsó fékbetét cseréje, fékrendszer-ellenőrzés.', price: 32000, duration_minutes: 90 }

const repairAppointments = [
  { id: 1, label: 'Kiss Péter – ABC-123 – Olajcsere (nov. 16.)' },
  { id: 2, label: 'Nagy Anna – DEF-456 – Fékbetét (nov. 16.)' },
  { id: 3, label: 'Tóth Éva – JKL-012 – Futómű (nov. 17.)' }
]
const employees = [
  { id: 2, name: 'Szabó Gábor', specialization: 'Fékrendszer' },
  { id: 5, name: 'Kovács Ádám', specialization: 'Motor' },
  { id: 6, name: 'Farkas Dóra' }
]
const mockRepairRecord = { id: 9, appointmentId: 2, employeeId: 2, description: 'Első fékbetét és tárcsa csere.', status: 'progress' }

// az oldalakon használt (API-alakú) javítás, a RepairDetailPanel / RepairProgressCard demókhoz
const apiRepair = (status, extra = {}) => ({
  id: 3,
  status,
  date: `${dayKey(0)}T09:00:00`,
  vehicle: { id: 1, make: 'Suzuki', model: 'Swift', year: 2018, plate: 'ABC-123' },
  service: { id: 2, name: 'Fékbetét csere', description: 'Első vagy hátsó fékbetét cseréje, fékrendszer-ellenőrzés.' },
  customer: { id: 5, name: 'Kiss Péter', phone: '+36 30 123 4567', email: 'peter@example.com' },
  note: null,
  ...extra
})

const tableColumns = [
  { key: 'customer', label: 'Ügyfél' },
  { key: 'plate', label: 'Rendszám' },
  { key: 'service', label: 'Szolgáltatás' },
  { key: 'date', label: 'Dátum', align: 'right' },
  { key: 'status', label: 'Állapot', align: 'center' }
]
const tableRows = baseAppointments.map((a) => ({ ...a, status: statusCodes[a.status].name }))

const filterOptions = [
  { key: 'all', label: 'Mind', count: 6 },
  { key: 'pending', label: 'Függőben', count: 2 },
  { key: 'progress', label: 'Folyamatban', count: 1 },
  { key: 'done', label: 'Elkészült', count: 1 }
]

const heroPrimary = { label: 'Időpontfoglalás', to: '/booking' }
const heroSecondary = { label: 'Szolgáltatások', to: '/services' }
const processSteps = [
  { title: 'Foglalj időpontot', description: 'Válaszd ki az autót, a szolgáltatást és a kívánt időpontot.' },
  { title: 'Hozd be az autót', description: 'A szerelőink a megbeszélt időpontban átveszik a járművet.' },
  { title: 'Kövesd a javítást', description: 'Az aktuális állapotot bármikor megnézheted a fiókodban.' }
]
const footerLinks = [
  { label: 'Szolgáltatások', to: '/services' },
  { label: 'Kapcsolat', to: '/contact' }
]

// ====================================================================================================
// Demók
// ====================================================================================================
export const demos = {
  StatusBadge: {
    description: 'Állapotcímke. A színek token-nevek vagy tetszőleges CSS színek.',
    variants: [
      ...Object.entries(statusCodes).map(([key, status]) => ({
        group: 'Állapotok',
        label: key,
        props: { status }
      })),
      {
        group: 'Háttér nélkül',
        label: 'displayBackground=false',
        props: { status: { ...statusCodes.done, displayBackground: false } }
      },
      {
        group: 'Egyedi szín',
        label: 'nyers CSS szín',
        props: { status: { name: 'Egyedi', fontColor: '#ffffff', backgroundColor: '#7c3aed' } }
      }
    ]
  },
  ActionButton: {
    description: 'Műveleti gomb. Kattintáskor `action` eseményt küld: { key, payload }.',
    events: ['action'],
    variants: [
      ...Object.entries(actionButtons).map(([key, action]) => ({
        group: 'sm (alap)',
        label: key,
        props: { action, payload: { id: 42 } }
      })),
      ...Object.entries(actionButtons).map(([key, action]) => ({
        group: 'md',
        label: key,
        props: { action, payload: { id: 42 }, size: 'md' }
      })),
      { group: 'Letiltva', label: 'disabled', props: { action: actionButtons.approve, disabled: true } }
    ]
  },
  AppointmentSummaryCard: {
    description: 'Összefoglaló kártya: a szűrőnek megfelelő foglalások száma (vagy a `count` felülírja).',
    itemClass: 'w-64',
    variants: [
      { group: 'Szűrő', label: 'mind', props: { label: 'Összes foglalás', description: 'Minden rekord', appointments } },
      {
        group: 'Szűrő',
        label: 'objektum',
        props: { label: 'Függőben', description: 'status = pending', appointments, filter: { status: 'pending' } }
      },
      {
        group: 'Szűrő',
        label: 'több érték',
        props: {
          label: 'Aktív',
          description: 'pending vagy approved',
          appointments,
          filter: { status: ['pending', 'approved'] }
        }
      },
      {
        group: 'Szűrő',
        label: 'függvény',
        props: {
          label: 'Mai foglalások',
          description: 'date = ma',
          appointments,
          filter: (a) => a.date === today
        }
      },
      { group: 'Felülírás', label: 'count=128', props: { label: 'Fix szám', description: 'count prop', count: 128 } },
      { group: 'Felülírás', label: 'count=1234', props: { label: 'Nagy szám', description: 'hu-HU formázás', count: 1234 } }
    ]
  },
  FormField: {
    description: 'Űrlapmező címkével, súgóval, hibával. v-model-lel használható.',
    events: ['blur'],
    itemClass: 'w-80',
    model: true,
    variants: [
      { group: 'Alap', label: 'szöveg', props: { label: 'Teljes név', name: 'name', placeholder: 'Kiss Péter' } },
      { group: 'Alap', label: 'opcionális', props: { label: 'Telefonszám', name: 'phone', optional: true } },
      { group: 'Alap', label: 'súgó', props: { label: 'Jelszó', type: 'password', name: 'pw', hint: 'Legalább 8 karakter.' } },
      { group: 'Hibás', label: 'hiba', props: { label: 'E-mail cím', name: 'email', error: 'Érvénytelen e-mail cím.' } }
    ]
  },
  AuthCard: {
    description: 'Belépő kártya (fülek + űrlap). Az űrlapok validálnak, érvényes adatnál eseményt küldenek.',
    events: ['login', 'register', 'forgot-password'],
    variants: [
      { group: 'Belépés', label: 'alap', props: { mode: 'login' } },
      { group: 'Belépés', label: 'tájékoztató sáv', props: { mode: 'login', notice: 'Sikeres regisztráció! Most már bejelentkezhetsz.' } },
      { group: 'Belépés', label: 'hiba', props: { mode: 'login', error: 'Hibás e-mail cím vagy jelszó.' } },
      { group: 'Belépés', label: 'töltés', props: { mode: 'login', loading: true } },
      { group: 'Regisztráció', label: 'alap', props: { mode: 'register' } }
    ]
  },
  LoginForm: {
    description: 'Belépési űrlap. Küld: submit { email, password, … }, forgot-password.',
    events: ['submit', 'forgot-password'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'alap', props: {} },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Hibás e-mail cím vagy jelszó.' } },
      { group: 'Állapotok', label: 'töltés', props: { loading: true } }
    ]
  },
  RegisterForm: {
    description: 'Regisztrációs űrlap. Küld: submit { name, email, phone, password }.',
    events: ['submit'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'alap', props: {} },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Ez az e-mail cím már foglalt.' } },
      { group: 'Állapotok', label: 'töltés', props: { loading: true } }
    ]
  },
  SidebarContent: {
    description: 'Oldalsáv tartalma szerepkör szerint (linkek, felhasználó, kijelentkezés).',
    events: ['navigate', 'logout'],
    itemClass: 'h-[480px] w-52 rounded-lg border border-border bg-surface p-3',
    variants: [
      { group: 'Szerepkörök', label: 'customer', props: { role: 'customer', userName: 'Kiss Péter' } },
      { group: 'Szerepkörök', label: 'admin', props: { role: 'admin', userName: 'Admin Anna' } },
      { group: 'Szerepkörök', label: 'worker', props: { role: 'worker', userName: 'Szabó Gábor' } }
    ]
  },
  BaseSidebar: {
    description: 'Oldalsáv: 1024 px alatt felső sáv + kihúzható menü, fölötte fix oldalsáv. A böngészőablakot méretezd.',
    events: ['logout'],
    variants: [
      { group: 'Szerepkörök', label: 'customer', props: { role: 'customer', userName: 'Kiss Péter' } },
      { group: 'Szerepkörök', label: 'admin', props: { role: 'admin', userName: 'Admin Anna' } },
      { group: 'Szerepkörök', label: 'worker', props: { role: 'worker', userName: 'Szabó Gábor' } }
    ]
  },
  BaseHeader: {
    description: 'Felső menüsáv (még helyőrző linkekkel).',
    variants: [{ group: 'Alap', label: 'alap', props: {} }]
  },
  BaseLayout: {
    description: 'Oldalsávos elrendezés a slot tartalmával.',
    events: ['logout'],
    variants: [
      { group: 'Szerepkörök', label: 'customer', props: { role: 'customer', userName: 'Kiss Péter' }, slot: 'Az oldal tartalma' },
      { group: 'Szerepkörök', label: 'admin', props: { role: 'admin', userName: 'Admin Anna' }, slot: 'Az oldal tartalma' }
    ]
  },
  AuthLayout: {
    description: 'Kétoszlopos belépő elrendezés (márkapanel 1280 px felett).',
    variants: [{ group: 'Alap', label: 'alap', props: {}, slot: 'A belépő kártya helye' }]
  },
  VehicleList: {
    description: 'Gépjárműlista: fix magasságú görgethető, vagy 2-esével lapozható.',
    events: ['select', 'edit', 'remove'],
    itemClass: 'w-full max-w-xl',
    variants: [
      { group: 'Görgethető', label: '5 autó, 16rem', props: { vehicles: cars, mode: 'scroll', height: '16rem', selectable: true, editable: true, removable: true } },
      { group: 'Lapozható', label: '2-esével', props: { vehicles: cars, mode: 'pages', pageSize: 2, selectable: true, removable: true } },
      { group: 'Lapozható', label: '3-asával', props: { vehicles: cars, mode: 'pages', pageSize: 3 } },
      { group: 'Kiemelt', label: 'selectedId=2', props: { vehicles: cars, mode: 'pages', selectedId: 2 } },
      { group: 'Üres', label: 'nincs autó', props: { vehicles: [] } }
    ]
  },
  VehicleSelect: {
    description: 'Gépjármű kiválasztása (v-model: id). Nyilakkal is választható.',
    events: ['add'],
    model: true,
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { vehicles: cars.slice(0, 3), addable: true } },
      { group: 'Állapotok', label: 'súgóval', props: { vehicles: cars.slice(0, 3), hint: 'Melyik autóhoz foglalsz?' } },
      { group: 'Állapotok', label: 'hiba', props: { vehicles: cars.slice(0, 3), error: 'Válassz egy gépjárművet.' } },
      { group: 'Állapotok', label: 'letiltva', props: { vehicles: cars.slice(0, 3), disabled: true } },
      { group: 'Állapotok', label: 'üres', props: { vehicles: [] } }
    ]
  },
  AppointmentSlotPicker: {
    description: 'Naptár + idősávok. v-model: "ÉÉÉÉ-HH-NNTÓÓ:PP". Hétvége, múlt és foglalt idősáv nem választható.',
    itemClass: 'w-full max-w-3xl',
    model: true,
    variants: [
      { group: 'Alap', label: 'alap (H–P, 8–17)', props: {} },
      { group: 'Alap', label: 'ebédszünettel', props: { breakStart: '12:00', breakEnd: '13:00' } },
      { group: 'Foglalt idősávok', label: 'holnaptól 3 nap részben foglalt', props: { booked: bookedSlots } },
      { group: 'Korlátok', label: 'szombat is nyitva, 1 órás sávok', props: { openDays: [0, 1, 2, 3, 4, 5], slotMinutes: 60 } },
      { group: 'Korlátok', label: 'max. 14 nap előre', props: { maxDate: dayKey(14) } },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Válassz napot és időpontot.' } },
      { group: 'Állapotok', label: 'letiltva', props: { disabled: true } }
    ]
  },
  ServiceCard: {
    description: 'Szolgáltatás kártya (név, leírás, ár, időtartam).',
    itemClass: 'w-72',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { service: svc[0] } },
      { group: 'Állapotok', label: 'kiválasztva', props: { service: svc[1], selected: true } },
      { group: 'Állapotok', label: 'kompakt', props: { service: svc[2], compact: true } },
      { group: 'Állapotok', label: 'időtartam nélkül', props: { service: svc[3] } }
    ]
  },
  ServiceSelect: {
    description: 'Szolgáltatás(ok) kiválasztása. Egyszeres: id, többszörös: id-k tömbje.',
    itemClass: 'w-full max-w-2xl',
    model: true,
    variants: [
      { group: 'Egyszeres', label: 'alap', props: { services: svc } },
      { group: 'Többszörös', label: 'összesítéssel', props: { services: svc, multiple: true, modelValue: [] } },
      { group: 'Többszörös', label: 'kereshető', props: { services: svc, multiple: true, searchable: true, modelValue: [] } },
      { group: 'Állapotok', label: 'hiba', props: { services: svc, error: 'Válassz egy szolgáltatást.' } },
      { group: 'Állapotok', label: 'üres', props: { services: [] } }
    ]
  },
  CurrentRepair: {
    description: 'Egy foglalás aktuális javítása: állapot, lépéssor, események. A status kulcs a @utils/statuses.mjs-ből.',
    itemClass: 'w-full max-w-2xl',
    variants: [
      { group: 'Állapotok', label: 'pending', props: { appointment: repair('pending') } },
      { group: 'Állapotok', label: 'approved', props: { appointment: repair('approved', { worker: 'Szabó Gábor' }) } },
      {
        group: 'Állapotok',
        label: 'progress (eseményekkel)',
        props: {
          appointment: repair('progress', {
            worker: 'Szabó Gábor',
            estimatedDone: '2026-11-13',
            note: 'A hátsó tárcsákat is cserélni kell.',
            updates: [
              { at: '2026-11-12T08:10', text: 'A jármű beérkezett a műhelybe.' },
              { at: '2026-11-12T09:30', text: 'A javítás megkezdődött.' }
            ]
          })
        }
      },
      { group: 'Állapotok', label: 'done', props: { appointment: repair('done', { worker: 'Szabó Gábor' }) } },
      { group: 'Állapotok', label: 'rejected', props: { appointment: repair('rejected', { note: 'A kért napon nincs szabad kapacitás.' }) } }
    ]
  },
  BookingSummary: {
    description: 'Foglalás összegzése: gépjármű, szolgáltatások, időpont, végösszeg. A „Módosít” gomb `edit` eseményt küld.',
    events: ['edit'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'üres', props: {} },
      { group: 'Állapotok', label: 'részben kitöltött', props: { vehicle: sumCar, editable: true } },
      {
        group: 'Állapotok',
        label: 'teljes',
        props: { vehicle: sumCar, services: svc.slice(0, 2), dateTime: '2026-11-16T09:30', editable: true }
      },
      {
        group: 'Állapotok',
        label: 'megjegyzéssel',
        props: { vehicle: sumCar, services: svc.slice(0, 3), dateTime: '2026-11-16T09:30', note: 'Kérem, hívjanak, ha további hiba derül ki.' }
      }
    ]
  },
  WorkerRepairPanel: {
    description: 'Dolgozói javítás-panel: állapot léptetése és új esemény rögzítése.',
    events: ['status-change', 'add-update'],
    itemClass: 'w-full max-w-2xl',
    variants: [
      { group: 'Állapotok', label: 'approved (indítható)', props: { repair: repair('approved', { customer: 'Kiss Péter', phone: '+36 30 123 4567', worker: 'Szabó Gábor' }) } },
      { group: 'Állapotok', label: 'progress (lezárható)', props: { repair: repair('progress', { customer: 'Kiss Péter', phone: '+36 30 123 4567', worker: 'Szabó Gábor', updates: [{ at: '2026-11-12T08:10', text: 'A jármű beérkezett a műhelybe.' }] }) } },
      { group: 'Állapotok', label: 'done', props: { repair: repair('done', { customer: 'Kiss Péter', worker: 'Szabó Gábor' }) } },
      { group: 'Állapotok', label: 
