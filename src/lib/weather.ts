export type CloudVerdict = 'clear' | 'partly' | 'overcast'

const HOUR_MS = 3_600_000
/** Open-Meteo serves about 3 months of past data and 16 days of forecast. */
const PAST_DAYS = 80
const FUTURE_DAYS = 15

export function cloudVerdict(pct: number): CloudVerdict {
  return pct < 25 ? 'clear' : pct < 60 ? 'partly' : 'overcast'
}

/** Whether a weather request for this calendar day can be answered at all. */
export function inForecastRange(dateIso: string, now = new Date()): boolean {
  const [y, m, d] = dateIso.split('-').map(Number)
  const days = (Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / (24 * HOUR_MS)
  return days >= -PAST_DAYS && days <= FUTURE_DAYS
}

/** Mean cloud cover over the hourly samples (UTC, 'YYYY-MM-DDTHH:00') that fall inside [from, to]. */
export function averageCloud(times: string[], values: (number | null)[], from: Date, to: Date): number | null {
  // Samples are hourly, so widen the window to the hours that contain its ends.
  const lo = from.getTime() - HOUR_MS
  const hi = to.getTime() + HOUR_MS
  const picked: number[] = []
  times.forEach((time, i) => {
    const at = Date.parse(`${time}Z`)
    const v = values[i]
    if (v != null && at >= lo && at <= hi) picked.push(v)
  })
  return picked.length ? picked.reduce((a, b) => a + b, 0) / picked.length : null
}

const utcDay = (d: Date) => d.toISOString().slice(0, 10)

/** Only the city coordinates are sent; nothing about the user. */
export async function fetchNightClouds(lat: number, lon: number, from: Date, to: Date, signal?: AbortSignal): Promise<number> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    hourly: 'cloud_cover',
    timezone: 'GMT',
    start_date: utcDay(from),
    end_date: utcDay(to),
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal })
  if (!res.ok) throw new Error(`weather ${res.status}`)
  const data = (await res.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } }
  const avg = data.hourly ? averageCloud(data.hourly.time, data.hourly.cloud_cover, from, to) : null
  if (avg == null) throw new Error('no cloud data')
  return avg
}
