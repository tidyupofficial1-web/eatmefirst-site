import { summarizeClimate } from '../../sito-bozza/IT/consultazione-orto/clima-storico.mjs';

const origin = 'https://tidyupofficial1-web.github.io';
const archiveUrl = 'https://archive-api.open-meteo.com/v1/archive';

function locationFrom(query) {
  const lat = query.get('latitude')?.trim(), lon = query.get('longitude')?.trim();
  const zone = query.get('timezone');
  if (!lat || !lon || !zone || zone.length > 64) return;
  const latitude = Number(lat), longitude = Number(lon);
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) return;
  try {
    const timezone = new Intl.DateTimeFormat('en', {timeZone:zone}).resolvedOptions().timeZone;
    return {latitude:Math.round(latitude*1000)/1000, longitude:Math.round(longitude*1000)/1000, timezone};
  } catch {
    return undefined;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/clima') return new Response(null, {status:404});
    const allowedOrigin = env.SITE_ORIGIN || origin;
    if (request.method !== 'GET' || request.headers.get('Origin') !== allowedOrigin) return new Response(null, {status:403});
    const headers = {'Access-Control-Allow-Origin':allowedOrigin, 'Cache-Control':'no-store', 'Content-Type':'application/json'};
    const respond = (status, data, extra) => new Response(JSON.stringify(data), {status, headers:{...headers, ...extra}});
    const place = locationFrom(url.searchParams);
    if (!place) return respond(400, {error:'Località non valida'});
    const point = [place.latitude, place.longitude, place.timezone].join(':');

    try {
      const read = () => env.CLIMATE_DB.prepare('SELECT payload FROM climate_summary WHERE point = ?').bind(point).first();
      const existing = await read();
      if (existing?.payload) return respond(200, JSON.parse(existing.payload));

      const now = Math.floor(Date.now()/1000);
      const lease = crypto.randomUUID();
      const claimed = await env.CLIMATE_DB.prepare(`
        INSERT INTO climate_summary (point, lease, lease_until) VALUES (?, ?, ?)
        ON CONFLICT(point) DO UPDATE SET lease = excluded.lease, lease_until = excluded.lease_until
        WHERE climate_summary.payload IS NULL AND climate_summary.lease_until <= ?
        RETURNING lease
      `).bind(point, lease, now + 60, now).first();
      if (!claimed) {
        const ready = await read();
        return ready?.payload ? respond(200, JSON.parse(ready.payload)) : respond(202, {pending:true}, {'Retry-After':'2'});
      }

      const query = new URLSearchParams({
        ...place, start_date:'1991-01-01', end_date:'2020-12-31',
        daily:'temperature_2m_min', models:'era5_land',
      });
      const response = await fetch(`${env.ARCHIVE_URL || archiveUrl}?${query}`, {signal:AbortSignal.timeout(12000)});
      if (!response.ok) return respond(503, {error:'Storico non disponibile'}, {'Retry-After':'60'});
      const {daily} = await response.json();
      if (!Array.isArray(daily?.time) || !Array.isArray(daily?.temperature_2m_min) || daily.time.length !== daily.temperature_2m_min.length) {
        return respond(503, {error:'Storico incompleto'}, {'Retry-After':'60'});
      }
      const summary = summarizeClimate(daily, place.latitude);
      const result = await env.CLIMATE_DB.prepare(`
        UPDATE climate_summary SET payload = ?, lease = NULL, lease_until = 0
        WHERE point = ? AND lease = ? RETURNING payload
      `).bind(JSON.stringify(summary), point, lease).first();
      return result ? respond(200, summary) : respond(202, {pending:true}, {'Retry-After':'2'});
    } catch {
      return respond(503, {error:'Archivio climatico non disponibile'});
    }
  },
};
