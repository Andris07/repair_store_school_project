export function formatPrice(value)
{
  if (value === null || value === undefined || value === ``) return ``;
  return `${Number(value).toLocaleString('hu-HU', { useGrouping: 'always' })} Ft`;
}

export function formatDuration(minutes)
{
  if (!minutes) return ``;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} perc`;
  return m ? `${h} óra ${m} perc` : `${h} óra`;
}

const MONTHS = [`Jan.`, `Febr.`, `Márc.`, `Ápr.`, `Máj.`, `Jún.`, `Júl.`, `Aug.`, `Szept.`, `Okt.`, `Nov.`, `Dec.`];
const WEEKDAYS = [`Vasárnap`, `Hétfő`, `Kedd`, `Szerda`, `Csütörtök`, `Péntek`, `Szombat`];

const pad = (n) => String(n).padStart(2, `0`);

/** backend sends "2026-11-12T09:00:00" formatted locale date without time zone. */
export function toDate(value)
{
  if (!value) return null;
  if (value instanceof Date) return value;
  return new Date(String(value).length === 10 ? `${value}T00:00` : value);
}

/** "Nov. 12." */
export function formatShortDate(value)
{
  const d = toDate(value);
  return d ? `${MONTHS[d.getMonth()]} ${d.getDate()}.` : ``;
}

/** "09:00" */
export function formatTime(value)
{
  const d = toDate(value);
  return d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : ``;
}

/** "Nov. 12. 09:00" */
export function formatDateTime(value)
{
  return value ? `${formatShortDate(value)} ${formatTime(value)}` : ``;
}

/** "Szerda, 09:00" */
export function formatWeekdayTime(value)
{
  const d = toDate(value);
  return d ? `${WEEKDAYS[d.getDay()]}, ${formatTime(d)}` : ``;
}

/** "2026. nov. 12." */
export function formatLongDate(value)
{
  const d = toDate(value);
  return d ? d.toLocaleDateString(`hu-HU`, { year: `numeric`, month: `short`, day: `numeric` }) : ``;
}

/** Date -> "2026-11-12" local time */
export function toDateKey(date)
{
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const vehicleName = (vehicle) => (vehicle ? `${vehicle.make} ${vehicle.model}` : ``);

/** repair id: #1042 */
export const repairCode = (id) => (id ? `#${1000 + Number(id)}` : ``);
