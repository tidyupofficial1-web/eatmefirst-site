'use strict';

const demo = new URLSearchParams(location.search).get('demo') === '1';
const { quantita, scarica, leggi, snapshot, esclusiva, salva } = GuardarobaMerci;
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
const operation = document.querySelector('#operation');
const quantity = document.querySelector('#quantity');
const moveFields = document.querySelector('#move-fields');
const confirm = document.querySelector('#confirm');
const states = { 'in-use': 'In use', stored: 'Stored' };
const seasons = { I: 'Winter', E: 'Summer', A: 'All year' };

try {
  const placesRaw = demo ? null : localStorage.getItem('guardaroba-ubicazioni');
  const roomsRaw = demo ? null : localStorage.getItem('guardaroba-locali');
  const savedPlaces = demo ? [
    { id: 1, room: 'Main bedroom', name: 'Wardrobe' },
    { id: 2, room: 'Main bedroom', name: 'Bed' },
    { id: 3, room: 'Gianni’s room', name: 'Bed' }
  ] : JSON.parse(placesRaw || '[]');
  const places = Array.isArray(savedPlaces) ? savedPlaces : savedPlaces.places;
  const savedRooms = demo ? [
    { name: 'Main bedroom', color: '#42a5f5' },
    { name: 'Gianni’s room', color: '#55ad45' }
  ] : JSON.parse(roomsRaw || '[]');
  const directory = new Map(savedRooms.map(entry => [entry.name, entry.color]));
  for (const entry of places) if (!directory.has(entry.room)) directory.set(entry.room, entry.color);
  const roomNumbers = new Map([...directory.keys()].map((name, index) => [name, index + 1]));
  let saved = demo ? null : snapshot();
  let orders = demo ? [] : leggi(saved.ordersRaw);
  let items = demo ? [{
    name: 'Green double duvet', season: 'I', state: 'stored', placeId: 1,
    position: 'Top shelf', note: 'Check the stitching', review: true
  }] : leggi(saved.itemsRaw);
  const byId = new Map(places.map(entry => [String(entry.id), entry]));
  const label = entry => `${entry.room} › ${entry.name}`;
  const selected = () => item.value === '' ? undefined : items[Number(item.value)];

  function populateItems() {
    const index = item.value;
    const words = search.value.toLocaleLowerCase('en').trim().split(/\s+/);
    item.replaceChildren(new Option('Choose an item', ''));
    for (const [offset, entry] of items.entries()) {
      if (words.every(word => entry.name.toLocaleLowerCase('en').includes(word))) {
        const location = byId.get(String(entry.placeId));
        item.append(new Option([entry.name, `${quantita(entry)} units`, location && label(location), entry.position].filter(Boolean).join(' · '), offset));
      }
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
    place.replaceChildren(new Option('Choose furniture or a container', ''));
    const matching = places.filter(entry => entry.room === room.value);
    for (const [index, entry] of matching.entries()) place.append(optionWithColor(`${index + 1} · ${entry.name}`, entry.id, entry.room));
    place.disabled = !room.value;
    place.value = id;
    updateDot('#room-dot', room.selectedOptions[0], roomNumbers.get(room.value));
    updateDot('#place-dot', place.selectedOptions[0], place.selectedIndex);
    if (room.value && !matching.length) place.options[0].textContent = 'No furniture in this room';
  }

  function showCurrent() {
    const entry = selected();
    destination.disabled = !entry;
    current.hidden = !entry;
    if (!entry) return;
    quantity.max = quantita(entry);
    quantity.value = 1;
    const location = byId.get(String(entry.placeId));
    state.value = Object.hasOwn(states, entry.state) ? entry.state : '';
    room.value = location?.room || '';
    populatePlaces(location ? String(location.id) : '');
    position.value = entry.position || '';
    const heading = document.createElement('strong');
    heading.textContent = 'Current location';
    current.replaceChildren(heading);
    for (const [caption, value] of [['Available here', quantita(entry)], ['Room', location?.room], ['Season', seasons[entry.season]], ['Status', states[entry.state]], ['Furniture or container', location?.name], ['Exact position', entry.position]]) {
      const line = document.createElement('p');
      line.textContent = `${caption} · ${value || 'Unspecified'}`;
      current.append(line);
    }
  }

  room.append(new Option('Choose a room', ''));
  for (const [name, number] of roomNumbers) room.append(optionWithColor(`${number} · ${name}`, name, name));
  search.addEventListener('input', () => {
    populateItems();
    showCurrent();
    status.textContent = item.disabled ? 'No items found.' : '';
  });
  item.addEventListener('change', () => { status.textContent = ''; showCurrent(); });
  operation.addEventListener('change', () => {
    moveFields.hidden = moveFields.disabled = operation.value === 'remove';
  });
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
    if (!entry) return;
    const moving = operation.value === 'move';
    const target = moving ? byId.get(place.value) : null;
    if (moving && (!target || target.room !== room.value || !Object.hasOwn(states, state.value))) return;
    const numero = quantity.valueAsNumber;
    const changed = moving ? { state: state.value, placeId: target.id, position: position.value.trim() } : null;
    let next;
    try {
      next = scarica(items, orders, Number(item.value), numero, changed);
    } catch (error) {
      status.textContent = error.message;
      return;
    }
    const origin = byId.get(String(entry.placeId));
    const before = [`${quantita(entry)} units`, origin && label(origin), states[entry.state], entry.position].filter(Boolean).join(' · ');
    const rimasti = quantita(entry) - numero;
    const after = moving ? `${numero} units → ${label(target)} · ${states[changed.state]}${changed.position ? ' · ' + changed.position : ''}`
      : `${numero} units removed.${next.aggiunto ? ' Item added to the reorder list.' : ''}`;
    document.querySelector('#preview-item').textContent = entry.name;
    document.querySelector('#before').textContent = before;
    document.querySelector('#after').textContent = `${after} Units left in the original record: ${rimasti}.`;
    pending = { next, moving, numero, name: entry.name, index: Number(item.value), rimasti };
    preview.showModal();
  });
  document.querySelector('#back').addEventListener('click', () => preview.close());
  preview.addEventListener('close', () => { pending = null; });
  confirm.addEventListener('click', async () => {
    if (!pending) return;
    const { next, moving, numero, name, index, rimasti } = pending;
    pending = null;
    destination.disabled = true;
    preview.close();
    try {
      if (!demo) saved = await esclusiva(() => {
        if (localStorage.getItem('guardaroba-ubicazioni') !== placesRaw || localStorage.getItem('guardaroba-locali') !== roomsRaw) {
          throw Error('Locations have changed in another tab. Reload before saving.');
        }
        return salva(saved, next.items, next.orders === orders ? undefined : next.orders);
      });
    } catch (error) {
      status.textContent = error.message || 'The browser couldn’t save the change.';
      showCurrent();
      return;
    }
    items = next.items;
    orders = next.orders;
    if (!rimasti) item.value = '';
    else item.value = String(index);
    populateItems();
    showCurrent();
    status.textContent = `${name} · ${numero} units ${moving ? 'moved or updated' : 'removed'}${demo ? ' in the demo' : ''}.${next.aggiunto ? ' Added to the reorder list.' : ''}`;
  });
  document.querySelector('#demo').hidden = !demo;
  populateItems();
  if (demo) item.value = '0';
  showCurrent();
  if (!items.length) status.textContent = 'Add a garment or object before trying to move it.';
} catch {
  form.hidden = true;
  status.textContent = 'The browser couldn’t read the wardrobe data.';
}
