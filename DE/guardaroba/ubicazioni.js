'use strict';

const key = 'guardaroba-ubicazioni';
const params = new URLSearchParams(location.search);
const demo = params.get('demo') === '1';
const filledDemo = demo && params.get('esempio') === '1';
const baseColors = [
  '#42a5f5', '#55ad45', '#f28b22', '#e5388d', '#7d4bc2', '#f9d72c',
  '#009997', '#8b563b', '#d63836', '#243b8b', '#a4c925', '#9ea8b2'
];
const previousColors = [
  '#bbdefb', '#c5e5bc', '#ffd7a8', '#f2bed7', '#d4c6f3', '#fff0a6',
  '#a8e3d8', '#e2c4ab', '#f4ac9e', '#afc5ef', '#d4e5a3', '#d7dce2'
];
const examples = [
  { id: 1, name: 'Giannis Kleiderschrank', room: 'Giannis Zimmer', color: baseColors[0] },
  { id: 2, name: 'Bett mit Stauraum', room: 'Giannis Zimmer', color: baseColors[0] },
  { id: 3, name: 'Kiste mit den Decken', room: 'Garage', color: baseColors[1] }
];
const form = document.querySelector('#place-form');
const list = document.querySelector('#places');
const status = document.querySelector('#selected');
status.setAttribute('role', 'status');
const palette = document.querySelector('#palette');
const extraPalette = document.querySelector('#extra-palette');
const picker = document.querySelector('#color-picker');
const roomColor = document.querySelector('#room-color');
const legend = document.querySelector('#place-legend');
const saveButton = document.querySelector('#save-place');
const cancelButton = document.querySelector('#cancel-edit');
const nameField = form.elements.namedItem('name');
const roomField = form.elements.namedItem('room');
const itemForm = document.querySelector('#item-form');
const itemName = document.querySelector('#item-name');
const itemSeason = document.querySelector('#item-season');
const itemState = document.querySelector('#item-state');
const itemPlace = document.querySelector('#item-place');
const localePicker = document.querySelector('#locale-picker');
const localeSummary = document.querySelector('#locale-summary');
const localeList = document.querySelector('#locale-list');
const itemPosition = document.querySelector('#item-position');
const itemNote = document.querySelector('#item-note');
const itemList = document.querySelector('#item-list');
const itemStatus = document.querySelector('#item-status');
const inventorySeason = document.querySelector('#inventory-season');
const inventoryType = document.querySelector('#inventory-type');
const inventoryOwner = document.querySelector('#inventory-owner');
const ownerField = document.querySelector('#item-owner');
const typeFields = {
  clothing: document.querySelector('#item-clothing'),
  object: document.querySelector('#item-object')
};
const customTypes = { clothing: [], object: [] };
let activeTypeGroup = '';

function showTypeGroup(group) {
  activeTypeGroup = group;
  document.querySelector('#type-start').hidden = Boolean(group);
  document.querySelector('#type-panel').hidden = !group;
  for (const [key, field] of Object.entries(typeFields)) {
    document.querySelector('#type-' + key).hidden = key !== group;
    if (key !== group) field.value = '';
  }
  document.querySelector('#custom-type-details').open = false;
  document.querySelector('#custom-type-name').value = '';
  document.querySelector('#custom-type-status').textContent = '';
}

function typesFor(group) {
  const names = [...typeOptions[group], ...customTypes[group]];
  for (const item of items) {
    if (item.typeGroup === group && item.type && !names.some(name => normalize(name) === normalize(item.type))) {
      names.push(item.type);
    }
  }
  return names;
}

function renderTypeFields() {
  for (const [group, field] of Object.entries(typeFields)) {
    const selectedType = field.value;
    const types = typesFor(group);
    field.replaceChildren(new Option('Typ auswählen', ''));
    for (const name of types) field.append(new Option(name, name));
    field.value = types.includes(selectedType) ? selectedType : '';
  }
}

for (const [group, field] of Object.entries(typeFields)) {
  document.querySelector('#choose-' + group).addEventListener('click', () => {
    showTypeGroup(group);
    field.focus();
  });
}
document.querySelector('#type-back').addEventListener('click', () => {
  const previous = activeTypeGroup;
  showTypeGroup('');
  document.querySelector('#choose-' + previous).focus();
});

