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
  } else if (timing) {
    add('Per trasformare questo riferimento in una data serve uno storico delle gelate adatto alla località.');
  } else if (activity.value === 'trapianto') {
    add('Consulta le altre attività per vedere le indicazioni disponibili per questa coltura.');
  }
}

function update(event) {
  const changed = fields.indexOf(event.target);
  if (changed >= 0) fields.slice(changed + 1).forEach(field => { field.value = ''; });
  const location = locations[normalize(country.value)];
  const options = document.querySelector('#citta-note');
  options.replaceChildren();
  if (location) {
    const option = document.createElement('option');
    option.value = location[0];
    options.append(option);
  }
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
