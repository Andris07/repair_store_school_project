// frontend/src/dev/componentDemos.js
// A /test-components oldal teljes, backend nélküli komponens-demó adatkészlete.
// A fixture-ök szándékosan lokálisak: egyik demó sem igényel API-t vagy adatbázist.

import StatusBadge from '@components/reusable/StatusBadge.vue'
import ActionButton from '@components/reusable/ActionButton.vue'
import AppointmentSummaryCard from '@components/reusable/AppointmentSummaryCard.vue'
import AppLogo from '@components/reusable/AppLogo.vue'
import ButtonLink from '@components/reusable/ButtonLink.vue'
import ConfirmDialog from '@components/reusable/ConfirmDialog.vue'
import DataTable from '@components/reusable/DataTable.vue'
import FilterTabs from '@components/reusable/FilterTabs.vue'
import FormDialog from '@components/reusable/FormDialog.vue'
import FormField from '@components/reusable/FormField.vue'
import NotificationHost from '@components/reusable/NotificationHost.vue'
import PageHeader from '@components/reusable/PageHeader.vue'
import SearchField from '@components/reusable/SearchField.vue'
import SectionCard from '@components/reusable/SectionCard.vue'
import SelectField from '@components/reusable/SelectField.vue'
import StatCard from '@components/reusable/StatCard.vue'
import TableCard from '@components/reusable/TableCard.vue'
import TextAreaField from '@components/reusable/TextAreaField.vue'
import ThemeToggle from '@components/reusable/ThemeToggle.vue'
import { toast } from '@utils/notification.mjs'

import AuthCard from '@components/auth/AuthCard.vue'
import LoginForm from '@components/auth/LoginForm.vue'
import RegisterForm from '@components/auth/RegisterForm.vue'
import BaseHeader from '@components/layout/BaseHeader.vue'
import BaseSidebar from '@components/layout/BaseSidebar.vue'
import SidebarContent from '@components/layout/SidebarContent.vue'
import AuthLayout from '@layouts/AuthLayout.vue'
import BaseLayout from '@layouts/BaseLayout.vue'

import AppointmentSlotPicker from '@components/booking/AppointmentSlotPicker.vue'
import BookingStep from '@components/booking/BookingStep.vue'
import BookingSummary from '@components/booking/BookingSummary.vue'
import VehicleForm from '@components/vehicles/VehicleForm.vue'
import VehicleList from '@components/vehicles/VehicleList.vue'
import VehicleSelect from '@components/vehicles/VehicleSelect.vue'
import ServiceCard from '@components/services/ServiceCard.vue'
import ServiceForm from '@components/services/ServiceForm.vue'
import ServiceSelect from '@components/services/ServiceSelect.vue'
import ServiceTile from '@components/public/ServiceTile.vue'
import CurrentRepair from '@components/repairs/CurrentRepair.vue'
import RepairDetailPanel from '@components/repairs/RepairDetailPanel.vue'
import RepairForm from '@components/repairs/RepairForm.vue'
import RepairProgressCard from '@components/repairs/RepairProgressCard.vue'
import WorkerRepairPanel from '@components/repairs/WorkerRepairPanel.vue'
import ProfileForm from '@components/profile/ProfileForm.vue'
import PasswordForm from '@components/profile/PasswordForm.vue'
import UserForm from '@components/admin/UserForm.vue'
import CtaBanner from '@components/public/CtaBanner.vue'
import HeroSection from '@components/public/HeroSection.vue'
import ProcessSteps from '@components/public/ProcessSteps.vue'
import PublicFooter from '@components/public/PublicFooter.vue'
import PublicHeader from '@components/public/PublicHeader.vue'
import SectionHeading from '@components/public/SectionHeading.vue'

const date = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const at = (offset, time) => `${date(offset)}T${time}`
const statusCodes = {
  pending: { name: 'Függőben', fontColor: 'warn', backgroundColor: 'warn-soft' },
  approved: { name: 'Jóváhagyva', fontColor: 'info', backgroundColor: 'info-soft' },
  progress: { name: 'Folyamatban', fontColor: 'accent', backgroundColor: 'accent-soft' },
  done: { name: 'Elkészült', fontColor: 'ok', backgroundColor: 'ok-soft' },
  rejected: { name: 'Elutasítva', fontColor: 'danger', backgroundColor: 'danger-soft' },
  cancelled: { name: 'Lemondva', fontColor: 'danger', backgroundColor: 'danger-soft' }
}
export { statusCodes }

