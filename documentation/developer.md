# Autószerviz-kezelő – Fejlesztői dokumentáció

Az autószerviz-kezelő alkalmazás a szerviz működéséhez kapcsolódó adatok és folyamatok kezelésére szolgáló webalkalmazás. A dokumentáció a projekt felépítését, a frontend komponenseit és azok használatát mutatja be, elsősorban a további fejlesztést segítve.

## Újrafelhasználható komponensek

### [StatusBadge.vue](../fullstack/frontend/src/components/reusable/StatusBadge.vue)

A `StatusBadge` egy újrafelhasználható Vue komponens, amely különböző állapotok vizuális megjelenítésére szolgál (pl. „Függőben”, „Jóváhagyva”, „Lemondva”).

A komponens egyetlen `status` propot vár, amely egy JavaScript-objektumként tartalmazza a megjelenítéshez szükséges adatokat.

**Használat:**

Egyetlen állapot megjelenítése:

```vue
<StatusBadge :status="statusCodes[4]" />
```

Több állapot megjelenítése listából:

```vue
<StatusBadge
    v-for="statusCode in statusCodes"
    :key="statusCode.name"
    :status="statusCode"
/>
```

**A `status` objektum felépítése:**

```js
{
    name: 'Lemondva',
    fontColor: 'danger',
    backgroundColor: 'danger-soft',
    displayBackground: true
}
```

| Paraméter | Típus | Leírás |
|---|---|---|
| `name` | `string` | A megjelenítendő szöveg, vagyis az állapot neve. |
| `fontColor` | `string` | A szöveg színe. Megadható a `colors.css` egyik színtokenjének nevével vagy közvetlen CSS-színként (pl. `#abc`, `rgb(...)`). |
| `backgroundColor` | `string` | A háttér színe. Ugyanúgy színtoken neve vagy közvetlen CSS-szín adható meg. |
| `displayBackground` | `boolean` | Meghatározza, hogy megjelenjen-e a lekerekített háttér. `true` esetén megjelenik, `false` esetén csak a színes szöveg látható. Alapértelmezett értéke `true`. |

**Fontos tudnivalók:**

- A `fontColor` és `backgroundColor` mezők színtokenekkel és hagyományos CSS-színértékekkel is használhatók.
- A projekt színrendszerének egységessége érdekében lehetőség szerint a `colors.css`-ben definiált tokeneket használd.
- A `displayBackground` elhagyható, ilyenkor a komponens alapértelmezetten megjeleníti a hátteret.
- A komponens használatakor mindig a teljes `status` objektumot add át a `status` propnak.

### [ActionButton.vue](../fullstack/frontend/src/components/reusable/ActionButton.vue)

Az `ActionButton` egy újrafelhasználható Vue komponens, amely különböző műveletek indítására szolgáló gombok megjelenítésére használható (pl. „Jóváhagy”, „Elutasít”, „Megnyit”).

A komponens egy `action` és egy `payload` propot vár. Az `action` egy JavaScript-objektumként tartalmazza a gomb megjelenítéséhez és azonosításához szükséges adatokat, míg a `payload` a művelet végrehajtásához szükséges kiegészítő adatokat (pl. egy foglalás azonosítóját) adja át.

**Használat:**

```vue
<ActionButton
    :action="actionButtons[0]"
    :payload="appointment.id"
    @action="handleAction"
/>
```

**Az `action` objektum felépítése:**

```js
{
    key: 'approve',
    name: 'Jóváhagy',
    fontColor: 'accent-text',
    backgroundColor: 'accent',
    borderColor: 'danger'
}
```

| Paraméter | Típus | Leírás |
|---|---|---|
| `key` | `string` | A művelet egyedi azonosítója. A szülő komponens ez alapján határozza meg, hogy milyen műveletet kell végrehajtani. |
| `name` | `string` | A gombon megjelenítendő szöveg. |
| `fontColor` | `string` | A szöveg színe. Megadható a `colors.css` egyik színtokenjének nevével vagy közvetlen CSS-színként (pl. `#abc`, `rgb(...)`). |
| `backgroundColor` | `string` | A gomb háttérszíne. Ugyanúgy színtoken neve vagy közvetlen CSS-szín adható meg. A `transparent` érték is használható. |
| `borderColor` | `string` | Opcionális keretszín. Ugyanúgy színtoken neve vagy közvetlen CSS-szín adható meg. |

**Eseménykezelés:**

A komponens önállóan nem hajtja végre a hozzá tartozó műveletet. Kattintáskor egy `action` eseményt bocsát ki, amelyben átadja a művelet `key` értékét és a hozzá tartozó `payload` adatot.

A tényleges művelet végrehajtását a szülő komponens kezeli az eseményhez rendelt függvény segítségével.

```vue
<ActionButton
    :action="actionButtons[0]"
    :payload="appointment.id"
    @action="handleAction"
/>
```

```js
function handleAction({ key, payload })
{
    if (key === `approve`) approveAppointment(payload)
    if (key === `reject`) rejectAppointment(payload)
    if (key === `open`) openRepairSummary(payload)
}
```

**Fontos tudnivalók:**

- A `key` mező alapján a szülő komponens egyértelműen azonosítani tudja a kiválasztott műveletet.
- A `payload` segítségével bármilyen, a művelethez szükséges adat átadható a szülő komponensnek.
- A komponens nem tartalmazza a konkrét üzleti logikát, kizárólag a gomb megjelenítéséért és az esemény kibocsátásáért felel.
- A `borderColor` mező opcionális, csak akkor szükséges megadni, ha a gombnak keretet is szeretnénk.
- A `fontColor`, `backgroundColor` és `borderColor` mezők színtokenekkel és hagyományos CSS-színértékekkel is használhatók.
- A projekt színrendszerének egységessége érdekében lehetőség szerint a `colors.css`-ben definiált tokeneket használd.
- A komponens újrafelhasználhatóságának köszönhetően ugyanaz a gomb különböző oldalakon és különböző műveletekhez is alkalmazható.

### [AppointmentSummaryCard.vue](../fullstack/frontend/src/components/reusable/AppointmentSummaryCard.vue)

Az `AppointmentSummaryCard` egy újrafelhasználható Vue komponens, amely összefoglaló kártyák megjelenítésére szolgál. Elsősorban az adminisztrációs felületeken, például a Foglalások oldal tetején használható különböző statisztikai adatok és darabszámok megjelenítésére.

A kártya három fő elemből áll:
- **Címke (`label`):** A megjelenített adat rövid megnevezése (pl. „Új, jóváhagyásra vár”).
- **Darabszám:** A feltételnek megfelelő foglalások száma.
- **Leírás (`description`):** A darabszámhoz kapcsolódó rövid tájékoztató szöveg.

A komponens alapértelmezetten maga számolja ki a megjelenítendő darabszámot az `appointments` tömb és a megadott `filter` alapján.

**Használat:**

```vue
<AppointmentSummaryCard
    label=`Új, jóváhagyásra vár`
    description=`Függő foglalás`
    :appointments=`appointments`
    :filter="{ status: 'Függőben' }"
/>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `label` | `string` | A kártya tetején megjelenő címke. |
| `description` | `string` | A darabszám alatt megjelenő tájékoztató szöveg. |
| `appointments` | `array` | A foglalásokat tartalmazó tömb, amelyből a komponens kiszámolja a darabszámot. |
| `filter` | `object` vagy `function` | Opcionális szűrési feltétel, amely meghatározza, hogy mely foglalásokat számolja bele a komponens. |
| `count` | `number` | Opcionális, előre kiszámított darabszám. Megadása esetén a komponens nem végez saját számítást. |

**A `filter` paraméter használata:**

A szűrési feltétel kétféleképpen adható meg.

**1. Objektum alapú szűrés**

Az objektumban megadott mezőknek minden esetben egyezniük kell a foglalás megfelelő mezőivel.

```vue
<!-- Csak a függőben lévő foglalások -->
<AppointmentSummaryCard
    :filter="{ status: 'Függőben' }"
/>

<!-- Függőben lévő vagy jóváhagyott foglalások -->
<AppointmentSummaryCard
    :filter="{ status: ['Függőben', 'Jóváhagyva'] }"
/>
```

Tömb megadásakor elegendő, ha az adott mező értéke a tömb valamelyik elemével egyezik.

**2. Függvény alapú szűrés**

Összetettebb feltételek esetén JavaScript-függvény is megadható. A függvény minden foglalást külön megvizsgál, és a feltételnek megfelelő elemeket számolja bele az eredménybe.

```vue
<!-- Mai foglalások -->
<AppointmentSummaryCard
    :filter="(appointment) => appointment.appointmentDate.startsWith(today)"
/>
```

**Előre megadott darabszám használata:**

Amennyiben a darabszám már rendelkezésre áll (pl. az API válaszában), a `count` paraméter segítségével közvetlenül átadható a komponensnek.

```vue
<AppointmentSummaryCard
    label=`Új, jóváhagyásra vár`
    description=`Függő foglalás`
    :count=`pendingAppointmentsCount`
/>
```

Ilyenkor a komponens nem számolja meg az `appointments` tömb elemeit, hanem a megadott értéket jeleníti meg.

**Fontos tudnivalók:**

- Ha nincs megadva `filter`, a komponens az `appointments` tömb összes elemét megszámolja.
- Objektum alapú szűrésnél minden megadott mezőnek egyeznie kell.
- Tömb érték megadásakor elegendő, ha az adott mező értéke a tömb valamelyik elemével egyezik.
- Függvény alapú szűrés összetettebb feltételek megvalósítására alkalmas.
- A `count` paraméter elsőbbséget élvez a saját számítással szemben.
- A komponens újrafelhasználható különböző adatok és szűrési feltételek mellett, így nem kizárólag a foglalások oldalán alkalmazható.

### [ConfirmDialog.vue](../fullstack/frontend/src/components/reusable/ConfirmDialog.vue)

A `ConfirmDialog` egy újrafelhasználható Vue komponens, amely megerősítő párbeszédablakot jelenít meg olyan műveletek előtt, amelyeknél a felhasználó jóváhagyása szükséges (pl. törlés, lemondás). Natív HTML `<dialog>` elemre épül, ezért a fókuszkezelést és az `Esc` billentyű kezelését a böngésző biztosítja.

Az ablak nyitott állapotát a `v-model:open` segítségével szabályozza a szülő komponens. A komponens maga nem hajtja végre a műveletet, csak jelzi, hogy a felhasználó megerősítette vagy elvetette azt.

**Használat:**

```vue
<ConfirmDialog
    v-model:open="askDelete"
    title="Biztosan törlöd?"
    message="A művelet nem vonható vissza."
    confirm-text="Töröl"
    danger
    @confirm="remove"
/>
```

Mentés közbeni állapottal:

```vue
<ConfirmDialog
    v-model:open="askCancel"
    title="Lemondod a foglalást?"
    :busy="saving"
    @confirm="cancelAppointment"
    @cancel="onCancelled"
/>
```

**A `v-model:open` működése:**

- `true` érték esetén az ablak modálisan megnyílik (`showModal()`), `false` esetén bezáródik.
- Alapértelmezett értéke `false`.
- A komponens maga is `false`-ra állítja, ha a felhasználó bezárja az ablakot (Mégse, `Esc`, háttérkattintás).

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `title` | `string` | Kötelező. Az ablak címe. |
| `message` | `string` | Opcionális magyarázó szöveg a cím alatt. Ha üres, nem jelenik meg. |
| `confirmText` | `string` | A megerősítő gomb felirata. Alapértelmezett értéke `Megerősít`. |
| `cancelText` | `string` | A megszakító gomb felirata. Alapértelmezett értéke `Mégse`. |
| `danger` | `boolean` | Bekapcsolásakor a megerősítő gomb figyelmeztető (piros) színt kap. Visszafordíthatatlan műveleteknél használd. Alapértelmezett értéke `false`. |
| `busy` | `boolean` | Bekapcsolásakor a megerősítő gomb le van tiltva (pl. mentés közben). Alapértelmezett értéke `false`. |

**Események:**

| Esemény | Mikor aktiválódik? | Leírás |
|---|---|---|
| `confirm` | A megerősítő gombra kattintáskor. | A felhasználó jóváhagyta a műveletet. |
| `cancel` | A „Mégse” gombra kattintáskor, `Esc` lenyomásakor vagy az ablakon kívüli (háttér) kattintáskor. | A felhasználó elvetette a műveletet. |

**Működés:**

- Az `open` értékének változását a komponens figyeli, és ennek megfelelően nyitja vagy zárja a natív `<dialog>` elemet.
- A „Mégse” gomb, az `Esc` és a háttérre kattintás egyaránt bezárja az ablakot, és `cancel` eseményt bocsát ki.
- Ha a szülő komponens maga állítja az `open` értékét `false`-ra, az ablak bezáródik, `cancel` esemény viszont nem keletkezik.
- A megerősítő gomb csak `confirm` eseményt bocsát ki, az ablakot **nem** zárja be.

**Fontos tudnivalók:**

- A tényleges művelet végrehajtását, valamint az ablak bezárását a `confirm` esemény után a szülő komponensnek kell kezelnie (`open = false`).
- A `busy` kizárólag a megerősítő gombot tiltja le; a „Mégse” gomb, az `Esc` és a háttérkattintás mentés közben is bezárja az ablakot.
- Az ablak a böngésző modális rétegében jelenik meg, a mögötte lévő tartalom nem kezelhető, amíg az ablak nyitva van.
- Visszafordíthatatlan műveleteknél (törlés, lemondás) használd a `danger` paramétert, és a `confirmText` legyen konkrét (pl. „Töröl”).
- Egy oldalon több `ConfirmDialog` is használható, külön `v-model:open` változókkal.

### [FormDialog.vue](../fullstack/frontend/src/components/reusable/FormDialog.vue)

A `FormDialog` egy modális párbeszédablak űrlapok (pl. `ServiceForm`, `VehicleForm`, `RepairForm`, `UserForm`) megjelenítésére. Ugyanúgy natív HTML `<dialog>` elemre épül, mint a `ConfirmDialog`, így a fókuszkezelést és az `Esc` billentyűt a böngésző kezeli.

Az ablak nyitott állapotát a `v-model:open` szabályozza.

**Használat:**

```vue
<FormDialog
    v-model:open="dialogOpen"
    title="Új gépjármű"
    description="Add meg a jármű alapadatait."
