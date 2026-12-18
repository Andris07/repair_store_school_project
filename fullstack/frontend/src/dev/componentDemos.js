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
      { group: 'Állapotok', label: 'pending (zárolt)', props: { repair: repair('pending', { customer: 'Kiss Péter' }) } },
      { group: 'Állapotok', label: 'mentés közben', props: { repair: repair('progress', { customer: 'Kiss Péter' }), busy: true } },
      { group: 'Állapotok', label: 'mentési hiba', props: { repair: repair('progress', { customer: 'Kiss Péter' }), error: 'Nem sikerült menteni, próbáld újra.' } }
    ]
  },
  RepairForm: {
    description: 'Admin: javítás létrehozása / szerkesztése, dolgozó kijelölése. Küld: submit, cancel.',
    events: ['submit', 'cancel'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'új', props: { appointments: repairAppointments, employees } },
      { group: 'Állapotok', label: 'szerkesztés', props: { repair: mockRepairRecord, appointments: repairAppointments, employees } },
      { group: 'Állapotok', label: 'hiba', props: { appointments: repairAppointments, employees, error: 'Ehhez a foglaláshoz már van javítás.' } },
      { group: 'Állapotok', label: 'töltés', props: { appointments: repairAppointments, employees, loading: true } }
    ]
  },
  VehicleForm: {
    description: 'Gépjármű felvétele / szerkesztése. Küld: submit, cancel.',
    events: ['submit', 'cancel'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'új', props: {} },
      { group: 'Állapotok', label: 'szerkesztés', props: { vehicle: mockVehicle } },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Ez a rendszám már szerepel.' } },
      { group: 'Állapotok', label: 'töltés', props: { vehicle: mockVehicle, loading: true } }
    ]
  },
  ServiceForm: {
    description: 'Szolgáltatás felvétele / szerkesztése (admin), élő ServiceCard előnézettel.',
    events: ['submit', 'cancel'],
    itemClass: 'w-full max-w-lg',
    variants: [
      { group: 'Állapotok', label: 'új', props: {} },
      { group: 'Állapotok', label: 'szerkesztés', props: { service: mockService } },
      { group: 'Állapotok', label: 'előnézet nélkül', props: { service: mockService, preview: false } },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Ilyen nevű szolgáltatás már létezik.' } }
    ]
  },
  ProfileForm: {
    description: 'Saját adatok módosítása. Küld: submit.',
    events: ['submit'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'kitöltve', props: { user: mockUser } },
      { group: 'Állapotok', label: 'telefon nélkül', props: { user: { ...mockUser, phone: null } } },
      { group: 'Állapotok', label: 'hiba', props: { user: mockUser, error: 'Ez az e-mail cím már foglalt.' } },
      { group: 'Állapotok', label: 'töltés', props: { user: mockUser, loading: true } }
    ]
  },
  PasswordForm: {
    description: 'Jelszócsere. Küld: submit { currentPassword, password }.',
    events: ['submit'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'alap', props: {} },
      { group: 'Állapotok', label: 'hiba', props: { error: 'A jelenlegi jelszó hibás.' } },
      { group: 'Állapotok', label: 'töltés', props: { loading: true } }
    ]
  },
  UserForm: {
    description: 'Admin: felhasználó / dolgozó létrehozása és szerkesztése (szerepkör, szakirány).',
    events: ['submit', 'cancel'],
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'új', props: {} },
      { group: 'Állapotok', label: 'ügyfél szerkesztése', props: { user: mockUser } },
      { group: 'Állapotok', label: 'dolgozó szerkesztése', props: { user: mockWorkerUser } },
      { group: 'Állapotok', label: 'hiba', props: { error: 'Ez az e-mail cím már foglalt.' } }
    ]
  },
  SelectField: {
    description: 'Legördülő lista címkével (v-model).',
    model: true,
    itemClass: 'w-72',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { label: 'Szerepkör', options: [{ value: 'customer', label: 'Ügyfél' }, { value: 'worker', label: 'Dolgozó' }, { value: 'admin', label: 'Admin' }] } },
      { group: 'Állapotok', label: 'opcionális', props: { label: 'Szerelő', optional: true, options: employees.map((e) => ({ value: e.id, label: e.name })) } },
      { group: 'Állapotok', label: 'súgóval', props: { label: 'Szerepkör', hint: 'A szerepkör később módosítható.', options: [{ value: 'customer', label: 'Ügyfél' }] } },
      { group: 'Állapotok', label: 'hiba', props: { label: 'Szerepkör', error: 'Válassz szerepkört.', options: [{ value: 'customer', label: 'Ügyfél' }] } },
      { group: 'Állapotok', label: 'letiltva', props: { label: 'Szerepkör', disabled: true, options: [{ value: 'customer', label: 'Ügyfél' }] } }
    ]
  },
  TextAreaField: {
    description: 'Többsoros szövegmező (v-model).',
    model: true,
    itemClass: 'w-96',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { label: 'Leírás', placeholder: 'Írd le a hibát…' } },
      { group: 'Állapotok', label: 'opcionális + súgó', props: { label: 'Megjegyzés', optional: true, hint: 'Legfeljebb 500 karakter.' } },
      { group: 'Állapotok', label: 'hiba', props: { label: 'Leírás', error: 'Kötelező mező.' } },
      { group: 'Állapotok', label: 'letiltva', props: { label: 'Leírás', disabled: true } }
    ]
  },
  SearchField: {
    description: 'Keresőmező (v-model).',
    model: true,
    itemClass: 'w-80',
    variants: [
      { group: 'Állapotok', label: 'alap', props: {} },
      { group: 'Állapotok', label: 'egyedi felirat', props: { label: 'Foglalás keresése', placeholder: 'Rendszám vagy név…' } }
    ]
  },
  FilterTabs: {
    description: 'Szűrőfülek számlálóval (v-model: a kiválasztott kulcs).',
    model: true,
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'számlálóval', props: { options: filterOptions, modelValue: 'all' } },
      { group: 'Állapotok', label: 'számláló nélkül', props: { options: filterOptions.map(({ key, label }) => ({ key, label })), modelValue: 'pending', label: 'Állapot szerint' } }
    ]
  },
  DataTable: {
    description: 'Általános táblázat: oszlopok, sorok, kattintható sor, üres állapot.',
    events: ['row-click'],
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'adatokkal', props: { columns: tableColumns, rows: tableRows, caption: 'Foglalások' } },
      { group: 'Állapotok', label: 'kattintható + kijelölt', props: { columns: tableColumns, rows: tableRows, clickable: true, selectedKey: 3 } },
      { group: 'Állapotok', label: 'üres', props: { columns: tableColumns, rows: [], emptyText: 'Még nincs foglalás.' } }
    ]
  },
  StatCard: {
    description: 'Statisztikai kártya (érték, címke, súgó).',
    itemClass: 'w-56',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { label: 'Mai foglalások', value: 8, hint: 'ebből 2 függőben' } },
      { group: 'Állapotok', label: 'kiemelt', props: { label: 'Havi bevétel', value: '1 245 000 Ft', highlight: true } },
      { group: 'Állapotok', label: 'slot', props: { label: 'Slot teszt', value: 0 }, slot: '42 db' }
    ]
  },
  SectionCard: {
    description: 'Címsoros szekciókártya, opcionális „Összes” linkkel.',
    itemClass: 'w-full max-w-lg',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { title: 'Közelgő foglalások' }, slot: 'A kártya tartalma' },
      { group: 'Állapotok', label: 'linkkel', props: { title: 'Közelgő foglalások', linkLabel: 'Összes megtekintése', linkTo: '/appointments' }, slot: 'A kártya tartalma' }
    ]
  },
  PageHeader: {
    description: 'Oldalfejléc cím + alcím, jobb oldalt az actions slot.',
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'csak cím', props: { title: 'Foglalásaim' } },
      { group: 'Állapotok', label: 'alcímmel', props: { title: 'Gépjárműveim', subtitle: 'Itt kezelheted a rögzített autóidat.' } }
    ]
  },
  AppLogo: {
    description: 'Alkalmazáslogó (link a főoldalra).',
    variants: [
      { group: 'Méretek', label: 'md', props: { size: 'md' } },
      { group: 'Méretek', label: 'sm', props: { size: 'sm' } }
    ]
  },
  ConfirmDialog: {
    description: 'Megerősítő párbeszédablak. A „Megnyitás” gombbal nyitható; Esc / Mégse zárja.',
    events: ['confirm', 'cancel'],
    model: true,
    modelProp: 'open',
    opener: true,
    variants: [
      { group: 'Állapotok', label: 'alap', props: { title: 'Biztosan folytatod?', message: 'A művelet később módosítható.' } },
      { group: 'Állapotok', label: 'veszélyes', props: { title: 'Biztosan törlöd?', message: 'A művelet nem vonható vissza.', confirmText: 'Töröl', danger: true } },
      { group: 'Állapotok', label: 'mentés közben', props: { title: 'Törlés…', confirmText: 'Töröl', danger: true, busy: true } }
    ]
  },
  FormDialog: {
    description: 'Űrlap-párbeszédablak slottal. A „Megnyitás” gombbal nyitható.',
    events: ['close'],
    model: true,
    modelProp: 'open',
    opener: true,
    variants: [
      { group: 'Állapotok', label: 'címmel és leírással', props: { title: 'Új gépjármű', description: 'Add meg az autó adatait.' }, slot: 'Ide kerül az űrlap.' },
      { group: 'Állapotok', label: 'csak cím', props: { title: 'Szerkesztés' }, slot: 'Ide kerül az űrlap.' }
    ]
  },
  NotificationHost: {
    description: 'Globális értesítések (az App.vue-ban már fut). Itt gombokkal váltható ki, nem renderel még egyet.',
    noRender: true,
    triggers: [
      { label: 'Siker', run: () => toast.success('Sikeresen mentve.') },
      { label: 'Hiba', run: () => toast.error('Nem sikerült a mentés.') },
      { label: 'Info', run: () => toast.info('Új foglalás érkezett.') }
    ],
    variants: [{ group: 'Értesítések', label: 'kiváltók', props: {} }]
  },
  HeroSection: {
    description: 'Nyitóoldali hős-szekció: felirat, cím, lead, gombok, felsorolás, aside slot.',
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'teljes', props: { eyebrow: 'Autószerviz', title: 'Az autód szervizelése egy helyen.', lead: 'Foglalj időpontot online, és kövesd a javítást.', primaryAction: heroPrimary, secondaryAction: heroSecondary, bullets: ['Átlátható árak', 'Állapotkövetés', 'Gyors ügyintézés'] } },
      { group: 'Állapotok', label: 'csak cím', props: { title: 'Üdv a szervizben!' } },
      { group: 'Állapotok', label: 'aside slot', props: { title: 'Aside teszt', lead: 'A jobb oldali slot.', primaryAction: heroPrimary }, slot: 'Aside tartalom' }
    ]
  },
  ProcessSteps: {
    description: 'Folyamat lépései (3 oszlop).',
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: '3 lépés', props: { steps: processSteps } },
      { group: 'Állapotok', label: 'leírás nélkül', props: { steps: processSteps.map(({ title }) => ({ title })) } }
    ]
  },
  SectionHeading: {
    description: 'Szekciócím felirattal és leírással.',
    itemClass: 'w-full max-w-2xl',
    variants: [
      { group: 'Állapotok', label: 'teljes', props: { eyebrow: 'Szolgáltatások', title: 'Amit kínálunk', description: 'A leggyakoribb javítások és karbantartások.' } },
      { group: 'Állapotok', label: 'csak cím', props: { title: 'Hogyan működik?' } }
    ]
  },
  CtaBanner: {
    description: 'Felhívó sáv cím, leírás és gomb.',
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'gombbal', props: { title: 'Foglalj időpontot még ma!', description: 'Pár perc az egész.', action: { label: 'Időpontfoglalás', to: '/booking' } } },
      { group: 'Állapotok', label: 'gomb nélkül', props: { title: 'Kérdésed van?' } }
    ]
  },
  PublicHeader: {
    description: 'Nyilvános fejléc (linkek + Belépés / Regisztráció).',
    itemClass: 'w-full',
    variants: [{ group: 'Állapotok', label: 'alap', props: {} }]
  },
  PublicFooter: {
    description: 'Nyilvános lábléc.',
    itemClass: 'w-full',
    variants: [
      { group: 'Állapotok', label: 'alap linkek', props: {} },
      { group: 'Állapotok', label: 'egyedi linkek', props: { links: footerLinks } }
    ]
  },
  BookingStep: {
    description: 'Számozott foglalási lépés-kártya (slot a tartalomnak). `done` esetén pipa jelzi, hogy kész.',
    itemClass: 'w-full max-w-md',
    variants: [
      { group: 'Állapotok', label: '1. lépés', props: { number: 1, title: 'Válaszd ki a gépjárművet' }, slot: 'A lépés tartalma' },
      { group: 'Állapotok', label: 'kész (done)', props: { number: 2, title: 'Válassz szolgáltatást', done: true }, slot: 'A lépés tartalma' },
      { group: 'Állapotok', label: '3. lépés', props: { number: 3, title: 'Időpont' }, slot: 'A lépés tartalma' }
    ]
  },
  ServiceTile: {
    description: 'Szolgáltatás-csempe a főoldalon: név, leírás, „-tól” ár, link a foglaláshoz.',
    itemClass: 'w-72',
    variants: [
      { group: 'Állapotok', label: 'alap', props: { service: svc[0] } },
      { group: 'Állapotok', label: 'egyedi link', props: { service: svc[1], to: { path: '/booking', query: { service: 2 } } } },
      { group: 'Állapotok', label: 'hosszú leírás', props: { service: { ...svc[2], description: `${svc[2].description} Ez egy szándékosan hosszabb leírás, hogy lássuk a csempe magasságát és a lábléc igazítását.` } } }
    ]
  },
  RepairProgressCard: {
    description: 'Javítás állapotsor (függőben → jóváhagyva → folyamatban → kész) a szerelő megjegyzésével. `bare`: keret nélkül, `compact`: sűrített.',
    itemClass: 'w-full max-w-md',
    variants: [
      ...['pending', 'approved', 'progress', 'done'].map((s) => ({
        group: 'Állapotok',
        label: s,
        props: { appointment: apiRepair(s, s === 'progress' ? { note: 'Első fékbetét kész, a hátsók cseréje folyamatban.' } : {}) }
      })),
      { group: 'Állapotok', label: 'rejected', props: { appointment: apiRepair('rejected') } },
      { group: 'Állapotok', label: 'cancelled', props: { appointment: apiRepair('cancelled') } },
      { group: 'Megjelenés', label: 'bare', props: { appointment: apiRepair('progress', { note: 'Keret nélkül.' }), bare: true } },
      { group: 'Megjelenés', label: 'compact', props: { appointment: apiRepair('progress', { repair: { note: 'A repair.note is megjelenik.' } }), compact: true } }
    ]
  },
  RepairDetailPanel: {
    description: 'Dolgozói javítás-részletek: állapot módosítása + megjegyzés. Küld: save { id, status, note }, cancel.',
    events: ['save', 'cancel'],
    itemClass: 'w-full max-w-md',
    variants: [
      { group: 'Állapotok', label: 'jóváhagyva', props: { repair: apiRepair('approved') } },
      { group: 'Állapotok', label: 'folyamatban + megjegyzés', props: { repair: apiRepair('progress', { note: 'A hátsó tárcsákat is cserélni kell.', description: 'Fékbetét- és tárcsacsere.' }) } },
      { group: 'Állapotok', label: 'elkészült', props: { repair: apiRepair('done') } },
      { group: 'Állapotok', label: 'mentés közben', props: { repair: apiRepair('progress'), busy: true } }
    ]
  },
  ButtonLink: {
    description: 'Kis szegélyes gomb táblázatok műveleti oszlopába (primary / danger / outline). A kattintás a `click` eseménnyel jön.',
    events: ['click'],
    variants: [
      { group: 'Változatok', label: 'primary', props: { variant: 'primary' }, slot: 'Jóváhagy' },
      { group: 'Változatok', label: 'danger', props: { variant: 'danger' }, slot: 'Elutasít' },
      { group: 'Változatok', label: 'outline (alap)', props: {}, slot: 'Megnyit' },
      { group: 'Állapotok', label: 'letiltva', props: { variant: 'primary', disabled: true }, slot: 'Jóváhagy' }
    ]
  },
  TableCard: {
    description: 'Címsoros kártya táblázatnak: fejléc + opcionális link, a belső DataTable szegély nélkül illeszkedik.',
    itemClass: 'w-full max-w-3xl',
    variants: [
      { group: 'Állapotok', label: 'csak cím', props: { title: 'Jóváhagyásra váró foglalások' }, slot: 'A kártya tartalma (pl. DataTable)' },
      { group: 'Állapotok', label: 'linkkel', props: { title: 'Közelgő foglalások', linkLabel: 'Összes', linkTo: '/appointments' }, slot: 'A kártya tartalma (pl. DataTable)' }
    ]
  },
  ThemeToggle: {
    description: 'Világos / sötét téma váltó gomb (a useDark-ot állítja, így a tesztelő felső gombjával is összhangban van).',
    variants: [{ group: 'Állapotok', label: 'alap', props: {} }]
  }
}