export const vehicles = [
  { id: 1, plate: 'ABC-123', make: 'Suzuki', model: 'Swift', year: 2018, note: 'Téli gumi a csomagtartóban.' },
  { id: 2, plate: 'DEF-456', make: 'Škoda', model: 'Octavia', year: 2020 },
  { id: 3, plate: 'GHI-789', make: 'Opel', model: 'Astra', year: 2015 },
  { id: 4, plate: 'JKL-012', make: 'Ford', model: 'Focus', year: 2012 },
  { id: 5, plate: 'MNO-345', make: 'Volkswagen', model: 'Golf', year: 2019 }
]
export const services = [
  { id: 1, name: 'Olajcsere', description: 'Motorolaj és olajszűrő csere, szintellenőrzés.', price: 18000, duration_minutes: 60 },
  { id: 2, name: 'Fékbetét csere', description: 'Első vagy hátsó fékbetét cseréje, fékrendszer-ellenőrzés.', price: 32000, duration_minutes: 90 },
  { id: 3, name: 'Műszaki vizsga felkészítés', description: 'Teljes átvizsgálás a műszaki vizsga előtt.', price: 25000, duration_minutes: 120 },
  { id: 4, name: 'Klímatöltés', description: 'Klímarendszer ellenőrzése és utántöltése.', price: 22000, duration_minutes: 45 }
]
export const users = {
  customer: { id: 7, name: 'Kiss Péter', email: 'peter@example.com', phone: '+36 30 123 4567', role: 'customer' },
  worker: { id: 2, name: 'Szabó Gábor', email: 'gabor@example.com', phone: '+36 20 555 1234', role: 'worker', specialization: 'Fékrendszer' },
  admin: { id: 1, name: 'Admin Anna', email: 'anna@example.com', phone: '+36 70 111 2222', role: 'admin' }
}
export const appointments = [
  { id: 1, customer: 'Kiss Péter', plate: 'ABC-123', service: 'Olajcsere', date: date(0), status: 'pending' },
  { id: 2, customer: 'Nagy Anna', plate: 'DEF-456', service: 'Fékbetét csere', date: date(0), status: 'approved' },
  { id: 3, customer: 'Szabó Gábor', plate: 'GHI-789', service: 'Műszaki vizsga', date: date(1), status: 'pending' },
  { id: 4, customer: 'Tóth Éva', plate: 'JKL-012', service: 'Futómű-beállítás', date: date(-1), status: 'progress' },
  { id: 5, customer: 'Varga Lajos', plate: 'MNO-345', service: 'Klímatöltés', date: date(-2), status: 'done' },
  { id: 6, customer: 'Kovács Bence', plate: 'PQR-678', service: 'Gumicsere', date: date(2), status: 'rejected' }
]
const staff = [
  { id: 2, name: 'Szabó Gábor', specialization: 'Fékrendszer' },
  { id: 5, name: 'Kovács Ádám', specialization: 'Motor' },
  { id: 6, name: 'Farkas Dóra', specialization: 'Általános szerelő' }
]
const repairAppointments = appointments.slice(0, 3).map((a) => ({ id: a.id, label: `${a.customer} – ${a.plate} – ${a.service} (${a.date})` }))
const sampleRepair = (status = 'progress', extra = {}) => ({
  id: 9, appointmentId: 2, employeeId: 2, status, date: date(-1),
  vehicle: vehicles[0], service: services[1], services: services.slice(0, 2),
  customer: users.customer.name, phone: users.customer.phone, worker: users.worker.name,
  description: 'Első fékbetét és tárcsa csere.',
  updates: [
    { at: `${date(-1)}T08:10`, text: 'A jármű beérkezett a műhelybe.' },
    { at: `${date(-1)}T09:30`, text: 'A javítás megkezdődött.' }
  ],
  ...extra
})
const columns = [
  { key: 'customer', label: 'Ügyfél' }, { key: 'plate', label: 'Rendszám' },
  { key: 'service', label: 'Szolgáltatás' }, { key: 'date', label: 'Dátum', align: 'right' },
  { key: 'status', label: 'Állapot', align: 'center' }
]
const rows = appointments.map((a) => ({ ...a, status: statusCodes[a.status].name }))
const filters = [
  { key: 'all', label: 'Mind', count: 6 }, { key: 'pending', label: 'Függőben', count: 2 },
  { key: 'progress', label: 'Folyamatban', count: 1 }, { key: 'done', label: 'Elkészült', count: 1 }
]
const steps = [
  { title: 'Foglalj időpontot', description: 'Válaszd ki az autót, a szolgáltatást és a kívánt időpontot.' },
  { title: 'Hozd be az autót', description: 'Szerelőink a megbeszélt időpontban átveszik a járművet.' },
  { title: 'Kövesd a javítást', description: 'Az aktuális állapotot bármikor megnézheted a fiókodban.' }
]
const dayBookings = [1,2,3].flatMap((d) => ['08:00','08:30','09:00','10:00','13:00'].map((t) => at(d,t)))