>
    <template #default="{ close }">
        <VehicleForm
            :loading="saving"
            :error="saveError"
            @submit="saveVehicle"
            @cancel="close"
        />
    </template>
</FormDialog>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `title` | `string` | Kötelező. A párbeszédablak címe. |
| `description` | `string` | Opcionális rövid leírás a cím alatt. |

**Események:**

| Esemény | Leírás |
|---|---|
| `close` | Bezáráskor aktiválódik (bezárás gomb, `Esc`, háttérkattintás vagy a slot `close` függvényének hívása esetén). Ha a szülő maga állítja az `open` értékét `false`-ra, nem keletkezik `close` esemény. |

**Slot:**

Az alapértelmezett slot átad egy `close` függvényt (`v-slot="{ close }"`), amellyel a belső űrlap közvetlenül bezárhatja az ablakot (például `@cancel="close"`).

**Fontos tudnivalók:**

- A belső tartalom `v-if="open"` feltétel alatt jelenik meg, tehát minden megnyitáskor újonnan jön létre, bezáráskor pedig megszűnik. Emiatt a benne lévő űrlapok mindig tiszta állapottal indulnak, nem marad bennük előző szerkesztés adata.
- Az ablak maximális szélessége `32rem`, nagyobb tartalom esetén belső függőleges görgetést kap.

### [DataTable.vue](../fullstack/frontend/src/components/reusable/DataTable.vue)

A `DataTable` általános táblázatkomponens, elsősorban adminisztrációs listákhoz (foglalások, javítások, felhasználók). Kisebb kijelzőn vízszintesen görgethető.

**Használat:**

```vue
<DataTable
    :columns="columns"
    :rows="appointments"
    :selected-key="selectedId"
    clickable
    caption="Foglalások listája"
    @row-click="openDetails"
>
    <template #cell-status="{ value }">
        <StatusBadge :status="statusOf(value)" />
    </template>
    <template #cell-actions="{ row }">
        <button @click.stop="remove(row.id)">Töröl</button>
    </template>
</DataTable>
```

**Az oszlopdefiníció (`columns`) felépítése:**

```js
[
    { key: 'plate', label: 'Rendszám' },
    { key: 'price', label: 'Összeg', align: 'right', class: 'font-semibold' },
    { key: 'status', label: 'Állapot' }
]
```

| Mező | Leírás |
|---|---|
| `key` | Kötelező (`string`). A sorobjektum mezőneve, és egyben a cella slot neve (`cell-<key>`). |
| `label` | Kötelező (`string`). A táblázat fejlécében megjelenő felirat. |
| `align` | Opcionális igazítás: `left` (alapértelmezett), `center` vagy `right`. |
| `class` | Opcionális plusz CSS-osztály(ok) az adott oszlop `<td>` celláihoz. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `columns` | `array` | Kötelező. A megjelenítendő oszlopok definíciói. |
| `rows` | `array` | A sorokat tartalmazó tömb. Alapértelmezett értéke üres tömb. |
| `rowKey` | `string` | A sor egyedi azonosítóját tároló mező neve. Alapértelmezett értéke `id`. |
| `selectedKey` | `string` vagy `number` | A kijelölt sor kulcsértéke; az egyező sor kiemelt hátteret kap. Alapértelmezett értéke `null`. |
| `clickable` | `boolean` | Bekapcsolásakor a sorok kattinthatók és billentyűzettel is választhatók. Alapértelmezett értéke `false`. |
| `caption` | `string` | Képernyőolvasóknak szóló, vizuálisan rejtett táblázatfelirat (`sr-only`). |
| `emptyText` | `string` | Üres `rows` esetén megjelenő szöveg. Alapértelmezett értéke `Nincs megjeleníthető adat.`. |

**Események:**

| Esemény | Adat | Leírás |
|---|---|---|
| `row-click` | `row` objektum | Kattintható (`clickable`) sorra kattintáskor, illetve `Enter` vagy `Space` lenyomásakor aktiválódik. |

**Slotok:**

| Slot | Átadott adatok | Leírás |
|---|---|---|
| `cell-<key>` | `{ row, value }` | Egyedi cellamegjelenítés az adott `key`-ű oszlophoz. Hiányában a `row[column.key]` érték jelenik meg. |
| `empty` | – | Az `emptyText` helyett megjelenő tartalom üres lista esetén. |
| `footer` | – | A táblázat alatti sáv (pl. lapozó vagy összesítő). Csak akkor renderelődik ki, ha van tartalma. |

**Fontos tudnivalók:**

- Ha `clickable` módban egy cellán belül saját műveleti gomb is szerepel, a gombra tegyél `@click.stop` módosítót, különben a sor `row-click` eseménye is lefut.
- Billentyűzetes sorválasztásnál (`Space`) a komponens megakadályozza az oldal görgetését (`preventDefault`).

### [FilterTabs.vue](../fullstack/frontend/src/components/reusable/FilterTabs.vue)

A `FilterTabs` gombcsoportként működő szűrőfüleket jelenít meg táblázatok és listák felett (pl. állapot szerinti szűréshez). Az aktív fül kulcsát `v-model`-lel tartja szinkronban.

**Használat:**

```vue
<FilterTabs
    v-model="selectedStatus"
    label="Foglalások szűrése állapot szerint"
    :options="[
        { key: null, label: 'Összes', count: 14 },
        { key: 'pending', label: 'Függőben', count: 3 },
        { key: 'approved', label: 'Jóváhagyva', count: 5 }
    ]"
/>
```

**Az `options` elemek felépítése:**

| Mező | Leírás |
|---|---|
| `key` | Kötelező mező (`string`, `number` vagy `null`). Ez az érték kerül a `v-model`-be kiválasztáskor. |
| `label` | Kötelező (`string`). A gombon megjelenő felirat. |
| `count` | Opcionális darabszám a felirat mellett. A `0` érték is megjelenik, csak `undefined` esetén marad rejtve. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `options` | `array` | Kötelező. A szűrőgombok listája. |
| `label` | `string` | A gombcsoport akadálymentességi neve (`aria-label`). Alapértelmezett értéke `Szűrés`. |

**Fontos tudnivalók:**

- A `v-model` alapértelmezett értéke `null`, ezért az „Összes” szűrőnél célszerű `key: null`-t használni.
- A komponens `role="group"` és gombonként `aria-pressed` attribútumokat használ, nem tabpanelt.

### [SearchField.vue](../fullstack/frontend/src/components/reusable/SearchField.vue)

A `SearchField` egységes keresőmező nagyító ikonnal és beépített törlőgombbal. A beírt szöveget `v-model`-lel adja vissza.

**Használat:**

```vue
<SearchField
    v-model="query"
    label="Ügyfelek keresése"
    placeholder="Név, e-mail vagy rendszám…"
/>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `label` | `string` | Vizuálisan rejtett (`sr-only`) címke képernyőolvasókhoz. Alapértelmezett értéke `Keresés`. |
| `placeholder` | `string` | A mező helyőrző szövege. Alapértelmezett értéke `Keresés…`. |

**Fontos tudnivalók:**

- A törlő (`X`) gomb csak akkor jelenik meg, ha a mező nem üres, és kattintásra üres szövegre (`''`) állítja a `v-model`-t. A böngésző saját WebKit törlőgombja ki van kapcsolva.
- A komponens nem végez késleltetést (debounce) és nem szűr adatokat; a szűrést vagy API-kérést a szülő komponens kezeli.

### [FormField.vue](../fullstack/frontend/src/components/reusable/FormField.vue)

Újrafelhasználható űrlapmező-komponens, amely egységes megjelenést biztosít a címkével, beviteli mezővel, súgóval és hibaüzenettel együtt.

**Főbb funkciók:**
- Címke és beviteli mező összekapcsolása.
- Súgó- és hibaüzenetek megjelenítése.
- Jelszó típusú mezőknél a jelszó láthatóságának kapcsolása.
- Akadálymentesség: a címke, súgó és hibaüzenet egyedi azonosítókkal kapcsolódik a mezőhöz a `useId` segítségével.

**Használat:**
```vue
<FormField
  v-model="email"
  label="E-mail-cím"
  type="email"
  placeholder="pelda@email.com"
  :error="errors.email"
/>
```

A validációt nem maga a komponens végzi. A hibaüzenetet a szülőkomponens adja át.

### [TextAreaField.vue](../fullstack/frontend/src/components/reusable/TextAreaField.vue)

A `TextAreaField` egy újrafelhasználható Vue komponens, amely címkézett, többsoros szövegmezőt biztosít. Kinézete megegyezik a `FormField` komponenséval, ezért hosszabb szövegek (pl. megjegyzés, leírás) bekéréséhez az űrlapon belül egységes megjelenéssel használható.

A komponens a címkét, a szövegmezőt, a súgó- és a hibaüzenetet együtt kezeli. A mező értékét a `v-model` segítségével adja vissza a szülő komponensnek.

**Használat:**

```vue
<TextAreaField
    v-model="description"
    label="Leírás"
    :rows="4"
    optional
/>
```

Hibaüzenettel és súgóval:

```vue
<TextAreaField
    v-model="note"
    label="Megjegyzés"
    placeholder="Írd le, milyen hibát tapasztalsz."
    hint="Maximum 500 karakter."
    :error="errors.note"
    @blur="validateNote"
/>
```

**A `v-model` működése:**

A komponens a mező szöveges tartalmát (`string`) adja vissza. Kezdeti alapértelmezett értéke üres szöveg (`''`).

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `label` | `string` | Kötelező. A mező fölött megjelenő címke. |
| `placeholder` | `string` | A mezőben üres állapotban megjelenő helyőrző szöveg. |
| `rows` | `number` | A mező kezdeti magassága sorokban. Alapértelmezett értéke `4`. |
| `error` | `string` | Megjelenítendő hibaüzenet. Megadásakor a mező kerete piros lesz. |
| `hint` | `string` | A mező alatt megjelenő kiegészítő tájékoztató szöveg. |
| `optional` | `boolean` | Bekapcsolásakor a címke mellett az „opcionális” felirat jelenik meg. Alapértelmezett értéke `false`. |
| `disabled` | `boolean` | Letiltja a mezőt. Alapértelmezett értéke `false`. |
| `name` | `string` | A szövegmező `name` attribútuma. |

**Események:**

| Esemény | Leírás |
|---|---|
| `blur` | A mező elveszti a fókuszt. Hasznos például mezőszintű validáció indításához. |

**Akadálymentesség:**

- A címke és a szövegmező egyedi azonosítóval (`useId`) kapcsolódik egymáshoz.
- Hiba esetén a mező `aria-invalid="true"` jelölést kap.
- Az `aria-describedby` a hibaüzenetre mutat; ha nincs hiba, de van `hint`, akkor a súgószövegre.

**Fontos tudnivalók:**

- A validációt nem maga a komponens végzi. A hibaüzenetet a szülőkomponens adja át az `error` paraméteren keresztül (lásd `validators.mjs`).
- A `hint` szöveg csak akkor jelenik meg, ha nincs megadva `error`; hiba esetén a hibaüzenet látható.
- A felhasználó a mező magasságát függőlegesen átméretezheti.
- Az `optional` kizárólag vizuális jelzés, a mező kitöltését nem befolyásolja.
- A `label` kötelező, így a mező mindig elérhető felirattal rendelkezik.

### [SelectField.vue](../fullstack/frontend/src/components/reusable/SelectField.vue)

A `SelectField` címkézett legördülő választómező (`<select>`), amely megjelenésében és hibakezelésében a `FormField` és `TextAreaField` komponensekhez illeszkedik. Többek között a `RepairForm` és a `UserForm` használja.

**Használat:**

```vue
<SelectField
    v-model="role"
    label="Szerepkör"
    :options="[
        { value: 'customer', label: 'Ügyfél' },
        { value: 'worker', label: 'Szerelő' },
        { value: 'admin', label: 'Adminisztrátor' }
    ]"
    :error="errors.role"
    @blur="touched.role = true"
/>
```

**Az `options` elemek felépítése:**

| Mező | Leírás |
|---|---|
| `value` | Az opció értéke (`string` vagy `number`). Ez kerül vissza a `v-model`-be. |
| `label` | A listában megjelenő felirat. |
| `disabled` | Opcionális `boolean`; `true` esetén az adott opció nem választható. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `label` | `string` | Kötelező. A mező fölött megjelenő címke. |
| `options` | `array` | A választható elemek tömbje. Alapértelmezett értéke üres tömb. |
| `placeholder` | `string` | A kezdeti üres opció felirata. Alapértelmezett értéke `Válassz…`. |
| `name` | `string` | A `<select>` elem `name` attribútuma. |
| `error` | `string` | Hibaüzenet; megadásakor a mező piros keretet kap. |
| `hint` | `string` | Kiegészítő szöveg a mező alatt (csak akkor látszik, ha nincs `error`). |
| `optional` | `boolean` | Bekapcsolásakor a címke mellett megjelenik az „opcionális” jelzés, és az üres placeholder opció is visszaválasztható marad. Alapértelmezett értéke `false`. |
| `disabled` | `boolean` | Letiltja a teljes mezőt. Alapértelmezett értéke `false`. |

**Események:**

| Esemény | Leírás |
|---|---|
| `blur` | A mező elveszti a fókuszt. |

**Fontos tudnivalók:**

- Bár a natív `<select>` mindig szöveges értéket ad vissza, a komponens visszakeresi a kiválasztott elemet az `options` tömbben, így numerikus azonosítóknál számként adja vissza a `v-model` értékét (üres választásnál `null`-t).
- Ha az `optional` értéke `false`, az üres placeholder opció le van tiltva, tehát miután a felhasználó választott, nem tudja visszaállítani üresre.
- A címke, súgó és hibaüzenet egyedi `useId` azonosítókkal (`aria-invalid`, `aria-describedby`) kapcsolódik a mezőhöz.

### [PageHeader.vue](../fullstack/frontend/src/components/reusable/PageHeader.vue)

A `PageHeader` a belső oldalak tetején megjelenő egységes fejléc: főcímmel (`<h1>`), opcionális alcímmel és jobb oldali műveleti gombsorral.

**Használat:**

```vue
<PageHeader
    title="Szolgáltatások"
    subtitle="A szervizben elérhető munkák és árak kezelése."