// ====================================================================================================
// Mock backend (memóriában): az axios `api` adapterét cseréli le, a main.js-ben lévő interceptorok így is működnek
// ====================================================================================================
export const mockLog = reactive([]) // legutóbbi hívások: { id, stamp, method, url, status }
export const mockState = reactive({ active: false, latency: 250 })

export const mockAccounts = [
  { email: 'admin@example.com', role: 'admin', label: 'Admin Anna' },
  { email: 'gabor@example.com', role: 'worker', label: 'Szabó Gábor (dolgozó)' },
  { email: 'peter@example.com', role: 'customer', label: 'Kiss Péter (ügyfél)' }
]
export const MOCK_PASSWORD = 'password'

const at = (offset, time) => `${dayKey(offset)}T${time}:00`

function seed() {
  const users = [
    { id: 1, name: 'Admin Anna', email: 'admin@example.com', phone: '+36 1 234 5678', role: 'admin', specialization: null },
    { id: 2, name: 'Szabó Gábor', email: 'gabor@example.com', phone: '+36 20 555 1234', role: 'worker', specialization: 'Fékrendszer' },
    { id: 3, name: 'Kovács Ádám', email: 'adam@example.com', phone: '+36 20 555 9876', role: 'worker', specialization: 'Motor' },
    { id: 4, name: 'Farkas Dóra', email: 'dora@example.com', phone: null, role: 'worker', specialization: null },
    { id: 5, name: 'Kiss Péter', email: 'peter@example.com', phone: '+36 30 123 4567', role: 'customer', specialization: null },
    { id: 6, name: 'Nagy Anna', email: 'anna@example.com', phone: '+36 70 222 3344', role: 'customer', specialization: null },
    { id: 7, name: 'Tóth Éva', email: 'eva@example.com', phone: '+36 30 999 0000', role: 'customer', specialization: null }
  ].map((u) => ({ ...u, password: MOCK_PASSWORD }))

  const vehicles = [
    { id: 1, userId: 5, plate: 'ABC-123', make: 'Suzuki', model: 'Swift', year: 2018, note: 'Téli gumi a csomagtartóban.' },
    { id: 2, userId: 5, plate: 'DEF-456', make: 'Skoda', model: 'Octavia', year: 2020, note: null },
    { id: 3, userId: 6, plate: 'GHI-789', make: 'Opel', model: 'Astra', year: 2015, note: null },
    { id: 4, userId: 7, plate: 'JKL-012', make: 'Ford', model: 'Focus', year: 2012, note: null },
    { id: 5, userId: 7, plate: 'MNO-345', make: 'VW', model: 'Golf', year: 2019, note: null }
  ]

  const service = (id, name, description, price, minutes, max = minutes) => ({ id, name, description, price, duration_minutes: minutes, minDuration: minutes, maxDuration: max })
  const services = [
    service(1, 'Olajcsere', 'Motorolaj és olajszűrő csere, szintellenőrzés.', 18000, 60),
    service(2, 'Fékbetét csere', 'Első vagy hátsó fékbetét cseréje, fékrendszer-ellenőrzés.', 32000, 90, 150),
    service(3, 'Műszaki vizsga felkészítés', 'Teljes átvizsgálás a műszaki vizsga előtt.', 25000, 120),
    service(4, 'Klímatöltés', 'Klímarendszer ellenőrzése és utántöltése.', 22000, 45),
    service(5, 'Gumicsere', 'Téli / nyári gumi felszerelése, centrírozás.', 12000, 45),
    service(6, 'Futómű beállítás', 'Kerékállítás és futómű-ellenőrzés.', 28000, 60, 90)
  ]

  // a státusz az foglaláson él, a javítás tükrözi
  const appointments = [
    { id: 1, userId: 5, vehicleId: 1, serviceId: 2, date: at(0, '08:00'), status: 'progress' },
    { id: 2, userId: 5, vehicleId: 2, serviceId: 1, date: at(1, '10:00'), status: 'approved' },
    { id: 3, userId: 5, vehicleId: 1, serviceId: 5, date: at(3, '13:00'), status: 'pending' },
    { id: 4, userId: 5, vehicleId: 2, serviceId: 3, date: at(-10, '09:00'), status: 'done' },
    { id: 5, userId: 5, vehicleId: 1, serviceId: 4, date: at(-5, '14:00'), status: 'cancelled' },
    { id: 6, userId: 6, vehicleId: 3, serviceId: 1, date: at(0, '09:30'), status: 'pending' },
    { id: 7, userId: 6, vehicleId: 3, serviceId: 6, date: at(2, '11:00'), status: 'approved' },
    { id: 8, userId: 7, vehicleId: 4, serviceId: 6, date: at(-1, '10:00'), status: 'progress' },
    { id: 9, userId: 7, vehicleId: 5, serviceId: 5, date: at(-2, '08:30'), status: 'done' },
    { id: 10, userId: 7, vehicleId: 4, serviceId: 2, date: at(4, '15:00'), status: 'rejected' }
  ]

  const repairs = [
    { id: 1, appointmentId: 1, employeeId: 2, description: 'Első fékbetét és tárcsa csere.', note: 'Első fékbetét kész, a hátsók cseréje folyamatban.' },
    { id: 2, appointmentId: 2, employeeId: 3, description: 'Olajcsere szűrővel.', note: null },
    { id: 3, appointmentId: 4, employeeId: 2, description: 'Műszaki vizsga előtti átvizsgálás.', note: 'Minden rendben, mehet a vizsgára.' },
    { id: 4, appointmentId: 8, employeeId: 3, description: 'Futómű beállítás.', note: 'A bal első lengőkar cserére szorul.' },
    { id: 5, appointmentId: 9, employeeId: 4, description: 'Gumicsere.', note: 'Kész, az új gumik felszerelve.' }
  ]

  return { users, vehicles, services, appointments, repairs, next: { user: 8, vehicle: 6, service: 7, appointment: 11, repair: 6 } }
}

