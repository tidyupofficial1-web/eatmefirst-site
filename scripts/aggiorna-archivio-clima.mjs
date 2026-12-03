import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { summarizeClimate } from '../sito-bozza/IT/consultazione-orto/clima-storico.mjs';

const [country, name, lat, lon, timezone] = process.argv.slice(2);
const latitude = Number(lat), longitude = Number(lon);
if (!/^[A-Z]{2}$/.test(country) || !name?.trim() || !lat?.trim() || !lon?.trim()
  || !Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
  throw new Error('Uso: node scripts/aggiorna-archivio-clima.mjs GB Londra 51.5085 -0.1257 Europe/London');
}
new Intl.DateTimeFormat('it', {timeZone:timezone});
if (!timezone) throw new Error('Indica il fuso orario IANA della località.');

const folder = new URL('../sito-bozza/IT/consultazione-orto/clima/', import.meta.url);
const target = new URL(`${country}.json`, folder);
const temporary = new URL(`${country}.json.tmp`, folder);
const entries = await readFile(target, 'utf8').then(JSON.parse).catch(error => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
const samePoint = entry => entry.timezone === timezone && Math.hypot(latitude-entry.latitude, longitude-entry.longitude) < 0.015;
if (entries.some(samePoint)) {
  console.log(`${name}: riepilogo già presente.`);
} else {
  const url = new URL('https://archive-api.open-meteo.com/v1/archive');
  url.search = new URLSearchParams({
    latitude, longitude, timezone,
    start_date:'1991-01-01', end_date:'2020-12-31', daily:'temperature_2m_min', models:'era5_land',
  });
  const response = await fetch(url, {signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error(`Open-Meteo: HTTP ${response.status}`);
  const {daily} = await response.json();
  const summary = summarizeClimate(daily, latitude);
  if (summary.status === 'insufficiente' && summary.minimum70 === null) throw new Error('Storico insufficiente per creare la voce.');
  entries.push({name, latitude, longitude, timezone, summary});
  entries.sort((a,b) => a.name.localeCompare(b.name) || a.latitude-b.latitude || a.longitude-b.longitude);
  await mkdir(folder, {recursive:true});
  await writeFile(temporary, `[\n${entries.map(entry => '  ' + JSON.stringify(entry)).join(',\n')}\n]\n`);
  await rename(temporary, target);
  console.log(`${name}: riepilogo salvato nell’archivio ${country}.`);
}