>
    <template #actions>
        <button @click="openCreate">Új szolgáltatás</button>
    </template>
</PageHeader>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `title` | `string` | Kötelező. Az oldal főcíme. |
| `subtitle` | `string` | Opcionális alcím a főcím alatt. |

**Slot:**

Az `actions` slotba helyezhetők az oldalhoz tartozó fő műveleti gombok. Ha nincs megadva, a gombsor konténere sem kerül a DOM-ba.

### [SectionCard.vue](../fullstack/frontend/src/components/reusable/SectionCard.vue)

A `SectionCard` keretezett szekciókártya (`<section>`) fejléccel és opcionális továbbmutató linkkel vagy egyedi fejléc-művelettel. Főként áttekintő oldalakon és dashboardokon használható tartalmi blokkok elválasztására.

**Használat:**

```vue
<SectionCard
    title="Közelgő foglalások"
    link-label="Összes megtekintése"
    link-to="/appointments"
>
    <p>A foglalások listája…</p>
</SectionCard>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `title` | `string` | Kötelező. A kártya fejlécében megjelenő cím (`<h2>`), egyben a `<section>` `aria-label` értéke. |
| `linkLabel` | `string` | A fejléc jobb oldalán megjelenő `RouterLink` szövege. |
| `linkTo` | `string` vagy `object` | A `RouterLink` célútvonala (útvonal szövegként vagy Vue Router location objektumként). |

**Slotok:**

| Slot | Leírás |
|---|---|
| `default` | A kártya fő tartalma. |
| `header-action` | A fejléc jobb oldalán megjelenő egyedi elem. Ha kitöltöd, felülírja a `linkTo` / `linkLabel` alapján generált linket. |

**Fontos tudnivalók:**

- A beépített fejléc-link csak akkor jelenik meg, ha mind a `linkTo`, mind a `linkLabel` meg van adva.

### [AppLogo.vue](../fullstack/frontend/src/components/reusable/AppLogo.vue)

Az `AppLogo` kattintható márkalogó (`RouterLink`), amely egy kiemelt négyzetben megjeleníti az alkalmazás nevének kezdőbetűjét, mellette pedig magát a nevet. A `PublicHeader` és a `PublicFooter` is ezt használja.

**Használat:**

```vue
<AppLogo />
<AppLogo size="sm" to="/" />
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `to` | `string` | A link célútvonala. Alapértelmezett értéke `/`. |
| `size` | `string` | A logó mérete: `md` (alapértelmezett) vagy `sm` (kisebb változat, pl. láblécbe). |

**Fontos tudnivalók:**

- Az alkalmazás nevét a `VITE_APP_NAME` környezeti változóból veszi; ha nincs megadva, az `Autószerviz` felirat jelenik meg.

### [NotificationHost.vue](../fullstack/frontend/src/components/reusable/NotificationHost.vue)

A `NotificationHost` a globális toast értesítések megjelenítő konténere. A `notification.mjs` modulban tárolt `notifs` listát figyeli, és a képernyő jobb alsó sarkában (mobilon alul teljes szélességben) jeleníti meg az aktív üzeneteket.

**Használat:**

```vue
<!-- App.vue -->
<RouterView />
<NotificationHost />
```

A komponens nem fogad propokat és nem bocsát ki eseményeket; az értesítéseket bárhonnan a `toast.success()`, `toast.error()` vagy `toast.info()` függvényekkel lehet kiváltani (lásd `notification.mjs`).

**Fontos tudnivalók:**

- Az alkalmazásban elég egyszer, gyökérszinten (`App.vue`) elhelyezni.
- Az `error` típusú üzenetek `role="alert"`, a `success` és `info` üzenetek `role="status"` attribútumot kapnak.
- Minden értesítés a jobb oldalán lévő `×` gombbal kézzel is bezárható (`dismiss`).

## Szolgáltatás-kezelő komponensek

### [ServiceCard.vue](../fullstack/frontend/src/components/services/ServiceCard.vue)

A `ServiceCard` egy újrafelhasználható Vue komponens, amely egy szolgáltatás adatait kártya formájában jeleníti meg. A kártyán a szolgáltatás neve, leírása, ára és – amennyiben rendelkezésre áll – időtartama látható. Elsősorban a szolgáltatások listázására és kiválasztott állapotának megjelenítésére használható.

**Használat:**

Alapértelmezett megjelenítés:

```vue
<ServiceCard :service="service" />
```

Kiválasztott állapot megjelenítése:

```vue
<ServiceCard :service="service" selected />
```

Tömörebb megjelenítés:

```vue
<ServiceCard :service="service" compact />
```

Műveleti gombok elhelyezése a kártya alján:

```vue
<ServiceCard :service="service">
    <template #actions>
        <button @click="editService(service)">Szerkeszt</button>
        <button @click="deleteService(service.id)">Töröl</button>
    </template>
</ServiceCard>
```

**A `service` objektum felépítése:**

```js
{
    id,
    name,
    description,
    price,
    duration_minutes?
}
```

| Mező | Leírás |
|---|---|
| `id` | A szolgáltatás egyedi azonosítója. |
| `name` | A szolgáltatás neve. |
| `description` | A szolgáltatás rövid leírása. Ha nincs megadva vagy üres, a leírás nem jelenik meg. |
| `price` | A szolgáltatás ára, formázott pénzösszegként megjelenítve. |
| `duration_minutes` | Opcionális időtartam percben. Ha nincs megadva, az időtartam nem jelenik meg. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `service` | `object` | Kötelező szolgáltatásobjektum, amely a kártyán megjelenő adatokat tartalmazza. |
| `selected` | `boolean` | Meghatározza, hogy a kártya kiválasztott állapotban jelenjen-e meg. Alapértelmezett értéke `false`. |
| `compact` | `boolean` | Tömörebb megjelenítést állít be: kisebb belső térközt és rövidebb, legfeljebb két soros leírást használ. Alapértelmezett értéke `false`. |

**Slot:**

A komponens egy névvel ellátott `actions` slotot biztosít. A slot tartalma a kártya alján, elválasztó vonal alatt jelenik meg, ezért például adminisztrációs felületen szerkesztési és törlési gombok helyezhetők el benne.

**Fontos tudnivalók:**

- A `service` paraméter kötelező, a kártya ebből az objektumból jeleníti meg az adatokat.
- A `duration_minutes` mező opcionális; hiányában a kártya nem jelenít meg időtartamot.
- A `selected` paraméter kizárólag a kiválasztott állapot vizuális jelzését szabályozza.
- A `compact` paraméter kisebb helyigényű megjelenítést biztosít, például szolgáltatásválasztó listában.
- Az `actions` slot tartalmának tényleges működését a kártyát használó szülő komponens kezeli.

### [ServiceSelect.vue](../fullstack/frontend/src/components/services/ServiceSelect.vue)

A `ServiceSelect` egy újrafelhasználható Vue komponens, amely szolgáltatások kiválasztását teszi lehetővé kártyák segítségével. Időpontfoglalás során használható, és egyszeres, illetve többszörös kiválasztási módot is támogat. A kiválasztott szolgáltatás vagy szolgáltatások azonosítóit a `v-model` segítségével adja vissza a szülő komponensnek.

Egyszeres módban rádiógombok, többszörös módban jelölőnégyzetek jelennek meg. A vezérlők billentyűzettel is kezelhetők.

**Használat:**

Egy szolgáltatás kiválasztása:

```vue
<ServiceSelect
    v-model="serviceId"
    :services="services"
/>
```

Több szolgáltatás kiválasztása:

```vue
<ServiceSelect
    v-model="serviceIds"
    :services="services"
    multiple
/>
```

Keresőmezővel és kiegészítő szöveggel:

```vue
<ServiceSelect
    v-model="serviceId"
    :services="services"
    searchable
    label="Válassz szolgáltatást"
    hint="Válaszd ki az elvégzendő munkát."
/>
```

**A `services` lista elemeinek felépítése:**

A lista minden eleme a `ServiceCard` által használt szolgáltatásobjektumot tartalmazza:

```js
{
    id,
    name,
    description,
    price,
    duration_minutes?
}
```

| Mező | Leírás |
|---|---|
| `id` | A szolgáltatás egyedi azonosítója; ezt az értéket adja vissza a `v-model`. |
| `name` | A szolgáltatás neve, amely a kártyán és a keresés során is felhasználásra kerül. |
| `description` | A szolgáltatás leírása, amely a keresés során szintén figyelembe vehető. |
| `price` | A szolgáltatás ára, amely többszörös kiválasztásnál az összesítésbe is beleszámít. |
| `duration_minutes` | Opcionális időtartam percben; többszörös kiválasztásnál az összesített időtartam része. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `services` | `array` | A megjeleníthető szolgáltatások listája. Alapértelmezett értéke üres tömb. |
| `multiple` | `boolean` | Bekapcsolásakor több szolgáltatás választható ki jelölőnégyzetekkel. Alapértelmezett értéke `false`. |
| `searchable` | `boolean` | Meghatározza, hogy megjelenjen-e a szolgáltatások szűrésére szolgáló keresőmező. Alapértelmezett értéke `false`. |
| `label` | `string` | A kiválasztó címe. Alapértelmezett értéke `Szolgáltatás`. |
| `hint` | `string` | A cím alatt megjelenő kiegészítő tájékoztató szöveg. |
| `error` | `string` | A kiválasztó alatt megjelenő hibaüzenet. |
| `disabled` | `boolean` | Letiltja a teljes kiválasztót és annak vezérlőit. Alapértelmezett értéke `false`. |
| `name` | `string` | A rádiógombok vagy jelölőnégyzetek csoportjának neve. Ha nincs megadva, a komponens egyedi nevet generál. |

**A `v-model` működése:**

A komponens a kiválasztott szolgáltatások azonosítóit adja vissza, nem a teljes szolgáltatásobjektumokat.

- Egyszeres módban a `v-model` egy szolgáltatás `id` értékét tartalmazza. Kezdeti alapértelmezett értéke `null`.
- Többszörös módban a `v-model` a kiválasztott `id` értékek tömbje. Ha kezdetben nem tömböt kap, a komponens üres tömbre állítja.

**Keresés:**

A `searchable` paraméter bekapcsolásakor a komponens keresőmezőt jelenít meg. A keresés a szolgáltatások nevében és leírásában történik, kis- és nagybetűtől függetlenül. Ha nincs egyező szolgáltatás, a komponens külön üzenetet jelenít meg. Hat vagy több szolgáltatás esetén érdemes bekapcsolni a keresést.

**Többszörös kiválasztás összesítése:**

Ha a `multiple` be van kapcsolva, és legalább egy szolgáltatás ki van választva, a komponens az alján összesítést jelenít meg. Ez tartalmazza a kiválasztott szolgáltatások darabszámát, összesített árát, valamint – ha van megadott időtartam – az összesített időtartamot is.

**Fontos tudnivalók:**

- A komponens a szolgáltatásokat a `ServiceCard` komponens segítségével, tömörített (`compact`) kártyaként jeleníti meg.
- Egyszeres módban rádiógombokkal, többszörös módban jelölőnégyzetekkel működik a kiválasztás.
- A `v-model` mindig azonosítókat tárol, ezért az aktuális szolgáltatás adatai a `services` listából kérhetők le.
- A `hint` szöveg csak akkor jelenik meg, ha nincs megadva `error`; hiba esetén a hibaüzenet látható.
- A `disabled` a teljes mezőcsoportot letiltja.
- Többszörös módban az ár és az időtartam az aktuálisan kiválasztott szolgáltatások alapján kerül összesítésre.

### [ServiceForm.vue](../fullstack/frontend/src/components/services/ServiceForm.vue)

A `ServiceForm` egy adminisztrációs űrlapkomponens, amely új szolgáltatások létrehozására és meglévő szolgáltatások szerkesztésére használható. Az űrlap alatt opcionálisan élő `ServiceCard` előnézetet is megjelenít a megadott adatokból.

**Használat:**

```vue
<ServiceForm
    :service="editingService"
    :loading="saving"
    :error="saveError"
    @submit="saveService"
    @cancel="closeDialog"
/>
```

**Mezők:**

- Megnevezés (`name`, kötelező, legalább 3 karakter)
- Leírás (`description`, opcionális, `TextAreaField`)
- Ár Ft-ban (`price`, kötelező, pozitív egész szám)
- Időtartam percben (`duration_minutes`, opcionális, megadás esetén 15 és 600 közötti egész szám)

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `service` | `object` vagy `null` | Szerkesztéskor a meglévő szolgáltatás objektuma; `null` esetén létrehozás mód aktív. Alapértelmezett értéke `null`. |
| `loading` | `boolean` | Mentés közben letiltja a küldés gombot és `Mentés…` feliratot jelenít meg. Alapértelmezett értéke `false`. |
| `error` | `string` | Az űrlap tetején megjelenő hibaüzenet (`role="alert"`). Alapértelmezett értéke üres szöveg. |
| `preview` | `boolean` | Bekapcsolásakor az űrlap alatt élő, tömörített (`compact`) `ServiceCard` előnézet jelenik meg. Alapértelmezett értéke `true`. |