document.querySelector('#add-item-type').addEventListener('click', () => {
  const group = activeTypeGroup;
  if (!group) return;
  const field = document.querySelector('#custom-type-name');
  const status = document.querySelector('#custom-type-status');
  const name = field.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    status.textContent = 'Gib den Namen des Typs ein.';
    return;
  }
  const existing = typesFor(group).find(type => normalize(type) === normalize(name));
  if (!existing) customTypes[group].push(name);
  renderTypeFields();
  typeFields[group].value = existing || name;
  status.textContent = `Gewählter Typ: ${existing || name}. Er wird beim Speichern der Karte übernommen.`;
  field.value = '';
});
const inventoryRoom = document.querySelector('#inventory-room');
const inventoryPlace = document.querySelector('#inventory-place');
const inventoryCount = document.querySelector('#inventory-count');
const itemKey = 'guardaroba-capi';
let items = [];
const normalize = value => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de');
const validColor = color => typeof color === 'string' && /^#[\da-f]{6}$/i.test(color);
const currentColor = color => baseColors[previousColors.indexOf(color?.toLowerCase())] || color;
let places = [];
let colors = [...baseColors];
let selected;
let editing;
let activeLocale = '';
let addingFromItem = false;
let addingLocaleFromItem = false;
let colorChoice = 0;
const localeKey = 'guardaroba-locali';
const setupStep = document.querySelector('#locale-setup');
const loadStep = document.querySelector('#load-step');
const localeName = document.querySelector('#locale-name');
const localeStatus = document.querySelector('#locale-status');
const placeStep = document.querySelector('#place-step');
let localDirectory = [];

try {
  const saved = demo ? (filledDemo ? examples : []) : JSON.parse(localStorage.getItem(key) || '[]');
  places = Array.isArray(saved) ? saved : saved.places;
  if (saved.paletteVersion !== 2) {
    places = places.map(place => ({ ...place, color: currentColor(place.color) }));
  }
  const savedColors = Array.isArray(saved) ? [] : saved.extraColors;
  for (const color of [...savedColors, ...places.map(place => place.color)]) {
    if (validColor(color) && !colors.includes(color.toLowerCase())) colors.push(color.toLowerCase());
  }
} catch {
  places = [];
  status.textContent = 'Der Browser konnte die gespeicherten Aufbewahrungsorte nicht lesen.';
  form.querySelector('fieldset').disabled = true;
}

try {
  localDirectory = demo ? [] : JSON.parse(localStorage.getItem(localeKey) || '[]');
  if (!Array.isArray(localDirectory)) throw new Error('Ungültiges Format');
} catch {
  localDirectory = [];
  localeStatus.textContent = 'Der Browser konnte die Raumliste nicht lesen.';
  document.querySelector('#locale-form button.save').disabled = true;
}
for (const place of places) {
  if (!localDirectory.some(locale => normalize(locale.name) === normalize(place.room))) {
    localDirectory.push({ name: place.room, color: place.color });
  }
}

function colorIndex(color) {
  return Math.max(0, colors.indexOf(color?.toLowerCase()));
}

function channels(color) {
  return color.slice(1).match(/../g).map(part => parseInt(part, 16));
}

function textColor(color) {
  const [r, g, b] = channels(color).map(value => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
}

function renderPalette() {
  palette.replaceChildren();
  extraPalette.replaceChildren();
  for (const [index, color] of colors.entries()) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const circle = document.createElement('span');
    label.className = 'swatch';
    radio.type = 'radio';
    radio.name = 'palette-color';
    radio.value = index;
    radio.checked = index === colorChoice;
    radio.setAttribute('aria-label', 'Farbe ' + (index + 1));
    radio.addEventListener('change', () => { colorChoice = index; });
    circle.textContent = index + 1;
    circle.style.backgroundColor = color;
    circle.style.color = textColor(color);
    label.append(radio, circle);
    (index < baseColors.length ? palette : extraPalette).append(label);
  }
}

function roomMatch() {
  return localDirectory.find(locale => locale.name === roomField.value);
}

function updateRoomColor() {
  const match = roomMatch();
  picker.hidden = true;
  roomColor.hidden = !match;
  roomColor.textContent = match ? `${match.name} · Farbe ${colorIndex(match.color) + 1}` : '';
  const badge = document.querySelector('#next-place-code');
  badge.hidden = !match;
  if (match) {
    const inRoom = places.filter(place => place.room === match.name);
    badge.textContent = editing === undefined ? inRoom.length + 1 : inRoom.findIndex(place => place.id === editing) + 1 || inRoom.length + 1;
    badge.style.backgroundColor = match.color;
    badge.style.color = textColor(match.color);
  }
  const index = localDirectory.indexOf(match) + 1;
  document.querySelector('#place-instruction').textContent = match
    ? `Raum ${index} ist ${match.name}. In welchen Möbeln oder Behältern bewahrst du dort deine Sachen auf?`
    : 'Wähle einen Raum, um seine Möbel und Behälter aufzulisten.';
}

function setEditing(place) {
  editing = place?.id;
  legend.textContent = place ? `Aufbewahrungsort bearbeiten ${place.id}` : 'Aufbewahrungsort hinzufügen';
  saveButton.textContent = place ? 'Änderungen speichern' : 'Aufbewahrungsort speichern';
  cancelButton.hidden = !place;
  nameField.value = place?.name || '';
  roomField.value = place?.room || '';
  colorChoice = colorIndex(place?.color);
  renderPalette();
  updateRoomColor();
  nameField.focus();
}

