'use strict';

const consultationAssets = new URL('./', document.currentScript.src);
const consultationLocale = document.documentElement.lang;
const messagesForLocale = window.ortoMessaggi ?? Object.create(null);
const tr = (message, ...values) => (messagesForLocale[message] ?? message)
  .replace(/\{(\d+)\}/g, (_, index) => values[index] ?? '');
const form = document.querySelector('#ricerca');
const fields = ['paese', 'citta', 'categoria', 'pianta'].map(id => document.getElementById(id));
const [country, city, category, search] = fields;
const question = document.querySelector('#domanda');
const locationLevel = document.querySelector('#livello-localita');
let selectedPlant = null;
let queryBeforeSelection;
let selectionVersion = 0;
const catalogLoads = new Map();
const catalogKeys = new Set(['ortaggi', 'aromatiche', 'fiori', 'piante_da_frutto', 'altre']);
window.ortoCataloghi = Object.create(null);
const choices = document.querySelector('#risultati');
const count = document.querySelector('#conteggio');
const answer = document.querySelector('#risposta');
const roseFilters = document.querySelector('#filtri-rose');
const roseFields = ['rosa-tipo', 'rosa-colore', 'rosa-fioritura'].map(id => document.getElementById(id));
const methodFilter = document.querySelector('#filtro-metodo');
const lightFilter = document.querySelector('#filtro-luce');
const frostDates = {
  italia: {
    bologna: { date: '03-14', latitude: 44.49, longitude: 11.34 },
    milano: { date: '03-22', latitude: 45.46, longitude: 9.19 },
  },
  canada: { toronto: { date: '04-20', latitude: 43.65, longitude: -79.38 } },
  giappone: { tokyo: { date: '03-15', latitude: 35.68, longitude: 139.65 } },
};
const activities = [
  ['diretta', tr("Semina all’aperto")],
  ['semenzaio', tr("Semina al riparo")],
  ['trapianto', tr("Trapianto o messa a dimora")],
];
const placementCalendars = new Map([
  ['cabbage', tr("trapiantare")], ['cavolo-verza', tr("trapiantare")], ['potato', tr("piantare i tuberi")],
]);
const potatoSoilGuide = 'https://www.canr.msu.edu/uploads/files/potato2011.pdf';
const mediterraneanPotatoCalendar = 'https://ecolotheque.montpellier3m.fr/sites/default/files/documents/Calendrier%20des%20cultures%20potag%C3%A8res.pdf';
const rosemaryGuide = 'https://www.rhs.org.uk/herbs/rosemary/grow-your-own';
const rosemaryAdvice = {
  trapianto:tr("Messa a dimora: preferisci la primavera, quando il terreno comincia a scaldarsi. Scegli un posto soleggiato con terreno ben drenato."),
  semenzaio:tr("Semina al riparo: la primavera è il periodo indicato."),
};
const regionalReferences = {
  IT: {
    provincia: {pavia: 'Pavia', milano: 'Milano', bologna: 'Bologna'},
    regione: {lombardia: 'Milano', 'emilia romagna': 'Bologna'},
  },
  FR: {
    provincia: {'bocche del rodano': 'Marsiglia', 'bouches du rhone': 'Marsiglia'},
    regione: {'ile de france': 'Parigi', 'provenza alpi costa azzurra': 'Marsiglia'},
  },
  CA: {regione: {ontario: 'Toronto'}},
  JP: {regione: {tokyo: 'Tokyo'}},
  ZA: {regione: {'provincia del capo occidentale': 'Città del Capo'}},
  AU: {regione: {tasmania: 'Hobart'}},
};
const sourceActivities = {
  direct: ['diretta', tr("Semina all’aperto")],
  'indoor-start': ['semenzaio', tr("Semina al riparo")],
  transplant: ['trapianto', tr("Trapianto o messa a dimora")],
  bulb: ['trapianto', tr("Messa a dimora dei bulbi")],
  tuber: ['trapianto', tr("Messa a dimora dei tuberi")],
  cutting: ['trapianto', tr("Messa a dimora della talea")],
  division: ['trapianto', tr("Messa a dimora dopo la divisione")],
};

function plantActivities(plant, mode) {
  const available = new Map(activities.filter(([work]) => timingText(plant, work)));
  if (plant.idFontePrincipale === 'rosemary') {
    available.set('trapianto', tr("Messa a dimora"));
    available.set('semenzaio', tr("Semina al riparo"));
  }
  if (plant.idFontePrincipale === 'potato') available.delete('diretta');
  const source = sourceActivities[plant.datiPerFonte.openplantdb?.sow_method];
  if (source) available.set(...source);
  if (plant.categoria === 'piante_da_frutto' && !available.size) available.set('trapianto', tr("Messa a dimora"));
  if (mode === 'gelate') available.delete('semenzaio');
  return [...available];
}

const methodWorks = {direct:'diretta', 'indoor-start':'semenzaio', transplant:'trapianto'};
const lightNames = {full:tr("pieno sole"), partial:tr("mezz’ombra"), shade:tr("ombra")};
const gardenLights = {full_sun:'full', partial_shade:'partial'};

function lightOptions(plant) {
  const {gardentrack, openplantdb} = plant.datiPerFonte;
  return [...new Set([gardenLights[gardentrack?.sun], openplantdb?.sun].filter(light => Object.hasOwn(lightNames, light)))];
}

function matchesFilters(plant, method, light) {
  const sourceMethod = plant.datiPerFonte.openplantdb?.sow_method;
  const work = methodWorks[method];
  const advised = plant.idFontePrincipale === 'rosemary' && rosemaryAdvice[work];
  if (method && sourceMethod !== method && !advised && !(work && timingText(plant, work))) return false;
  return !light || lightOptions(plant).includes(light);
}
const localTomatoGuides = {
  'ZA:citta del capo': {
    text: tr("Il Comune di Città del Capo pubblica un calendario orientativo di coltivazione. Consulta il calendario per i mesi indicati per il pomodoro."),
    url: 'https://www.capetown.gov.za/family-and-home/personal-health/nutritional-health/what-to-grow-in-your-food-garden/',
    label: tr("Calendario del Comune di Città del Capo"),
  },
  'AU:hobart': {
    text: tr("Per mettere a dimora il pomodoro, il Comune di Hobart indica un terreno tra 16 e 20 °C e consiglia di aspettare la fine del periodo delle ultime gelate e dei venti di ottobre."),
    url: 'https://www.hobartcity.com.au/Council/News-and-publications/Hobart-News/Tomatoes-and-Show-Day-fact-or-fiction',
    label: tr("Indicazioni del Comune di Hobart"),
  },
};
const frostHistory = new Map();
const searchNames = new WeakMap();
const supportedLanguages = new Set(['it', 'en', 'fr', 'de', 'es', 'pt', 'ja', 'ar']);
const localizedCropNames = window.ortoNomiLocali ?? {};