**Események:**

| Esemény | Adat | Leírás |
|---|---|---|
| `submit` | `{ id, name, description, price, duration_minutes }` | Sikeres validáció után továbbítja a normalizált adatokat. |
| `cancel` | – | A „Mégse” gombra kattintáskor aktiválódik. |

**Kibocsátott adatok:**

```js
{
    id: null,
    name: 'Olajcsere',
    description: 'Motorolaj és olajszűrő cseréje',
    price: 15000,
    duration_minutes: 60
}
```

**Fontos tudnivalók:**

- A validációt a `@utils/validators.mjs` `serviceSchema` sémája végzi; hibás beküldéskor a komponens automatikusan az első érvénytelen mezőre helyezi a fókuszt.
- Létrehozáskor az `id` értéke `null`, az üres opcionális mezők (`description`, `duration_minutes`) értéke szintén `null`, míg a `price` és `duration_minutes` numerikus (`Number`) értékként kerül átadásra.
- A kezdeti mezőértékek a komponens létrejöttekor töltődnek be a `service` propból; másik szolgáltatás szerkesztésekor használd `FormDialog`-on belül vagy adj meg egyedi `:key` attribútumot.

## Gépjármű-kezelő komponensek

### [VehicleSelect.vue](../fullstack/frontend/src/components/vehicles/VehicleSelect.vue)

A `VehicleSelect` egy újrafelhasználható Vue komponens, amely gépjárművek kiválasztására szolgál, például időpontfoglalás során. A rendelkezésre álló gépjárműveket rádiógombos kártyák formájában jeleníti meg, amelyek egérrel és billentyűzettel (nyilakkal) egyaránt kezelhetők.

A kiválasztott gépjármű azonosítóját a `v-model` segítségével adja vissza a szülő komponensnek.

**Használat:**

```vue
<VehicleSelect
    v-model="vehicleId"
    :vehicles="vehicles"
    :error="error"
    @add="openAddForm"
/>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `vehicles` | `array` | A megjeleníthető gépjárművek listája. |
| `label` | `string` | A komponens címkéje. |
| `hint` | `string` | A kiválasztáshoz kapcsolódó kiegészítő információ. |
| `error` | `string` | Megjelenítendő hibaüzenet. |
| `disabled` | `boolean` | Meghatározza, hogy a komponens használható-e. |
| `name` | `string` | A rádiógombok neve. |
| `addable` | `boolean` | Meghatározza, hogy megjelenjen-e az „Új gépjármű” gomb. |

**A `v-model` működése:**

A komponens kétirányú adatkapcsolatot biztosít a szülő komponenssel:

- A kiválasztott gépjármű `id` értékét adja vissza.
- Ha nincs kiválasztott gépjármű, az érték `null`.

**Események:**

| Esemény | Leírás |
|---|---|
| `add` | Új gépjármű hozzáadásának kezdeményezése. |

**Fontos tudnivalók:**

- A komponens a kiválasztást rádiógombos kártyák segítségével valósítja meg.
- A kiválasztás billentyűzettel, a nyílbillentyűk használatával is kezelhető.
- A `v-model` nem a teljes gépjármű objektumot, hanem annak azonosítóját tárolja.
- Az új gépjármű hozzáadásához tartozó tényleges műveletet a szülő komponensnek kell kezelnie az `@add` eseményen keresztül.

### [VehicleList.vue](../fullstack/frontend/src/components/vehicles/VehicleList.vue)

A `VehicleList` egy újrafelhasználható Vue komponens, amely a felhasználó gépjárműveinek listázására szolgál. Kétféle megjelenítési módot támogat: görgethető listát és lapozható oldalakat.

A komponens igény szerint kiválasztási, szerkesztési és törlési lehetőségeket is biztosít.

**Használat:**

Görgethető lista:

```vue
<VehicleList
    :vehicles="vehicles"
    mode="scroll"
    height="22rem"
    @select="handleSelect"
/>
```

Lapozható lista:

```vue
<VehicleList
    :vehicles="vehicles"
    mode="pages"
    :page-size="2"
/>
```

**Megjelenítési módok:**

| Mód | Leírás |
|---|---|
| `scroll` | Fix magasságú lista, amelynek tartalma belső görgetéssel tekinthető meg. A magasságot a `height` paraméter határozza meg. |
| `pages` | Lapozható lista, amely egyszerre meghatározott számú gépjárművet jelenít meg. A lapméretet a `pageSize` paraméter határozza meg. |

A `pageSize` alapértelmezett értéke `2`.

**A gépjármű objektum felépítése:**

```js
{
    id,
    plate,
    make,
    model,
    year,
    note?
}
```

| Mező | Leírás |
|---|---|
| `id` | A gépjármű egyedi azonosítója. |
| `plate` | A gépjármű rendszáma. |
| `make` | A gépjármű gyártója. |
| `model` | A gépjármű modellje. |
| `year` | A gépjármű gyártási éve. |
| `note` | Opcionális megjegyzés. |

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `vehicles` | `array` | A megjelenítendő gépjárművek listája. |
| `mode` | `string` | A megjelenítési mód (`scroll` vagy `pages`). |
| `pageSize` | `number` | Egy oldalon megjelenített gépjárművek száma. Alapértelmezés: `2`. |
| `height` | `string` | A görgethető lista magassága. |
| `selectedId` | `number` vagy `string` | A kiválasztott gépjármű azonosítója. |
| `title` | `string` | A lista címe. |
| `emptyText` | `string` | A lista üres állapotában megjelenő szöveg. |
| `selectable` | `boolean` | Meghatározza, hogy megjelenjen-e a kiválasztási lehetőség. |
| `editable` | `boolean` | Meghatározza, hogy megjelenjen-e a szerkesztési lehetőség. |
| `removable` | `boolean` | Meghatározza, hogy megjelenjen-e a törlési lehetőség. |

**Események:**

A komponens három eseményt bocsáthat ki:

| Esemény | Leírás |
|---|---|
| `select` | Gépjármű kiválasztása. A teljes gépjármű objektumot adja át. |
| `edit` | Gépjármű szerkesztésének kezdeményezése. A teljes gépjármű objektumot adja át. |
| `remove` | Gépjármű törlésének kezdeményezése. A teljes gépjármű objektumot adja át. |

**Fontos tudnivalók:**

- A `mode` paraméter határozza meg a lista megjelenítési módját.
- `scroll` módban a lista magasságát a `height` paraméter szabályozza.
- `pages` módban a `pageSize` határozza meg az egy oldalon megjelenő elemek számát.
- A `selectable`, `editable` és `removable` paraméterekkel külön-külön szabályozható a megfelelő műveleti lehetőségek megjelenítése.
- A kiválasztás, szerkesztés és törlés tényleges végrehajtását a szülő komponensnek kell kezelnie az eseményeken keresztül.

### [VehicleForm.vue](../fullstack/frontend/src/components/vehicles/VehicleForm.vue)

A `VehicleForm` egy újrafelhasználható űrlapkomponens, amely új gépjármű felvitelére és meglévő gépjármű adatainak szerkesztésére szolgál. Általában `FormDialog` komponensen belül használatos.

**Használat:**

```vue
<VehicleForm
    :vehicle="editingVehicle"
    :loading="saving"
    :error="saveError"
    @submit="saveVehicle"
    @cancel="closeDialog"
/>
```

**Mezők:**

- Rendszám (`plate`, kötelező)
- Gyártó (`make`, kötelező)
- Típus (`model`, kötelező)
- Évjárat (`year`, opcionális, 1950 és a jövő év közötti egész szám)
- Megjegyzés (`note`, opcionális)

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `vehicle` | `object` vagy `null` | Szerkesztéskor a meglévő gépjármű objektuma; `null` esetén új gépjármű hozzáadása mód aktív. Alapértelmezett értéke `null`. |
| `loading` | `boolean` | Mentés közben letiltja a küldés gombot (`Mentés…`). Alapértelmezett értéke `false`. |
| `error` | `string` | Az űrlap tetején megjelenő hibaüzenet (`role="alert"`). Alapértelmezett értéke üres szöveg. |

**Események:**

| Esemény | Adat | Leírás |
|---|---|---|
| `submit` | `{ id, plate, make, model, year, note }` | Sikeres validáció után továbbítja a normalizált gépjármű-adatokat. |
| `cancel` | – | A „Mégse” gombra kattintáskor aktiválódik. |

**Kibocsátott adatok:**

```js
{
    id: null,
    plate: 'ABC-123',
    make: 'Toyota',
    model: 'Corolla',
    year: 2018,
    note: null
}
```

**Fontos tudnivalók:**

- A validációt a `@utils/validators.mjs` `vehicleSchema` sémája végzi; hibás küldéskor az első érvénytelen mező kap fókuszt.
- Beküldéskor a rendszám automatikusan nagybetűssé alakul, és a szóközök kötőjellel (`-`) helyettesítődnek (pl. `abc 123` → `ABC-123`).
- Az üres `year` és `note` mezők `null` értékként, a kitöltött `year` pedig `Number` típusként kerül átadásra.
- A komponens a `vehicle` prop értékeit létrejöttekor olvassa be; másik jármű szerkesztésekor használd `FormDialog`-ban vagy egyedi `:key` attribútummal.

## Foglalási komponensek

### [BookingSummary.vue](../fullstack/frontend/src/components/booking/BookingSummary.vue)

A `BookingSummary` egy újrafelhasználható Vue komponens, amely a foglalás legfontosabb adatainak összegzésére szolgál. Megjeleníti a kiválasztott gépjárművet, a foglaláshoz tartozó szolgáltatásokat, az időpontot és a végösszeget.

A komponens használható foglalás közben oldalsó összesítőként, valamint a foglalás véglegesítése előtt megerősítő nézetként is. Igény esetén az egyes részek módosítására is lehetőséget biztosít.

**Használat:**

```vue
<BookingSummary
    :vehicle="vehicle"
    :services="chosenServices"
    :date-time="slot"
    editable
    @edit="goToStep"
>
    <template #actions>
        <button>Foglalás elküldése</button>
    </template>
</BookingSummary>
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `vehicle` | `object` vagy `null` | A kiválasztott gépjármű adatai. Tartalmazza a rendszámot, gyártót, modellt és opcionálisan a gyártási évet. |
| `services` | `array` | A kiválasztott szolgáltatások listája. A szolgáltatások azonosítót, nevet, árat és opcionálisan időtartamot tartalmaznak. |
| `dateTime` | `string` | A kiválasztott időpont `YYYY-MM-DDTHH:mm` formátumban, vagy üres szöveg, ha nincs kiválasztva. |
| `note` | `string` | Az ügyfél opcionális megjegyzése a foglaláshoz. |
| `editable` | `boolean` | Meghatározza, hogy az egyes összegzési részeknél megjelenjenek-e a módosítási lehetőségek. |
| `title` | `string` | Az összesítő címe. |

**A gépjármű objektum felépítése:**

```js
{
    plate,
    make,
    model,
    year?
}
```

**A szolgáltatás objektum felépítése:**

```js
{
    id,
    name,
    price,
    duration_minutes?
}
```

**Események:**

A komponens egy `edit` eseményt bocsát ki, amely jelzi, hogy a felhasználó melyik foglalási részt szeretné módosítani.

| Esemény | Leírás |
|---|---|
| `edit` | A módosítandó foglalási rész azonosítóját adja át. Lehetséges értékek: `vehicle`, `services`, `slot`. |

Az esemény segítségével a szülő komponens navigálhat a foglalás megfelelő lépésére.

**Slot: actions:**

A komponens `actions` slotja lehetőséget biztosít további műveleti elemek elhelyezésére az összesítő alján. Például a foglalás elküldésére szolgáló gomb is ezen keresztül adható meg.

```vue
<BookingSummary
    :vehicle="vehicle"
    :services="chosenServices"
    :date-time="slot"
>
    <template #actions>
        <button>Foglalás elküldése</button>
    </template>
</BookingSummary>
```

**Működés:**

- Megjeleníti a kiválasztott gépjármű adatait.
- Felsorolja a kiválasztott szolgáltatásokat.
- Megjeleníti a kiválasztott időpontot.
- Összegzi a szolgáltatások árait, és megjeleníti a végösszeget.
- Megjeleníti az ügyfél által megadott megjegyzést, amennyiben rendelkezésre áll.
- `editable` használatakor módosítási lehetőségeket biztosít az egyes foglalási részekhez.
- Az `edit` eseményen keresztül jelzi a szülő komponensnek, hogy melyik részt szeretné a felhasználó módosítani.
- Az `actions` sloton keresztül további gombok vagy műveleti elemek helyezhetők el az összesítő alján.

**Fontos tudnivalók:**

- A `vehicle` paraméter `null` értékű is lehet, ha még nincs kiválasztott gépjármű.
- A `services` paraméter a kiválasztott szolgáltatásokat tartalmazza, ezek árai alapján kerül meghatározásra a végösszeg.
- A `dateTime` paraméter üres szöveg is lehet, ha még nem történt időpontválasztás.
- Az `editable` paraméterrel szabályozható a foglalás egyes részeinek módosíthatósága.
- Az `edit` esemény nem hajtja végre önállóan a módosítást vagy a navigációt, hanem a szülő komponensnek adja át a megfelelő részt.
- Az `actions` slot opcionális, így a komponens további műveleti elemek nélkül is használható.

### [AppointmentSlotPicker.vue](../fullstack/frontend/src/components/booking/AppointmentSlotPicker.vue)