function renderPlaces() {
  list.replaceChildren();
  for (const [offset, place] of places.filter(entry => entry.room === roomField.value).entries()) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const editButton = document.createElement('button');
    button.type = editButton.type = 'button';
    button.className = 'place-choice';
    const badge = document.createElement('span');
    badge.className = 'locale-code';
    badge.textContent = offset + 1;
    badge.style.backgroundColor = place.color;
    badge.style.color = textColor(place.color);
    button.append(badge, place.name);
    button.setAttribute('aria-pressed', String(selected === place.id));
    button.addEventListener('click', () => {
      selected = place.id;
      for (const other of list.querySelectorAll('[aria-pressed]')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      status.textContent = 'Gewählter Aufbewahrungsort: ' + button.textContent;
      activeLocale = place.room;
      renderLocales(place.id);
    });
    editButton.textContent = 'Bearbeiten';
    editButton.setAttribute('aria-label', `Aufbewahrungsort bearbeiten ${place.id}: ${place.name}`);
    editButton.addEventListener('click', () => setEditing(place));
    item.append(button, editButton);
    list.append(item);
  }
  renderLocales(itemPlace.value);
}

function renderLocales(choice) {
  const locales = new Map(localDirectory.map(locale => [locale.name, locale.color]));
  localeList.replaceChildren();
  localeSummary.textContent = 'Raum auswählen';
  if (!locales.has(activeLocale)) activeLocale = '';
  if (!locales.size) {
    const row = document.createElement('li');
    row.textContent = 'Füge einen Aufbewahrungsort hinzu, um den ersten Raum anzulegen.';
    localeList.append(row);
  }
  let code = 0;
  for (const [room, color] of locales) {
    code += 1;
    const label = `${code} · ${room}`;
    const row = document.createElement('li');
    const button = document.createElement('button');
    const badge = document.createElement('span');
    badge.className = 'locale-code';
    badge.textContent = code;
    const background = colors[colorIndex(color)];
    badge.style.backgroundColor = background;
    badge.style.color = textColor(background);
    button.type = 'button';
    button.append(badge, room);
    button.setAttribute('aria-pressed', String(room === activeLocale));
    button.addEventListener('click', () => {
      activeLocale = room;
      renderLocales(itemPlace.value);
      localePicker.open = false;
      itemPlace.focus();
    });
    if (room === activeLocale) localeSummary.textContent = label;
    row.append(button);
    localeList.append(row);
  }
  const available = places.filter(place => place.room === activeLocale);
  itemPlace.replaceChildren(new Option('Aufbewahrungsort auswählen', ''));
  for (const [offset, place] of available.entries()) {
    itemPlace.append(new Option(`${offset + 1} · ${place.name}`, place.id));
  }
  itemPlace.disabled = !activeLocale;
  itemPlace.value = available.some(place => String(place.id) === String(choice)) ? String(choice) : '';
  renderLocationPreview();
}

function renderLocationPreview() {
  const preview = document.querySelector('#item-location-preview');
  const place = places.find(entry => entry.room === activeLocale && String(entry.id) === itemPlace.value);
  preview.hidden = !place;
  const position = itemPosition.value.trim();
  preview.textContent = place ? `Aufbewahrungsort: ${place.room} → ${place.name}${position ? ' → ' + position : ''}` : '';
}
itemPlace.addEventListener('change', renderLocationPreview);
itemPosition.addEventListener('input', renderLocationPreview);

document.querySelector('#item-add-place').addEventListener('click', () => {
  if (form.querySelector('fieldset').disabled) {
    itemStatus.textContent = 'Die gespeicherten Aufbewahrungsorte sind nicht verfügbar.';
    return;
  }
  addingFromItem = true;
  showStep('places');
  if (editing === undefined && !nameField.value.trim()) {
    roomField.value = activeLocale;
    updateRoomColor();
  }
  renderPlaces();
  nameField.focus();
});

roomField.addEventListener('change', () => { updateRoomColor(); renderPlaces(); });
cancelButton.addEventListener('click', () => {
  const room = roomField.value;
  setEditing();
  roomField.value = room;
  updateRoomColor();
  renderPlaces();
});
document.querySelector('#add-color').addEventListener('click', () => {
  const color = document.querySelector('#custom-color').value.toLowerCase();
  if (!colors.includes(color)) colors.push(color);
  colorChoice = colorIndex(color);
  renderPalette();
  (colorChoice < baseColors.length ? palette : extraPalette).querySelector(':checked').focus();
  status.textContent = `Farbe ${colorChoice + 1} ausgewählt.`;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameField.value.trim();
  const room = roomField.value.trim();
  if (!name || !room) {
    status.textContent = 'Gib die Namen des Aufbewahrungsorts und des Raums ein.';
    return;
  }
  if (places.some(place => place.id !== editing && normalize(place.name) === normalize(name) && normalize(place.room) === normalize(room))) {
    status.textContent = 'Dieser Aufbewahrungsort ist bereits in der Liste.';
    return;
  }
  const existing = roomMatch();
  const id = editing ?? Math.max(0, ...places.map(place => place.id)) + 1;
  if (!existing) {
    status.textContent = 'Wähle einen Raum aus der Liste.';
    return;
  }
  const updated = { id, name, room: existing.name, color: existing.color };
  const next = editing === undefined ? [...places, updated] : places.map(place => place.id === id ? updated : place);
  try {
    if (!demo) localStorage.setItem(key, JSON.stringify({ places: next, extraColors: colors.slice(baseColors.length), paletteVersion: 2 }));
  } catch {
    status.textContent = 'Der Browser konnte den Aufbewahrungsort nicht speichern.';
    return;
  }
  places = next;
  selected = id;
  const wasEditing = editing !== undefined;
  renderPlaces();
  activeLocale = updated.room;
  renderLocales(id);
  setEditing();
  roomField.value = updated.room;
  updateRoomColor();
  renderPlaces();
  status.textContent = `Aufbewahrungsort ${id} ${wasEditing ? 'aktualisiert' : 'gespeichert'}: ${name}`;
  renderItems();
});

