'use strict';

const form = document.querySelector('#ricerca');
const fields = ['paese', 'citta', 'categoria', 'pianta'].map(id => document.getElementById(id));
const [country, city, category, search] = fields;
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
  const location = locations[normalize(country.value)];
  const pilot = pilotIds[plant.idFontePrincipale];
  if (pilot && location && normalize(city.value) === normalize(location[0])) {
    const heading = document.createElement('h3');
    heading.textContent = 'Quando vuoi seminare o trapiantare?';
    const links = document.createElement('div');
    links.className = 'opzioni';
    for (const [work, label] of activities) {
      if (!timingText(plant, work) && !localWindow(plant, work, frost)) continue;
      const link = document.createElement('a');
      link.className = 'pulsante';
      link.href = `index.html?${new URLSearchParams({ luogo: location[1], coltura: pilot, lavoro: work })}#giorno`;
      link.textContent = label;
      links.append(link);
    }
    if (links.children.length) answer.append(heading, links);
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