let db = seed()
export function resetMockDb() {
  db = seed()
  mockLog.splice(0)
}

// ---------- nézetek (a frontend által várt alakok) ----------
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, specialization: u.specialization })
const find = (list, id) => list.find((x) => x.id === Number(id))
const repairOf = (a) => db.repairs.find((r) => r.appointmentId === a.id) ?? null
const person = (u) => (u ? { id: u.id, name: u.name, phone: u.phone, email: u.email } : null)

function appointmentView(a) {
  const repair = repairOf(a)
  const employee = repair ? find(db.users, repair.employeeId) : null
  return {
    id: a.id,
    date: a.date,
    status: a.status,
    customer: person(find(db.users, a.userId)),
    vehicle: find(db.vehicles, a.vehicleId),
    service: find(db.services, a.serviceId),
    repair: repair ? { id: repair.id, note: repair.note, description: repair.description, employee: employee ? { id: employee.id, name: employee.name } : null } : null
  }
}

function repairView(r) {
  const a = find(db.appointments, r.appointmentId)
  const employee = find(db.users, r.employeeId)
  return {
    id: r.id,
    appointmentId: r.appointmentId,
    employeeId: r.employeeId,
    employee: employee ? { id: employee.id, name: employee.name } : null,
    customer: person(find(db.users, a.userId)),
    vehicle: find(db.vehicles, a.vehicleId),
    service: find(db.services, a.serviceId),
    date: a.date,
    status: a.status,
    description: r.description,
    note: r.note
  }
}