function refreshInventoryFilters() {
  const room = inventoryRoom.value;
  const place = inventoryPlace.value;
  inventoryRoom.replaceChildren(new Option('Alle Räume', ''));
  for (const locale of localDirectory) inventoryRoom.append(new Option(locale.name, locale.name));
  inventoryRoom.value = localDirectory.some(locale => locale.name === room) ? room : '';
  const available = places.filter(entry => entry.room === inventoryRoom.value);
  inventoryPlace.replaceChildren(new Option('Alle Möbel', ''));
  for (const entry of available) inventoryPlace.append(new Option(entry.name, entry.id));
  inventoryPlace.value = available.some(entry => String(entry.id) === place) ? place : '';
  inventoryPlace.disabled = !inventoryRoom.value;
}

const stateNames = { 'in-use': 'In Gebrauch', stored: 'Verstaut' };

function itemMoveEditor(item, place) {
  const editor = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Status oder Aufbewahrungsort ändern';
  const form = document.createElement('form');
  const state = document.createElement('select');
  state.required = true;
  state.append(new Option('Auswählen', ''), ...Object.entries(stateNames).map(([value, name]) => new Option(name, value)));
  state.value = item.state || '';
  const destination = document.createElement('select');
  destination.required = true;
  destination.append(new Option('Auswählen', ''));
  for (const entry of places) destination.append(new Option(`${entry.room} → ${entry.name}`, entry.id));
  destination.value = place ? String(place.id) : '';
  const position = document.createElement('input');
  position.maxLength = 120;
  position.value = item.position || '';
  destination.addEventListener('change', () => {
    position.value = destination.value === String(item.placeId) ? item.position || '' : '';
  });
  for (const [caption, field] of [['Aktueller Status', state], ['Raum und Möbelstück', destination], ['Genaue Position (optional)', position]]) {
    const label = document.createElement('label');
    label.append(caption, field);
    form.append(label);
  }
  const save = document.createElement('button');
  save.textContent = 'Änderung speichern';
  form.append(save);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const target = places.find(entry => String(entry.id) === destination.value);
    if (!target || !Object.hasOwn(stateNames, state.value)) return;
    const status = document.querySelector('#inventory-action-status');
    const next = items.map(entry => entry === item ? { ...entry, state: state.value, placeId: target.id, position: position.value.trim() } : entry);
    try {
      if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
    } catch {
      status.textContent = 'Der Browser konnte die Änderung nicht speichern.';
      return;
    }
    items = next;
    renderItems();
    document.querySelector('#inventory-title').focus();
    status.textContent = `«${item.name}» · ${stateNames[state.value]} · ${target.room} → ${target.name}.`;
  });
  editor.append(summary, form);
  return editor;
}