Az `AppointmentSlotPicker` egy újrafelhasználható Vue komponens, amely dátum- és időpontválasztást biztosít időpontfoglalás során. Egy naptárat és a kiválasztott naphoz tartozó elérhető idősávokat jeleníti meg.

A komponens figyelembe veszi a nyitvatartási napokat és időszakokat, a zárva tartó napokat, valamint a már lefoglalt időpontokat.

**Használat:**

```vue
<AppointmentSlotPicker
    v-model="slot"
    :booked="['2026-11-16T09:00']"
/>
```

**A `v-model` működése:**

A kiválasztott időpontot szöveges formában adja vissza:

`YYYY-MM-DDTHH:mm`

Például:

```js
"2026-11-16T09:30"
```

Ha még nincs kiválasztott időpont, az érték üres szöveg (`''`).

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `booked` | `array` | A már lefoglalt idősávok tömbje. Formátum: `YYYY-MM-DDTHH:mm`. |
| `closedDates` | `array` | A zárva tartó napok tömbje, például ünnepnapok. Formátum: `YYYY-MM-DD`. |
| `openDays` | `array` | A nyitvatartási napokat meghatározó tömb. A hét napjai `0` (hétfő) és `6` (vasárnap) között adhatók meg. Alapértelmezés: hétfőtől péntekig. |
| `open` | `string` | A napi nyitvatartás kezdete (`HH:mm`). Alapértelmezés: `08:00`. |
| `close` | `string` | A napi nyitvatartás vége (`HH:mm`). Alapértelmezés: `17:00`. |
| `slotMinutes` | `number` | Egy idősáv hossza percben. Alapértelmezés: `30`. |
| `breakStart` | `string` | Az ebédszünet kezdete (`HH:mm`). |
| `breakEnd` | `string` | Az ebédszünet vége (`HH:mm`). |
| `maxDate` | `string` | A legkésőbbi foglalható dátum (`YYYY-MM-DD`). Alapértelmezés: nincs korlátozás. |
| `label` | `string` | A komponens címkéje. |
| `hint` | `string` | A dátum- és időpontválasztáshoz kapcsolódó kiegészítő információ. |
| `error` | `string` | Megjelenítendő hibaüzenet. |
| `disabled` | `boolean` | Meghatározza, hogy a komponens használható-e. |

**A dátum- és időpontválasztás működése:**

A komponens a megadott nyitvatartási feltételek alapján határozza meg, hogy mely dátumok és idősávok választhatók.

- Csak a `openDays` paraméterben meghatározott munkanapok választhatók.
- A `closedDates` paraméterben megadott napok nem választhatók.
- A múltbeli dátumok és időpontok le vannak tiltva.
- A `booked` tömbben szereplő idősávok nem választhatók.
- A nyitvatartási időn kívüli időpontok nem érhetők el.
- A `breakStart` és `breakEnd` paraméterekkel meghatározott ebédszünet idejére nem lehet időpontot foglalni.
- A `maxDate` paraméterrel korlátozható a legkésőbbi foglalható dátum.

**Fontos tudnivalók:**

- A `booked` tömb elemeinek `YYYY-MM-DDTHH:mm` formátumú időpontokat kell tartalmazniuk.
- A `closedDates` tömb elemeinek `YYYY-MM-DD` formátumú dátumokat kell tartalmazniuk.
- A hét napjainak számozása `0` értéktől (hétfő) `6` értékig (vasárnap) történik.
- Az idősávok hosszát a `slotMinutes` paraméter határozza meg.
- A nyitvatartás és az ebédszünet időtartama a megfelelő paraméterekkel módosítható.
- A `maxDate` elhagyásával nem kerül meghatározásra külön legkésőbbi foglalási dátum.
- A komponens a kiválasztott időpontot a `v-model` segítségével továbbítja a szülő komponensnek.

## Javítás-kezelő komponensek

### [CurrentRepair.vue](../fullstack/frontend/src/components/repairs/CurrentRepair.vue)

A `CurrentRepair` egy újrafelhasználható Vue komponens, amely egy foglaláshoz tartozó aktuális javítás állapotának és legfontosabb adatainak összefoglaló megjelenítésére szolgál.

A komponens egyetlen foglaláshoz kapcsolódóan jeleníti meg a gépjármű adatait, az igénybe vett szolgáltatásokat, a javítás aktuális állapotát, valamint a javításhoz kapcsolódó eseményeket és frissítéseket.

**Használat:**

```vue
<CurrentRepair :appointment="appointment" />
```

Műveleti gombok elhelyezése a kártya alján:

```vue
<CurrentRepair :appointment="appointment">
    <template #actions>
        <button @click="cancelAppointment(appointment.id)">
            Lemondás
        </button>
    </template>
</CurrentRepair>
```

**A `appointment` objektum felépítése:**

```js
{
    id,
    status,
    date,
    vehicle: {
        plate,
        make,
        model,
        year?
    },
    services: [
        { name }
    ],
    worker?,
    note?,
    estimatedDone?,
    updates?: [
        {
            at,
            text
        }
    ]
}
```

| Mező | Leírás |
|---|---|
| `id` | A foglalás egyedi azonosítója. |
| `status` | A javítás aktuális állapota. |
| `date` | A foglaláshoz tartozó dátum. |
| `vehicle` | A javításhoz tartozó gépjármű adatai. |
| `vehicle.plate` | A gépjármű rendszáma. |
| `vehicle.make` | A gépjármű gyártója. |
| `vehicle.model` | A gépjármű modellje. |
| `vehicle.year` | Opcionális gyártási év. |
| `services` | A foglaláshoz tartozó szolgáltatások listája. |
| `services[].name` | Az adott szolgáltatás neve. |
| `worker` | Opcionális, a javításért felelős munkatárs neve. |
| `note` | Opcionális megjegyzés a javításhoz. |
| `estimatedDone` | Opcionális, a javítás várható befejezési dátuma (`YYYY-MM-DD`). |
| `updates` | Opcionális eseménylista, amely a javítás során történt változásokat tartalmazza. |
| `updates[].at` | Az esemény időpontja (`YYYY-MM-DDTHH:mm`). |
| `updates[].text` | Az eseményhez tartozó leírás. |

**A `status` mező lehetséges értékei:**

| Érték | Jelentés |
|---|---|
| `pending` | Függőben lévő foglalás. |
| `approved` | Jóváhagyott foglalás. |
| `progress` | Folyamatban lévő javítás. |
| `done` | Befejezett javítás. |
| `rejected` | Elutasított foglalás. |

Az állapotokhoz tartozó megnevezések és egyéb megjelenítési beállítások az `@utils/statuses.mjs` fájlban találhatók.

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `appointment` | `object` | A megjelenítendő foglalás és a hozzá tartozó javítás adatai. |
| `title` | `string` | A kártya címe. |

**Slot:**

A komponens egy névvel ellátott `actions` slotot biztosít. A slot tartalma a kártya alján jelenik meg, így például lemondási vagy egyéb műveleti gombok helyezhetők el benne.

A slot tartalmának tényleges működését a komponenst használó szülő komponens kezeli.

**Fontos tudnivalók:**

- Az `appointment` objektum tartalmazza a javítás megjelenítéséhez szükséges adatokat.
- A `vehicle` objektum a javításhoz tartozó gépjármű legfontosabb adatait tartalmazza.
- A `services` tömb a foglaláshoz kapcsolódó szolgáltatásokat sorolja fel.
- A `status` mező értékének az `@utils/statuses.mjs` fájlban meghatározott állapotok egyikének kell lennie.
- A `worker`, `note`, `estimatedDone` és `updates` mezők opcionálisak.
- Az eseménylista időpontjai `YYYY-MM-DDTHH:mm` formátumú szövegként adhatók meg.
- Az `actions` slot lehetővé teszi, hogy a komponens különböző oldalakon eltérő műveleti gombokkal legyen kiegészíthető.
- A komponens a megjelenítésért felel, a foglaláshoz kapcsolódó tényleges műveleteket a szülő komponensnek kell kezelnie.

### [RepairForm.vue](../fullstack/frontend/src/components/repairs/RepairForm.vue)

A `RepairForm` az adminisztrációs felületen használt űrlapkomponens, amely új javítási munka létrehozására és dolgozóhoz rendelésére, illetve meglévő javítás szerkesztésére szolgál.

**Használat:**

```vue
<RepairForm
    :repair="editingRepair"
    :appointments="appointmentList"
    :employees="employeeList"
    :loading="saving"
    :error="saveError"
    @submit="saveRepair"
    @cancel="closeDialog"
/>
```

**A listák elemeinek felépítése:**

`appointments` tömb egy eleme:

```js
{ id: 12, label: '#1012 – ABC-123 (Nov. 16. 09:00)' }
```

`employees` tömb egy eleme:

```js
{ id: 4, name: 'Kovács László', specialization: 'Futómű és fék' }
```

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `repair` | `object` vagy `null` | Szerkesztéskor a meglévő javítás objektuma (`{ id, appointmentId, employeeId, description, status }`); `null` esetén létrehozás mód aktív. Alapértelmezett értéke `null`. |
| `appointments` | `array` | A választható foglalások listája (`{ id, label }`). Alapértelmezett értéke üres tömb. |
| `employees` | `array` | A választható dolgozók listája (`{ id, name, specialization? }`). Alapértelmezett értéke üres tömb. |
| `loading` | `boolean` | Mentés közben letiltja a küldés gombot (`Mentés…`). Alapértelmezett értéke `false`. |
| `error` | `string` | Az űrlap tetején megjelenő hibaüzenet (`role="alert"`). Alapértelmezett értéke üres szöveg. |

**Események:**

| Esemény | Adat | Leírás |
|---|---|---|
| `submit` | `{ id, appointmentId, employeeId, description, status }` | Sikeres validáció után továbbítja a javítás adatait. |
| `cancel` | – | A „Mégse” gombra kattintáskor aktiválódik. |

**Működés:**

- Létrehozás módban a foglalás, a felelős dolgozó és a feladatok leírása (`TextAreaField`) adható meg; az alapértelmezett állapot `pending`.
- Szerkesztés módban (`repair` megadva) a foglalás választómező le van tiltva, és megjelenik az `Állapot` (`SelectField`) mező is, amelynek opcióit a `@utils/statuses.mjs` `statusCodes` objektuma biztosítja.
- A dolgozók listájában a `specialization` mező megadása esetén a felirat `Név – Szakterület` formában jelenik meg.

**Fontos tudnivalók:**

- A validációt a `@utils/validators.mjs` `repairSchema` sémája végzi (`appointmentId` és `employeeId` kötelező, a `description` legalább 5 karakter).
- Hibás beküldéskor a fókusz automatikusan az első hibás mezőre ugrik.
- A mezők kezdeti értékei a komponens létrejöttekor töltődnek be a `repair` propból; másik javítás szerkesztésekor használd `FormDialog`-ban vagy egyedi `:key` attribútummal.

## Dolgozói javításkezelő komponensek

### [WorkerRepairPanel.vue](../fullstack/frontend/src/components/repairs/WorkerRepairPanel.vue)

A dolgozó nézetét biztosítja egy adott javításhoz. Megjeleníti ugyanazt az állapotkártyát, mint az ügyféloldali `CurrentRepair` komponens, alatta pedig a dolgozó számára elérhető vezérlőket.

A dolgozó előre léptetheti a javítás állapotát, illetve új eseményeket rögzíthet a javítás történetéhez.

**Használat:**

```vue
<WorkerRepairPanel
    :repair="repair"
    @status-change="onStatus"
    @add-update="onUpdate"
/>
```

**Javítás objektum felépítése:**

A `repair` objektum a `CurrentRepair` komponens `appointment` paraméterével megegyező struktúrát használja, az alábbi opcionális mezőkkel kiegészítve:

| Mező | Típus | Leírás |
|---|---|---|
| `customer` | `string` | Az ügyfél neve. |
| `phone` | `string` | Az ügyfél telefonszáma. |

**Paraméterek (Props):**

| Paraméter | Típus | Leírás |
|---|---|---|
| `repair` | `object` | A javítás adatai. |
| `busy` | `boolean` | Mentés közben letiltja a vezérlőket. |
| `error` | `string` | A mentés során fellépő hibaüzenet. |

**Események (Emits):**

| Esemény | Adat | Leírás |
|---|---|---|
| `status-change` | `{ id, status }` | A javítás állapotának módosítását jelzi. |
| `add-update` | `{ id, text }` | Új esemény hozzáadását jelzi a javításhoz. |

**Elérhető állapotlépések:**

A dolgozó kizárólag előre léptetheti a javítás állapotát:

| Jelenlegi állapot | Következő állapot | Megjelenített művelet |
|---|---|---|
| `approved` | `progress` | Munka megkezdése |
| `progress` | `done` | Késznek jelölöm |

A `pending` és `rejected` állapotú javítások csak megtekinthetők. Ezek jóváhagyása az adminisztrátor feladata.

**Fontos tudnivalók:**

- A komponens a `CurrentRepair` komponenssel azonos javítási adatstruktúrát használja.
- A `customer` és `phone` mezők opcionálisak.
- A dolgozó nem módosíthatja tetszőlegesen a javítás állapotát, kizárólag a meghatározott lépések szerint haladhat előre.
- A `busy` paraméter mentés közben letiltja a vezérlőket.
- A `status-change` és `add-update` események továbbítják a módosítási igényeket a szülőkomponens felé.

## Navigációs és layout komponensek

### [navigation.mjs](../fullstack/frontend/src/utils/navigation.mjs)

A `navigation.mjs` egy központi konfigurációs fájl, amely a felhasználói szerepkörökhöz tartozó navigációs menüpontokat és azok megjelenítéséhez szükséges adatokat tárolja. Emellett a szerepkörök azonosítóit és azok felhasználóbarát magyar megnevezéseit is exportálja.