const serviceView = (s) => ({ ...s, appointmentsCount: db.appointments.filter((a) => a.serviceId === s.id).length })
const userView = (u) => ({
  ...publicUser(u),
  vehiclesCount: db.vehicles.filter((v) => v.userId === u.id).length,
  appointmentsCount: db.appointments.filter((a) => a.userId === u.id).length
})

const byDateDesc = (a, b) => b.date.localeCompare(a.date)
const stats = () => {
  const weekAgo = dayKey(-7)
  return {
    pending: db.appointments.filter((a) => a.status === 'pending').length,
    today: db.appointments.filter((a) => a.date.startsWith(dayKey(0))).length,
    progress: db.appointments.filter((a) => a.status === 'progress').length,
    doneThisWeek: db.appointments.filter((a) => a.status === 'done' && a.date.slice(0, 10) >= weekAgo).length
  }
}

// ---------- hibák ----------
class MockHttpError extends Error {
  constructor(status, body) {
    super(body.message ?? 'Hiba')
    this.status = status
    this.body = body
  }
}
const fail = (status, message, errors) => {
  throw new MockHttpError(status, errors ? { message, errors } : { message })
}
const invalid = (field, message) => fail(422, message, { [field]: [message] })

// ---------- idősávok ----------
function slotsFor(date) {
  const day = new Date(`${date}T00:00`).getDay()
  if (!date || day === 0 || day === 6) return []
  const taken = new Set(db.appointments.filter((a) => a.date.startsWith(date) && !['rejected', 'cancelled'].includes(a.status)).map((a) => a.date.slice(11, 16)))
  const now = new Date()
  const list = []
  for (let m = 8 * 60; m < 17 * 60; m += 30) {
    const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    const past = new Date(`${date}T${time}`) <= now
    // egy-két "véletlenül" foglalt idősáv, hogy ne legyen minden szabad
    const pseudoBooked = (Number(date.slice(-2)) + m / 30) % 5 === 0
    list.push({ time, available: !past && !pseudoBooked && !taken.has(time) })
  }
  return list
}

