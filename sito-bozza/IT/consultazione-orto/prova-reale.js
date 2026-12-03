'use strict';

const places = {
  bologna: { lat: 44.4949, lon: 11.3426, tz: 'Europe/Rome', frost: '14 marzo', late: '20 aprile', frostDate: '03-14' },
  toronto: { lat: 43.6532, lon: -79.3832, tz: 'America/Toronto', frost: '20 aprile', late: '9 maggio', frostDate: '04-20' },
  tokyo: { lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', frost: '15 marzo', late: '5 aprile', frostDate: '03-15' },
  'cape-town': { lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg' },
};
const form = document.querySelector('#meteo-form');
const place = document.querySelector('#luogo');
const work = document.querySelector('#lavoro');
const crop = document.querySelector('#coltura');
const day = document.querySelector('#giorno');
const reference = document.querySelector('#orientamento');
const forecast = document.querySelector('#previsione');
const lunar = document.querySelector('#lunario');
const climate = document.querySelector('#clima');
const climateButton = document.querySelector('#analizza-clima');
const climateResult = document.querySelector('#esito-clima');
const substrate = document.querySelector('#substrato');
const temperatureInput = document.querySelector('#temperatura');
const substrateResult = document.querySelector('#esito-substrato');
const capeGuide = 'https://www.capetown.gov.za/local-and-communities/community-building-and-upliftment/start-a-food-revolution/what-to-grow-in-your-food-garden/';
const cropGuides = {
  lattuga: {
    diretta: 'Semina quando il terreno è lavorabile e il clima è fresco. Con il caldo prolungato la lattuga tende a montare a seme.',
    semenzaio: 'Puoi avviare le piantine al riparo e programmare il trapianto per un periodo fresco.',
    trapianto: 'Scegli un periodo fresco e abitua gradualmente le piantine alle condizioni esterne.',
  },
  fagiolino: {
    diretta: `Semina direttamente quando il rischio di gelate è passato e il terreno si è scaldato. Cornell indica circa ${ortoCrops.fagiolino.minimaTerrenoSeminaDirettaC} °C come minimo del terreno per la germinazione.`,
    semenzaio: 'La semina diretta è di norma preferibile perché il fagiolino può soffrire il trapianto.',
    trapianto: 'Il fagiolino può soffrire il trapianto. Se devi ancora iniziare, valuta la semina diretta in terreno caldo.',
  },
};
let request = 0;
const tomatoNightThreshold = ortoCrops.pomodoro.minimaNotturnaIndicativaTrapiantoC;
const tomatoNightMargin = ortoCrops.pomodoro.margineMinimaMediaMensileC;
const capeMonthlyMinima = [16.6, 16.5, 15, 12.2, 10.2, 8.1, 7.4, 7.9, 9.4, 11.5, 13.4, 15.6];
let climateRequest = 0;

function showClimateMonths(minima, source) {
  const monthName = new Intl.DateTimeFormat('it', { month: 'long', timeZone: 'UTC' });
  const groups = [[], [], []];
  minima.forEach((value, month) => {
    const category = value < tomatoNightThreshold ? 2 : value < tomatoNightThreshold + tomatoNightMargin ? 1 : 0;
    groups[category].push(monthName.format(Date.UTC(2020, month, 1)));
  });
  const [mild, borderline, cool] = groups.map(months => months.join(', ') || 'nessun mese');
  show(climateResult, 'Notti tipiche per il trapianto del pomodoro',
    `Minime medie di almeno ${tomatoNightThreshold + tomatoNightMargin} °C: ${mild}. Da ${tomatoNightThreshold} a meno di ${tomatoNightThreshold + tomatoNightMargin} °C: ${borderline}. Sotto i ${tomatoNightThreshold} °C: ${cool}.`);
  show(climateResult, 'Prima di trapiantare',
    `${source} Le medie servono a scegliere quando iniziare a controllare il meteo. Guarda le minime dei prossimi giorni e verifica che il terreno sia caldo, soprattutto nei mesi vicini alla soglia.`);
}

function monthlyMinima(daily) {
  const months = Array.from({ length: 12 }, () => ({ sum: 0, count: 0 }));
  daily.time.forEach((date, index) => {
    const value = daily.temperature_2m_min[index];
    if (!Number.isFinite(value)) return;
    const month = months[Number(date.slice(5, 7)) - 1];
    month.sum += value;
    month.count++;
  });
  if (months.some(month => month.count < 250)) throw new Error('Storico incompleto');
  return months.map(month => month.sum / month.count);
}

function updateClimate() {
  ++climateRequest;
  climateResult.replaceChildren();
  climate.hidden = !place.value || crop.value !== 'pomodoro' || work.value !== 'trapianto';
  if (!climate.hidden && place.value === 'cape-town') {
    showClimateMonths(capeMonthlyMinima, 'Dati della stazione aeroportuale di Città del Capo, 1991–2020.');
  }
}

climateButton.onclick = async () => {
  const local = places[place.value];
  if (climate.hidden || !local) return;
  const current = ++climateRequest;
  climateResult.replaceChildren();
  show(climateResult, 'Caricamento dello storico', 'Leggo le minime giornaliere di dieci anni.');
  try {
    const url = new URL('https://archive-api.open-meteo.com/v1/archive');
    url.search = new URLSearchParams({ latitude: local.lat, longitude: local.lon, timezone: local.tz,
      models: 'era5_land', daily: 'temperature_2m_min', start_date: '2015-01-01', end_date: '2024-12-31' });
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Storico non disponibile');
    const minima = monthlyMinima((await response.json()).daily);
    if (current !== climateRequest) return;
    climateResult.replaceChildren();
    showClimateMonths(minima, 'Rianalisi ERA5-Land via Open-Meteo, 2015–2024, per il punto vicino alla città.');
  } catch {
    if (current !== climateRequest) return;
    updateClimate();
    show(climateResult, 'Storico online · N/D', 'Il servizio non ha restituito una serie utilizzabile.', 'avviso');
  }
};

function show(target, title, description, className = 'risposta') {
  const box = document.createElement('section');
  const h = document.createElement('h3');
  const p = document.createElement('p');
  box.className = className;
  h.textContent = title;
  p.textContent = description;
  box.append(h, p);
  target.append(box);
}

function localDate(timeZone, instant = new Date()) {
  const fields = Object.fromEntries(new Intl.DateTimeFormat('en', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant).map(({ type, value }) => [type, value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}

function clearForecast() {
  ++request;
  forecast.replaceChildren();
}

function updateLunar(local, window = []) {
  lunar.replaceChildren();
  if (!local) return;
  if (work.value === 'trapianto') {
    show(lunar, 'Trapianto', 'Il lunario della prova contiene indicazioni per la semina. Per il trapianto consulta il periodo e gli avvisi meteo sopra.');
    return;
  }
  const wanted = ortoCrops[crop.value].lunarioSemina;
  const transitions = moonTransitions.map(([instant, phase]) => [localDate(local.tz, new Date(instant)), phase]);
  const selected = day.value;
  const phaseAt = date => {
    if (date < '2026-01-04' || date > '2027-12-31') return;
    return transitions.findLast(([transition]) => transition <= date);
  };
  const selectedPhase = selected && phaseAt(selected);
  if (selectedPhase) {
    const [transition, phase] = selectedPhase;
    const label = transition === selected ? (phase === 'crescente' ? 'luna nuova' : 'luna piena') : `luna ${phase}`;
    show(lunar, `Nel giorno scelto · ${label}`, wanted ? `Per la semina l’indicazione tradizionale è luna ${wanted}.` : 'Fase lunare nel fuso della città scelta.');
  } else {
    show(lunar, wanted ? `Semina in luna ${wanted} secondo la tradizione` : 'Fasi lunari della prova', 'La prova contiene le fasi lunari del 2026 e del 2027, a partire dal 4 gennaio 2026.');
  }
  if (!wanted || !window.length) return;
  if (!phaseAt(window[0]) || !phaseAt(window[1])) return;
  const format = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const matching = [];
  for (let ms = Date.parse(window[0]); ms <= Date.parse(window[1]); ms += 86400000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const [transition, phase] = phaseAt(date);
    if (phase === wanted && transition !== date) matching.push(format.format(ms));
  }
  show(lunar, 'Giorni del lunario nella finestra stimata', matching.length
    ? matching.join(', ')
    : 'Nella finestra stimata non ci sono giorni interi nella fase indicata dalla tradizione.');
}

function showSpringEstimate(local, offsets) {
  const year = (day.value || localDate(local.tz)).slice(0, 4);
  const anchor = Date.parse(`${year}-${local.frostDate}`);
  const format = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const dates = offsets.map(offset => format.format(anchor + offset * 86400000));
  const period = dates[0] === dates[1] ? `intorno al ${dates[0]}` : `${dates[0]} – ${dates[1]}`;
  show(reference, `Stima per la primavera · ${period} ${year}`,
    'Stima ottenuta combinando le indicazioni di GardenTrack con l’ultima gelata tipica del punto campione. Le condizioni del terreno e la previsione vicino alla data aiutano a decidere quando iniziare.');
  return offsets.map(offset => new Date(anchor + offset * 86400000).toISOString().slice(0, 10));
}

function updateReference() {
  clearForecast();
  reference.replaceChildren();
  const local = places[place.value];
  let window = [];
  substrate.hidden = !local || crop.value !== 'pomodoro' || work.value !== 'semenzaio';
  updateSubstrate();
  if (!local) {
    lunar.replaceChildren();
    return;
  }
  show(reference, 'Storico locale · 1991–2020', local.frost
    ? `Ultima gelata tipica: ${local.frost}. Più tardiva nella serie: ${local.late}.`
    : 'Nel punto campione non sono state stimate minime di 0 °C o meno tra luglio e dicembre nella serie storica.');
  const guide = cropGuides[crop.value];
  if (crop.value !== 'pomodoro') {
    const data = ortoCrops[crop.value];
    const offsets = data.giorniDaUltimaGelataPrimaverile[work.value];
    const guidance = guide?.[work.value];
    if (guidance) {
      show(reference, 'Indicazione per la coltura', guidance);
    } else {
      show(reference, 'Semina diretta all’aperto', offsets
        ? `Per ${data.nome.toLowerCase()} verifica che il terreno sia lavorabile prima di seminare in piena terra.`
        : `Per ${data.nome.toLowerCase()} il catalogo della prova offre un riferimento per la semina diretta. Scegli questa attività per consultarlo.`);
    }
    if (offsets && local.frostDate) {
      window = showSpringEstimate(local, offsets);
    }
  } else if (work.value !== 'diretta' && place.value === 'toronto') {
    const year = (day.value || localDate(local.tz)).slice(0, 4);
    const anchor = Date.parse(`${year}-${local.frostDate}`);
    const offsets = ortoCrops.pomodoro.giorniDaUltimaGelataPrimaverile[work.value];
    const dates = offsets.map(offset => new Date(anchor + offset * 86400000));
    window = dates.map(date => date.toISOString().slice(0, 10));
    const format = new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const rule = work.value === 'trapianto' ? 'da 7 a 14 giorni dopo' : 'da 6 a 8 settimane prima';
    const chosen = Date.parse(day.value);
    const position = Number.isFinite(chosen)
      ? chosen >= dates[0].getTime() && chosen <= dates[1].getTime()
        ? ' Il giorno scelto rientra nella finestra orientativa.'
        : ' Il giorno scelto è fuori dalla finestra orientativa.'
      : '';
    show(reference, `Toronto · ${format.format(dates[0])} – ${format.format(dates[1])} ${year}`,
      `Stima indicativa: GardenTrack suggerisce ${rule} dell’ultima gelata. Il calcolo usa la mediana storica di Toronto, non una conferma che il rischio di gelo sia finito.${position}`);
  }
  updateLunar(local, window);
  if (place.value === 'cape-town') {
    const link = document.createElement('a');
    link.href = capeGuide;
    link.textContent = 'Consulta il calendario degli ortaggi del Comune di Città del Capo';
    const p = document.createElement('p');
    p.append(link);
    reference.append(p);
  }
}

function updateSubstrate() {
  substrateResult.replaceChildren();
  if (substrate.hidden) return;
  const celsius = ortoCrops.pomodoro.substratoGerminazioneC;
  const range = `${celsius[0]}–${celsius[1]} °C`;
  if (!temperatureInput.value) {
    show(substrateResult, 'Riferimento per la germinazione', `OpenPlantDB indica un substrato a circa ${range}. Puoi usare questo intervallo per valutare il tuo semenzaio.`);
    return;
  }
  const c = temperatureInput.valueAsNumber;
  if (!Number.isFinite(c)) return;
  const check = c < celsius[0] ? 'Sotto l’intervallo indicativo' : c > celsius[1]
    ? 'Sopra l’intervallo indicativo' : 'Dentro l’intervallo indicativo';
  show(substrateResult, check, `Il riferimento di OpenPlantDB è circa ${range} nel substrato. Il confronto riguarda la germinazione, mentre il periodo di semina dipende anche dalle condizioni locali.`);
}

place.onchange = () => {
  const local = places[place.value];
  day.min = local ? localDate(local.tz) : '';
  day.value = local ? day.min : '';
  temperatureInput.value = '';
  updateReference();
};
form.addEventListener('change', event => {
  if (event.target === place || event.target === crop || event.target === work) updateClimate();
});
work.onchange = updateReference;
crop.onchange = () => {
  temperatureInput.value = '';
  updateReference();
};
day.oninput = updateReference;
temperatureInput.oninput = updateSubstrate;

const initialSelection = new URLSearchParams(location.search);
if (Object.hasOwn(places, initialSelection.get('luogo'))) {
  for (const select of [place, crop, work]) {
    const value = initialSelection.get(select.id);
    if (Array.from(select.options).some(option => option.value === value)) select.value = value;
  }
  place.onchange();
  updateClimate();
}

form.onsubmit = async event => {
  event.preventDefault();
  clearForecast();
  const current = request;
  const local = places[place.value];
  const selected = day.value;
  const method = work.value;
  if (!local || !selected) return;
  const daysAhead = (Date.parse(selected) - Date.parse(localDate(local.tz))) / 86400000;
  if (daysAhead < 0 || daysAhead > 6) {
    show(forecast, 'Giorno fuori dalla previsione della prova', 'Qui controlliamo oggi e i sei giorni successivi. Riprova quando la data si avvicina.');
    return;
  }
  show(forecast, 'Cerco la previsione', 'Controllo le temperature previste nel giorno scelto.');
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.search = new URLSearchParams({ latitude: local.lat, longitude: local.lon, timezone: local.tz,
      models: 'best_match', daily: 'temperature_2m_min,temperature_2m_max', start_date: selected, end_date: selected });
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Previsione non disponibile');
    const data = await response.json();
    const min = data.daily?.time?.[0] === selected ? data.daily.temperature_2m_min?.[0] : null;
    const max = data.daily?.temperature_2m_max?.[0];
    if (typeof min !== 'number' || !Number.isFinite(min)) throw new Error('Temperatura mancante');
    if (current !== request) return;
    forecast.replaceChildren();
    const temperature = `${new Intl.NumberFormat('it', { maximumFractionDigits: 1 }).format(min)} °C`;
    if (min <= 0 && method !== 'semenzaio') {
      show(forecast, 'Occhio alla gelata', `Minima prevista ${temperature}. Se devi trapiantare o seminare all’aperto, rinvia e ricontrolla la previsione.`, 'avviso');
    } else if (method === 'semenzaio') {
      show(forecast, 'Temperatura all’aperto', `Minima prevista ${temperature}. Per decidere se seminare al riparo, controlla la temperatura nel posto in cui tieni il semenzaio.`);
    } else if (crop.value === 'pomodoro' && method === 'trapianto' && min < tomatoNightThreshold) {
      show(forecast, 'Notte fredda per il pomodoro', `Minima prevista ${temperature}. Per piantine da trapiantare all’aperto, valuta di aspettare notti sopra i ${tomatoNightThreshold} °C.`, 'avviso');
    } else {
      show(forecast, 'Nessuna minima a 0 °C o meno nella previsione', `Minima prevista ${temperature}. La previsione riguarda le condizioni dell’aria nel giorno scelto.`);
    }
    if (crop.value === 'lattuga' && method !== 'semenzaio' && Number.isFinite(max) && max >= 27) {
      show(forecast, 'Giornata calda per la lattuga', `Massima prevista ${max.toLocaleString('it')} °C. Se il caldo persiste, può ostacolare la coltivazione. Controlla la varietà e valuta un momento più fresco.`, 'avviso');
    }
    if (crop.value === 'fagiolino' && method === 'diretta') {
      show(forecast, 'Controlla anche il terreno', `Per la germinazione considera circa ${ortoCrops.fagiolino.minimaTerrenoSeminaDirettaC} °C come minimo del terreno. La minima dell’aria da sola non dice se il terreno si è scaldato abbastanza.`);
    }
  } catch {
    if (current !== request) return;
    forecast.replaceChildren();
    show(forecast, 'Previsione · N/D', 'Il servizio meteo non ha restituito un dato utilizzabile.', 'avviso');
  }
};