A fájl három fő értéket exportál:

- `ROLES`: a támogatott szerepkörök azonosítóit tartalmazó tömb (`customer`, `admin`, `worker`).
- `roleLabels`: a szerepkörök azonosítójához tartozó megjelenítendő megnevezéseket tartalmazó objektum.
- `navigation`: szerepkörönként csoportosítva tartalmazza a navigációs menüpontokat.

**A `navigation` objektum felépítése:**

```js
export const navigation = {
  customer: [
    { label: `Áttekintő`, to: `/`, icon: LayoutDashboard },
    { label: `Gépjárműveim`, to: `/vehicles`, icon: Car }
  ],
  admin: [
    { label: `Dashboard`, to: `/admin`, icon: LayoutDashboard }
  ],
  worker: [
    { label: `Munkáim`, to: `/worker/jobs`, icon: ListChecks }
  ]
}
```

**Egy navigációs elem paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `label` | `string` | A menüpont mellett megjelenő szöveg. |
| `to` | `string` | A menüponthoz tartozó útvonal, amelyre kattintáskor navigál az alkalmazás. |
| `icon` | komponens | A menüpont mellett megjelenő, `@lucide/vue` csomagból származó ikonkomponens. |

**Fontos tudnivalók:**

- A navigációs menüpontokat szerepkör szerint kell megadni. A `customer`, `admin` és `worker` kulcsok határozzák meg, hogy melyik felhasználó milyen menüpontokat lát.
- A `roleLabels` objektum a szerepkör rövid, felületen megjelenő magyar nevét biztosítja.
- Új menüpont hozzáadásakor a megfelelő szerepkör tömbjét kell bővíteni.
- A menüpontok útvonalait és ikonjait ez a fájl központilag kezeli, így a navigációs felület komponenseinek nem kell külön definiálniuk ezeket az adatokat.

### [SidebarContent.vue](../fullstack/frontend/src/components/layout/SidebarContent.vue)

A `SidebarContent` a navigációs oldalsáv tartalmát megjelenítő Vue komponens. Megjeleníti az alkalmazás nevét és kezdőbetűjét, az aktuális felhasználói szerepkör megnevezését, a szerepkörhöz tartozó navigációs menüpontokat, valamint a felhasználó nevét és a kijelentkezési lehetőséget.

A navigációs elemeket a `navigation.mjs` fájlból tölti be, ezért a megjelenített menüpontok automatikusan az átadott szerepkörhöz igazodnak.

**Használat:**

```vue
<SidebarContent
  :role="role"
  :user-name="userName"
  @navigate="handleNavigate"
  @logout="handleLogout"
/>
```

**A komponens paraméterei:**

| Paraméter | Típus | Alapértelmezett érték | Leírás |
|---|---|---|---|
| `role` | `string` | `customer` | Meghatározza, hogy melyik szerepkör navigációs menüpontjai jelenjenek meg. A megengedett értékeket a `navigation` objektum kulcsai adják. |
| `userName` | `string` | üres szöveg | A navigációs sáv alján megjelenő felhasználónév. |

**Eseménykezelés:**

A komponens két eseményt bocsát ki:

| Esemény | Mikor aktiválódik? | Leírás |
|---|---|---|
| `navigate` | Az alkalmazás nevére vagy egy navigációs menüpontra kattintáskor. | Jelzi a szülő komponensnek, hogy navigáció történt. |
| `logout` | A „Kijelentkezés” gombra kattintáskor. | Jelzi a szülő komponensnek, hogy a felhasználó ki szeretne jelentkezni. |

**Működés:**

- A `links` számított érték az átadott `role` alapján választja ki a `navigation` objektum megfelelő menüpontjait.
- A menüpontok `RouterLink` elemekkel jelennek meg. Az aktuális útvonalhoz tartozó elem eltérő megjelenítést kap.
- Az ikonokat a navigációs konfigurációban megadott komponensek biztosítják.
- Az alkalmazás neve a `VITE_APP_NAME` környezeti változóból származik. A megjelenített kezdőbetűt a komponens ebből számítja ki.
- A komponens a navigációs eseményt továbbítja, de a tényleges kijelentkeztetési műveletet a szülő komponensnek kell kezelnie.

**Fontos tudnivalók:**

- A `role` értékének a `navigation.mjs` fájlban definiált szerepkörök egyikének kell lennie.
- A `userName` elhagyható, ilyenkor a felhasználónév helye üres marad.
- A komponens nem kezeli önállóan a kijelentkezést; ehhez a szülő komponensnek kell megadnia az `@logout` eseménykezelőt.
- A `navigate` esemény mobilnézetben az oldalsáv bezárására is felhasználható.

### [BaseSidebar.vue](../fullstack/frontend/src/components/layout/BaseSidebar.vue)

A `BaseSidebar` a navigációs oldalsáv külső, reszponzív keretét biztosító Vue komponens. Mobilnézetben felső fejlécet és abból megnyitható, bal oldalról behúzható menüt jelenít meg, nagyobb képernyőn pedig fix szélességű, bal oldali oldalsávként működik.

A menü tényleges tartalmának megjelenítését a `SidebarContent` komponens végzi, így a navigációs tartalom mobil- és asztali nézetben is ugyanazt a komponenst használja.

**Használat:**

```vue
<BaseSidebar
  :role="role"
  :user-name="userName"
  @logout="handleLogout"
/>
```

**A komponens paraméterei:**

| Paraméter | Típus | Alapértelmezett érték | Leírás |
|---|---|---|---|
| `role` | `string` | `customer` | Továbbadja a `SidebarContent` komponensnek az aktuális felhasználói szerepkört. |
| `userName` | `string` | üres szöveg | Továbbadja a `SidebarContent` komponensnek a megjelenítendő felhasználónevet. |

**Eseménykezelés:**

A komponens egy `logout` eseményt bocsát ki. A `SidebarContent` által kibocsátott kijelentkezési eseményt továbbítja a saját szülő komponense felé.

```vue
<BaseSidebar
  :role="role"
  :user-name="userName"
  @logout="handleLogout"
/>
```

**Működés:**

- Mobilnézetben a fejlécben található menügomb nyitja meg a `Sheet` felületet.
- A mobilmenü nyitott állapotát a `mobileOpen` reaktív változó kezeli.
- A mobilmenüben a navigáció után a `SidebarContent` által kibocsátott `navigate` esemény bezárja a menüt.
- Asztali nézetben a komponens egy bal oldali, teljes képernyőmagasságú oldalsávot jelenít meg.
- Mindkét nézet a `SidebarContent` komponenst használja, és ugyanazokat a `role` és `userName` adatokat kapja.
- A fejlécben megjelenő alkalmazásnév a `VITE_APP_NAME` környezeti változóból származik.

**Fontos tudnivalók:**

- A mobil- és asztali nézet megjelenítését a Tailwind CSS reszponzív osztályai szabályozzák.
- A mobilmenü a `Sheet` komponensre épül.
- A `role` és a `userName` paramétereket a komponens továbbadja a belső `SidebarContent` komponensnek.
- A kijelentkezési logikát nem a `BaseSidebar` hajtja végre; a műveletet a szülő komponensnek kell kezelnie az `@logout` eseményen keresztül.

### [BaseLayout.vue](../fullstack/frontend/src/layouts/BaseLayout.vue)

A `BaseLayout` az alkalmazás oldalainak közös elrendezését biztosító Vue komponens. Egységes szerkezetbe rendezi a navigációs oldalsávot és az oldal aktuális tartalmát. A navigáció megjelenítéséhez a `BaseSidebar` komponenst használja, az oldalanként eltérő tartalmat pedig a Vue `slot` mechanizmusán keresztül fogadja.

**Használat:**

```vue
<BaseLayout
  :role="role"
  :user-name="userName"
  @logout="handleLogout"
>
  <RouterView />
</BaseLayout>
```

**A komponens paraméterei:**

| Paraméter | Típus | Alapértelmezett érték | Leírás |
|---|---|---|---|
| `role` | `string` | `customer` | Meghatározza az oldalsávban megjelenő navigációs menüpontokhoz tartozó felhasználói szerepkört. |
| `userName` | `string` | `Kiss Péter` | Az oldalsávban megjelenő felhasználónév. |

**Eseménykezelés:**

A komponens egy `logout` eseményt bocsát ki. A `BaseSidebar` által továbbított kijelentkezési eseményt a `BaseLayout` továbbadja a saját szülő komponensének.

**A tartalom elhelyezése:**

A `BaseLayout` a Vue `slot` elemével jeleníti meg a használatakor közrefogott tartalmat. Így az egyes oldalaknak nem kell külön megvalósítaniuk az oldalsávot és az alapvető oldalelrendezést.

```vue
<BaseLayout :role="role" :user-name="userName" @logout="handleLogout">
  <h1>Oldal címe</h1>
  <p>Az oldal saját tartalma.</p>
</BaseLayout>
```

**Működés:**

- A külső konténer legalább a teljes képernyőmagasságot kitölti.
- Kisebb képernyőn az elrendezés oszlopos, nagyobb képernyőn (`lg` törésponttól) soros: az oldalsáv balra, az oldal tartalma mellette jelenik meg.
- A `BaseSidebar` a `role` és a `userName` értékeket kapja meg, a kijelentkezési eseményt pedig továbbítja.
- A `main` elemben jelenik meg az aktuális oldal sloton keresztül átadott tartalma.

**Fontos tudnivalók:**

- A `BaseLayout` az oldalak közös keretét biztosítja, nem tartalmazza az egyes oldalak konkrét tartalmát.
- A `role` és a `userName` paraméterekkel szabályozható az oldalsáv tartalma.
- A kijelentkezés tényleges végrehajtását a `BaseLayout` szülő komponensének kell megvalósítania.
- Az oldalak saját tartalmát a komponens nyitó és záró tagje közé kell elhelyezni.

## Autentikációs komponensek

### [AuthLayout.vue](../fullstack/frontend/src/layouts/AuthLayout.vue)

Az autentikációs oldalak (bejelentkezés és regisztráció) közös, kétoszlopos elrendezését biztosítja.

- **Bal oldali panel:** Márkaelemeket és a weboldal arculatát jeleníti meg.
- **Jobb oldali panel:** A tényleges autentikációs tartalmat jeleníti meg a `slot` segítségével.
- **Reszponzivitás:** 1280 px alatti képernyőszélességnél a bal oldali márkapanel eltűnik, és a logó a kártya fölött jelenik meg.
- **Téma:** A jobb felső sarokban található gombbal váltható a világos és sötét megjelenés.

### [AuthCard.vue](../fullstack/frontend/src/components/auth/AuthCard.vue)

Az autentikációs oldalak központi kártyakomponense. Kezeli a bejelentkezési és regisztrációs űrlap közötti váltást, valamint megjeleníti az aktuális űrlapot és az ahhoz tartozó visszajelzéseket.

**Főbb funkciók:**
- Bejelentkezési és regisztrációs fülek.
- Az aktuális módnak megfelelő cím és űrlap megjelenítése.
- Betöltési állapot, hibaüzenet és értesítés megjelenítése.
- Az űrlap alatti kiegészítő tartalom megjelenítése.

A fülek valódi `/login` és `/register` útvonalakra mutató linkek. Az URL mindig követi az aktuális űrlapot, így a böngésző vissza gombja is megfelelően működik.

**Használat:**
```vue
<AuthCard
  mode="login"
  :loading="loading"
  :error="error"
  @login="handleLogin"
/>
```

Regisztráció esetén a `mode="register"` és az `@register` esemény használható.

**Props:**
| Prop | Típus | Leírás |
|---|---|---|
| `mode` | `login \| register` | Meghatározza, melyik űrlap jelenjen meg. |
| `loading` | `Boolean` | Betöltési állapot. |
| `error` | `String` | Megjelenítendő hibaüzenet. |
| `notice` | `String` | Megjelenítendő értesítés. |

**Események:**
| Esemény | Leírás |
|---|---|
| `login` | Bejelentkezési adatok továbbítása. |
| `register` | Regisztrációs adatok továbbítása. |
| `forgot-password` | Elfelejtett jelszó folyamat indítása. |

### [LoginForm.vue](../fullstack/frontend/src/components/auth/LoginForm.vue)

A bejelentkezési űrlap mezőit és azok kezelését biztosítja.

**Mezők:**
- E-mail-cím
- Jelszó
- Emlékezz rám jelölőnégyzet

A komponens önállóan nem kommunikál a backenddel. Sikeres validáció után `submit` eseményt bocsát ki a megadott adatokkal.

**Kibocsátott adatok:**
```js
{
  email,
  password,
  remember
}
```

**Props:**
| Prop | Típus | Leírás |
|---|---|---|
| `loading` | `Boolean` | Betöltési állapot. |
| `error` | `String` | Megjelenítendő hibaüzenet. |

**Események:**
- `submit`: A bejelentkezési adatok továbbítása.
- `forgot-password`: Elfelejtett jelszó folyamat indítása.

A tényleges bejelentkezést a szülőoldal (például `login.vue`) végzi az `utils/auth.mjs` segítségével.

### [RegisterForm.vue](../fullstack/frontend/src/components/auth/RegisterForm.vue)

A regisztrációs űrlap mezőit és azok kezelését biztosítja.

**Mezők:**
- Név
- E-mail-cím
- Telefonszám
- Jelszó
- Jelszó megerősítése

A komponens nem kommunikál közvetlenül a backenddel. Sikeres validáció után `submit` eseményt bocsát ki.

**Kibocsátott adatok:**
```js
{
  name,
  email,
  phone,
  password
}
```

A jelszó megerősítése nem kerül továbbításra. Ha a telefonszám mező üres, értéke `null`.

A felhasználói szerepkört a backend állítja be, ezért azt a frontend nem küldi el.