function renderItems() {
  refreshInventoryFilters();
  const selectedType = inventoryType.value;
  const selectedOwner = inventoryOwner.value;
  inventoryType.replaceChildren(new Option('Alle Typen', ''));
  inventoryOwner.replaceChildren(new Option('Alle Personen', ''));
  const owners = new Map([['alle', 'Alle']]);
  const usedTypes = new Map();
  for (const item of items) {
    if (item.type) usedTypes.set(`${item.typeGroup}:${normalize(item.type)}`, item.type);
    if (item.owner) owners.set(normalize(item.owner), owners.get(normalize(item.owner)) || item.owner);
  }
  for (const [key, name] of usedTypes) inventoryType.append(new Option(name, key));
  inventoryType.value = usedTypes.has(selectedType) ? selectedType : '';
  const ownerList = document.querySelector('#item-owners');
  ownerList.replaceChildren();
  for (const [key, name] of owners) {
    ownerList.append(new Option(name, name));
    inventoryOwner.append(new Option(key === 'alle' ? 'Alle · Gemeinsam genutzte Gegenstände' : name, key));
  }
  inventoryOwner.value = owners.has(selectedOwner) ? selectedOwner : '';
  itemList.replaceChildren();
  const onlyReview = inventoryReview.getAttribute('aria-pressed') === 'true';
  let count = 0;
  for (const item of items) {
    if (onlyReview && !item.review) continue;
    const place = places.find(entry => entry.id === item.placeId);
    if (inventorySeason.value && item.season !== inventorySeason.value) continue;
    if (inventoryRoom.value && place?.room !== inventoryRoom.value) continue;
    if (inventoryPlace.value && String(item.placeId) !== inventoryPlace.value) continue;
    if (inventoryType.value && (!item.type || `${item.typeGroup}:${normalize(item.type)}` !== inventoryType.value)) continue;
    if (inventoryOwner.value && normalize(item.owner || '') !== inventoryOwner.value) continue;
    const row = document.createElement('li');
    const season = { I: 'Winter', E: 'Sommer', A: 'Ganzjährig' }[item.season];
    const description = document.createElement('span');
    description.textContent = [item.name, item.type, season, stateNames[item.state] || 'Status nicht angegeben', item.owner, place ? `${place.room} → ${place.name}` : 'Aufbewahrungsort prüfen', item.position, item.note, item.review ? 'Zu prüfen' : ''].filter(Boolean).join(' · ');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Entfernen';
    remove.setAttribute('aria-label', `${item.name} aus der Familiengarderobe entfernen`);
    remove.addEventListener('click', () => {
      if (!window.confirm(`„${item.name}“ aus der Familiengarderobe entfernen?`)) return;
      const status = document.querySelector('#inventory-action-status');
      const next = items.filter(entry => entry !== item);
      try {
        if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
      } catch {
        status.textContent = 'Der Browser konnte die Karte nicht entfernen.';
        return;
      }
      items = next;
      renderItems();
      document.querySelector('#inventory-title').focus();
      status.textContent = `„${item.name}“ wurde aus der Familiengarderobe entfernt.`;
    });
    const actions = document.createElement('div');
    actions.className = 'inventory-actions';
    const reviewButton = document.createElement('button');
    reviewButton.type = 'button';
    reviewButton.textContent = item.review ? 'Prüfung abgeschlossen' : 'Als „Zu prüfen“ markieren';
    reviewButton.addEventListener('click', () => {
      const status = document.querySelector('#inventory-action-status');
      const next = items.map(entry => entry === item ? { ...entry, review: !item.review } : entry);
      try {
        if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
      } catch {
        status.textContent = 'Der Browser konnte die Karte nicht aktualisieren.';
        return;
      }
      items = next;
      renderItems();
      inventoryReview.focus();
      status.textContent = item.review ? `Prüfung für „${item.name}“ abgeschlossen.` : `„${item.name}“ wurde als „Zu prüfen“ markiert.`;
    });
    actions.append(reviewButton, remove);
    const card = document.createElement('div');
    card.append(description, itemMoveEditor(item, place));
    row.append(card, actions);
    itemList.append(row);
    count += 1;
  }
  inventoryCount.textContent = count === 1 ? '1 Artikel' : count ? `${count} Artikel` : 'Keine Artikel entsprechen diesen Filtern.';
}
for (const filter of [inventorySeason, inventoryRoom, inventoryPlace, inventoryType, inventoryOwner]) {
  filter.addEventListener('change', renderItems);
}
const inventoryReview = document.querySelector('#inventory-review');
inventoryReview.addEventListener('click', () => {
  const showReview = inventoryReview.getAttribute('aria-pressed') === 'false';
  inventoryReview.setAttribute('aria-pressed', String(showReview));
  inventoryReview.textContent = showReview ? 'Alles anzeigen' : 'Zu prüfen';
  for (const filter of [inventorySeason, inventoryRoom, inventoryPlace, inventoryType, inventoryOwner]) filter.value = '';
  renderItems();
});

itemForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = itemName.value.trim().replace(/\s+/g, ' ');
  const season = itemSeason.value;
  const state = itemState.value;
  const place = places.find(entry => entry.room === activeLocale && String(entry.id) === itemPlace.value);
  if (!name || !['I', 'E', 'A'].includes(season) || !Object.hasOwn(stateNames, state) || !place) {
    itemStatus.textContent = 'Gib Beschreibung, Saison, Status und Aufbewahrungsort an.';
    return;
  }
  const position = itemPosition.value.trim();
  const note = itemNote.value.trim();
  const owner = ownerField.value.trim().replace(/\s+/g, ' ');
  const type = activeTypeGroup ? typeFields[activeTypeGroup].value : '';
  const typeGroup = type ? activeTypeGroup : '';
  const review = document.querySelector('#item-review').checked;
  const quantity = document.querySelector('#item-quantity').valueAsNumber;
  const articolo = { name, season, state, placeId: place.id, position, note, typeGroup, type, owner, review, quantity };
  const submit = event.submitter || itemForm.querySelector('.save');
  if (submit.disabled) return;
  submit.disabled = true;
  try {
    items = demo ? GuardarobaMerci.carica(items, articolo) : await GuardarobaMerci.esclusiva(() => {
      const current = GuardarobaMerci.snapshot();
      const next = GuardarobaMerci.carica(GuardarobaMerci.leggi(current.itemsRaw), articolo);
      GuardarobaMerci.salva(current, next);
      return next;
    });
  } catch (error) {
    itemStatus.textContent = error.message || 'Der Browser konnte den Eintrag nicht speichern.';
    return;
  } finally {
    submit.disabled = false;
  }
  itemForm.reset();
  showTypeGroup('');
  activeLocale = '';
  renderLocales();
  itemStatus.textContent = `${quantity} Stück erfasst${demo ? ' für diese Demo' : ' auf deinem Gerät'}.`;
  renderItems();
});

