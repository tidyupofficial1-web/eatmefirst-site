'use strict';

const form = document.querySelector('#ricerca');
const fields = ['paese', 'citta', 'categoria', 'attivita', 'pianta'].map(id => document.getElementById(id));
const [country, city, category, activity, search] = fields;
const choices = document.querySelector('#risultati');
const count = document.querySelector('#conteggio');
const answer = document.querySelector('#risposta');
const locations = {
  italia: ['Bologna', 'bologna'], canada: ['Toronto', 'toronto'],
  giappone: ['Tokyo', 'tokyo'], sudafrica: ['Città del Capo', 'cape-town'],
};
const frostDates = {
  italia: { bologna: '03-14', milano: '03-22' },
  canada: { toronto: '04-20' },
  giappone: { tokyo: '03-15' },
};
const pilotIds = {
  tomato: 'pomodoro', 'lettuce-leaf': 'lattuga', 'beans-bush': 'fagiolino',
  carrot: 'carota', radish: 'ravanello', spinach: 'spinacio',
};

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
  const timing = timingText(plant, activity.value);
  const window = localWindow(plant, activity.value, frostDates[normalize(country.value)]?.[normalize(city.value)]);
  if (window) add(`Da quando: ${window.toLowerCase()}. Stima basata sullo storico delle gelate. Prima di iniziare, controlla il meteo e le condizioni del terreno.`);
  add(timing);
  if (activity.value !== 'trapianto') {
    const germination = plant.datiPerFonte.gardentrack.datiTempiOriginali.days_to_germination;
    const open = plant.datiPerFonte.openplantdb?.days_to_germination;
    const range = value => value?.min != null && value?.max != null ? `${value.min}–${value.max} giorni` : '';
    if (range(germination)) add(`Tempo indicativo di germinazione secondo GardenTrack: ${range(germination)}.`);
    if (range(open)) add(`Tempo indicativo di germinazione secondo OpenPlantDB: ${range(open)}.`);
  }
  const location = locations[normalize(country.value)];
  const pilot = pilotIds[plant.idFontePrincipale];
  if (pilot && location && normalize(city.value) === normalize(location[0])) {
    const link = document.createElement('a');
    link.className = 'pulsante';
    link.href = `index.html?${new URLSearchParams({ luogo: location[1], coltura: pilot, lavoro: activity.value })}`;
    link.textContent = 'Apri la consultazione con meteo e lunario';
    answer.append(link);
  } else if (timing && !window) {
    add('Per trasformare questo riferimento in una data serve uno storico delle gelate adatto alla località.');
  } else if (activity.value === 'trapianto') {
    add('Consulta le altre attività per vedere le indicazioni disponibili per questa coltura.');
  }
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