**Props:**
| Prop | Típus | Leírás |
|---|---|---|
| `loading` | `Boolean` | Betöltési állapot. |
| `error` | `String` | Megjelenítendő hibaüzenet. |

**Események:**
- `submit`: A regisztrációs adatok továbbítása.

A tényleges regisztrációt a szülőoldal (például `register.vue`) végzi az `utils/auth.mjs` segítségével.

### [AuthStore.js](../fullstack/frontend/src/stores/AuthStore.js)

A `AuthStore` egy Pinia store, amely a bejelentkezett felhasználó adatait és az autentikációhoz szükséges tokent tárolja. Központi hozzáférést biztosít a felhasználó munkamenetéhez, szerepköréhez és bejelentkezési állapotához.

A `pinia-plugin-persistedstate` segítségével a `token` és a `user` értékeit a böngészőben is elmenti, így az oldal frissítése után a felhasználó munkamenete megmarad.

**A store által tárolt adatok:**

| Adat | Típus | Leírás |
|---|---|---|
| `token` | `string` | A backend által visszaadott autentikációs token. |
| `user` | `object` vagy `null` | A bejelentkezett felhasználó adatai. |
| `isLoggedIn` | `boolean` | Számított érték, amely akkor `true`, ha rendelkezésre áll token és felhasználói objektum is. |
| `role` | `string` vagy `null` | A bejelentkezett felhasználó szerepköre. A `user.role` mezőből származik. |

**Használat:**

```js
import { useAuthStore } from '@stores/AuthStore.js';

const auth = useAuthStore();

console.log(auth.isLoggedIn);
console.log(auth.user);
console.log(auth.role);
```

**A store függvényei:**

| Függvény | Paraméterek | Leírás |
|---|---|---|
| `setSession(newToken, newUser)` | `newToken`, `newUser` | Beállítja az autentikációs tokent és a felhasználói adatokat, majd frissíti az Axios Authorization fejlécét. |
| `clear()` | – | Törli a munkamenet adatait, vagyis a tokent és a felhasználói objektumot. |
| `applyToken()` | – | Beállítja vagy törli az Axios alapértelmezett Authorization fejlécét az aktuális token alapján. |

**A token kezelése:**

A store az `applyToken()` függvény segítségével automatikusan szinkronban tartja az Axios példány Authorization fejlécét.

```js
// Ha van token:
Authorization: Bearer <token>

// Ha nincs token:
// Az Authorization fejléc törlésre kerül.
```

Az `applyToken()` a store inicializálásakor is lefut, valamint a `persist` konfiguráció `afterHydrate` callbackje is meghívja a böngészőből visszatöltött adatok után.

**Adatmegőrzés:**

A store a `persist` beállítással kizárólag a `token` és `user` mezőket menti el.

```js
persist: {
    pick: ['token', 'user'],
    afterHydrate: (ctx) => ctx.store.applyToken()
}
```

A számított értékek (`isLoggedIn`, `role`) nem kerülnek külön mentésre, hanem a visszatöltött adatok alapján automatikusan újraszámolódnak.

**Fontos tudnivalók:**

- A store az alkalmazás teljes frontendjén elérhető, így bármely komponens hozzáférhet az aktuális felhasználó adataihoz.
- A `setSession()` sikeres bejelentkezés után használatos.
- A `clear()` kijelentkezéskor törli a kliensoldali munkamenetet.
- Az Axios Authorization fejlécét a store automatikusan kezeli.
- A böngészőben megőrzött token miatt az oldal frissítése nem eredményez automatikus kijelentkeztetést.
- A `persist` működéséhez szükséges `pinia-plugin-persistedstate` plugin a `main.js` fájlban van regisztrálva.

### [AuthGuard.mjs](../fullstack/frontend/src/router/guards/AuthGuard.mjs)

Az `AuthGuard` egy Vue Router útvonalvédő, amely az alkalmazás útvonalainak elérését a felhasználó bejelentkezési állapota és szerepköre alapján szabályozza.

A router konfigurációjában a `beforeEach` navigációs őrként használható, így minden útvonalváltás előtt ellenőrzi, hogy a felhasználó jogosult-e az adott oldal megnyitására.

**Használat:**

A `router/index.js` fájlban:

```js
import { authGuard } from './guards/AuthGuard.mjs';

router.beforeEach(authGuard);
```

**Nyilvános útvonalak:**

A `PUBLIC_ROUTES` tömb tartalmazza azokat az útvonalneveket, amelyek bejelentkezés nélkül is elérhetők:

```js
const PUBLIC_ROUTES = [
    'login',
    'register',
    'not-found'
];
```

Emellett a `meta.public === true` beállítással bármely útvonal nyilvánossá tehető.

**Szerepkör alapú útvonalvédelem:**

A `ROLE_PREFIXES` objektum határozza meg, hogy mely útvonalakhoz milyen szerepkör szükséges.

```js
const ROLE_PREFIXES = {
    '/admin': 'admin',
    '/worker': 'worker'
};
```

| Útvonalprefix | Szükséges szerepkör |
|---|---|
| `/admin` | `admin` |
| `/worker` | `worker` |

A védelem az adott prefixhez tartozó teljes útvonalcsaládra érvényes. Például az `/admin` és az `/admin/users` útvonal is admin jogosultságot igényel.

**A navigáció ellenőrzésének menete:**

Az `authGuard(to)` függvény minden navigáció előtt az alábbi ellenőrzéseket végzi:

1. **Bejelentkezési állapot ellenőrzése:**
   - Ha a felhasználó nincs bejelentkezve, a nyilvános útvonalakat továbbra is elérheti.
   - Védett útvonal megnyitásakor a `/login` oldalra irányítja.
   - Az eredetileg megnyitni kívánt útvonalat a `redirect` query paraméterben megőrzi.

2. **Bejelentkezett felhasználó ellenőrzése:**
   - Ha a felhasználó már be van jelentkezve, és a `/login` vagy `/register` oldalra navigálna, a saját kezdőoldalára irányítja.

3. **Szerepkör ellenőrzése:**
   - Megkeresi az útvonalhoz tartozó szükséges szerepkört.
   - Ha a felhasználó szerepköre nem egyezik az elvárttal, a saját kezdőoldalára irányítja.

4. **Navigáció engedélyezése:**
   - Ha egyik ellenőrzés sem akadályozza a navigációt, a függvény `true` értékkel engedélyezi azt.

**Fontos tudnivalók:**

- A guard a `useAuthStore()` segítségével ellenőrzi a bejelentkezési állapotot és a felhasználó szerepkörét.
- A `PUBLIC_ROUTES` útvonalnevek alapján, a `meta.public` pedig útvonal-metaadat segítségével tesz elérhetővé oldalakat bejelentkezés nélkül.
- A `redirect` query paraméter lehetővé teszi, hogy sikeres bejelentkezés után a felhasználó visszatérjen az eredetileg megnyitni kívánt oldalra.
- A szerepkör alapú védelem az útvonal prefixeinek vizsgálatával működik.
- A jogosulatlan hozzáférés esetén a felhasználó a `homeFor()` függvény által meghatározott kezdőoldalra kerül.
- A guard a frontend navigációját védi; a tényleges jogosultság-ellenőrzést a backendnek is el kell végeznie.

### [auth.mjs](../fullstack/frontend/src/utils/auth.mjs)

Az `auth.mjs` az autentikációhoz kapcsolódó segédfüggvényeket és API-műveleteket tartalmazza. A bejelentkezés, regisztráció és kijelentkezés kezeléséért, valamint az API-hibák felhasználóbarát üzenetté alakításáért felel.

A modul az `@utils/http.mjs` fájlban definiált Axios példányt és az `AuthStore`-t használja.

**Exportált függvények:**

| Függvény | Paraméterek | Visszatérési érték | Leírás |
|---|---|---|---|
| `errorMessage(error, fallback)` | Hibaobjektum, opcionális alapértelmezett üzenet | `string` | Az API-hibákból megfelelő hibaüzenetet állít elő. |
| `login(credentials)` | `email`, `password`, `remember` | `Promise<object>` | Bejelentkezteti a felhasználót, majd elmenti a munkamenetet az `AuthStore`-ban. |
| `register(payload)` | `name`, `email`, `phone`, `password` | `Promise<object>` | Regisztrálja az új felhasználót, és visszaadja a backend által létrehozott felhasználói objektumot. |
| `logout()` | – | `Promise<void>` | Kijelentkezteti a felhasználót, és törli a kliensoldali munkamenetet. |
| `homeFor(role)` | `role` | `string` | A megadott szerepkörhöz tartozó kezdőoldal útvonalát adja vissza. |

**A `errorMessage()` működése:**

A függvény az Axios hibaválaszából megpróbálja kinyerni a legmegfelelőbb hibaüzenetet.

A vizsgálat sorrendje:

1. Ha a válasz `errors` objektumot tartalmaz, annak első hibaüzenetét adja vissza.
2. Ha a válasz `message` mezőt tartalmaz, annak értékét használja.
3. `ERR_NETWORK` hibakód esetén a `A szerver nem érhető el.` üzenetet adja vissza.
4. Egyéb esetben az opcionálisan megadott `fallback` szöveget használja.

Alapértelmezett hibaüzenet:

```js
`Valami hiba történt, próbáld újra.`
```

**A `login()` működése:**

A függvény elküldi a felhasználó bejelentkezési adatait a backend `/login` végpontjára.

```js
const { data } = await api.post('login', {
    email: credentials.email,
    password: credentials.password
});
```

Sikeres válasz esetén:
- A backend által visszaadott tokent és felhasználói adatokat elmenti az `AuthStore` `setSession()` függvényével.
- Visszaadja a bejelentkezett felhasználó objektumát.

Sikertelen kérés esetén:
- `401` HTTP státuszkódnál a `Hibás e-mail cím vagy jelszó.` üzenetet dobja.
- Egyéb hibáknál az `errorMessage()` által előállított üzenetet használja.

**A bejelentkezési adatok felépítése:**

```js
{
    email,
    password,
    remember
}
```

A `remember` paraméter jelenleg része a függvény által várt objektumnak, de a backendnek küldött kérésben nem szerepel.

**A `register()` működése:**

A függvény elküldi a regisztrációs adatokat a backend `/register` végpontjára.

```js
const { data } = await api.post('register', payload);
```

A kérés az alábbi adatokat tartalmazza:

```js
{
    name,
    email,
    phone,
    password
}
```

Sikeres regisztráció esetén visszaadja a backend által létrehozott felhasználói objektumot (`data.user`).

Sikertelen kérés esetén az `errorMessage()` segítségével előállított hibaüzenetet dobja.

**A `logout()` működése:**

A kijelentkezés során a függvény először megpróbálja meghívni a backend `/logout` végpontját.

A kliensoldali kijelentkezés azonban akkor is megtörténik, ha a szerver nem érhető el vagy a kérés sikertelen.

A `finally` blokk minden esetben meghívja az `AuthStore` `clear()` függvényét, amely:
- Törli a tokent.
- Törli a felhasználói adatokat.
- Eltávolítja az Axios Authorization fejlécét.

**A `homeFor()` működése:**

A függvény a felhasználó szerepköre alapján meghatározza a hozzá tartozó kezdőoldalt.

| Szerepkör | Visszatérési útvonal |
|---|---|
| `customer` | `/` |
| `admin` | `/admin` |
| `worker` | `/worker/jobs` |
| Ismeretlen vagy üres szerepkör | `/` |

A függvényt az `AuthGuard` is használja, amikor egy bejelentkezett felhasználót a saját kezdőoldalára kell irányítani.

**Fontos tudnivalók:**

- Az API-hívások az `@utils/http.mjs` Axios példányán keresztül történnek.
- A sikeres bejelentkezés automatikusan frissíti az `AuthStore` tartalmát.
- A token kezelését és az Authorization fejléc beállítását az `AuthStore` végzi.
- A regisztráció önmagában nem jelentkezteti be automatikusan a felhasználót.
- A kijelentkezés szerverhiba esetén is törli a kliensoldali munkamenetet.
- A `remember` paraméter jelenleg nem kerül továbbításra a backend felé.
- Az `errorMessage()` egységes hibaüzeneteket biztosít az autentikációs műveletekhez.

## Profilkezelő komponensek

### [ProfileForm.vue](../fullstack/frontend/src/components/profile/ProfileForm.vue)

A `ProfileForm` a bejelentkezett felhasználó személyes adatainak (név, e-mail-cím, telefonszám) szerkesztésére szolgáló űrlap. Külön „Visszaállítás” és „Mentés” gombot is tartalmaz.

**Használat:**

```vue
<ProfileForm
    :user="auth.user"
    :loading="saving"
    :error="saveError"
    @submit="updateProfile"
/>
```

**Mezők:**

- Teljes név (`name`, kötelező, legalább 3 karakter)
- E-mail-cím (`email`, kötelező, érvényes formátum)
- Telefonszám (`phone`, opcionális, megadás esetén 7–15 számjegy)

**A komponens paraméterei:**

| Paraméter | Típus | Leírás |
|---|---|---|
| `user` | `object` | Kötelező. A felhasználó aktuális adatai (`{ name, email, phone? }`). |
| `loading` | `boolean` | Mentés közben letiltja a „Mentés” gombot (`Mentés…`). Alapértelmezett értéke `false`. |
| `error` | `string` | Az űrlap tetején megjelenő hibaüzenet (`role="alert"`). Alapértelmezett értéke üres szöveg. |

**Események:**

| Esemény | Adat | Leírás |
|---|---|---|
| `submit` | `{ name, email, phone }` | Sikeres validáció után továbbítja a normalizált adatokat. |

**Kibocsátott adatok:**

```js
{
    name: 'Kiss Péter',
    email: 'peter@example.com',
    phone: '+36 30 123 4567'
}
```

**Fontos tudnivalók:**

