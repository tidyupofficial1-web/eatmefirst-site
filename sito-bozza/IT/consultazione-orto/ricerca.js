'use strict';

const form = document.querySelector('#ricerca');
const fields = ['paese', 'citta', 'categoria', 'pianta'].map(id => document.getElementById(id));
const [country, city, category, search] = fields;
const choices = document.querySelector('#risultati');
const count = document.querySelector('#conteggio');
const answer = document.querySelector('#risposta');
const frostDates = {
  italia: { bologna: '03-14', milano: '03-22' },
  canada: { toronto: '04-20' },
  giappone: { tokyo: '03-15' },
};
const activities = [
  ['diretta', 'Semina all’aperto'],
  ['semenzaio', 'Semina al riparo'],
  ['trapianto', 'Trapianto o messa a dimora'],
];

function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function matches(plant, value) {
  const words = normalize(value).split(' ').filter(Boolean);
  return [plant.nome, plant.specie, ...plant.alias].some(name => {
    const key = normalize(name);
    return words.every(word => key.includes(word));
  });
}

function timingText(plant, work) {
  const timing = plant.datiPerFonte.gardentrack.datiTempiOriginali;
  const rule = work === 'diretta' ? timing.direct_sow_days_relative_last_frost
    : work === 'semenzaio' ? timing.start_indoors_weeks_before_last_frost
    : timing.transplant_days_after_last_frost;
  if (typeof rule === 'number' && rule === 0) return 'Riferimento GardenTrack: intorno all’ultima gelata primaverile.';
  if (!Number.isFinite(rule?.min) || !Number.isFinite(rule?.max)) return '';
  if (work === 'semenzaio') return `Riferimento GardenTrack: ${rule.min}–${rule.max} settimane prima dell’ultima gelata primaverile.`;
  if (rule.max < 0) return `Riferimento GardenTrack: ${Math.abs(rule.max)}–${Math.abs(rule.min)} giorni prima dell’ultima gelata primaverile.`;
  if (rule.min >= 0) return `Riferimento GardenTrack: ${rule.min}–${rule.max} giorni dopo l’ultima gelata primaverile.`;
  return `Riferimento GardenTrack: da ${Math.abs(rule.min)} giorni prima a ${rule.max} giorni dopo l’ultima gelata primaverile.`;
}

function localWindow(plant, work, frostDate, today = new Date()) {
  if (!frostDate) return '';
  const timing = plant.datiPerFonte.gardentrack.datiTempiOriginali;
  const rule = work === 'diretta' ? timing.direct_sow_days_relative_last_frost
    : work === 'semenzaio' ? timing.start_indoors_weeks_before_last_frost
    : timing.transplant_days_after_last_frost;
  const offsets = Number.isFinite(rule) ? [rule, rule] : [rule?.min, rule?.max];
  if (!offsets.every(Number.isFinite)) return '';
  if (work === 'semenzaio') offsets.reverse().forEach((value, index) => { offsets[index] = -7 * value; });
  const dateRange = year => offsets.map(offset => Date.parse(`${year}-${frostDate}`) + offset * 86400000);
  const year = today.getUTCFullYear();
  const startOfDay = Date.parse(today.toISOString().slice(0, 10));
  const current = dateRange(year);
  const [start, end] = current[1] < startOfDay ? dateRange(year + 1) : current;
  const format = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return start === end ? `Intorno al ${format.format(start)}` : `Dal ${format.format(start)} al ${format.format(end)}`;
}