function renderDirectory() {
  const current = roomField.value;
  roomField.replaceChildren(new Option('Raum auswählen', ''));
  const index = document.querySelector('#setup-locale-list');
  index.replaceChildren();
  for (const [offset, locale] of localDirectory.entries()) {
    roomField.append(new Option(locale.name, locale.name));
    const row = document.createElement('li');
    const badge = document.createElement('span');
    badge.className = 'locale-code';
    badge.textContent = offset + 1;
    badge.style.backgroundColor = locale.color;
    badge.style.color = textColor(locale.color);
    row.append(badge, locale.name);
    index.append(row);
  }
  roomField.value = localDirectory.some(locale => locale.name === current) ? current : '';
  const next = document.querySelector('#next-locale-code');
  const number = localDirectory.length + 1;
  const color = baseColors[(number - 1) % baseColors.length];
  next.textContent = number;
  next.style.backgroundColor = color;
  next.style.color = textColor(color);
  document.querySelector('#locale-instruction').textContent = `Benenne Raum ${number}. Speichere ihn und füge den nächsten hinzu oder wähle „Fertig“.`;
  renderLocales(itemPlace.value);
}

function showStep(step) {
  setupStep.hidden = step !== 'locales';
  placeStep.hidden = step !== 'places';
  loadStep.hidden = step !== 'items';
}

document.querySelector('#locale-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = localeName.value.trim().replace(/\s+/g, ' ');
  if (!name || localDirectory.some(locale => normalize(locale.name) === normalize(name))) {
    localeStatus.textContent = name ? 'Dieser Raum steht bereits in der Liste.' : 'Gib den Namen des Raums ein.';
    return;
  }
  const color = baseColors[localDirectory.length % baseColors.length];
  const next = [...localDirectory, { name, color }];
  try {
    if (!demo) localStorage.setItem(localeKey, JSON.stringify(next));
  } catch {
    localeStatus.textContent = 'Der Browser konnte den Raum nicht speichern.';
    return;
  }
  localDirectory = next;
  localeName.value = '';
  localeStatus.textContent = `Raum ${next.length} gespeichert: ${name}.`;
  renderDirectory();
  renderItems();
  localeName.focus();
});
document.querySelector('#locale-done').addEventListener('click', () => {
  if (!localDirectory.length) {
    localeStatus.textContent = 'Speichere mindestens einen Raum, bevor du fortfährst.';
    localeName.focus();
    return;
  }
  if (addingLocaleFromItem) {
    addingLocaleFromItem = false;
    showStep('items');
    localePicker.open = true;
    localeSummary.focus();
    return;
  }
  roomField.value = localDirectory[0].name;
  updateRoomColor();
  renderPlaces();
  showStep('places');
  nameField.focus();
});
document.querySelector('#item-add-locale').addEventListener('click', () => {
  addingLocaleFromItem = true;
  showStep('locales');
  localeName.focus();
});
document.querySelector('#place-done').addEventListener('click', () => {
  if (!places.length && !addingFromItem) {
    status.textContent = 'Speichere mindestens ein Möbelstück oder einen Behälter, um fortzufahren.';
    nameField.focus();
    return;
  }
  addingFromItem = false;
  showStep('items');
  itemName.focus();
});

if (demo) status.textContent = 'Beispieldaten. Beim Neuladen wird die Demo zurückgesetzt.';
renderDirectory();
showStep(!localDirectory.length ? 'locales' : places.length ? 'items' : 'places');
renderPalette();
renderPlaces();
updateRoomColor();
renderItems();
renderTypeFields();
if (filledDemo) {
  showTypeGroup('object');
  typeFields.object.value = 'Bettdecke';
  itemName.value = 'Grüne Doppelbettdecke';
  itemSeason.value = 'I';
  itemState.value = 'stored';
  activeLocale = examples[0].room;
  renderLocales(examples[0].id);
  itemPosition.value = 'Oben rechts in der Stoffbox';
  itemNote.value = 'Naht vor dem Winter prüfen.';
  renderLocationPreview();
} else if (!demo) {
  try {
    items = JSON.parse(localStorage.getItem(itemKey) || '[]');
    if (!Array.isArray(items)) throw new Error('Ungültiges Format');
    renderTypeFields();
    renderItems();
  } catch {
    itemStatus.textContent = 'Der Browser konnte die gespeicherten Karten nicht lesen.';
    itemForm.querySelector('fieldset').disabled = true;
  }
}