- A validációt a `@utils/validators.mjs` `profileSchema` sémája végzi; hibás beküldéskor a fókusz automatikusan az első hibás mezőre ugrik.
- Beküldéskor az e-mail kisbetűssé alakul, a szóközök lekerülnek a szélekről, az üres telefonszám pedig `null` értékként megy tovább.
- A komponens figyeli a `user` prop változását (`watch`), így sikeres mentés után a frissített felhasználói objektum átadásakor a mezők automatikusan frissülnek.
- **Ismert hiba a jelenlegi kódban:** a `dirty` számított tulajdonság blokkjából hiányzik a `return` kulcsszó, emiatt a `dirty` mindig `undefined` értéket ad, és a „Visszaállítás” meg a „Mentés” gomb le van tiltva, amíg a `return` pótlásra nem kerül.

## Segédmodulok (`utils`)

### [format.mjs](../fullstack/frontend/src/utils/format.mjs)

A `format.mjs` a felületen megjelenő pénzösszegek, időtartamok, dátumok és kapcsolódó azonosítók formázására szolgáló, Vue-től független segédfüggvényeket tartalmazza.

| Függvény | Bemenet | Visszatérési érték / működés |
|---|---|---|
| `formatPrice(value)` | Szám vagy számmá alakítható érték | Magyar ezres tagolással formázott összeg, ` Ft` utótaggal. `null`, `undefined` vagy üres szöveg esetén üres szöveg. |
| `formatDuration(minutes)` | Percben megadott szám | `45 perc`, `1 óra`, `1 óra 30 perc` formátum. Nulla vagy hiányzó érték esetén üres szöveg. |
| `toDate(value)` | Dátum vagy dátumot reprezentáló szöveg | `Date` objektum. A `YYYY-MM-DD` formátumot helyi éjfélként értelmezi; hibás/üres értéknél a kód nem végez külön validációt. |
| `formatShortDate(value)` | Dátum | Rövid hónapnév és nap, például `Nov. 12.` |
| `formatTime(value)` | Dátum/idő | `HH:mm` formátum. |
| `formatDateTime(value)` | Dátum/idő | Rövid dátum és idő, például `Nov. 12. 09:00`. |
| `formatWeekdayTime(value)` | Dátum/idő | Hét napja és idő, például `Szerda, 09:00`. |
| `formatLongDate(value)` | Dátum | Magyar helyi dátumformátum évvel, például `2026. nov. 12.` |
| `toDateKey(date)` | `Date` objektum | Helyi dátum `YYYY-MM-DD` formában. |
| `vehicleName(vehicle)` | Gépjárműobjektum vagy `null` | A gyártó és modell összefűzött neve. |
| `repairCode(id)` | Javításazonosító | `#` előtagú, 1000-rel növelt megjelenítési kód, például `id = 42` esetén `#1042`. |

A dátumkezelő függvények helyi időt használnak; a modul nem végez időzóna-konverziót. A szerverről érkező dátum-idő szövegeket a projekt által használt formátumban kell átadni.

### [http.mjs](../fullstack/frontend/src/utils/http.mjs)

A `http.mjs` egy központi Axios-példányt exportál `api` néven. A frontend API-kommunikációját ezen keresztül kell végezni, így az alap URL és a közös HTTP-fejlécek egy helyen állíthatók be.

```js
import { api } from '@utils/http.mjs'

const { data } = await api.get('vehicles')
```

Az Axios `baseURL` értéke a `VITE_BACKEND_URL` környezeti változó. Az alapértelmezett fejlécek:

- `Accept: application/json`
- `Content-Type: application/json`

A bejelentkezéshez szükséges `Authorization: Bearer ...` fejlécet nem ez a modul, hanem az `AuthStore.applyToken()` kezeli.

### [notification.mjs](../fullstack/frontend/src/utils/notification.mjs)

A `notification.mjs` egy egyszerű, globális, reaktív értesítési rendszert biztosít.

**Exportok:**

| Export | Típus | Leírás |
|---|---|---|
| `notifs` | reaktív tömb | A megjelenítésre váró értesítéseket tárolja. Egy elem alakja `{ id, type, message }`. |
| `dismiss(id)` | függvény | Eltávolítja a megadott azonosítójú értesítést. |
| `toast.success(message, timeout)` | függvény | Sikeres művelethez tartozó értesítést hoz létre. Alapértelmezett időtartama 4000 ms. |
| `toast.error(message, timeout)` | függvény | Hibaüzenetet jelenít meg. Alapértelmezett időtartama 6000 ms. |
| `toast.info(message, timeout)` | függvény | Információs értesítést jelenít meg. Alapértelmezett időtartama 4000 ms. |

A `timeout` ezredmásodpercben értendő. Pozitív értéknél az értesítés automatikusan eltűnik; nulla vagy negatív értéknél csak manuális bezárással távolítható el.

A megjelenítésért a globálisan elhelyezett `NotificationHost.vue` komponens felel.

### [requests.mjs](../fullstack/frontend/src/utils/requests.mjs)

A `requests.mjs` az Axios `api` példányára épülő, egységes API-kérés segédfüggvényeket biztosít. A tipikus HTTP-műveletek rövidebb függvényneveken keresztül érhetők el.

| Függvény | Paraméterek | Leírás |
|---|---|---|
| `request(method, url, payload, options)` | HTTP-metódus, URL, kérésadat, opciók | Általános kérés. Az `options` tartalmazhat `silent` és `params` mezőt. |
| `get(url, params, options)` | URL, query paraméterek, opciók | GET kérés. |
| `post(url, payload, options)` | URL, kérésadat, opciók | POST kérés. |
| `put(url, payload, options)` | URL, kérésadat, opciók | PUT kérés. |
| `patch(url, payload, options)` | URL, kérésadat, opciók | PATCH kérés. |
| `del(url, options)` | URL, opciók | DELETE kérés. |
| `fieldErrors(error)` | Axios-hibaobjektum | A Laravel validációs hibáit `{ mező: elsőHibaüzenet }` objektummá alakítja. |

**A `request()` visszatérési értéke:**

- Sikeres kérésnél a backend válaszának `data` mezőjét adja vissza.
- Üres, `null` vagy `undefined` válaszadat esetén `true` értéket ad vissza, hogy a sikeres, tartalom nélküli válasz is megkülönböztethető legyen a hibától.
- Hiba esetén `null` értéket ad vissza, és – ha a `silent` opció nincs bekapcsolva – `toast.error()` értesítést jelenít meg.

Példa:

```js
const response = await get('vehicles', { page: 1 })
if (response === null) return // kérési hiba

const vehicles = response.data ?? []
```

Fontos: a `request()` a hibákat kezeli, nem dobja tovább. Emiatt a hívó kódnak a `null` visszatérési értéket kell ellenőriznie. A `fieldErrors()` külön használható, ha a komponens mezőnként szeretné megjeleníteni a backend validációs hibáit.

### [resolveColor.mjs](../fullstack/frontend/src/utils/resolveColor.mjs)

A `resolveColor()` egy színértékből CSS-kompatibilis értéket készít, elsősorban az `ActionButton` és a `StatusBadge` dinamikus stílusainak kezelésére.

```js
resolveColor('danger')          // var(--danger)
resolveColor('#b42318')         // #b42318
resolveColor('rgb(1, 2, 3)')     // rgb(1, 2, 3)
resolveColor('', 'text-muted')  // var(--text-muted)
```

| Paraméter | Típus | Leírás |
|---|---|---|
| `value` | `string` vagy más érték | Az elsődleges színérték. |
| `fallback` | `string` | Opcionális tartalékérték, ha az elsődleges üres vagy hiányzik. Alapértelmezése üres szöveg. |

A `#` kezdetű színeket, a támogatott CSS-színfüggvényeket (`rgb()`, `hsl()`, `color()` stb.), valamint a `transparent`, `currentcolor`, `inherit` és `var(...)` értékeket változtatás nélkül adja vissza. Egyéb szöveget CSS-változóként értelmez: például `danger` → `var(--danger)`. Ha sem az érték, sem a fallback nem használható, `undefined` a visszatérési érték.

### [slots.mjs](../fullstack/frontend/src/utils/slots.mjs)

A `slots.mjs` a dátumnaptár és a foglalható időpontok előállításához szükséges segédfüggvényeket tartalmazza. Az `AppointmentSlotPicker.vue` használja.

| Függvény | Bemenet | Leírás |
|---|---|---|
| `toDateKey(date)` | `Date` | Helyi dátum `YYYY-MM-DD` formában. |
| `toSlotValue(dateKey, time)` | Dátumkulcs és `HH:mm` idő | Foglalási érték: `YYYY-MM-DDTHH:mm`. |
| `parseDateKey(key)` | `YYYY-MM-DD` | A dátumkulcsot helyi `Date` objektummá alakítja. |
| `buildMonthGrid(year, month)` | Év és nullaalapú hónap | Hétfővel kezdődő, 6 × 7 napos naptárrácsot készít. Minden elem tartalmazza a `key`, `day`, `inMonth` és `weekday` mezőket. |
| `buildSlots(options)` | Nyitás, zárás, idősávhossz, szünet | A nyitvatartásba illeszkedő `HH:mm` idősávokat állít elő, a szünettel átfedő idősávokat kihagyva. |

A `buildSlots()` opciói:

| Paraméter | Típus | Alapértelmezett érték | Leírás |
|---|---|---|---|
| `open` | `string` | `08:00` | Nyitvatartás kezdete. |
| `close` | `string` | `17:00` | Nyitvatartás vége. Az idősávnak teljes egészében zárás előtt kell befejeződnie. |
| `slotMinutes` | `number` | `30` | Egy idősáv hossza percben. |
| `breakStart` | `string` | üres szöveg | Szünet kezdete. |
| `breakEnd` | `string` | üres szöveg | Szünet vége. |

A hónap számozása JavaScript-konvenció szerint nullaalapú (`0` = január, `11` = december). A függvények helyi idővel számolnak, időzóna-konverziót nem végeznek.

### [statuses.mjs](../fullstack/frontend/src/utils/statuses.mjs)

A `statuses.mjs` a foglalási és javítási állapotok központi konfigurációját biztosítja.

**`statusCodes` állapotai:**

| Kód | Megjelenített név | Színtokenek |
|---|---|---|
| `pending` | Függőben | `warn`, `warn-soft` |
| `approved` | Jóváhagyva | `info`, `info-soft` |
| `progress` | Folyamatban | `accent`, `accent-soft` |
| `done` | Elkészült | `ok`, `ok-soft` |
| `rejected` | Elutasítva | `danger`, `danger-soft` |
| `cancelled` | Lemondva | `danger`, `danger-soft` |

**Exportok:**

- `statusCodes`: a kódhoz tartozó név- és színbeállításokat tartalmazó objektum.
- `statusSteps`: a normál javítási folyamat sorrendje: `pending`, `approved`, `progress`, `done`.
- `statusOf(code)`: visszaadja a kódhoz tartozó állapotobjektumot. Ismeretlen kódnál `{ name: code }`, hiányzó kódnál `{ name: '–' }` értéket ad vissza.

A `StatusBadge`, `CurrentRepair` és `RepairForm` komponensek ugyanazt a központi állapotkonfigurációt használják. Új állapot hozzáadásakor a megjelenítési kódot és – ha része a normál folyamatnak – a `statusSteps` tömböt is ellenőrizni kell.

### [validators.mjs](../fullstack/frontend/src/utils/validators.mjs)

Vue-től független, egyszerű JavaScript validációs segédfüggvényeket tartalmaz. A validációs logika így külön is tesztelhető és más komponensekben is újrafelhasználható.

**Szabályok felépítése:**

Minden validációs szabály egy függvény, amely megkapja az ellenőrizendő értéket és az űrlap összes aktuális értékét:

```js
(value, allFormValues) => true | 'Hibaüzenet'
```

- `true`: az érték megfelel a szabálynak.
- Szöveg: a megjelenítendő hibaüzenet.

**A `validate(values, schema)` függvény:**

Az űrlap értékeit a megadott sémával ellenőrzi, majd hibaobjektumot ad vissza.

```js
{
  email: 'Érvénytelen e-mail-cím.',
  password: 'A jelszó túl rövid.'
}
```

Ha nincs hiba, üres objektumot (`{}`) ad vissza.

A szabályok felépítése kompatibilis lehet például a `vee-validate` validációs szabályaival is.

### [workerRepairs.mjs](../fullstack/frontend/src/utils/workerRepairs.mjs)

A `workerRepairs.mjs` a dolgozói javításnézethez tartozó kompozíciós függvényt (`useWorkerRepairs`) exportálja. A javítások lekérésének és állapotuk mentésének reaktív állapotát fogja össze.

**Használat:**

```js
import { useWorkerRepairs } from '@utils/workerRepairs.mjs'

const { repairs, loading, saving, load, save } = useWorkerRepairs()

await load()
await save({ id: 12, status: 'progress', note: 'A javítás megkezdődött.' })
```

**Visszatérési értékek:**

| Név | Típus | Leírás |
|---|---|---|
| `repairs` | `Ref<array>` | A betöltött javítások listája. |
| `loading` | `Ref<boolean>` | Kezdetben `true`; a `load()` befejezésekor `false`. |
| `saving` | `Ref<boolean>` | Jelzi, hogy folyamatban van-e a mentés. |
| `load()` | `Promise<void>` | Lekéri a `worker/repairs` végpont adatait. |
| `save({ id, status, note })` | `Promise<object|null>` | PATCH kérést küld a `worker/repairs/{id}` végpontra, majd siker esetén frissíti a listában szereplő elemet. |

A modul a `requests.mjs` `get()` és `patch()` függvényeit használja. Sikeres mentés esetén `toast.success('A javítás mentve.')` értesítést jelenít meg. Hibakezelésnél a `requests.mjs` viselkedése érvényesül.