// ---------- útvonalak ----------
// [módszer, minta, szerepkör (null = bárki, 'auth' = bejelentkezett, 'admin'/'worker'), kezelő]
const routes = [
  ['post', /^login$/, null, ({ body }) => {
    const user = db.users.find((u) => u.email.toLowerCase() === String(body.email ?? '').toLowerCase() && u.password === body.password)
    if (!user) fail(401, 'Hibás e-mail cím vagy jelszó.')
    return { token: `mock-${user.id}`, user: publicUser(user) }
  }],
  ['post', /^logout$/, null, () => ''],
  ['post', /^register$/, null, ({ body }) => {
    if (db.users.some((u) => u.email.toLowerCase() === String(body.email).toLowerCase())) invalid('email', 'Ez az e-mail cím már foglalt.')
    const user = { id: db.next.user++, name: body.name, email: body.email, phone: body.phone ?? null, role: 'customer', specialization: null, password: body.password }
    db.users.push(user)
    return { user: publicUser(user) }
  }],

  ['get', /^dashboard$/, 'customer', ({ user }) => {
    const own = db.appointments.filter((a) => a.userId === user.id).sort(byDateDesc)
    const upcoming = own.filter((a) => ['pending', 'approved'].includes(a.status) && a.date > at(0, '00:00')).sort((a, b) => a.date.localeCompare(b.date))
    const active = own.find((a) => a.status === 'progress')
    const vehicles = db.vehicles.filter((v) => v.userId === user.id)
    return {
      stats: { activeRepairs: own.filter((a) => a.status === 'progress').length, vehicles: vehicles.length },
      vehicles,
      appointments: own.map(appointmentView),
      activeRepair: active ? appointmentView(active) : null,
      nextAppointment: upcoming[0] ? appointmentView(upcoming[0]) : null
    }
  }],

  ['get', /^profile$/, 'auth', ({ user }) => ({ data: publicUser(user) })],
  ['put', /^profile$/, 'auth', ({ user, body }) => {
    if (db.users.some((u) => u.id !== user.id && u.email.toLowerCase() === String(body.email).toLowerCase())) invalid('email', 'Ez az e-mail cím már foglalt.')
    Object.assign(user, { name: body.name, email: body.email, phone: body.phone ?? null })
    return { data: publicUser(user) }
  }],
  ['put', /^profile\/password$/, 'auth', ({ user, body }) => {
    if (body.currentPassword !== user.password) invalid('currentPassword', 'A jelenlegi jelszó hibás.')
    user.password = body.password
    return { message: 'ok' }
  }],

  ['get', /^vehicles$/, 'customer', ({ user }) => ({ data: db.vehicles.filter((v) => v.userId === user.id) })],
  ['post', /^vehicles$/, 'customer', ({ user, body }) => {
    if (db.vehicles.some((v) => v.userId === user.id && v.plate === body.plate)) invalid('plate', 'Ez a rendszám már szerepel.')
    const vehicle = { id: db.next.vehicle++, userId: user.id, plate: body.plate, make: body.make, model: body.model, year: body.year, note: body.note ?? null }
    db.vehicles.push(vehicle)
    return { data: vehicle }
  }],
  ['put', /^vehicles\/(\d+)$/, 'customer', ({ user, body, id }) => {
    const vehicle = find(db.vehicles.filter((v) => v.userId === user.id), id) ?? fail(404, 'A gépjármű nem található.')
    if (db.vehicles.some((v) => v.id !== vehicle.id && v.userId === user.id && v.plate === body.plate)) invalid('plate', 'Ez a rendszám már szerepel.')
    Object.assign(vehicle, { plate: body.plate, make: body.make, model: body.model, year: body.year, note: body.note ?? null })
    return { data: vehicle }
  }],
  ['delete', /^vehicles\/(\d+)$/, 'customer', ({ user, id }) => {
    const vehicle = find(db.vehicles.filter((v) => v.userId === user.id), id) ?? fail(404, 'A gépjármű nem található.')
    if (db.appointments.some((a) => a.vehicleId === vehicle.id && ['pending', 'approved', 'progress'].includes(a.status))) fail(422, 'Aktív foglalással rendelkező gépjármű nem törölhető.')
    db.vehicles = db.vehicles.filter((v) => v.id !== vehicle.id)
    return ''
  }],

  ['get', /^services$/, null, () => ({ data: db.services.map(serviceView) })],
  ['get', /^slots$/, 'auth', ({ query }) => ({ slots: slotsFor(query.date) })],

  ['get', /^appointments$/, 'customer', ({ user }) => ({ data: db.appointments.filter((a) => a.userId === user.id).sort(byDateDesc).map(appointmentView) })],
  ['post', /^appointments$/, 'customer', ({ user, body }) => {
    const vehicle = find(db.vehicles.filter((v) => v.userId === user.id), body.vehicleId) ?? invalid('vehicleId', 'Érvénytelen gépjármű.')
    const service = find(db.services, body.serviceId) ?? invalid('serviceId', 'Érvénytelen szolgáltatás.')
    const slot = slotsFor(body.date).find((s) => s.time === body.time)
    if (!slot?.available) invalid('time', 'Ez az időpont már foglalt, válassz másikat.')
    const appointment = { id: db.next.appointment++, userId: user.id, vehicleId: vehicle.id, serviceId: service.id, date: `${body.date}T${body.time}:00`, status: 'pending' }
    db.appointments.push(appointment)
    return { data: appointmentView(appointment) }
  }],
  ['patch', /^appointments\/(\d+)\/cancel$/, 'customer', ({ user, id }) => {
    const a = find(db.appointments.filter((x) => x.userId === user.id), id) ?? fail(404, 'A foglalás nem található.')
    if (!['pending', 'approved'].includes(a.status)) fail(422, 'Ez a foglalás már nem mondható le.')
    a.status = 'cancelled'
    return { data: appointmentView(a) }
  }],

  ['get', /^worker\/repairs$/, 'worker', ({ user }) => ({ data: db.repairs.filter((r) => r.employeeId === user.id).map(repairView) })],
  ['patch', /^worker\/repairs\/(\d+)$/, 'worker', ({ user, body, id }) => {
    const repair = find(db.repairs.filter((r) => r.employeeId === user.id), id) ?? fail(404, 'A javítás nem található.')
    if (!['approved', 'progress', 'done'].includes(body.status)) invalid('status', 'Érvénytelen állapot.')
    repair.note = body.note ?? null
    find(db.appointments, repair.appointmentId).status = body.status
    return { data: repairView(repair) }
  }],

  ['get', /^admin\/dashboard$/, 'admin', () => ({
    stats: stats(),
    counts: {
      unassigned: db.appointments.filter((a) => a.status === 'approved' && !repairOf(a)).length,
      customers: db.users.filter((u) => u.role === 'customer').length,
      workers: db.users.filter((u) => u.role === 'worker').length
    },
    pending: db.appointments.filter((a) => a.status === 'pending').sort((a, b) => a.date.localeCompare(b.date)).map(appointmentView),
    inProgress: db.appointments.filter((a) => a.status === 'progress').map(appointmentView)
  })],
  ['get', /^admin\/appointments$/, 'admin', () => ({ data: [...db.appointments].sort(byDateDesc).map(appointmentView), stats: stats() })],
  ['get', /^admin\/appointments\/export$/, 'admin', () => {
    const rows = [...db.appointments].sort(byDateDesc).map(appointmentView)
    const csv = ['Azonosító;Ügyfél;Rendszám;Szolgáltatás;Időpont;Állapot', ...rows.map((r) => [r.id, r.customer?.name, r.vehicle?.plate, r.service?.name, r.date, r.status].join(';'))].join('\n')
    return new Blob([`﻿${csv}`], { type: 'text/csv' })
  }],
  ['patch', /^admin\/appointments\/(\d+)\/(approve|reject)$/, 'admin', ({ id, match }) => {
    const a = find(db.appointments, id) ?? fail(404, 'A foglalás nem található.')
    if (a.status !== 'pending') fail(422, 'Csak függő foglalás bírálható el.')
    a.status = match[2] === 'approve' ? 'approved' : 'rejected'
    return { data: appointmentView(a) }
  }],

  ['get', /^admin\/repairs$/, 'admin', () => ({
    data: db.repairs.map(repairView).sort(byDateDesc),
    unassigned: db.appointments.filter((a) => a.status === 'approved' && !repairOf(a)).map(appointmentView),
    employees: db.users.filter((u) => u.role === 'worker').map(publicUser)
  })],
  ['post', /^admin\/repairs$/, 'admin', ({ body }) => {
    const a = find(db.appointments, body.appointmentId) ?? invalid('appointmentId', 'Válassz foglalást.')
    if (repairOf(a)) invalid('appointmentId', 'Ehhez a foglaláshoz már van javítás.')
    if (!find(db.users.filter((u) => u.role === 'worker'), body.employeeId)) invalid('employeeId', 'Válassz dolgozót.')
    const repair = { id: db.next.repair++, appointmentId: a.id, employeeId: Number(body.employeeId), description: body.description || null, note: null }
    db.repairs.push(repair)
    a.status = !body.status || body.status === 'pending' ? 'approved' : body.status
    return { data: repairView(repair) }
  }],
  ['put', /^admin\/repairs\/(\d+)$/, 'admin', ({ body, id }) => {
    const repair = find(db.repairs, id) ?? fail(404, 'A javítás nem található.')
    if (!find(db.users.filter((u) => u.role === 'worker'), body.employeeId)) invalid('employeeId', 'Válassz dolgozót.')
    repair.employeeId = Number(body.employeeId)
    repair.description = body.description || null
    if (body.status) find(db.appointments, repair.appointmentId).status = body.status
    return { data: repairView(repair) }
  }],
  ['delete', /^admin\/repairs\/(\d+)$/, 'admin', ({ id }) => {
    const repair = find(db.repairs, id) ?? fail(404, 'A javítás nem található.')
    find(db.appointments, repair.appointmentId).status = 'approved'
    db.repairs = db.repairs.filter((r) => r.id !== repair.id)
    return ''
  }],

  ['get', /^admin\/services$/, 'admin', () => ({ data: db.services.map(serviceView) })],
  ['post', /^admin\/services$/, 'admin', ({ body }) => {
    if (db.services.some((s) => s.name.toLowerCase() === String(body.name).toLowerCase())) invalid('name', 'Ilyen nevű szolgáltatás már létezik.')
    const minutes = Number(body.duration_minutes)
    const s = { id: db.next.service++, name: body.name, description: body.description ?? null, price: Number(body.price), duration_minutes: minutes, minDuration: minutes, maxDuration: minutes }
    db.services.push(s)
    return { data: serviceView(s) }
  }],
  ['put', /^admin\/services\/(\d+)$/, 'admin', ({ body, id }) => {
    const s = find(db.services, id) ?? fail(404, 'A szolgáltatás nem található.')
    if (db.services.some((x) => x.id !== s.id && x.name.toLowerCase() === String(body.name).toLowerCase())) invalid('name', 'Ilyen nevű szolgáltatás már létezik.')
    const minutes = Number(body.duration_minutes)
    Object.assign(s, { name: body.name, description: body.description ?? null, price: Number(body.price), duration_minutes: minutes, minDuration: minutes, maxDuration: minutes })
    return { data: serviceView(s) }
  }],
  ['delete', /^admin\/services\/(\d+)$/, 'admin', ({ id }) => {
    const s = find(db.services, id) ?? fail(404, 'A szolgáltatás nem található.')
    if (db.appointments.some((a) => a.serviceId === s.id)) fail(422, 'A szolgáltatás foglalásokban szerepel, nem törölhető.')
    db.services = db.services.filter((x) => x.id !== s.id)
    return ''
  }],

  ['get', /^admin\/users$/, 'admin', () => ({ data: db.users.map(userView) })],
  ['post', /^admin\/users$/, 'admin', ({ body }) => {
    if (db.users.some((u) => u.email.toLowerCase() === String(body.email).toLowerCase())) invalid('email', 'Ez az e-mail cím már foglalt.')
    const u = { id: db.next.user++, name: body.name, email: body.email, phone: body.phone ?? null, role: body.role, specialization: body.specialization ?? null, password: body.password ?? MOCK_PASSWORD }
    db.users.push(u)
    return { data: userView(u) }
  }],
  ['put', /^admin\/users\/(\d+)$/, 'admin', ({ body, id }) => {
    const u = find(db.users, id) ?? fail(404, 'A felhasználó nem található.')
    if (db.users.some((x) => x.id !== u.id && x.email.toLowerCase() === String(body.email).toLowerCase())) invalid('email', 'Ez az e-mail cím már foglalt.')
    Object.assign(u, { name: body.name, email: body.email, phone: body.phone ?? null, role: body.role, specialization: body.specialization ?? null })
    if (body.password) u.password = body.password
    return { data: userView(u) }
  }],
  ['delete', /^admin\/users\/(\d+)$/, 'admin', ({ user, id }) => {
    const u = find(db.users, id) ?? fail(404, 'A felhasználó nem található.')
    if (u.id === user.id) fail(422, 'A saját fiókodat nem törölheted.')
    const ownAppointments = db.appointments.filter((a) => a.userId === u.id).map((a) => a.id)
    db.repairs = db.repairs.filter((r) => !ownAppointments.includes(r.appointmentId) && r.employeeId !== u.id)
    db.appointments = db.appointments.filter((a) => a.userId !== u.id)
    db.vehicles = db.vehicles.filter((v) => v.userId !== u.id)
    db.users = db.users.filter((x) => x.id !== u.id)
    return ''
  }]
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function mockAdapter(config) {
  await wait(mockState.latency)

  const method = String(config.method ?? 'get').toLowerCase()
  const path = String(config.url ?? '').replace(/^\/+/, '').replace(/^api\//, '').split('?')[0]
  const header = config.headers?.get?.('Authorization') ?? config.headers?.Authorization ?? ''
  const user = find(db.users, /^Bearer mock-(\d+)$/.exec(header)?.[1]) ?? null

  const respond = (status, data) => {
    mockLog.unshift({ id: crypto.randomUUID(), stamp: new Date().toLocaleTimeString('hu-HU'), method: method.toUpperCase(), url: path, status })
    mockLog.splice(40)
    return { data, status, statusText: String(status), headers: {}, config, request: {} }
  }
  const reject = (status, body) => {
    const response = respond(status, body)
    return Promise.reject(new AxiosError(body.message ?? 'Request failed', status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', config, {}, response))
  }

  const route = routes.map(([m, pattern, role, handler]) => ({ m, role, handler, match: pattern.exec(path) })).find((r) => r.m === method && r.match)
  if (!route) return reject(404, { message: `A mock backend nem ismeri ezt a végpontot: ${method.toUpperCase()} ${path}` })

  if (route.role && !user) return reject(401, { message: 'Nincs bejelentkezve.' })
  if (['admin', 'worker', 'customer'].includes(route.role) && user.role !== route.role) return reject(403, { message: 'Nincs jogosultságod ehhez a művelethez.' })

  try {
    const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : (config.data ?? {})
    const data = route.handler({ user, body, query: config.params ?? {}, id: route.match[1], match: route.match })
    return respond(data === '' ? 204 : 200, data)
  } catch (error) {
    if (error instanceof MockHttpError) return reject(error.status, error.body)
    return reject(500, { message: `Mock hiba: ${error.message}` })
  }
}

let originalAdapter = null
export function installMockApi() {
  if (mockState.active) return
  originalAdapter = api.defaults.adapter
  api.defaults.adapter = mockAdapter
  mockState.active = true
  try { localStorage.setItem('mock-api', '1') } catch { /* nem kritikus */ }
}
export function uninstallMockApi() {
  if (!mockState.active) return
  api.defaults.adapter = originalAdapter
  mockState.active = false
  try { localStorage.removeItem('mock-api') } catch { /* nem kritikus */ }
}

/** Belépés a mock szerverrel (a store-t is beállítja, mintha a login oldalról jött volna). */
export async function mockLoginAs(email) {
  installMockApi()
  const { data } = await api.post('login', { email, password: MOCK_PASSWORD })
  useAuthStore().setSession(data.token, data.user)
  return data.user
}
export function mockLogout() {
  useAuthStore().clear()
}