function dateInZone(timeZone, date = new Date()) {
  const pieces = new Intl.DateTimeFormat('fr-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(date);
  return ['year', 'month', 'day'].map(type => pieces.find(part => part.type === type).value).join('-');
}

function countryCode(value) {
  const wanted = normalize(value);
  const names = ['it', 'en'].map(language => new Intl.DisplayNames(language, {type:'region', fallback:'none'}));
  for (const first of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    for (const second of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const code = first + second;
      const labels = names.map(format => format.of(code)).filter(Boolean);
      if (labels.length && [code, ...labels].some(label => normalize(label) === wanted)) return code;
    }
  }
}

async function readMeteo(endpoint, query, signal) {
  const response = await fetch(`${endpoint}?${new URLSearchParams(query)}`, {signal});
  if (!response.ok) throw new Error('Dati meteo non disponibili');
  return response.json();
}

function addDateCheck(plant) {
  const section = document.createElement('section');
  section.className = 'risposta';
  const heading = document.createElement('h3');
  heading.textContent = 'Quando vuoi seminare o trapiantare?';
  const work = document.createElement('select');
  work.setAttribute('aria-label', 'Attività da controllare');
  for (const [value, label] of activities) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    work.append(option);
  }
  const day = document.createElement('input');
  day.type = 'date';
  day.setAttribute('aria-label', 'Data da controllare');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Controlla meteo e lunario';
  const output = document.createElement('p');
  output.setAttribute('role', 'status');
  const notice = document.createElement('p');
  notice.textContent = 'Per il controllo inviamo a Open-Meteo Paese e città, poi le coordinate e la data. Basta il nome del comune.';
  const placeChoice = document.createElement('select');
  placeChoice.hidden = true;
  placeChoice.setAttribute('aria-label', 'Comune da usare per il meteo');
  let matches = [];
  button.onclick = async () => {
    const date = day.value;
    const method = work.value;
    if (!date) {
      output.textContent = 'Scegli una data da controllare.';
      return;
    }
    const signal = AbortSignal.timeout(15000);
    output.textContent = 'Controllo la località e la data…';
    button.disabled = true;
    try {
      if (!matches.length) {
        const code = countryCode(country.value);
        if (!code) {
          output.textContent = 'Paese non riconosciuto. Prova il nome in italiano o il codice a due lettere, per esempio IT.';
          return;
        }
        const geo = await readMeteo('https://geocoding-api.open-meteo.com/v1/search',
          {name:city.value.trim(), countryCode:code, language:'it', count:'30'}, signal);
        matches = (geo.results || []).filter(result => result.timezone && normalize(result.name) === normalize(city.value));
        if (!matches.length) {
          output.textContent = 'Comune non trovato. Controlla il nome della città e il Paese.';
          return;
        }
        if (matches.length > 1) {
          placeChoice.hidden = false;
          const blank = document.createElement('option');
          blank.value = '';
          blank.textContent = 'Scegli il comune tra quelli trovati';
          placeChoice.append(blank);
          matches.forEach((result, index) => {
            const option = document.createElement('option');
            option.value = String(index);
            option.textContent = [result.name, result.admin2, result.admin1, result.country].filter(Boolean).join(', ');
            placeChoice.append(option);
          });
        }
      }
      const place = matches.length === 1 ? matches[0] : placeChoice.value && matches[Number(placeChoice.value)];
      if (!place) {
        output.textContent = 'Ci sono più comuni con questo nome. Scegli quello giusto e ripeti il controllo.';
        return;
      }
      const today = dateInZone(place.timezone);
      const daysAhead = (Date.parse(date) - Date.parse(today)) / 86400000;
      const messages = [];
      if (daysAhead >= 0 && daysAhead <= 6) {
        try {
          const weather = await readMeteo('https://api.open-meteo.com/v1/forecast',
            {latitude:place.latitude, longitude:place.longitude, timezone:place.timezone, daily:'temperature_2m_min,temperature_2m_max', start_date:date, end_date:date}, signal);
          const min = weather.daily?.temperature_2m_min?.[0];
          const max = weather.daily?.temperature_2m_max?.[0];
          if (weather.daily?.time?.[0] !== date || !Number.isFinite(min) || !Number.isFinite(max)) throw new Error();
          messages.push(`${place.name}: minima ${min.toLocaleString('it')} °C, massima ${max.toLocaleString('it')} °C.`);
          if (method === 'semenzaio') messages.push('Per la semina al riparo, controlla la temperatura del terriccio.');
          else if (min <= 0) messages.push('Rischio di gelo all’aperto.');
          else if (method === 'trapianto' && plant.idFontePrincipale === 'tomato' && min < 10) messages.push('Notte fredda per trapiantare il pomodoro.');
        } catch {
          messages.push('Previsione: N/D.');
        }
      } else {
        messages.push('Il meteo è consultabile per oggi e i prossimi sei giorni, nel fuso della città scelta.');
      }
      if (date >= '2026-01-04' && date <= '2027-12-31') {
        const phase = moonTransitions.map(([instant, label]) => [dateInZone(place.timezone, new Date(instant)), label])
          .findLast(([transition]) => transition <= date);
        if (phase) {
          const [transition, label] = phase;
          const name = transition === date ? (label === 'crescente' ? 'nuova' : 'piena') : label;
          messages.push(`Lunario: luna ${name}.`);
        }
      }
      output.textContent = messages.join(' ');
    } catch {
      output.textContent = 'Ricerca del comune: N/D. Riprova tra poco.';
    } finally {
      button.disabled = false;
    }
  };
  section.append(heading, work, day, button, placeChoice, notice, output);
  answer.append(section);
}

function showPlant(plant) {
  answer.replaceChildren();
  const title = document.createElement('h2');
  title.textContent = plant.nome;
  answer.append(title);
  const add = text => {
    if (!text) return;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    answer.append(paragraph);
  };
  add(plant.specie);
  const frost = frostDates[normalize(country.value)]?.[normalize(city.value)];
  for (const [work, label] of activities) {
    const window = localWindow(plant, work, frost);
    const timing = timingText(plant, work);
    if (window) add(`${label}: ${window.toLowerCase()} (stima dallo storico delle gelate).`);
    else if (timing) add(`${label}. ${timing}`);
  }
  const germination = plant.datiPerFonte.gardentrack.datiTempiOriginali.days_to_germination;
  const open = plant.datiPerFonte.openplantdb?.days_to_germination;
  const range = value => value?.min != null && value?.max != null ? `${value.min}–${value.max} giorni` : '';
  if (range(germination)) add(`Tempo indicativo di germinazione secondo GardenTrack: ${range(germination)}.`);
  if (range(open)) add(`Tempo indicativo di germinazione secondo OpenPlantDB: ${range(open)}.`);
  addDateCheck(plant);
}

function update(event) {
  const changed = fields.indexOf(event.target);
  if (changed >= 0) fields.slice(changed + 1).forEach(field => { field.value = ''; });
  let visible = true;
  for (const field of fields) {
    field.closest('.campo').hidden = !visible;
    field.disabled = !visible;
    visible = visible && Boolean(field.value.trim());
  }
  answer.replaceChildren();
  choices.replaceChildren();
  count.textContent = '';
  if (search.disabled) return;
  const plants = assortment.filter(plant => plant.categoria === category.value && matches(plant, search.value));
  if (normalize(search.value) && plants.length === 1) {
    showPlant(plants[0]);
    return;
  }
  count.textContent = plants.length ? `${plants.length} ${plants.length === 1 ? 'coltura' : 'colture'}` : 'Nessuna corrispondenza in questa categoria.';
  for (const plant of plants) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondario';
    button.textContent = plant.nome;
    button.addEventListener('click', () => showPlant(plant));
    choices.append(button);
  }
}

form.addEventListener('input', update);
form.addEventListener('submit', event => event.preventDefault());