if (demo && !filledDemo) {
  document.querySelector('#guided-inventory').hidden = false;
  const play = document.querySelector('#play-demo');
  const caption = document.querySelector('#demo-caption');
  const localeForm = document.querySelector('#locale-form');
  document.querySelector('#guided-demo').hidden = false;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  function showField(field) {
    field?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  async function narrate(text, field) {
    caption.textContent = text;
    showField(field);
    const readingTime = Math.max(4200, text.split(/\s+/).length * 425);
    if (!document.querySelector('#demo-voice').checked || !window.speechSynthesis) {
      return wait(readingTime);
    }
    await Promise.all([wait(readingTime), new Promise(resolve => {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'de-DE';
      speech.rate = 0.83;
      const synth = window.speechSynthesis;
      const voices = synth.getVoices().filter(voice => voice.lang.toLowerCase().startsWith('de'));
      speech.voice = voices.find(voice => /elsa|alice|isabella|federica/i.test(voice.name)) || voices[0] || null;
      const timer = setTimeout(() => { synth.cancel(); resolve(); }, Math.max(16000, readingTime + 4500));
      speech.onend = speech.onerror = () => { clearTimeout(timer); resolve(); };
      synth.speak(speech);
    })]);
  }

  async function typeExample(field, value) {
    showField(field);
    field.focus({ preventScroll: true });
    field.value = '';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      field.value = value;
      field.dispatchEvent(new Event('input'));
      return;
    }
    for (const letter of value) {
      field.value += letter;
      await wait(105);
    }
    field.dispatchEvent(new Event('input'));
  }

  play.addEventListener('click', async () => {
    play.disabled = true;
    localDirectory = [];
    places = [];
    items = [];
    activeLocale = '';
    selected = undefined;
    addingFromItem = addingLocaleFromItem = false;
    localeForm.reset();
    itemForm.reset();
    showTypeGroup('');
    inventorySeason.value = inventoryRoom.value = inventoryPlace.value = inventoryType.value = inventoryOwner.value = '';
    localeStatus.textContent = status.textContent = itemStatus.textContent = '';
    renderDirectory();
    renderPlaces();
    renderItems();
    showStep('locales');
    setEditing();

    try {
      await Promise.all([
        narrate('Ich bin Eva. Wir beginnen mit Raum Nummer eins. Ich gebe Elternschlafzimmer ein und speichere es in der Liste.'),
        typeExample(localeName, 'Elternschlafzimmer')
      ]);
      localeForm.requestSubmit();
      await narrate('Das Elternschlafzimmer steht jetzt auf der Liste. An der Nummer und dem farbigen Punkt erkennen wir es wieder.', document.querySelector('#setup-locale-list'));
      for (const [name, explanation] of [
        ['Giannis Zimmer', 'Ich füge Giannis Zimmer hinzu. Auch dieses Zimmer bekommt eine Nummer und eine Farbe.'],
        ['Garage', 'Ich lege auch die Garage an, in der ich die Sportausrüstung aufbewahre.']
      ]) {
        await Promise.all([narrate(explanation), typeExample(localeName, name)]);
        localeForm.requestSubmit();
      }
      document.querySelector('#locale-done').click();

      await Promise.all([
        narrate('Im Elternschlafzimmer füge ich das erste Möbelstück hinzu, den sechstürigen Kleiderschrank.'),
        typeExample(nameField, 'Sechstüriger Kleiderschrank')
      ]);
      form.requestSubmit();
      await Promise.all([narrate('Ich füge das Bett mit Stauraum hinzu. Alle Möbel in diesem Raum haben dieselbe Farbe.'), typeExample(nameField, 'Bett mit Stauraum')]);
      form.requestSubmit();
      for (const [roomName, furniture, explanation] of [
        ['Giannis Zimmer', 'Bett', 'In Giannis Zimmer erfasse ich das Bett. Dort kann ich die Bettdecke hinlegen, wenn sie gebraucht wird.'],
        ['Garage', 'Regal', 'In der Garage erfasse ich das Regal, in dem ich die Skier und das Schlauchboot aufbewahre.']
      ]) {
        roomField.value = roomName;
        roomField.dispatchEvent(new Event('change'));
        await Promise.all([narrate(explanation), typeExample(nameField, furniture)]);
        form.requestSubmit();
      }
      document.querySelector('#place-done').click();

      activeLocale = localDirectory[0].name;
      renderLocales(places[0].id);
      showTypeGroup('object');
      typeFields.object.value = 'Bettdecke';
      renderLocationPreview();
      await Promise.all([
        narrate('Ich wähle Bettdecke bei den Gegenständen aus und gebe eine Beschreibung ein, an der ich sie wiedererkenne.'),
        typeExample(itemName, 'Grüne Doppelbettdecke')
      ]);
      itemSeason.value = 'I';
      itemState.value = 'stored';
      await narrate('Die Bettdecke ist für den Winter. Ich markiere sie vorerst als verstaut.', itemSeason);
      await narrate('Ich wähle den Raum und den Schrank aus, in dem sie jetzt liegt.', itemPlace);
      await Promise.all([narrate('Ich gebe auch die genaue Position ein, damit ich weiß, wo ich suchen muss.'), typeExample(itemPosition, 'Oben rechts in der Stoffbox')]);
      await narrate('Jetzt speichere ich die Karte der Bettdecke.', itemForm.querySelector('button.save'));
      itemForm.requestSubmit();

      const room = localDirectory[0].name;
      activeLocale = room;
      renderLocales(places[0].id);
      showTypeGroup('clothing');
      typeFields.clothing.value = 'Badesachen';
      await Promise.all([narrate('Im selben Schrank erfasse ich auch die Badesachen für den Sommer.'), typeExample(itemName, 'Blaue Badesachen')]);
      itemSeason.value = 'E';
      itemState.value = 'stored';
      itemForm.requestSubmit();
      activeLocale = room;
      renderLocales(places[1].id);
      showTypeGroup('clothing');
      typeFields.clothing.value = 'Jacke';
      await Promise.all([narrate('Im Bett mit Stauraum verstaue ich eine leichte Jacke, die ich ganzjährig tragen kann.'), typeExample(itemName, 'Leichte Jacke')]);
      itemSeason.value = 'A';
      itemState.value = 'in-use';
      itemForm.requestSubmit();
      const shelf = places.find(place => place.room === 'Garage' && place.name === 'Regal');
      for (const [type, name, season, explanation] of [
        ['Skier', 'Giannis rote Skier', 'I', 'Ich erfasse Giannis Skier auf dem Regal in der Garage. Sie sind für den Winter.'],
        ['Schlauchboot', 'Aufblasbares Schlauchboot', 'E', 'Auf dasselbe Regal lege ich das Schlauchboot, das wir im Sommer benutzen.']
      ]) {
        activeLocale = shelf.room;
        renderLocales(shelf.id);
        showTypeGroup('object');
        typeFields.object.value = type;
        await Promise.all([narrate(explanation), typeExample(itemName, name)]);
        itemSeason.value = season;
        itemState.value = 'stored';
        itemForm.requestSubmit();
      }
      if (items.length !== 5) throw new Error('Unvollständige Karten');

      document.querySelector('#inventory-title').focus();
      inventoryRoom.value = room;
      renderItems();
      await narrate('Im Inventar wähle ich Elternschlafzimmer. Jetzt sehe ich alle Artikel aus diesem Raum.', itemList);
      inventoryPlace.value = String(places[0].id);
      inventorySeason.value = 'I';
      renderItems();
      await narrate('Wenn ich den Schrank und Winter auswähle, erscheint nur die Bettdecke.', itemList);
      inventorySeason.value = 'E';
      renderItems();
      await narrate('Wenn ich im selben Schrank auf Sommer wechsle, sehe ich die Badesachen.', itemList);
      inventoryRoom.value = '';
      inventorySeason.value = 'E';
      renderItems();
      await narrate('Wenn ich den Raumfilter entferne, sehe ich sowohl die Badesachen im Schlafzimmer als auch das Schlauchboot in der Garage.', itemList);
      inventoryRoom.value = room;
      inventorySeason.value = 'A';
      renderItems();
      await narrate('Mit Ganzjährig finde ich die leichte Jacke im Schlafzimmer wieder.', itemList);
      inventorySeason.value = 'I';
      renderItems();
      const editor = itemList.querySelector('details');
      editor.open = true;
      await narrate('Wenn der Winter kommt, öffne ich die Karte wieder. Ich kann den Status ändern und den neuen Aufbewahrungsort angeben.', editor);
      const [moveState, movePlace] = editor.querySelectorAll('select');
      moveState.value = 'in-use';
      movePlace.value = String(places.find(place => place.room === 'Giannis Zimmer' && place.name === 'Bett').id);
      movePlace.dispatchEvent(new Event('change'));
      await narrate('Ich lege die Bettdecke auf Giannis Bett und markiere sie als in Gebrauch. Raum und Möbelstück ändern sich. Die Saison bleibt Winter.', editor);
      editor.querySelector('form').requestSubmit();
      inventoryRoom.value = 'Giannis Zimmer';
      renderItems();
      await narrate('Die Änderung ist gespeichert. Im Inventar finde ich dieselbe Bettdecke am neuen Aufbewahrungsort.', itemList);
    } catch {
      caption.textContent = 'Die Demo wurde unterbrochen. Starte sie erneut, um von vorn zu beginnen.';
    } finally {
      play.textContent = 'Geführte Demo erneut ansehen';
      play.disabled = false;
    }
  });
}