function visitorLocale(preferences) {
  let firstLocale;
  for (const tag of preferences) {
    try {
      const locale = new Intl.Locale(tag);
      firstLocale ??= locale;
      if (supportedLanguages.has(locale.language)) {
        return {language:locale.language, region:firstLocale.region};
      }
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  return {language:'it', region:firstLocale?.region};
}

const visitor = visitorLocale(navigator.languages || [navigator.language].filter(Boolean));
if (!country.value && /^[A-Z]{2}$/.test(visitor.region || '')) {
  const label = new Intl.DisplayNames(document.documentElement.lang, {type:'region', fallback:'none'}).of(visitor.region);
  if (label) country.value = label;
}
const italianAliases = {
  carrot: ['carote'], cucumbers: ['cetrioli'], eggplant: ['melanzane'],
  'squash-summer': ['zucchino', 'zucchini', 'zucchine', 'courgette'],
  'chard-swiss': ['bietole', 'bietola da costa', 'coste'], beets: ['barbabietole', 'rapa rossa'],
  arugula: ['rucola', 'ruchetta', 'rocket'], 'lettuce-leaf': ['lattughe da foglia', 'lattuga da taglio'],
  'beans-bush': ['fagiolino', 'fagiolini', 'cornetto', 'cornetti'],
  'french-marigold': ['tagete', 'tageti', 'garofano d india'],
  snapdragon: ['bocche di leone'], petunia: ['petunie'], strawberry: ['fragole'],
  fig: ['fichi'], peach: ['pesco', 'pesca', 'pesche'], grape: ['uva'],
  'common-jasmine': ['gelsomino officinale', 'gelsomino bianco'],
  'confederate-jasmine': ['rincospermo', 'gelsomino stellato'],
};

const jasmineNames = new Map([
  ['common-jasmine', 'Gelsomino comune'],
  ['jasmine-sambac', 'Gelsomino arabo'],
  ['confederate-jasmine', 'Falso gelsomino'],
]);

function normalize(value) {
  return value.normalize('NFKC').normalize('NFD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .replace(/[\u0640\u064B-\u0652\u0670]/g, '')
    .normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
}

const singularCropWords = new Map([
  ['fichi', 'fico'], ['peschi', 'pesco'], ['ceci', 'cece'], ['rose', 'rosa'],
  ['asparagi', 'asparago'], ['albicocchi', 'albicocco'], ['finocchi', 'finocchio'],
  ['gelsomini', 'gelsomino'],
]);

for (const {nome} of assortment) {
  const [mainName] = normalize(nome).split(/ (?:da|di) /);
  for (const word of mainName.split(' ')) {
    if (!/^[a-z]{3,}[aeo]$/.test(word)) continue;
    const plural = word.endsWith('io') ? word.slice(0, -1)
      : word.slice(0, -1) + (word.endsWith('a') ? 'e' : 'i');
    if (!singularCropWords.has(plural)) singularCropWords.set(plural, word);
  }
}

function singularCropQuery(value) {
  return value.split(' ').map(word => singularCropWords.get(word) ?? word).join(' ');
}

function cropDisplayName(plant) {
  return localizedCropNames[plant.idFontePrincipale]?.[consultationLocale]?.[0] ?? plant.nome;
}

function exactCropName(plant, query) {
  const knownNames = Object.values(localizedCropNames[plant.idFontePrincipale] ?? {}).flat();
  return [plant.nome, ...knownNames].some(name => normalize(name) === query);
}

function searchScore(plant, query) {
  if (!query) return 1;
  if (!searchNames.has(plant)) {
    searchNames.set(plant, [plant.nome, plant.specie, ...plant.alias,
      ...(italianAliases[plant.idFontePrincipale] || []),
      ...Object.values(localizedCropNames[plant.idFontePrincipale] || {}).flat(),
      ...(/^Jasminum\b/i.test(plant.specie) ? ['gelsomino'] : []),
      ...(/^Trachelospermum\b/i.test(plant.specie) ? ['gelsomino', 'falso gelsomino', 'rincospermo'] : []),
      ...(/\bvar\. sabauda\b/i.test(plant.specie) ? ['verza', 'cavolo verza'] : []),
      ...(plant.rosa ? Object.values(localizedCropNames.rose ?? {}).flat() : [])].map(normalize).filter(Boolean));
  }
  const [name, ...aliases] = searchNames.get(plant);
  if (name === query) return 4;
  if (aliases.includes(query)) return 3;
  const words = query.split(' ');
  if ([name, ...aliases].some(label => label.startsWith(query))) return 2;
  return [name, ...aliases].some(label => {
    const parts = label.split(' ');
    return words.every(word => parts.some(part => part.startsWith(word)));
  }) ? 1 : 0;
}

function roseQuery(value) {
  if (/^(?:つる|ツル)\s*(?:バラ|ばら|薔薇)$/.test(value)) return ['rampicante', '', ''];
  const words = value.split(' ');
  if (!words.some(word => ['rosa', 'rose'].includes(word))) return null;
  const attributes = [
    {rampicante:'rampicante', rampicanti:'rampicante', arbustiva:'arbustiva', arbustive:'arbustiva', miniatura:'miniatura'},
    {rossa:'rosso', rosse:'rosso', bianca:'bianco', bianche:'bianco', gialla:'giallo', gialle:'giallo', arancione:'arancio', viola:'viola'},
    {rifiorente:'rifiorente', rifiorenti:'rifiorente'},
  ];
  const filters = attributes.map(group => words.map(word => Object.hasOwn(group, word) ? group[word] : '').find(Boolean) || '');
  if (!filters.some(Boolean) || !words.every(word => ['rosa', 'rose'].includes(word) || attributes.some(group => Object.hasOwn(group, word)))) return null;
  return filters;
}

function frostRule(plant, work) {
  if (plant.idFontePrincipale === 'cavolo-verza' && work === 'trapianto') {
    return {source:'Utah State University Extension', offsets:[-21, -14]};
  }
  const timing = plant.datiPerFonte.gardentrack?.datiTempiOriginali || {};
  const rule = work === 'diretta' ? timing.direct_sow_days_relative_last_frost
    : work === 'semenzaio' ? timing.start_indoors_weeks_before_last_frost
    : timing.transplant_days_after_last_frost;
  const garden = Number.isFinite(rule) ? [rule, rule] : [rule?.min, rule?.max];
  if (garden.every(Number.isFinite)) {
    const offsets = work === 'semenzaio' ? garden.map(weeks => -7 * weeks) : garden;
    return {source:'GardenTrack', offsets:offsets.sort((a, b) => a - b)};
  }
  const source = plant.datiPerFonte.openplantdb;
  const planting = source?.planting;
  if (planting?.anchor !== 'last_frost' || sourceActivities[source.sow_method]?.[0] !== work) return;
  const weeks = [planting.weeks?.min, planting.weeks?.max];
  if (weeks.every(Number.isFinite)) return {source:'OpenPlantDB', offsets:weeks.map(w => w * 7).sort((a, b) => a - b)};
}

function timingText(plant, work) {
  const rule = frostRule(plant, work);
  if (!rule) return '';
  const [start, end] = rule.offsets;
  if (start === 0 && end === 0) {
    return tr("La data indicativa coincide con quella dell’ultima gelata primaverile stimata per la zona ({0}).", rule.source);
  }
  const at = day => day === 0 ? tr("il giorno di riferimento")
    : `${Math.abs(day)} ${Math.abs(day) === 1 ? tr("giorno") : tr("giorni")} ${day < 0 ? tr("prima") : tr("dopo")}`;
  const range = start === end ? at(start)
    : `${start === 0 ? tr("dal giorno di riferimento") : tr("da {0}", at(start))} ${end === 0 ? tr("al giorno di riferimento") : tr("a {0}", at(end))}`;
  return tr("Riferimento {0} rispetto all’ultima gelata primaverile: {1}.", rule.source, range);
}

function plantingSeason(plant, work) {
  const source = plant.datiPerFonte.openplantdb;
  if (!source || sourceActivities[source.sow_method]?.[0] !== work) return '';
  return {fall:tr("autunno"), spring:tr("primavera"), summer:tr("estate"), winter:tr("inverno")}[source.planting?.anchor] || '';
}

function localDates(plant, work, frostDate, today = new Date(), nextSeason = false) {
  if (!frostDate) return [];
  const rule = frostRule(plant, work);
  if (!rule) return [];
  const dateRange = year => {
    const februaryEnd = new Date(Date.UTC(year, 2, 0)).getUTCDate();
    const anchor = frostDate === '02-29' ? `02-${februaryEnd}` : frostDate;
    return rule.offsets.map(offset => Date.parse(`${year}-${anchor}`) + offset * 86400000);
  };
  const year = today.getUTCFullYear();
  const day = Date.UTC(year, today.getUTCMonth(), today.getUTCDate());
  const previous = dateRange(year - 1);
  if (previous[0] <= day && day <= previous[1]) return previous;
  const current = dateRange(year);
  const next = dateRange(year + 1);
  return day > current[1] && (nextSeason || next[0] < Date.UTC(year + 1, 0, 1)) ? next : current;
}

function localWindow(plant, work, frostDate) {
  const [start, end] = localDates(plant, work, frostDate);
  if (start === undefined) return '';
  const format = new Intl.DateTimeFormat(consultationLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return start === end ? tr("Intorno al {0}", format.format(start)) : tr("Dal {0} al {1}", format.format(start), format.format(end));
}

function dateLabel(date) {
  return new Intl.DateTimeFormat(consultationLocale, {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(Date.parse(date));
}

const tomatoTransplantMin = 10;
const forecastDaysAhead = 3;
const moonDaysByZone = new Map();

function shiftDate(day, offset) {
  return new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
}

function moonPeriod(date, zone) {
  if (date < '2026-01-04' || date > '2036-12-31') return;
  if (!moonDaysByZone.has(zone)) {
    moonDaysByZone.set(zone, moonTransitions.map(([instant, label]) => [dateInZone(zone, new Date(instant)), label]));
  }
  const transitions = moonDaysByZone.get(zone);
  const index = transitions.findLastIndex(([transition]) => transition <= date);
  if (index < 0) return;
  const [transition, label] = transitions[index];
  if (transition === date) return {phase:label === 'crescente' ? 'nuova' : 'piena', from:date, to:date};
  const next = transitions[index + 1]?.[0];
  return {phase:label, from:shiftDate(transition, 1), to:next ? shiftDate(next, -1) : undefined};
}

function moonPhase(date, zone) {
  return moonPeriod(date, zone)?.phase || '';
}

function moonPeriodLabel({phase, from, to}) {
  if (from === to) return tr("luna {0} il {1}", tr(phase), dateLabel(from));
  const end = to ? dateLabel(to) : '';
  if (consultationLocale !== 'it') return end
    ? tr('luna {0} dal {1} al {2}', tr(phase), dateLabel(from), end)
    : tr('luna {0} dal {1}', tr(phase), dateLabel(from));
  return `luna ${phase} dal ${dateLabel(from)}${end ? ` ${/^(8|11) /.test(end) ? 'all’' : 'al '}${end}` : ''}`;
}

function lunarRule(plant, work) {
  const rules = lunarTraditions[plant.idFontePrincipale];
  return rules?.[work === 'diretta' || work === 'semenzaio' ? 'semina' : work];
}

function traditionLink(rule) {
  const link = document.createElement('a');
  link.href = rule.source;
  link.textContent = tr("Fonte della tradizione");
  return link;
}

function weatherProblem(min, plant, method) {
  if (method === 'semenzaio') return '';
  if (min <= 0) return tr("Rischio di gelo all’aperto.");
  if (method === 'trapianto' && plant.idFontePrincipale === 'tomato' && min < tomatoTransplantMin) return tr("Notte fredda per trapiantare il pomodoro.");
  return '';
}

function dateInZone(timeZone, date = new Date()) {
  const pieces = new Intl.DateTimeFormat('fr-CA', {timeZone, year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(date);
  return ['year', 'month', 'day'].map(type => pieces.find(part => part.type === type).value).join('-');
}

// ISO 3166-1 alpha-2 attivi. Intl conserva anche nomi associati a vecchi codici.
const isoCountries = new Set((
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT ' +
  'MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG ' +
  'UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
).split(' '));
let countryLabels;

function addCountrySuggestions() {
  const suggestions = document.createElement('datalist');
  suggestions.id = 'paesi-consultazione';
  const names = new Intl.DisplayNames(consultationLocale, {type:'region', fallback:'none'});
  const labels = [...isoCountries].map(code => names.of(code)).filter(Boolean);
  labels.sort(new Intl.Collator(consultationLocale).compare);
  suggestions.append(...labels.map(label => new Option(label, label)));
  country.after(suggestions);
  country.setAttribute('list', suggestions.id);
}
addCountrySuggestions();

function countryCode(value) {
  const wanted = normalize(value);
  if (wanted === 'olanda' || wanted === 'holland') return 'NL';
  if (['inghilterra', 'england', 'uk'].includes(wanted)) return 'GB';
  if (['montecarlo', 'monte carlo'].includes(wanted)) return 'MC';
  if (isoCountries.has(wanted.toUpperCase())) return wanted.toUpperCase();
  if (!wanted) return;
  if (!countryLabels) {
    countryLabels = new Map();
    for (const language of supportedLanguages) {
      const format = new Intl.DisplayNames(language, {type:'region', fallback:'none'});
      for (const code of isoCountries) {
        const label = format.of(code);
        if (label && !countryLabels.has(normalize(label))) countryLabels.set(normalize(label), code);
      }
    }
  }
  return countryLabels.get(wanted);
}

const seedShops = [
  {id: 'garden-seeds-market', name: 'Garden Seeds Market', url: 'https://gardenseedsmarket.com/semi/', countries: 'IT SM VA'},
  {id: 'mr-seed', name: 'mr.seed', url: 'https://www.mrseed.eu/en', countries: 'BE NL LU CZ SK EE LV LT HR SI'},
  {id: 'graines-qin', name: 'Graines Qin', url: 'https://grainesqin.com/', countries: 'FR MC', categories: ['ortaggi', 'aromatiche']},
  {id: 'runabergs', name: 'Runåbergs Fröer', url: 'https://en.runabergsfroer.se/', countries: 'DK FI SE'},
  {id: 'takii', name: 'Takii', url: 'https://shop.takii.co.jp/shop/', countries: 'JP'},
  {id: 'burpee', name: 'Burpee', url: 'https://www.burpee.com/', countries: 'US'},
  {id: 'west-coast-seeds', name: 'West Coast Seeds', url: 'https://www.westcoastseeds.com/', countries: 'CA'},
  {id: 'samenhaus', name: 'Samenhaus', url: 'https://www.samenhaus.de/', countries: 'DE'},
  {id: 'reinsaat', name: 'ReinSaat', url: 'https://www.reinsaat.at/shop/DE/', countries: 'AT'},
  {id: 'zollinger-bio', name: 'Zollinger Bio', url: 'https://www.zollinger.bio/', countries: 'CH'},
  {id: 'chiltern-seeds', name: 'Chiltern Seeds', url: 'https://www.chilternseeds.co.uk/', countries: 'GB IS'},
  {id: 'seeds-ireland', name: 'Seeds Ireland', url: 'https://seedsireland.ie/', countries: 'IE'},
  {id: 'the-seed-collection', name: 'The Seed Collection', url: 'https://www.theseedcollection.com.au/', countries: 'AU'},
  {id: 'kings-seeds', name: 'Kings Seeds', url: 'https://www.kingsseeds.co.nz/', countries: 'NZ'},
  {id: 'verdor', name: 'Verdor', url: 'https://verdor.cl/', countries: 'CL'},
  {id: 'mundo-huertas', name: 'Mundo Huertas', url: 'https://tienda.mundohuertas.com.ar/', countries: 'AR'},
  {id: 'semente-rara', name: 'Semente Rara', url: 'https://www.sementerara.com.br/', countries: 'BR'},
  {id: 'futuagro', name: 'Futuagro', url: 'https://futuagrocol.com/', countries: 'CO', categories: ['ortaggi']},
  {id: 'latamseeds', name: 'Latamseeds', url: 'https://www.latamseeds.mx/', countries: 'MX', categories: ['ortaggi']},
  {id: 'sementezona', name: 'SementeZona', url: 'https://sementezona.pt/', countries: 'PT'},
  {id: 'planeta-huerto', name: 'Planeta Huerto', url: 'https://www.planetahuerto.es/', countries: 'ES'},
  {id: 'seednet-greece', name: 'Seednet', url: 'https://www.seednet.gr/', countries: 'GR', categories: ['ortaggi']},
  {id: 'solhatt', name: 'Solhatt', url: 'https://solhatt.no/butikk/', countries: 'NO'},
  {id: 'seme-semena', name: 'Seme Semena', url: 'https://www.semesemena.co.rs/', countries: 'RS', categories: ['ortaggi']},
  {id: 'agrobee', name: 'Agro&Bee', url: 'https://agrobee.ba/', countries: 'BA', categories: ['ortaggi']},
  {id: 'semenarna-sk', name: 'Semenarna SK', url: 'https://shop.zemjodelie.mk/prodavac/semenarna-sk/', countries: 'MK', categories: ['ortaggi', 'aromatiche', 'fiori']},
];
const seedShopByCountry = new Map(seedShops.flatMap(shop =>
  shop.countries.split(' ').map(code => [code, shop])
));
const shopLinkText = {
  it: 'Cerca {crop} su {shop}',
  en: 'Look for {crop} at {shop}',
  fr: 'Chercher « {crop} » chez {shop}',
  de: '„{crop}“ bei {shop} suchen',
  es: 'Busca {crop} en {shop}',
  pt: 'Busque {crop} na loja {shop}',
  ja: '{shop}で「{crop}」を探す',
  ar: 'ابحث عن {crop} لدى {shop}',
};
let seedShopCard;

function showSeedShop(plant) {
  seedShopCard?.remove();
  const shop = seedShopByCountry.get(countryCode(country.value));
  if (!shop || (shop.categories && !shop.categories.includes(plant.categoria))) return;

  const localized = localizedCropNames[plant.idFontePrincipale]?.[consultationLocale]?.[0];
  const species = plant.specie?.match(/^\p{Lu}[\p{L}-]+\s+(?:[×x]\s+)?\p{Ll}[\p{L}-]+/u)?.[0];
  const crop = localized || (plant.nome.length <= 36 ? plant.nome : species || plant.nome);
  const language = consultationLocale.toLowerCase().split('-')[0];
  const label = (shopLinkText[language] ?? shopLinkText.en)
    .replace(/\{(crop|shop)\}/g, (_, field) => field === 'crop' ? crop : shop.name);
  const link = document.createElement('a');
  link.href = shop.url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.addEventListener('click', () => window.goatcounter?.count?.({
    path: 'negozio-sementi-' + shop.id,
    title: shop.name,
    event: true,
    no_session: true,
    referrer: '',
  }));
  seedShopCard = document.createElement('aside');
  seedShopCard.className = 'alternativa negozio-sementi';
  seedShopCard.append(link);
  answer.after(seedShopCard);
}

async function readMeteo(endpoint, query, signal) {
  const response = await fetch(`${endpoint}?${new URLSearchParams(query)}`, {signal});
  if (!response.ok) throw new Error('Dati meteo non disponibili');
  return response.json();
}

const localPlaceAliases = new Map([
  ['FR', new Map([['paris', 'Parigi'], ['marseille', 'Marsiglia'], ['bouches du rhone', 'Bocche del Rodano']])],
  ['JP', new Map([['東京', 'Tokyo'], ['tokio', 'Tokyo'], ['toquio', 'Tokyo'], ['大阪', 'Osaka'], ['札幌', 'Sapporo']])],
  ['JO', new Map([['عمان', 'Amman']])],
  ['MA', new Map([['الرباط', 'Rabat']])],
  ['NL', new Map([['groningen', 'Groninga']])],
  ['KR', new Map([['seoul', 'Seul'], ['서울', 'Seul']])],
  ['IN', new Map([['new delhi', 'Nuova Delhi'], ['नई दिल्ली', 'Nuova Delhi']])],
  ['VN', new Map([['ha noi', 'Hanoi'], ['ha noi city', 'Hanoi']])],
]);

function localPlaceName(code, name) {
  return localPlaceAliases.get(code)?.get(normalize(name)) ?? name.trim();
}

async function resolvePlaces(countryName, cityName, level = 'comune') {
  const code = countryCode(countryName);
  if (!code || cityName.trim().length < 2) return [];
  const enteredName = localPlaceName(code, cityName);
  const name = level === 'regione' ? regionalReferences[code]?.regione?.[normalize(enteredName)]
    : regionalReferences[code]?.[level]?.[normalize(enteredName)] ?? enteredName;
  if (!name) return [];
  const geo = await readMeteo('https://geocoding-api.open-meteo.com/v1/search',
    {name, countryCode:code, language:'it', count:'30'}, AbortSignal.timeout(10000));
  const found = (geo.results || []).filter(result => result.country_code === code && result.timezone
    && Number.isFinite(result.latitude) && Number.isFinite(result.longitude)
    && (!result.feature_code || result.feature_code.startsWith('PPL')));
  const exact = found.filter(result => normalize(result.name) === normalize(name));
  if (level === 'comune') return exact.length ? exact : found.filter(result => result.feature_code !== 'PPLX');
  if (level === 'regione') return exact.filter(result => normalize(result.admin1 || '') === normalize(cityName));
  if (level === 'provincia') {
    const province = normalize(enteredName);
    const provincial = exact.filter(result => normalize(result.admin2 || '').replace(/^(provincia|citta metropolitana) di /, '') === province);
    if (provincial.length) return provincial;
    if (name === enteredName) return exact.map(result => ({...result, communeReference:true}));
  }
  return [];
}

const localityCatalogs = new Map();

async function suggestedPlaces(code, name, level, point) {
  if (!localityCatalogs.has(code)) {
    localityCatalogs.set(code, fetch(new URL(`localita/${code}.json`, consultationAssets), {signal: AbortSignal.timeout(6000)})
      .then(response => response.ok ? response.json() : null)
      .catch(() => {
        localityCatalogs.delete(code);
        return null;
      }));
  }
  const catalog = await localityCatalogs.get(code);
  if (!catalog) return [];
  const {regions, provinces, places} = catalog;
  const areaName = value => normalize(value).replace(/^(provincia|regione|citta metropolitana) di /, '');
  const areas = level === 'provincia' ? provinces : regions;
  const keys = new Set(Object.keys(areas).filter(key => areas[key].some(label => areaName(label) === areaName(name))));
  const longitudeScale = point ? Math.cos(point.latitude * Math.PI / 180) : 1;
  const distance = row => Math.hypot(row[1] - point.latitude,
    ((row[2] - point.longitude + 540) % 360 - 180) * longitudeScale) * 111;
  const score = row => distance(row) + (Number.isFinite(point.elevation) && Number.isFinite(row[7])
    ? Math.min(20, Math.abs(point.elevation - row[7]) / 40) : 0);
  const matches = point
    ? places.filter(row => distance(row) <= 35 && normalize(row[0]) !== normalize(point.name))
      .map(row => ({row, score:score(row)})).sort((a,b) => a.score - b.score).map(match => match.row)
    : places.filter(row => keys.has(level === 'provincia' ? `${row[4]}.${row[5]}` : row[4]))
      .sort((a,b) => b[6] - a[6]);
  return matches.slice(0, 3).map(([name, latitude, longitude, timezone, region, province, population, elevation]) => ({
    name, latitude, longitude, timezone, elevation, country_code:code, fallbackReference:true,
    admin1:regions[region]?.[0], admin2:provinces[`${region}.${province}`]?.[0],
  }));
}

function nextTomatoWindow(today, mild) {
  const dayMs = 86400000;
  const first = Date.parse(today);
  const isMild = date => mild.has(new Date(date).toISOString().slice(5, 10));
  const stable = date => Array.from({length:14}, (_, i) => date + i * dayMs).filter(isMild).length >= 12;
  for (let start = first; start < first + 366 * dayMs; start += dayMs) {
    if (!isMild(start) || !stable(start)) continue;
    let end = start;
    while (end < start + 365 * dayMs && stable(end + dayMs)) end += dayMs;
    let beginning = start;
    while (beginning > start - 6 * dayMs && stable(beginning - dayMs)) beginning -= dayMs;
    if (end === start + 365 * dayMs) return [start];
    if (end - beginning >= 6 * dayMs) return [start, end];
    start = end;
  }
  return [];
}

const climateStorageKey = 'ortofirst.clima.era5-land.1991-2020.v1';
const climateCatalogLoads = new Map();

function climateCatalog(code) {
  if (!/^[A-Z]{2}$/.test(code)) return Promise.resolve([]);
  if (!climateCatalogLoads.has(code)) {
    const request = fetch(new URL(`clima/${code}.json`, consultationAssets), {signal:AbortSignal.timeout(5000)})
      .then(response => response.ok ? response.json() : [])
      .catch(() => []);
    climateCatalogLoads.set(code, request);
  }
  return climateCatalogLoads.get(code);
}

function savedClimate() {
  try {
    const saved = JSON.parse(localStorage.getItem(climateStorageKey));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function climateResult({status, date, mild, minimum70}) {
  const mildTomatoDays = minimum70
    ? new Set(Object.keys(minimum70).filter(day => minimum70[day] >= tomatoTransplantMin))
    : Array.isArray(mild) ? new Set(mild) : null;
  if (mildTomatoDays?.has('02-28') && mildTomatoDays.has('03-01')) mildTomatoDays.add('02-29');
  return {status, date, mildTomatoDays};
}

async function loadClimate(latitude, longitude, timezone) {
  const [data, {summarizeClimate}] = await Promise.all([
    readMeteo('https://archive-api.open-meteo.com/v1/archive', {
      latitude, longitude, timezone,
      start_date:'1991-01-01', end_date:'2020-12-31', daily:'temperature_2m_min', models:'era5_land',
    }, AbortSignal.timeout(15000)),
    import('./clima-storico.mjs'),
  ]);
  return summarizeClimate(data.daily, latitude);
}

async function frostForPlace(place, useTomatoSeason = false) {
  const {country_code:code, latitude, longitude, timezone} = place;
  const samePoint = entry => entry.timezone === timezone
    && Math.hypot(latitude - entry.latitude, longitude - entry.longitude) < 0.015;
  const shared = (await climateCatalog(code)).find(samePoint);
  if (shared) return climateResult(shared.summary);
  const initial = archivedClimates.find(entry => entry.code === code && samePoint(entry));
  if (initial) return climateResult({...initial, mild:initial.mild.split(' ').filter(Boolean)});
  const key = `${code}:${latitude}:${longitude}:${timezone}`;
  if (frostHistory.has(key)) return frostHistory.get(key);
  const saved = savedClimate().find(([id]) => id === key);
  if (saved) return climateResult(saved[1]);
  const known = frostDates[normalize(country.value)]?.[normalize(place.name)];
  if (!useTomatoSeason && known && Math.hypot(place.latitude - known.latitude, place.longitude - known.longitude) < 0.1) return {status:'tipica', date:known.date};
  const request = loadClimate(latitude, longitude, timezone).then(summary => {
    if (summary.status !== 'insufficiente' || summary.minimum70 !== null) {
      try {
        const entries = savedClimate().filter(([id]) => id !== key);
        localStorage.setItem(climateStorageKey, JSON.stringify([[key, summary], ...entries].slice(0, 40)));
      } catch {
        // Il riepilogo resta disponibile per la sessione.
      }
    }
    return climateResult(summary);
  }).catch(error => {
    frostHistory.delete(key);
    throw error;
  });
  frostHistory.set(key, request);
  return request;
}

function addDateCheck(plant, matches, mode, confirmPlace = matches.length > 1, firstWork = '') {
  const section = document.createElement('section');
  section.className = 'risposta';
  const heading = document.createElement('h3');
  heading.textContent = mode === 'gelate' ? tr("Rischio di gelate per la data scelta") : tr("Quando conviene iniziare?");
  const work = document.createElement('select');
  work.setAttribute('aria-label', tr("Attività da controllare"));
  const applicable = plantActivities(plant, mode);
  for (const [value, label] of applicable) {
    const option = document.createElement('option');
    if (mode === 'gelate' && value === 'semenzaio') continue;
    option.value = value;
    option.textContent = label;
    work.append(option);
  }
  if (firstWork) work.value = firstWork;
  const day = document.createElement('input');
  day.type = 'date';
  day.readOnly = true;
  day.setAttribute('aria-label', mode === 'gelate' ? tr("Data da controllare") : tr("Data di coltivazione da controllare"));
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = mode === 'gelate' ? tr("Controlla il rischio di gelo") : tr("Controlla meteo e lunario");
  const output = document.createElement('p');
  output.setAttribute('role', 'status');
  const lunarPreview = document.createElement('p');
  lunarPreview.hidden = true;
  let weatherVersion = 0;
  const initialAdvice = document.createElement('p');
  const referenceNote = document.createElement('p');
  referenceNote.hidden = true;
  referenceNote.setAttribute('role', 'status');
  const placeChoice = document.createElement('select');
  placeChoice.hidden = true;
  placeChoice.setAttribute('aria-label', tr("Comune da usare per il meteo"));
  if (confirmPlace) {
    placeChoice.hidden = false;
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = tr("Scegli il comune tra i risultati");
    placeChoice.append(blank);
    matches.forEach((result, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = [result.name, result.admin2, result.admin1, result.country].filter(Boolean).join(', ');
      if (result.fallbackReference && Number.isFinite(result.elevation)) option.textContent += ` (${result.elevation} m)`;
      placeChoice.append(option);
    });
  }
  const chosenPlace = () => confirmPlace ? placeChoice.value && matches[Number(placeChoice.value)] : matches[0];
  const showMoonPreview = (place, selectedDate = '') => {
    const period = mode === 'gelate' || !place ? undefined : moonPeriod(selectedDate || dateInZone(place.timezone), place.timezone);
    lunarPreview.hidden = !period;
    if (!period) return;
    const rule = lunarRule(plant, work.value);
    const date = selectedDate ? dateLabel(selectedDate) : tr("oggi");
    lunarPreview.textContent = tr("Lunario ({0}): {1}. {2}", date, moonPeriodLabel(period), rule
      ? tr("La tradizione per questo lavoro indica luna {0}.", tr(rule.phase))
      : tr("Per questa coltura e attività manca un’indicazione tradizionale verificata."));
  };
  let localFrost;
  let localTomatoWindow;
  const placementWindow = method => method === 'trapianto' ? placementCalendars.get(plant.idFontePrincipale) : undefined;
  const windowFor = (today, method) => localTomatoWindow ?? localDates(plant, method, localFrost, new Date(today), true);
  const allowDateChoice = today => {
    day.min = today;
    day.removeAttribute('max');
    day.value = today;
    day.readOnly = false;
    day.hidden = false;
    button.hidden = false;
  };
  const suggestFirstDay = async () => {
    const request = ++weatherVersion;
    button.disabled = false;
    const place = chosenPlace();
    referenceNote.hidden = !place?.fallbackReference;
    referenceNote.textContent = place?.fallbackReference ? tr("Per questa stima usiamo i dati di {0}.", place.name) : '';
    day.value = '';
    day.hidden = true;
    day.readOnly = true;
    button.hidden = true;
    initialAdvice.textContent = '';
    output.textContent = '';
    localTomatoWindow = undefined;
    const transplant = mode !== 'gelate' && work.value === 'trapianto';
    showMoonPreview(transplant ? undefined : place);
    if (!place) return;
    const today = dateInZone(place.timezone);
    if (mode === 'gelate') {
      localFrost = undefined;
      initialAdvice.textContent = tr("Scegli una data per controllare il rischio di gelo all’aperto.");
      allowDateChoice(today);
      return;
    }
    if (!timingText(plant, work.value)) {
      localFrost = undefined;
      const season = plantingSeason(plant, work.value);
      const advice = plant.idFontePrincipale === 'rosemary' ? rosemaryAdvice[work.value] : '';
      if (transplant) {
        initialAdvice.textContent = [advice || (season ? tr("Periodo indicato dalla fonte: {0}.", season) : ''),
          tr("Per questa località non c’è una data di trapianto abbastanza affidabile. Usa il periodo indicato come orientamento, quando disponibile.")].filter(Boolean).join(' ');
        return;
      }
      initialAdvice.textContent = advice ? tr("{0} Puoi controllare il meteo di un giorno scelto da te.", advice) : season
        ? tr("Stagione indicata dalla fonte: {0}. Puoi controllare il meteo di una data scelta da te.", season)
        : tr("Il catalogo non indica un periodo per questo lavoro. Verifica le indicazioni della tua varietà sulla confezione o presso il vivaio. Puoi controllare il meteo di un giorno scelto da te.");
      allowDateChoice(today);
      day.value = '';
      return;
    }
    initialAdvice.textContent = tr("Cerco un riferimento nello storico delle temperature…");
    let history;
    const tomato = plant.idFontePrincipale === 'tomato' && work.value === 'trapianto';
    try {
      history = await frostForPlace(place, tomato);
      if (request !== weatherVersion || !section.isConnected) return;
      localFrost = history.date;
      if (tomato && history.mildTomatoDays) localTomatoWindow = nextTomatoWindow(today, history.mildTomatoDays);
    } catch {
      if (request === weatherVersion) {
        localFrost = undefined;
        initialAdvice.textContent = transplant ? tr("Per questa località non c’è una data di trapianto abbastanza affidabile. Usa il periodo indicato come orientamento, quando disponibile.")
          : tr("Lo storico delle temperature non è disponibile. Puoi controllare il meteo di una data scelta da te.");
        if (transplant) return;
        allowDateChoice(today);
        day.value = '';
      }
      return;
    }
    const [start, end] = windowFor(today, work.value);
    day.min = today;
    if (start === undefined) {
      if (transplant && plant.idFontePrincipale === 'apricot') {
        initialAdvice.textContent = tr("Se l’albicocco è a radice nuda, piantalo tra fine inverno e inizio primavera, mentre è ancora a riposo e prima che si aprano le gemme. Se è in vaso, puoi piantarlo anche in altri periodi, evitando i giorni molto caldi. Per questa località la stagione è un riferimento orientativo.");
        const source = document.createElement('a');
        source.href = 'https://ipm.ucanr.edu/home-and-landscape/cultural-tips-for-growing-apricot/';
        source.textContent = 'University of California · ' + tr("Albicocco");
        initialAdvice.append(document.createElement('br'), source);
        return;
      }
      if (transplant && plant.idFontePrincipale !== 'potato') {
        const season = plantingSeason(plant, work.value);
        initialAdvice.textContent = [season ? tr("Periodo indicato dalla fonte: {0}.", season) : '',
          tr("Per questa località non c’è una data di trapianto abbastanza affidabile. Usa il periodo indicato come orientamento, quando disponibile.")].filter(Boolean).join(' ');
        return;
      }
      if (plant.idFontePrincipale === 'potato' && work.value === 'trapianto') {
        const mediterranean = place.country_code === 'FR' && normalize(place.name) === 'marsiglia';
        const year = Number(today.slice(0, 4)) + (Number(today.slice(5, 7)) > 2 ? 1 : 0);
        initialAdvice.textContent = mediterranean
          ? tr("Per Marsiglia puoi usare febbraio {0} come riferimento orientativo per piantare i tuberi, secondo il calendario mediterraneo di Montpellier. ", year)
          : tr("Lo storico locale non basta per suggerire una data. ");
        initialAdvice.append(document.createTextNode(tr("Verifica che il terreno sia lavorabile e abbia raggiunto circa 7 °C alla profondità di impianto.") + ' '));
        const link = document.createElement('a');
        link.href = mediterranean ? mediterraneanPotatoCalendar : potatoSoilGuide;
        link.textContent = mediterranean ? tr("Calendario mediterraneo di Montpellier") : tr("Guida alla coltivazione della patata");
        initialAdvice.append(link);
        return;
      }
      initialAdvice.textContent = localTomatoWindow
        ? tr("Lo storico delle minime non individua un periodo abbastanza mite per consigliare il trapianto all’aperto. Puoi controllare una data scelta da te.")
        : history.status === 'assente'
        ? tr("Nello storico del punto campione, nel semestre esaminato, non risultano gelate. Puoi scegliere una data e controllare il meteo.")
        : history.status === 'saltuaria'
          ? tr("Nello storico ci sono gelate saltuarie. Puoi scegliere una data e controllare il meteo.")
          : tr("Lo storico non basta per stimare l’ultima gelata. Puoi scegliere una data e controllare il meteo.");
      const guide = plant.idFontePrincipale === 'tomato' && work.value === 'trapianto'
        ? localTomatoGuides[`${place.country_code}:${normalize(place.name)}`] : undefined;
      if (guide) {
        const link = document.createElement('a');
        link.href = guide.url;
        link.textContent = guide.label;
        initialAdvice.append(document.createElement('br'), document.createTextNode(`${guide.text} `), link);
      }
      allowDateChoice(today);
      day.value = '';
      return;
    }
    if (Date.parse(today) > end) {
      initialAdvice.textContent = tr("Sconsigliato: il periodo primaverile stimato per quest’anno è terminato il {0}.", dateLabel(new Date(end).toISOString().slice(0, 10)));
      return;
    }
    const firstDate = new Date(Math.max(start, Date.parse(today))).toISOString().slice(0, 10);
    const inWindow = Date.parse(today) >= start;
    const placement = placementWindow(work.value);
    const dateSpan = end === undefined || start === end ? '' : tr(" Finestra stimata dal {0} al {1}.", dateLabel(new Date(start).toISOString().slice(0, 10)), dateLabel(new Date(end).toISOString().slice(0, 10)));
    const climateNote = localTomatoWindow && end === undefined
      ? tr("Lo storico delle minime non indica una chiusura per il freddo. Verifica anche le condizioni della stagione e il caldo. ")
      : localTomatoWindow ? tr("La stima si basa sulle minime notturne storiche. ") : '';
    if (transplant) {
      initialAdvice.textContent = tr("Prima data orientativa{0}: {1}.{2} {3}", placement ? tr(" per {0}", placement) : '', dateLabel(firstDate), dateSpan, climateNote);
      if (!inWindow) return;
      initialAdvice.textContent += tr(" Oggi rientra nel periodo stimato. Scegli una data per controllare meteo e lunario.");
      allowDateChoice(today);
      if (end !== undefined) day.max = new Date(end).toISOString().slice(0, 10);
      day.value = firstDate;
      return;
    }
    allowDateChoice(today);
    day.value = firstDate;
    initialAdvice.textContent = tr("Prima data orientativa{0}: {1}.{2} {3}Puoi cambiare la data da controllare.", placement ? tr(" per {0}", placement) : '', dateLabel(day.value), dateSpan, climateNote);
    button.onclick();
  };
  work.onchange = suggestFirstDay;
  placeChoice.onchange = suggestFirstDay;
  day.oninput = () => {
    ++weatherVersion;
    output.textContent = '';
    button.disabled = false;
    showMoonPreview(day.validity.valid ? chosenPlace() : undefined, day.value);
  };
  button.onclick = async () => {
    const date = day.value;
    const request = ++weatherVersion;
    const method = work.value;
    if (!date) {
      output.textContent = tr("Scegli una data da controllare.");
      return;
    }
    if (method === 'trapianto' && mode !== 'gelate' && !day.reportValidity()) return;
    const signal = AbortSignal.timeout(15000);
    output.textContent = tr("Controllo la data…");
    button.disabled = true;
    try {
      const place = chosenPlace();
      if (!place) {
        output.textContent = tr("Ci sono più comuni con questo nome. Scegli quello giusto e ripeti il controllo.");
        return;
      }
      const today = dateInZone(place.timezone);
      const daysAhead = (Date.parse(date) - Date.parse(today)) / 86400000;
      if (daysAhead < 0) {
        output.textContent = tr("Scegli una data da oggi in poi, nel fuso della città scelta.");
        return;
      }
      const forecastEnd = shiftDate(today, forecastDaysAhead);
      const forecastReminder = day => tr("Per il meteo, ricontrolla dal {0}.", dateLabel(shiftDate(day, -forecastDaysAhead)));
      const messages = [tr("Data scelta: {0}.", dateLabel(date))];
      const [start, finish] = windowFor(today, method);
      if (start !== undefined && Date.parse(date) < start) {
        messages.push(tr("La data precede l’inizio della finestra orientativa, il {0}.", dateLabel(new Date(start).toISOString().slice(0, 10))));
      } else if (finish !== undefined && Date.parse(date) > finish) {
        messages.push(tr("Sconsigliato: la data è oltre la fine della finestra orientativa, il {0}.", dateLabel(new Date(finish).toISOString().slice(0, 10))));
      }
      const rule = mode === 'gelate' ? undefined : lunarRule(plant, method);
      const desiredMoon = rule?.phase;
      const period = mode === 'gelate' ? undefined : moonPeriod(date, place.timezone);
      const phase = period?.phase;
      if (phase) lunarPreview.hidden = true;
      let suitableWeather;
      let problem = '';
      if (daysAhead <= forecastDaysAhead) {
        try {
          const weather = await readMeteo('https://api.open-meteo.com/v1/forecast',
            {latitude:place.latitude, longitude:place.longitude, timezone:place.timezone, daily:'temperature_2m_min,temperature_2m_max', start_date:date, end_date:forecastEnd}, signal);
          const min = weather.daily?.temperature_2m_min?.[0];
          const max = weather.daily?.temperature_2m_max?.[0];
          if (weather.daily?.time?.[0] !== date || !Number.isFinite(min) || !Number.isFinite(max)) throw new Error();
          messages.push(tr("{0}: minima {1} °C, massima {2} °C.", place.name, min.toLocaleString(consultationLocale), max.toLocaleString(consultationLocale)));
          if (method === 'semenzaio') messages.push(tr("Per la semina al riparo, controlla la temperatura del terriccio."));
          const issue = temperature => weatherProblem(temperature, plant, mode === 'gelate' ? 'diretta' : method);
          problem = issue(min);
          if (method !== 'semenzaio') {
            suitableWeather = new Set(weather.daily.time.filter((candidate, i) => {
              const candidateMin = weather.daily.temperature_2m_min[i];
              return Number.isFinite(candidateMin) && !issue(candidateMin);
            }));
          }
          if (problem) {
            messages.push(problem);
            messages.push(method === 'trapianto' ? tr("Rimanda il trapianto all’aperto.") : tr("Rimanda la semina all’aperto."));
          } else if (mode === 'gelate') messages.push(tr("La minima prevista resta sopra 0 °C."));
          else if (method !== 'semenzaio') messages.push(tr("Le minime previste non segnalano problemi per la data scelta."));
        } catch {
          messages.push(tr("Previsione: N/D."));
        }
      } else {
        messages.push(tr("La previsione per la data scelta non è ancora disponibile. {0}", forecastReminder(date)));
      }
      if (period) {
        messages.push(tr("Lunario: {0}.", moonPeriodLabel(period)));
        messages.push(desiredMoon
          ? phase === desiredMoon
            ? tr("Data compatibile con la luna {0}, secondo la tradizione.", tr(desiredMoon))
            : tr("La tradizione per questo lavoro indica luna {0}.", tr(desiredMoon))
          : tr("Manca una regola verificata per questa coltura e attività."));
      }
      if (problem || (phase && desiredMoon && phase !== desiredMoon)) {
        const forecastLimit = Date.parse(forecastEnd);
        const searchLimit = desiredMoon && phase ? Date.parse(date) + 35 * 86400000 : forecastLimit;
        const limit = Math.min(finish ?? searchLimit, searchLimit);
        let next;
        let nextLunar;
        for (let ms = Math.max(start ?? -Infinity, Date.parse(date) + 86400000); ms <= limit; ms += 86400000) {
          const candidate = new Date(ms).toISOString().slice(0, 10);
          if (desiredMoon && phase && moonPhase(candidate, place.timezone) !== desiredMoon) continue;
          if (suitableWeather && !suitableWeather.has(candidate)) {
            if (desiredMoon && phase && ms > forecastLimit) {
              nextLunar = candidate;
              break;
            }
            continue;
          }
          next = candidate;
          break;
        }
        if (next) {
          if (method === 'semenzaio') {
            messages.push(tr("Alternativa secondo il lunario: {0}. Verifica la temperatura del terriccio.", dateLabel(next)));
          } else if (suitableWeather) {
            messages.push(tr("Prima alternativa compatibile con le minime previste: {0}.", dateLabel(next)));
          } else {
            messages.push(tr("Alternativa secondo il lunario: {0}. {1}", dateLabel(next), next > forecastEnd ? forecastReminder(next) : tr("La previsione è ancora da verificare.")));
          }
        }
        else {
          messages.push(suitableWeather ? tr("Nessuna alternativa compatibile entro la previsione disponibile.")
            : finish === undefined ? tr("Nessuna alternativa trovata nei prossimi 35 giorni.")
            : tr("Nessuna alternativa trovata nella finestra di coltivazione."));
          if (nextLunar) messages.push(tr("Prossima data secondo il lunario: {0}. {1}", dateLabel(nextLunar), forecastReminder(nextLunar)));
        }
      }
      if (request === weatherVersion) {
        output.textContent = messages.join(' ');
        if (phase && rule) {
          output.append(document.createTextNode(' '), traditionLink(rule));
        }
      }
    } catch {
      if (request === weatherVersion) output.textContent = tr("Controllo della data: N/D. Riprova tra poco.");
    } finally {
      if (request === weatherVersion) button.disabled = false;
    }
  };
  section.append(heading, placeChoice, referenceNote, work, initialAdvice, day, button, output, lunarPreview);
  if (firstWork) answer.children[1].after(section);
  else answer.append(section);
  suggestFirstDay();
}

function showPlant(plant) {
  answer.replaceChildren();
  const title = document.createElement('h2');
  title.textContent = cropDisplayName(plant);
  answer.append(title);
  const changePlace = document.createElement('button');
  changePlace.type = 'button';
  changePlace.className = 'secondario';
  changePlace.textContent = tr("Cambia località");
  changePlace.onclick = () => {
    const field = countryCode(country.value) ? city : country;
    field.focus();
    field.select();
  };
  title.after(changePlace);
  const add = text => {
    if (!text) return;
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    answer.append(paragraph);
  };
  add(plant.specie);
  const pruning = lunarRule(plant, 'potatura');
  if (pruning) {
    const note = document.createElement('p');
    note.textContent = tr("Se segui il lunario, per la potatura la tradizione indica la luna {0}. ", tr(pruning.phase));
    note.append(traditionLink(pruning));
    answer.append(note);
  }
  const sunlight = lightOptions(plant).map(light => lightNames[light]);
  if (sunlight.length) add(tr("Esposizione indicata dalle fonti: {0}.", sunlight.join(tr(" o "))));
  const frost = locationLevel.value === 'comune' ? frostDates[normalize(country.value)]?.[normalize(city.value)]?.date : undefined;
  const available = plantActivities(plant);
  const filteredWork = sourceActivities[methodFilter.value]?.[0];
  const preferredWork = available.some(([work]) => work === filteredWork) ? filteredWork
    : placementCalendars.has(plant.idFontePrincipale) || plant.idFontePrincipale === 'tomato' ? 'trapianto'
    : available.find(([work]) => timingText(plant, work))?.[0] ?? available[0]?.[0];
  const dateAvailable = preferredWork && timingText(plant, preferredWork);
  const mode = question.value === 'scheda' && dateAvailable ? 'meteo' : question.value;
  if (plant.idFontePrincipale === 'rosemary') {
    Object.values(rosemaryAdvice).forEach(add);
    const source = document.createElement('a');
    source.href = rosemaryGuide;
    source.textContent = tr("Guida al rosmarino della Royal Horticultural Society");
    answer.append(source);
  }
  for (const [work, label] of available) {
    if (plant.idFontePrincipale === 'rosemary' && rosemaryAdvice[work]) continue;
    if (mode === 'meteo' && work === preferredWork && timingText(plant, work)) continue;
    const window = localWindow(plant, work, frost);
    const timing = timingText(plant, work);
    const [, end] = localDates(plant, work, frost);
    if (end !== undefined && end < Date.parse(dateInZone('UTC'))) add(tr("{0}: sconsigliato per la finestra primaverile. Termine di quest’anno superato.", label));
    else if (window) add(tr("{0}: {1} (stima dallo storico delle gelate).", label, window.toLowerCase()));
    else if (timing) add(`${label}. ${timing}`);
    else {
      const season = plantingSeason(plant, work);
      add(tr("Metodo di coltivazione: {0}.", label.toLowerCase()));
      if (season) add(tr("Stagione di riferimento secondo OpenPlantDB: {0}.", season));
    }
  }
  const germination = plant.datiPerFonte.gardentrack?.datiTempiOriginali?.days_to_germination;
  const openPlant = plant.datiPerFonte.openplantdb;
  const seedMethod = ['direct', 'indoor-start'].includes(openPlant?.sow_method);
  const open = seedMethod ? openPlant.days_to_germination : null;
  const range = value => value?.min != null && value?.max != null ? tr("{0}–{1} giorni", value.min, value.max) : '';
  if (range(germination)) add(tr("Tempo indicativo di germinazione secondo GardenTrack: {0}.", range(germination)));
  if (range(open)) add(tr("Tempo indicativo di germinazione secondo OpenPlantDB: {0}.", range(open)));
  const soil = seedMethod ? openPlant.germination_soil_temp_f : null;
  if (Number.isFinite(soil?.min) && Number.isFinite(soil?.max)) {
    const celsius = f => Math.round((f - 32) * 5 / 9);
    add(tr("Temperatura indicativa del substrato secondo OpenPlantDB: {0}–{1} °C.", celsius(soil.min), celsius(soil.max)));
  }
  selectedPlant = plant;
  showSeedShop(plant);
  const version = ++selectionVersion;
  if (mode === 'scheda') return;
  if (!plantActivities(plant, mode).length) {
    add(tr("Il catalogo non indica un lavoro per cui calcolare la data. Per scegliere il periodo, verifica la varietà sulla confezione o presso il vivaio."));
    return;
  }
  const pending = document.createElement('p');
  if (!countryCode(country.value)) {
    pending.textContent = tr("Paese non riconosciuto. Controlla il nome nel primo campo.");
    pending.setAttribute('role', 'status');
    answer.append(pending);
    return;
  }
  pending.textContent = tr("Verifico se il meteo è disponibile per questo comune…");
  pending.setAttribute('role', 'status');
  answer.append(pending);
  const level = locationLevel.value;
  const enteredCity = city.value.trim();
  const code = countryCode(country.value);
  const [placeName, area] = level === 'comune' ? enteredCity.split(/[,،]\s*/, 2) : [enteredCity];
  const resolvedPlaces = area ? Promise.resolve([]) : resolvePlaces(country.value, placeName, level);
  resolvedPlaces.then(async places => {
    let approximate = false;
    if (level === 'comune' && places.length === 1 && places[0].feature_code === 'PPLX'
        && normalize(places[0].name) === normalize(localPlaceName(code, placeName))) {
      const nearby = await suggestedPlaces(code, placeName, level, places[0]);
      if (nearby.length) {
        places = nearby;
        approximate = true;
      }
    } else if (area || (!places.length && level !== 'comune')) {
      const searchArea = area || enteredCity;
      const suggestions = await suggestedPlaces(code, searchArea, area ? 'provincia' : level);
      places = suggestions.length || !area ? suggestions : await suggestedPlaces(code, searchArea, 'regione');
      approximate = places.length > 0;
    }
    if (version !== selectionVersion) return;
    if (!places.length) {
      pending.textContent = level === 'comune'
        ? tr("Località non trovata. Aggiungi la provincia o la regione dopo una virgola per vedere i comuni di riferimento.")
        : tr("Non abbiamo comuni da suggerire per questa zona. Controlla il nome della zona o indica un comune vicino.");
      return;
    }
    const similarPlaces = level === 'comune' && normalize(places[0].name) !== normalize(localPlaceName(code, placeName));
    if (approximate) pending.textContent = area || level !== 'comune'
      ? tr("Scegli un comune di riferimento della zona indicata. Se coltivi in montagna, cerca un comune a una quota simile.")
      : tr("Scegli tra i comuni vicini alla località indicata. Puoi anche cambiare il nome nel campo di ricerca.");
    else if (similarPlaces) pending.textContent = tr("Il servizio ha trovato nomi simili. Scegli il comune corretto o aggiungi la provincia o la regione dopo una virgola per vedere altre opzioni.");
    else if (level === 'comune') pending.remove();
    else if (places.length === 1 && places[0].communeReference) {
      pending.textContent = tr("{0} è stato trovato come comune. Uso i dati di questo comune per la stima.", places[0].name);
    } else pending.textContent = places.length === 1
      ? tr("Prima indicazione per {0}, basata sui dati di {1}. Per una stima più precisa, indica il tuo comune.", city.value.trim(), places[0].name)
      : tr("Scegli quale comune usare come riferimento. Pianura e montagna possono avere condizioni diverse.");
    addDateCheck(plant, places, mode, approximate || similarPlaces || places.length > 1, mode === 'meteo' ? preferredWork : '');
  }).catch(() => {
    if (version === selectionVersion) pending.textContent = tr("Ricerca del comune: N/D. Riprova tra poco.");
  });
}

function clearResult() {
  ++selectionVersion;
  seedShopCard?.remove();
  answer.replaceChildren();
  choices.replaceChildren();
  count.textContent = '';
}

function loadCatalog(key) {
  if (!catalogKeys.has(key)) return Promise.resolve([]);
  if (catalogLoads.has(key)) return catalogLoads.get(key);
  const script = document.createElement('script');
  const promise = new Promise((resolve, reject) => {
    script.src = new URL(`cataloghi/${key}.js`, consultationAssets);
    script.onload = () => resolve(window.ortoCataloghi[key]);
    script.onerror = () => reject(new Error('Catalogo non disponibile'));
    document.head.append(script);
  }).catch(error => {
    catalogLoads.delete(key);
    script.remove();
    throw error;
  });
  catalogLoads.set(key, promise);
  return promise;
}

async function update() {
  clearResult();
  if (!country.value.trim() || !city.value.trim() || !category.value) return;
  if (selectedPlant) {
    showPlant(selectedPlant);
    return;
  }
  const query = search.value;
  if (query.trim() && normalize(query).length < 2) {
    count.textContent = tr("Scrivi almeno due caratteri per cercare una coltura.");
    return;
  }
  const method = methodFilter.value;
  const light = lightFilter.value;
  const key = category.value;
  const version = selectionVersion;
  const curated = assortment.filter(plant => plant.categoria === key);
  let candidates = curated;
  if (normalize(query).length >= 2 || method || light) {
    count.textContent = tr("Cerco nei cataloghi…");
    try {
      const full = await loadCatalog(key);
      if (version !== selectionVersion) return;
      const id = plant => `${plant.idFontePrincipale}:${normalize(plant.specie)}`;
      const byId = new Map(full.map(plant => [id(plant), plant]));
      const combined = curated.map(plant => {
        const key = id(plant);
        const extra = byId.get(key);
        if (!extra) return plant;
        byId.delete(key);
        const data = plant.datiPerFonte;
        return {...plant, alias:[...new Set([...plant.alias, ...extra.alias])], datiPerFonte:{
          gardentrack: {...extra.datiPerFonte.gardentrack, ...data.gardentrack},
          openplantdb: {...extra.datiPerFonte.openplantdb, ...data.openplantdb},
        }};
      });
      candidates = [...combined, ...byId.values()].map(plant => {
        const name = jasmineNames.get(plant.idFontePrincipale);
        return name ? {...plant, nome:name, alias:[plant.nome, ...plant.alias]} : plant;
      });
    } catch {
      if (version === selectionVersion) count.textContent = tr("Cataloghi completi non disponibili. Riprova tra poco.");
      return;
    }
  }
  const normalized = normalize(query);
  const roseName = Object.values(localizedCropNames.rose ?? {}).flat().some(name => normalize(name) === normalized);
  const requestedRose = key === 'fiori' ? roseQuery(roseName ? 'rosa' : normalized) : null;
  const singular = singularCropQuery(normalized);
  const nameQuery = requestedRose || roseName ? 'rosa' : key === 'ortaggi' && singular === 'verza' ? 'cavolo verza' : singular;
  const ranked = candidates.map(plant => ({
    plant,
    score: requestedRose || nameQuery === normalized ? searchScore(plant, nameQuery)
      : Math.max(searchScore(plant, nameQuery), searchScore(plant, normalized)),
  }))
    .filter(result => result.score)
    .sort((a, b) => b.score - a.score);
  const candidatesByName = ranked.map(result => result.plant).filter(plant => matchesFilters(plant, method, light));
  roseFilters.hidden = key !== 'fiori' || !candidatesByName.some(plant => plant.rosa);
  if (requestedRose && !roseFilters.hidden && !roseFilters.dataset.queryApplied) {
    roseFields.forEach((field, index) => { field.value = requestedRose[index]; });
    roseFilters.dataset.queryApplied = 'true';
  }
  const [type, color, flowering] = roseFields.map(field => field.value);
  const plants = roseFilters.hidden || !(type || color || flowering) ? candidatesByName
    : candidatesByName.filter(({rosa}) => rosa && (!type || rosa.type === type)
      && (!color || rosa.color.includes(color)) && (!flowering || rosa.flowering === flowering));
  if (!plants.length && ranked.length && (method || light || (!roseFilters.hidden && (type || color || flowering)))) {
    count.textContent = tr("La ricerca trova la coltura, ma nessuna voce corrisponde ai filtri scelti.");
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'secondario';
    reset.textContent = tr("Rimuovi i filtri e riprova");
    reset.onclick = () => {
      methodFilter.value = '';
      lightFilter.value = '';
      roseFields.forEach(field => { field.value = ''; });
      selectedPlant = null;
      update();
    };
    choices.append(reset);
    return;
  }
  if (!plants.length && singular.length >= 2 && !requestedRose) {
    const otherCategories = [...new Set(assortment.filter(plant => plant.categoria !== key
      && Math.max(searchScore(plant, singular), searchScore(plant, normalized)) >= 3
      && matchesFilters(plant, method, light)).map(plant => plant.categoria))];
    if (otherCategories.length) {
      count.textContent = tr("La coltura compare in un’altra categoria.");
      for (const other of otherCategories) {
        const label = [...category.options].find(option => option.value === other)?.textContent;
        const switchCategory = document.createElement('button');
        switchCategory.type = 'button';
        switchCategory.className = 'secondario';
        switchCategory.textContent = tr("Cerca in {0}", label);
        switchCategory.onclick = () => {
          category.value = other;
          category.dispatchEvent(new Event('input', {bubbles:true}));
          update();
        };
        choices.append(switchCategory);
      }
      return;
    }
  }
  if (normalized && plants.length === 1) {
    count.textContent = '';
    showPlant(plants[0]);
    return;
  }
  const exact = normalized && !requestedRose && !roseName
    ? plants.filter(plant => exactCropName(plant, nameQuery) || exactCropName(plant, normalized)) : [];
  if (exact.length === 1) showPlant(exact[0]);
  const options = exact.length === 1 ? plants.filter(plant => plant !== exact[0]) : plants;
  count.textContent = options.length ? `${options.length} ${options.length === 1 ? tr("coltura") : tr("colture")}` : tr("Nessuna corrispondenza. Prova il nome botanico o un’altra categoria.");
  let visible = 0;
  const showMore = document.createElement('button');
  showMore.type = 'button';
  const appendResults = () => {
    for (const plant of options.slice(visible, visible + 40)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondario';
      button.textContent = cropDisplayName(plant);
      if (plant.specie) {
        const botanical = document.createElement('small');
        botanical.textContent = plant.specie;
        button.append(botanical);
      }
      button.addEventListener('click', () => {
        queryBeforeSelection = search.value;
        search.value = cropDisplayName(plant);
        choices.replaceChildren();
        count.textContent = '';
        showPlant(plant);
        const heading = answer.querySelector('h2');
        heading.tabIndex = -1;
        heading.focus();
      });
      choices.append(button);
    }
    visible += Math.min(40, options.length - visible);
    if (visible < options.length) {
      showMore.textContent = tr("Mostra altri risultati ({0} di {1})", visible, options.length);
      choices.append(showMore);
    } else if (showMore.isConnected) showMore.remove();
  };
  showMore.addEventListener('click', appendResults);
  appendResults();
}

function reopenSelection() {
  if (queryBeforeSelection !== undefined) search.value = queryBeforeSelection;
  queryBeforeSelection = undefined;
  selectedPlant = null;
}

for (const field of [...fields, question, locationLevel, methodFilter, lightFilter]) field.addEventListener('input', event => {
  if ([methodFilter, lightFilter].includes(event.target)) reopenSelection();
  if (event.target === category || event.target === search) {
    selectedPlant = null;
    queryBeforeSelection = undefined;
    roseFilters.hidden = true;
    delete roseFilters.dataset.queryApplied;
    roseFields.forEach(filter => { filter.value = ''; });
  }
  clearResult();
});
locationLevel.addEventListener('change', () => {
  city.placeholder = tr("Scrivi il nome {0}", locationLevel.value === 'comune' ? tr("del comune") : locationLevel.value === 'provincia' ? tr("della provincia") : tr("della regione"));
});
for (const filter of roseFields) filter.addEventListener('change', () => {
  reopenSelection();
  update();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  update();
});
