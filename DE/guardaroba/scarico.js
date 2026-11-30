'use strict';

const demo = new URLSearchParams(location.search).get('demo') === '1';
const itemKey = 'guardaroba-capi';
const form = document.querySelector('#move');
const item = document.querySelector('#item');
const search = document.querySelector('#search');
const state = document.querySelector('#state');
const room = document.querySelector('#room');
const place = document.querySelector('#place');
const position = document.querySelector('#position');
const current = document.querySelector('#current');
const status = document.querySelector('#status');
const destination = document.querySelector('#destination');
const preview = document.querySelector('#preview');
const states = { 'in-use': 'In Gebrauch', stored: 'Verstaut' };
const seasons = { I: 'Winter', E: 'Sommer', A: 'Ganzjährig' };

try {
  const placesRaw = demo ? null : localStorage.getItem('guardaroba-ubicazioni');
  const roomsRaw = demo ? null : localStorage.getItem('guardaroba-locali');
  const savedPlaces = demo ? [
    { id: 1, room: 'Elternschlafzimmer', name: 'Kleiderschrank' },
    { id: 2, room: 'Elternschlafzimmer', name: 'Bett' },
    { id: 3, room: 'Giannis Zimmer', name: 'Bett' }
  ] : JSON.parse(placesRaw || '[]');
  const places = Array.isArray(savedPlaces) ? savedPlaces : savedPlaces.places;
  const savedRooms = demo ? [
    { name: 'Elternschlafzimmer', color: '#42a5f5' },
    { name: 'Giannis Zimmer', color: '#55ad45' }
  ] : JSON.parse(roomsRaw || '[]');
  const directory = new Map(savedRooms.map(entry => [entry.name, entry.color]));
  for (const entry of places) if (!directory.has(entry.room)) directory.set(entry.room, entry.color);
  const roomNumbers = new Map([...directory.keys()].map((name, index) => [name, index + 1]));
  let itemsRaw = demo ? null : localStorage.getItem(itemKey);
  let items = demo ? [{
    name: 'Grüne Doppelbettdecke', season: 'I', state: 'stored', placeId: 1,
    position: 'Oberes Fach', note: 'Naht prüfen', review: true
  }] : JSON.parse(itemsRaw || '[]');
  const byId = new Map(places.map(entry => [String(entry.id), entry]));
  const label = entry => `${entry.room} › ${entry.name}`;
  const selected = () => item.value === '' ? undefined : items[Number(item.value)];

  function populateItems() {
    const index = item.value;
    const words = search.value.toLocaleLowerCase('de').trim().split(/\s+/);
    item.replaceChildren(new Option('Artikel auswählen', ''));
    for (const [offset, entry] of items.entries()) {
      if (words.every(word => entry.name.toLocaleLowerCase('de').includes(word))) item.append(new Option(entry.name, offset));
    }
    const matches = Array.from(item.options).slice(1);
    item.value = matches.some(option => option.value === index) ? index : matches.length === 1 ? matches[0].value : '';
    item.disabled = !matches.length;
  }

  function optionWithColor(title, value, roomName) {
    const option = new Option(title, value);
    const color = directory.get(roomName);
    if (/^#[0-9a-f]{6}$/i.test(color)) {
      option.style.backgroundColor = color;
      const rgb = color.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255)
        .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
      option.style.color = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179 ? '#000' : '#fff';
    }
    return option;
  }

  function updateDot(id, option, number) {
    const dot = document.querySelector(id);
    dot.hidden = !option?.style.backgroundColor;
    dot.style.backgroundColor = option?.style.backgroundColor || '';
    dot.style.color = option?.style.color || '';
    dot.textContent = number || '';
  }

  function populatePlaces(id = '') {
    place.replaceChildren(new Option('Möbelstück oder Behälter auswählen', ''));
    const matching = places.filter(entry => entry.room === room.value);
    for (const [index, entry] of matching.entries()) place.append(optionWithColor(`${index + 1} · ${entry.name}`, entry.id, entry.room));
    place.disabled = !room.value;
    place.value = id;
    updateDot('#room-dot', room.selectedOptions[0], roomNumbers.get(room.value));
    updateDot('#place-dot', place.selectedOptions[0], place.selectedIndex);
    if (room.value && !matching.length) place.options[0].textContent = 'Keine Möbel in diesem Raum';
  }

  function showCurrent() {
    const entry = selected();
    destination.disabled = !entry;
    current.hidden = !entry;
    if (!entry) return;
    const location = byId.get(String(entry.placeId));
    state.value = Object.hasOwn(states, entry.state) ? entry.state : '';
    room.value = location?.room || '';
    populatePlaces(location ? String(location.id) : '');
    position.value = entry.position || '';
    const heading = document.createElement('strong');
    heading.textContent = 'Aktueller Aufbewahrungsort';
    current.replaceChildren(heading);
    for (const [caption, value] of [['Raum', location?.room], ['Saison', seasons[entry.season]], ['Status', states[entry.state]], ['Möbelstück oder Behälter', location?.name], ['Genaue Position', entry.position]]) {
      const line = document.createElement('p');
      line.textContent = `${caption} · ${value || 'Nicht angegeben'}`;
      current.append(line);
    }
  }

  room.append(new Option('Raum auswählen', ''));
  for (const [name, number] of roomNumbers) room.append(optionWithColor(`${number} · ${name}`, name, name));
  search.addEventListener('input', () => {
    populateItems();
    showCurrent();
    status.textContent = item.disabled ? 'Keine Artikel gefunden.' : '';
  });
  item.addEventListener('change', () => { status.textContent = ''; showCurrent(); });
  room.addEventListener('change', () => {
    populatePlaces();
    position.value = '';
  });
  place.addEventListener('change', () => {
    const entry = selected();
    updateDot('#place-dot', place.selectedOptions[0], place.selectedIndex);
    position.value = String(entry.placeId) === place.value ? entry.position || '' : '';
  });
  let pending = null;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const entry = selected();
    const target = byId.get(place.value);
    if (!entry || !target || target.room !== room.value || !Object.hasOwn(states, state.value)) return;
    const updated = { ...entry, state: state.value, placeId: target.id, position: position.value.trim() };
    const describe = (record, location) => [seasons[record.season], states[record.state] || 'Status nicht angegeben', location ? label(location) : 'Aufbewahrungsort prüfen', record.position].filter(Boolean).join(' · ');
    document.querySelector('#preview-item').textContent = entry.name;
    document.querySelector('#before').textContent = describe(entry, byId.get(String(entry.placeId)));
    document.querySelector('#after').textContent = describe(updated, target);
    pending = { index: Number(item.value), updated, target };
    preview.showModal();
  });
  document.querySelector('#back').addEventListener('click', () => preview.close());
  preview.addEventListener('close', () => { pending = null; });
  document.querySelector('#confirm').addEventListener('click', () => {
    if (!pending) return;
    const { index, updated, target } = pending;
    pending = null;
    preview.close();
    const next = items.map((record, offset) => offset === index ? updated : record);
    const nextRaw = JSON.stringify(next);
    try {
      if (!demo) {
        if (localStorage.getItem(itemKey) !== itemsRaw || localStorage.getItem('guardaroba-ubicazioni') !== placesRaw || localStorage.getItem('guardaroba-locali') !== roomsRaw) {
          status.textContent = 'Die Familiengarderobe wurde in einem anderen Tab geändert. Lade die Seite vor dem Speichern neu.';
          return;
        }
        localStorage.setItem(itemKey, nextRaw);
        itemsRaw = nextRaw;
      }
    } catch {
      status.textContent = 'Der Browser konnte die Änderung nicht speichern.';
      return;
    }
    items = next;
    populateItems();
    showCurrent();
    status.textContent = `Änderung gespeichert${demo ? ' in der Demo' : ''}. ${updated.name} · ${states[updated.state]} · ${label(target)}.`;
  });
  document.querySelector('#demo').hidden = !demo;
  populateItems();
  if (demo) item.value = '0';
  showCurrent();
  if (!items.length) status.textContent = 'Erfasse zuerst ein Kleidungsstück oder einen Gegenstand, um den Aufbewahrungsort ändern zu können.';
} catch {
  form.hidden = true;
  status.textContent = 'Der Browser konnte die Daten der Familiengarderobe nicht lesen.';
}