const demo = (name, component, description, variants, extra = {}) => ({
  name, component, path: component.__file ?? '', description, events: [], variants, ...extra
})
export const componentDemos = [
  demo('StatusBadge', StatusBadge, 'Állapotjelző címke; a status objektum a statuses.mjs szerkezetét követi.',
    Object.entries(statusCodes).map(([key,status]) => ({ group:'Állapotok', label:key, props:{status} }))
      .concat([{group:'Megjelenés',label:'Háttér nélkül',props:{status:{...statusCodes.done,displayBackground:false}}},{group:'Megjelenés',label:'Egyedi CSS szín',props:{status:{name:'Egyedi',fontColor:'#fff',backgroundColor:'#7c3aed'}}}]),
    { playground:{status:statusCodes.pending} }),
  demo('ActionButton', ActionButton, 'Műveletgomb; kattintáskor action eseményt küld.', [
    {group:'Műveletek',label:'Jóváhagy',props:{action:{key:'approve',name:'Jóváhagy',fontColor:'accent-text',backgroundColor:'accent'},payload:{id:1}}},
    {group:'Műveletek',label:'Elutasít',props:{action:{key:'reject',name:'Elutasít',fontColor:'danger',backgroundColor:'surface',borderColor:'danger'},payload:{id:1}}},
    {group:'Méretek',label:'Közepes',props:{action:{key:'open',name:'Megnyit',fontColor:'text',backgroundColor:'surface',borderColor:'border'},size:'md'}},
    {group:'Állapotok',label:'Letiltva',props:{action:{key:'approve',name:'Jóváhagy',fontColor:'accent-text',backgroundColor:'accent'},disabled:true}}
  ],{events:['action'],playground:{action:{key:'approve',name:'Jóváhagy',fontColor:'accent-text',backgroundColor:'accent'},payload:{id:1}}}),
  demo('AppointmentSummaryCard', AppointmentSummaryCard, 'Foglalások szűrt darabszámát vagy a count prop értékét jeleníti meg.', [
    {group:'Szűrés',label:'Összes',props:{label:'Összes foglalás',description:'Minden rekord',appointments}},
    {group:'Szűrés',label:'Függőben',props:{label:'Függőben',description:'Jóváhagyásra vár',appointments,filter:{status:'pending'}}},
    {group:'Szűrés',label:'Több állapot',props:{label:'Aktív',appointments,filter:{status:['pending','approved']}}},
    {group:'Szűrés',label:'Mai foglalások',props:{label:'Ma',appointments,filter:(a)=>a.date===date(0)}},
    {group:'Felülírás',label:'count=1234',props:{label:'Egyedi szám',count:1234}},
    {group:'Üres',label:'Nincs adat',props:{label:'Üres',appointments:[]}}
  ],{layoutClass:'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3',itemClass:'items-stretch'}),
  demo('AppLogo',AppLogo,'Alkalmazáslogó, a főoldalra mutató hivatkozással.',[
    {group:'Méretek',label:'Közepes',props:{size:'md'}},{group:'Méretek',label:'Kicsi',props:{size:'sm'}}
  ]),
  demo('ButtonLink',ButtonLink,'Útvonalra navigáló gomb/link különböző variánsokkal.',[
    {group:'Variánsok',label:'Elsődleges',props:{variant:'primary'},slot:'Időpontfoglalás'},
    {group:'Variánsok',label:'Körvonalas',props:{variant:'outline'},slot:'Szolgáltatások'}
  ]),
  demo('ConfirmDialog',ConfirmDialog,'Megerősítő dialógus; a Megnyitás gombbal jeleníthető meg.',[
    {group:'Párbeszédablak',label:'Alap',props:{title:'Biztosan folytatod?',message:'A művelet később módosítható.'}},
    {group:'Párbeszédablak',label:'Veszélyes',props:{title:'Biztosan törlöd?',message:'A művelet nem vonható vissza.',confirmText:'Törlés',danger:true}}
  ],{events:['confirm','cancel'],model:true,modelProp:'open',opener:true}),
  demo('DataTable',DataTable,'Általános adattábla oszlopokkal, rekordokkal és kattintható sorokkal.',[
    {group:'Állapotok',label:'Adatokkal',props:{columns,rows,caption:'Foglalások'}},
    {group:'Állapotok',label:'Kattintható',props:{columns,rows,clickable:true,selectedKey:3}},
    {group:'Állapotok',label:'Üres',props:{columns,rows:[],emptyText:'Még nincs foglalás.'}}
  ],{events:['row-click'],itemClass:'w-full'}),
  demo('FilterTabs',FilterTabs,'Szűrőfülek számlálóval; v-model a kiválasztott kulcs.',[
    {group:'Állapotok',label:'Számlálóval',props:{options:filters,modelValue:'all'}},
    {group:'Állapotok',label:'Számláló nélkül',props:{options:filters.map(({key,label})=>({key,label})),modelValue:'pending'}}
  ],{model:true}),
  demo('FormDialog',FormDialog,'Űrlaphoz használható dialógus slot tartalommal.',[
    {group:'Párbeszédablak',label:'Leírással',props:{title:'Új gépjármű',description:'Add meg az autó adatait.'},slot:'Ide kerül az űrlap.'},
    {group:'Párbeszédablak',label:'Csak cím',props:{title:'Szerkesztés'},slot:'Szerkesztő űrlap helye.'}
  ],{events:['close'],model:true,modelProp:'open',opener:true}),
  demo('FormField',FormField,'Címkézett, súgóval és hibával ellátható űrlapmező.',[
    {group:'Állapotok',label:'Alap',props:{label:'Teljes név',name:'name',placeholder:'Kiss Péter'}},
    {group:'Állapotok',label:'Opcionális',props:{label:'Telefonszám',name:'phone',optional:true}},
    {group:'Állapotok',label:'Súgó',props:{label:'Jelszó',name:'password',type:'password',hint:'Legalább 8 karakter.'}},
    {group:'Állapotok',label:'Hiba',props:{label:'E-mail cím',name:'email',error:'Érvénytelen e-mail cím.'}}
  ],{events:['blur'],itemClass:'w-80'}),
  demo('NotificationHost',NotificationHost,'Globális értesítéskonténer. Az App.vue-ban már fut; itt nem renderelünk második példányt.',[
    {group:'Globális',label:'App-szintű host',props:{}}
  ],{noRender:true,triggers:[\n    {label:'Siker',run:()=>toast.success('Sikeresen mentve – tesztértesítés.')},\n    {label:'Hiba',run:()=>toast.error('Nem sikerült a mentés – tesztértesítés.')},\n    {label:'Információ',run:()=>toast.info('Új foglalás érkezett – tesztértesítés.')}\n  ]}),
  demo('PageHeader',PageHeader,'Oldalfejléc címmel és opcionális alcímmel.',[
    {group:'Állapotok',label:'Csak cím',props:{title:'Foglalásaim'}},
    {group:'Állapotok',label:'Alcímmel',props:{title:'Gépjárműveim',subtitle:'Itt kezelheted a rögzített autóidat.'}}
  ]),
  demo('SearchField',SearchField,'Keresőmező v-model támogatással.',[
    {group:'Állapotok',label:'Alap',props:{label:'Keresés',placeholder:'Keresés…',modelValue:'ABC-123'}},
    {group:'Állapotok',label:'Foglalás keresése',props:{label:'Foglalás keresése',placeholder:'Rendszám vagy név…'}}
  ],{model:true,itemClass:'w-80'}),
  demo('SectionCard',SectionCard,'Címsoros kártya opcionális összes linkkel.',[
    {group:'Állapotok',label:'Alap',props:{title:'Közelgő foglalások'},slot:'A kártya tartalma.'},
    {group:'Állapotok',label:'Linkkel',props:{title:'Közelgő foglalások',linkLabel:'Összes megtekintése',linkTo:'/appointments'},slot:'A kártya tartalma.'}
  ],{itemClass:'w-full max-w-xl'}),
  demo('SelectField',SelectField,'Legördülő választómező v-model-lel.',[
    {group:'Állapotok',label:'Szerepkör',props:{label:'Szerepkör',options:[{value:'customer',label:'Ügyfél'},{value:'worker',label:'Dolgozó'},{value:'admin',label:'Admin'}]}},
    {group:'Állapotok',label:'Súgó',props:{label:'Szerelő',hint:'Opcionálisan kijelölhető.',optional:true,options:staff.map(e=>({value:e.id,label:e.name}))}},
    {group:'Állapotok',label:'Hiba',props:{label:'Szerepkör',error:'Válassz szerepkört.',options:[{value:'customer',label:'Ügyfél'}]}},
    {group:'Állapotok',label:'Letiltva',props:{label:'Szerepkör',disabled:true,options:[{value:'customer',label:'Ügyfél'}]}}
  ],{events:['blur'],model:true,itemClass:'w-72'}),
  demo('StatCard',StatCard,'Statisztikai kártya értékkel, címkével és opcionális kiemeléssel.',[
    {group:'Állapotok',label:'Alap',props:{label:'Mai foglalások',value:8,hint:'Ebből 2 függőben'}},
    {group:'Állapotok',label:'Kiemelt',props:{label:'Havi bevétel',value:'1 245 000 Ft',highlight:true}}
  ]),
  demo('TableCard',TableCard,'Táblázatot körülvevő címes kártya.',[
    {group:'Állapotok',label:'Alap',props:{title:'Legutóbbi foglalások'},slot:'A táblázat helye.'},
    {group:'Állapotok',label:'Linkkel',props:{title:'Legutóbbi foglalások',linkLabel:'Összes',linkTo:'/admin/appointments'},slot:'A táblázat helye.'}
  ],{itemClass:'w-full max-w-xl'}),
  demo('TextAreaField',TextAreaField,'Többsoros szövegmező v-model támogatással.',[
    {group:'Állapotok',label:'Alap',props:{label:'Hiba leírása',placeholder:'Írd le a tapasztalt hibát…'}},
    {group:'Állapotok',label:'Súgó',props:{label:'Megjegyzés',optional:true,hint:'Legfeljebb 500 karakter.'}},
    {group:'Állapotok',label:'Hiba',props:{label:'Leírás',error:'Kötelező mező.'}}
  ],{events:['blur'],model:true,itemClass:'w-96'}),
  demo('ThemeToggle',ThemeToggle,'Témaváltó vezérlő.',[{group:'Alap',label:'Témaváltó',props:{}}]),
  demo('AuthCard',AuthCard,'Belépés/regisztrációs kártya, validációs visszajelzésekkel.',[
    {group:'Belépés',label:'Alap',props:{mode:'login'}},
    {group:'Belépés',label:'Hiba',props:{mode:'login',error:'Hibás e-mail cím vagy jelszó.'}},
    {group:'Regisztráció',label:'Alap',props:{mode:'register'}},
    {group:'Belépés',label:'Értesítés',props:{mode:'login',notice:'Sikeres regisztráció!'}}
  ],{events:['login','register','forgot-password'],itemClass:'w-full max-w-md'}),
  demo('LoginForm',LoginForm,'Belépési űrlap.',[
    {group:'Állapotok',label:'Alap',props:{}},{group:'Állapotok',label:'Hiba',props:{error:'Hibás e-mail cím vagy jelszó.'}},
    {group:'Állapotok',label:'Betöltés',props:{loading:true}}
  ],{events:['submit','forgot-password'],itemClass:'w-full max-w-md'}),
  demo('RegisterForm',RegisterForm,'Regisztrációs űrlap.',[
    {group:'Állapotok',label:'Alap',props:{}},{group:'Állapotok',label:'Hiba',props:{error:'Ez az e-mail cím már foglalt.'}},
    {group:'Állapotok',label:'Betöltés',props:{loading:true}}
  ],{events:['submit'],itemClass:'w-full max-w-md'}),
  demo('SidebarContent',SidebarContent,'Oldalsáv menüpontjai szerepkör szerint.',[
    ...['customer','worker','admin'].map(role=>({group:'Szerepkörök',label:role,props:{role,userName:users[role].name}}))
  ],{events:['navigate','logout'],itemClass:'h-[480px] w-64 rounded-lg border border-border bg-surface p-3'}),
  demo('BaseSidebar',BaseSidebar,'Reszponzív oldalsáv, szerepkörönkénti navigációval.',[
    ...['customer','worker','admin'].map(role=>({group:'Szerepkörök',label:role,props:{role,userName:users[role].name}}))
  ],{events:['logout'],itemClass:'h-[520px] w-full'}),
  demo('BaseHeader',BaseHeader,'Alkalmazás felső fejléc.',[{group:'Alap',label:'Fejléc',props:{}}]),
  demo('BaseLayout',BaseLayout,'Oldalsávos alkalmazáselrendezés slot tartalommal.',[
    ...['customer','worker','admin'].map(role=>({group:'Szerepkörök',label:role,props:{role,userName:users[role].name},slot:'Tesztoldal tartalma'}))
  ],{itemClass:'w-full',layoutClass:'flex flex-col gap-4'}),
  demo('AuthLayout',AuthLayout,'Kétoszlopos hitelesítési elrendezés.',[
    {group:'Alap',label:'Belépő tartalom',props:{},slot:'A belépő kártya helye.'}
  ],{itemClass:'w-full'}),
  demo('AppointmentSlotPicker',AppointmentSlotPicker,'Naptár és idősávválasztó; a kiválasztott érték ÉÉÉÉ-HH-NNTÓÓ:PP formátumú.',[
    {group:'Alap',label:'Alapértelmezett nyitvatartás',props:{label:'Időpont',hint:'Válassz egy szabad időpontot.'}},
    {group:'Korlátok',label:'Ebédszünettel',props:{breakStart:'12:00',breakEnd:'13:00'}},
    {group:'Foglalt idősávok',label:'Következő napok foglaltak',props:{booked:dayBookings}},
    {group:'Korlátok',label:'Szombaton is nyitva',props:{openDays:[0,1,2,3,4,5],slotMinutes:60}},
    {group:'Állapotok',label:'Hiba',props:{error:'Válassz napot és időpontot.'}}
  ],{model:true,itemClass:'w-full max-w-3xl'}),
  demo('BookingStep',BookingStep,'A több lépéses foglalási folyamat egy lépésjelzője.',[
    {group:'Állapotok',label:'Aktuális',props:{number:1,title:'Gépjármű kiválasztása'}},
    {group:'Állapotok',label:'Elkészült',props:{number:2,title:'Szolgáltatások',done:true}},
    {group:'Állapotok',label:'Következő',props:{number:3,title:'Időpont'}}
  ]),
  demo('BookingSummary',BookingSummary,'Foglalás összegzése: jármű, szolgáltatások, időpont és megjegyzés.',[
    {group:'Állapotok',label:'Üres',props:{}},
    {group:'Állapotok',label:'Részleges',props:{vehicle:vehicles[0],editable:true}},
    {group:'Állapotok',label:'Teljes',props:{vehicle:vehicles[0],services:services.slice(0,2),dateTime:at(2,'09:30'),editable:true}},
    {group:'Állapotok',label:'Megjegyzéssel',props:{vehicle:vehicles[0],services:services.slice(0,3),dateTime:at(2,'09:30'),note:'Kérem, hívjanak, ha további hiba derül ki.'}}
  ],{events:['edit'],itemClass:'w-full max-w-md'}),
  demo('VehicleForm',VehicleForm,'Gépjármű felvétele és szerkesztése.',[
    {group:'Állapotok',label:'Új',props:{}},{group:'Állapotok',label:'Szerkesztés',props:{vehicle:vehicles[0]}},
    {group:'Állapotok',label:'Hiba',props:{error:'Ez a rendszám már szerepel.'}},{group:'Állapotok',label:'Betöltés',props:{vehicle:vehicles[0],loading:true}}
  ],{events:['submit','cancel'],itemClass:'w-full max-w-md'}),
  demo('VehicleList',VehicleList,'Gépjárműlista görgethető és lapozható módban.',[
    {group:'Megjelenítés',label:'Görgethető',props:{vehicles,mode:'scroll',height:'16rem',selectable:true,editable:true,removable:true}},
    {group:'Megjelenítés',label:'Lapozható 2-esével',props:{vehicles,mode:'pages',pageSize:2,selectable:true,removable:true}},
    {group:'Megjelenítés',label:'Kiemelt autó',props:{vehicles,mode:'pages',selectedId:2}},
    {group:'Üres',label:'Nincs autó',props:{vehicles:[]}}
  ],{events:['select','edit','remove'],itemClass:'w-full max-w-2xl'}),
  demo('VehicleSelect',VehicleSelect,'Gépjármű kiválasztása v-model-lel.',[
    {group:'Állapotok',label:'Alap',props:{vehicles,addable:true,modelValue:1}},
    {group:'Állapotok',label:'Súgó',props:{vehicles:vehicles.slice(0,3),hint:'Melyik autóhoz foglalsz?'}},
    {group:'Állapotok',label:'Hiba',props:{vehicles,error:'Válassz egy gépjárművet.'}},
    {group:'Állapotok',label:'Üres',props:{vehicles:[]}}
  ],{events:['add'],model:true,itemClass:'w-full max-w-xl'}),
  demo('ServiceCard',ServiceCard,'Szolgáltatás neve, leírása, ára és időtartama.',[
    {group:'Állapotok',label:'Alap',props:{service:services[0]}},
    {group:'Állapotok',label:'Kiválasztva',props:{service:services[1],selected:true}},
    {group:'Állapotok',label:'Kompakt',props:{service:services[2],compact:true}}
  ],{itemClass:'w-full max-w-sm'}),
  demo('ServiceSelect',ServiceSelect,'Egy vagy több szolgáltatás kiválasztása; v-model értéke ID vagy ID-tömb.',[
    {group:'Kiválasztás',label:'Egyszeres',props:{services}},
    {group:'Kiválasztás',label:'Többszörös',props:{services,multiple:true,modelValue:[1,2]}},
    {group:'Kiválasztás',label:'Kereshető',props:{services,multiple:true,searchable:true}},
    {group:'Állapotok',label:'Hiba',props:{services,error:'Válassz szolgáltatást.'}},
    {group:'Állapotok',label:'Üres',props:{services:[]}}
  ],{model:true,itemClass:'w-full max-w-2xl'}),
  demo('ServiceForm',ServiceForm,'Szolgáltatás felvétele és szerkesztése, élő ServiceCard előnézettel.',[
    {group:'Állapotok',label:'Új',props:{}},{group:'Állapotok',label:'Szerkesztés',props:{service:services[1]}},
    {group:'Állapotok',label:'Előnézet nélkül',props:{service:services[1],preview:false}},
    {group:'Állapotok',label:'Hiba',props:{error:'Ilyen nevű szolgáltatás már létezik.'}}
  ],{events:['submit','cancel'],itemClass:'w-full max-w-lg'}),
  demo('ServiceTile',ServiceTile,'Nyilvános szolgáltatáscsempe, amely az adott szolgáltatás részleteit mutatja.',[
    {group:'Szolgáltatások',label:'Olajcsere',props:{service:services[0]}},
    {group:'Szolgáltatások',label:'Fékbetét csere',props:{service:services[1]}}
  ],{itemClass:'w-full max-w-sm'}),
  demo('CurrentRepair',CurrentRepair,'Foglalás aktuális javítási állapota és folyamatlépései.',[
    ...['pending','approved','progress','done','rejected'].map(status=>({group:'Javítási állapotok',label:status,props:{appointment:sampleRepair(status)}}))
  ],{itemClass:'w-full max-w-2xl'}),
  demo('RepairProgressCard',RepairProgressCard,'Javítási folyamatkártya; teljes, kompakt és keret nélküli nézet.',[
    {group:'Megjelenítés',label:'Alap',props:{appointment:sampleRepair('progress')}},
    {group:'Megjelenítés',label:'Kompakt',props:{appointment:sampleRepair('progress'),compact:true}},
    {group:'Megjelenítés',label:'Keret nélkül',props:{appointment:sampleRepair('done'),bare:true}}
  ],{itemClass:'w-full max-w-2xl'}),
  demo('RepairDetailPanel',RepairDetailPanel,'Javítás részleteinek szerkesztése.',[
    {group:'Állapotok',label:'Alap',props:{repair:sampleRepair('progress')}},
    {group:'Állapotok',label:'Mentés folyamatban',props:{repair:sampleRepair('progress'),busy:true}}
  ],{events:['save','cancel'],itemClass:'w-full max-w-2xl'}),
  demo('RepairForm',RepairForm,'Adminisztrátori javítás létrehozása és szerkesztése, dolgozó hozzárendelésével.',[
    {group:'Állapotok',label:'Új',props:{appointments:repairAppointments,employees:staff}},
    {group:'Állapotok',label:'Szerkesztés',props:{repair:sampleRepair(),appointments:repairAppointments,employees:staff}},
    {group:'Állapotok',label:'Hiba',props:{appointments:repairAppointments,employees:staff,error:'Ehhez a foglaláshoz már van javítás.'}},
    {group:'Állapotok',label:'Betöltés',props:{appointments:repairAppointments,employees:staff,loading:true}}
  ],{events:['submit','cancel'],itemClass:'w-full max-w-lg'}),
  demo('WorkerRepairPanel',WorkerRepairPanel,'Dolgozói javítás-panel: állapotváltás és esemény hozzáadása.',[
    {group:'Állapotok',label:'Jóváhagyott',props:{repair:sampleRepair('approved')}},
    {group:'Állapotok',label:'Folyamatban',props:{repair:sampleRepair('progress')}},
    {group:'Állapotok',label:'Lezárt',props:{repair:sampleRepair('done')}},
    {group:'Állapotok',label:'Hiba',props:{repair:sampleRepair('progress'),error:'Nem sikerült menteni.'}}
  ],{events:['status-change','add-update'],itemClass:'w-full max-w-2xl'}),
  demo('ProfileForm',ProfileForm,'Bejelentkezett felhasználó saját adatainak módosítása.',[
    {group:'Állapotok',label:'Kitöltve',props:{user:users.customer}},
    {group:'Állapotok',label:'Telefon nélkül',props:{user:{...users.customer,phone:null}}},
    {group:'Állapotok',label:'Hiba',props:{user:users.customer,error:'Ez az e-mail cím már foglalt.'}}
  ],{events:['submit'],itemClass:'w-full max-w-md'}),
  demo('PasswordForm',PasswordForm,'Jelszócsere űrlap.',[
    {group:'Állapotok',label:'Alap',props:{}},{group:'Állapotok',label:'Hiba',props:{error:'A jelenlegi jelszó hibás.'}},
    {group:'Állapotok',label:'Betöltés',props:{loading:true}}
  ],{events:['submit'],itemClass:'w-full max-w-md'}),
  demo('UserForm',UserForm,'Adminisztrátori felhasználó- és dolgozókezelő űrlap.',[
    {group:'Állapotok',label:'Új felhasználó',props:{}},
    {group:'Állapotok',label:'Ügyfél szerkesztése',props:{user:users.customer}},
    {group:'Állapotok',label:'Dolgozó szerkesztése',props:{user:users.worker}},
    {group:'Állapotok',label:'Hiba',props:{error:'Ez az e-mail cím már foglalt.'}}
  ],{events:['submit','cancel'],itemClass:'w-full max-w-md'}),
  demo('HeroSection',HeroSection,'Nyilvános főoldali hős-szekció.',[
    {group:'Állapotok',label:'Teljes',props:{eyebrow:'Autószerviz',title:'Az autód szervizelése egy helyen.',lead:'Foglalj időpontot online, és kövesd a javítást.',primaryAction:{label:'Időpontfoglalás',to:'/booking'},secondaryAction:{label:'Szolgáltatások',to:'/services'},bullets:['Átlátható árak','Állapotkövetés','Gyors ügyintézés']}},
    {group:'Állapotok',label:'Aside slot',props:{title:'Üdv a szervizben!',lead:'Modern online ügyintézés.'},slot:'Ide kerülhet egy illusztráció vagy kiemelt kártya.'}
  ],{itemClass:'w-full'}),
  demo('ProcessSteps',ProcessSteps,'A foglalás folyamatának három lépése.',[
    {group:'Állapotok',label:'Leírással',props:{steps}},
    {group:'Állapotok',label:'Csak címek',props:{steps:steps.map(({title})=>({title}))}}
  ],{itemClass:'w-full'}),
  demo('SectionHeading',SectionHeading,'Szekciócím felirattal és leírással.',[
    {group:'Állapotok',label:'Teljes',props:{eyebrow:'Szolgáltatások',title:'Amit kínálunk',description:'A leggyakoribb javítások és karbantartások.'}},
    {group:'Állapotok',label:'Csak cím',props:{title:'Hogyan működik?'}}
  ],{itemClass:'w-full max-w-2xl'}),
  demo('CtaBanner',CtaBanner,'Felhívó sáv címmel, leírással és opcionális gombbal.',[
    {group:'Állapotok',label:'Gombbal',props:{title:'Foglalj időpontot még ma!',description:'Pár perc az egész.',action:{label:'Időpontfoglalás',to:'/booking'}}},
    {group:'Állapotok',label:'Gomb nélkül',props:{title:'Kérdésed van?'}}
  ],{itemClass:'w-full'}),
  demo('PublicHeader',PublicHeader,'Nyilvános weboldal fejléc és navigáció.',[
    {group:'Alap',label:'Alapértelmezett linkek',props:{}},
    {group:'Alap',label:'Egyedi linkek',props:{links:[{label:'Szolgáltatások',to:'/services'},{label:'Kapcsolat',to:'/contact'}]}}
  ],{itemClass:'w-full'}),
  demo('PublicFooter',PublicFooter,'Nyilvános weboldal lábléc.',[
    {group:'Alap',label:'Alapértelmezett linkek',props:{}},
    {group:'Alap',label:'Egyedi linkek',props:{links:[{label:'Szolgáltatások',to:'/services'},{label:'Kapcsolat',to:'/contact'}]}}
  ],{itemClass:'w-full'})
]
