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
  { id: 1, name: 'ジャンニのクローゼット', room: 'ジャンニの部屋', color: baseColors[0] },
  { id: 2, name: '収納付きベッド', room: 'ジャンニの部屋', color: baseColors[0] },
  { id: 3, name: '毛布の箱', room: 'ガレージ', color: baseColors[1] }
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
    field.replaceChildren(new Option('種類を選択', ''));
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
    status.textContent = '種類の名前を入力してください。';
    return;
  }
  const existing = typesFor(group).find(type => normalize(type) === normalize(name));
  if (!existing) customTypes[group].push(name);
  renderTypeFields();
  typeFields[group].value = existing || name;
  status.textContent = `選んだ種類：${existing || name}。持ち物を保存すると、この種類も記録されます。`;
  field.value = '';
});
const inventoryRoom = document.querySelector('#inventory-room');
const inventoryPlace = document.querySelector('#inventory-place');
const inventoryCount = document.querySelector('#inventory-count');
const itemKey = 'guardaroba-capi';
let items = [];
const normalize = value => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ja');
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
  status.textContent = 'ブラウザーが保存済みの収納場所を読み込めませんでした。';
  form.querySelector('fieldset').disabled = true;
}

try {
  localDirectory = demo ? [] : JSON.parse(localStorage.getItem(localeKey) || '[]');
  if (!Array.isArray(localDirectory)) throw new Error('形式が正しくありません');
} catch {
  localDirectory = [];
  localeStatus.textContent = 'ブラウザーが部屋の一覧を読み込めませんでした。';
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
    radio.setAttribute('aria-label', '色 ' + (index + 1));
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
  roomColor.textContent = match ? `${match.name} · 色 ${colorIndex(match.color) + 1}` : '';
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
    ? `部屋 ${index} は「${match.name}」です。ここでは、どの家具や収納箱に物をしまいますか？`
    : '部屋を選び、家具や収納箱を一覧にしましょう。';
}

function setEditing(place) {
  editing = place?.id;
  legend.textContent = place ? `収納場所を編集 ${place.id}` : '収納場所を追加';
  saveButton.textContent = place ? '変更を保存' : '収納場所を保存';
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
      status.textContent = '選んだ収納場所： ' + button.textContent;
      activeLocale = place.room;
      renderLocales(place.id);
    });
    editButton.textContent = '編集';
    editButton.setAttribute('aria-label', `収納場所を編集 ${place.id}: ${place.name}`);
    editButton.addEventListener('click', () => setEditing(place));
    item.append(button, editButton);
    list.append(item);
  }
  renderLocales(itemPlace.value);
}

function renderLocales(choice) {
  const locales = new Map(localDirectory.map(locale => [locale.name, locale.color]));
  localeList.replaceChildren();
  localeSummary.textContent = '部屋を選ぶ';
  if (!locales.has(activeLocale)) activeLocale = '';
  if (!locales.size) {
    const row = document.createElement('li');
    row.textContent = '収納場所を追加して、最初の部屋を登録してください。';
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
  itemPlace.replaceChildren(new Option('収納場所を選択', ''));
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
  preview.textContent = place ? `収納場所：${place.room} → ${place.name}${position ? ' → ' + position : ''}` : '';
}
itemPlace.addEventListener('change', renderLocationPreview);
itemPosition.addEventListener('input', renderLocationPreview);

document.querySelector('#item-add-place').addEventListener('click', () => {
  if (form.querySelector('fieldset').disabled) {
    itemStatus.textContent = '保存済みの収納場所を利用できません。';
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
  status.textContent = `色 ${colorChoice + 1} を選びました。`;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameField.value.trim();
  const room = roomField.value.trim();
  if (!name || !room) {
    status.textContent = '収納場所と部屋の名前を入力してください。';
    return;
  }
  if (places.some(place => place.id !== editing && normalize(place.name) === normalize(name) && normalize(place.room) === normalize(room))) {
    status.textContent = 'この収納場所はすでに一覧にあります。';
    return;
  }
  const existing = roomMatch();
  const id = editing ?? Math.max(0, ...places.map(place => place.id)) + 1;
  if (!existing) {
    status.textContent = '一覧から部屋を選んでください。';
    return;
  }
  const updated = { id, name, room: existing.name, color: existing.color };
  const next = editing === undefined ? [...places, updated] : places.map(place => place.id === id ? updated : place);
  try {
    if (!demo) localStorage.setItem(key, JSON.stringify({ places: next, extraColors: colors.slice(baseColors.length), paletteVersion: 2 }));
  } catch {
    status.textContent = 'ブラウザーが収納場所を保存できませんでした。';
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
  status.textContent = `収納場所 ${id} ${wasEditing ? '更新済み' : '保存済み'}: ${name}`;
  renderItems();
});

function refreshInventoryFilters() {
  const room = inventoryRoom.value;
  const place = inventoryPlace.value;
  inventoryRoom.replaceChildren(new Option('すべての部屋', ''));
  for (const locale of localDirectory) inventoryRoom.append(new Option(locale.name, locale.name));
  inventoryRoom.value = localDirectory.some(locale => locale.name === room) ? room : '';
  const available = places.filter(entry => entry.room === inventoryRoom.value);
  inventoryPlace.replaceChildren(new Option('すべての家具', ''));
  for (const entry of available) inventoryPlace.append(new Option(entry.name, entry.id));
  inventoryPlace.value = available.some(entry => String(entry.id) === place) ? place : '';
  inventoryPlace.disabled = !inventoryRoom.value;
}

const stateNames = { 'in-use': '使用中', stored: '収納中' };

function itemMoveEditor(item, place) {
  const editor = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = '状態・収納場所を変更';
  const form = document.createElement('form');
  const state = document.createElement('select');
  state.required = true;
  state.append(new Option('選択してください', ''), ...Object.entries(stateNames).map(([value, name]) => new Option(name, value)));
  state.value = item.state || '';
  const destination = document.createElement('select');
  destination.required = true;
  destination.append(new Option('選択してください', ''));
  for (const entry of places) destination.append(new Option(`${entry.room} → ${entry.name}`, entry.id));
  destination.value = place ? String(place.id) : '';
  const position = document.createElement('input');
  position.maxLength = 120;
  position.value = item.position || '';
  destination.addEventListener('change', () => {
    position.value = destination.value === String(item.placeId) ? item.position || '' : '';
  });
  for (const [caption, field] of [['現在の状態', state], ['部屋と家具', destination], ['詳しい位置（任意）', position]]) {
    const label = document.createElement('label');
    label.append(caption, field);
    form.append(label);
  }
  const save = document.createElement('button');
  save.textContent = '変更を保存';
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
      status.textContent = 'ブラウザーが変更を保存できませんでした。';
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
  inventoryType.replaceChildren(new Option('すべての種類', ''));
  inventoryOwner.replaceChildren(new Option('すべての持ち主', ''));
  const owners = new Map([['家族共用', '家族共用']]);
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
    inventoryOwner.append(new Option(key === '家族共用' ? '家族共用 · 家族で使う道具' : name, key));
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
    const season = { I: '冬', E: '夏', A: '通年' }[item.season];
    const description = document.createElement('span');
    description.textContent = [item.name, item.type, season, stateNames[item.state] || '状態未設定', item.owner, place ? `${place.room} → ${place.name}` : '収納場所を確認してください', item.position, item.note, item.review ? '要確認' : ''].filter(Boolean).join(' · ');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '削除';
    remove.setAttribute('aria-label', `クローゼットから「${item.name}」を削除`);
    remove.addEventListener('click', () => {
      if (!window.confirm(`「${item.name}」をクローゼットから削除しますか？`)) return;
      const status = document.querySelector('#inventory-action-status');
      const next = items.filter(entry => entry !== item);
      try {
        if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
      } catch {
        status.textContent = 'ブラウザーが登録を削除できませんでした。';
        return;
      }
      items = next;
      renderItems();
      document.querySelector('#inventory-title').focus();
      status.textContent = `「${item.name}」をクローゼットから削除しました。`;
    });
    const actions = document.createElement('div');
    actions.className = 'inventory-actions';
    const reviewButton = document.createElement('button');
    reviewButton.type = 'button';
    reviewButton.textContent = item.review ? '確認を完了' : '要確認にする';
    reviewButton.addEventListener('click', () => {
      const status = document.querySelector('#inventory-action-status');
      const next = items.map(entry => entry === item ? { ...entry, review: !item.review } : entry);
      try {
        if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
      } catch {
        status.textContent = 'ブラウザーが登録を更新できませんでした。';
        return;
      }
      items = next;
      renderItems();
      inventoryReview.focus();
      status.textContent = item.review ? `「${item.name}」の確認を完了しました。` : `「${item.name}」を要確認にしました。`;
    });
    actions.append(reviewButton, remove);
    const card = document.createElement('div');
    card.append(description, itemMoveEditor(item, place));
    row.append(card, actions);
    itemList.append(row);
    count += 1;
  }
  inventoryCount.textContent = count === 1 ? '1件' : count ? `${count}件` : '条件に一致する持ち物はありません。';
}
for (const filter of [inventorySeason, inventoryRoom, inventoryPlace, inventoryType, inventoryOwner]) {
  filter.addEventListener('change', renderItems);
}
const inventoryReview = document.querySelector('#inventory-review');
inventoryReview.addEventListener('click', () => {
  const showReview = inventoryReview.getAttribute('aria-pressed') === 'false';
  inventoryReview.setAttribute('aria-pressed', String(showReview));
  inventoryReview.textContent = showReview ? 'すべて表示' : '要確認';
  for (const filter of [inventorySeason, inventoryRoom, inventoryPlace, inventoryType, inventoryOwner]) filter.value = '';
  renderItems();
});

itemForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = itemName.value.trim().replace(/\s+/g, ' ');
  const season = itemSeason.value;
  const state = itemState.value;
  const place = places.find(entry => entry.room === activeLocale && String(entry.id) === itemPlace.value);
  if (!name || !['I', 'E', 'A'].includes(season) || !Object.hasOwn(stateNames, state) || !place) {
    itemStatus.textContent = '説明、季節、状態、収納場所を入力してください。';
    return;
  }
  const position = itemPosition.value.trim();
  const note = itemNote.value.trim();
  const owner = ownerField.value.trim().replace(/\s+/g, ' ');
  const type = activeTypeGroup ? typeFields[activeTypeGroup].value : '';
  const typeGroup = type ? activeTypeGroup : '';
  if (items.some(item => normalize(item.name) === normalize(name) && item.placeId === place.id && item.season === season && normalize(item.position) === normalize(position) && normalize(item.note) === normalize(note) && normalize(item.owner || '') === normalize(owner) && (item.typeGroup || '') === typeGroup && normalize(item.type || '') === normalize(type))) {
    itemStatus.textContent = '同じ持ち物がすでに登録されています。';
    return;
  }
  const review = document.querySelector('#item-review').checked;
  const next = [...items, { name, season, state, placeId: place.id, position, note, typeGroup, type, owner, review }];
  try {
    if (!demo) localStorage.setItem(itemKey, JSON.stringify(next));
  } catch {
    itemStatus.textContent = 'ブラウザーが登録を保存できませんでした。';
    return;
  }
  items = next;
  itemForm.reset();
  showTypeGroup('');
  activeLocale = '';
  renderLocales();
  itemStatus.textContent = demo ? 'デモ内に保存しました。' : '端末に保存しました。';
  renderItems();
});

function renderDirectory() {
  const current = roomField.value;
  roomField.replaceChildren(new Option('部屋を選択', ''));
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
  document.querySelector('#locale-instruction').textContent = `部屋 ${number} の名前を付けます。保存して次の部屋を追加するか、「完了」を押します。`;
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
    localeStatus.textContent = name ? 'この部屋はすでに一覧にあります。' : '部屋の名前を入力してください。';
    return;
  }
  const color = baseColors[localDirectory.length % baseColors.length];
  const next = [...localDirectory, { name, color }];
  try {
    if (!demo) localStorage.setItem(localeKey, JSON.stringify(next));
  } catch {
    localeStatus.textContent = 'ブラウザーが部屋を保存できませんでした。';
    return;
  }
  localDirectory = next;
  localeName.value = '';
  localeStatus.textContent = `部屋 ${next.length}「${name}」を保存しました。`;
  renderDirectory();
  renderItems();
  localeName.focus();
});
document.querySelector('#locale-done').addEventListener('click', () => {
  if (!localDirectory.length) {
    localeStatus.textContent = '先に部屋を1つ以上保存してください。';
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
    status.textContent = '先に家具か収納箱を1つ以上保存してください。';
    nameField.focus();
    return;
  }
  addingFromItem = false;
  showStep('items');
  itemName.focus();
});

if (demo) status.textContent = 'サンプルデータです。ページを再読み込みするとデモがリセットされます。';
renderDirectory();
showStep(!localDirectory.length ? 'locales' : places.length ? 'items' : 'places');
renderPalette();
renderPlaces();
updateRoomColor();
renderItems();
renderTypeFields();
if (filledDemo) {
  showTypeGroup('object');
  typeFields.object.value = '掛け布団';
  itemName.value = '緑のダブル掛け布団';
  itemSeason.value = 'I';
  itemState.value = 'stored';
  activeLocale = examples[0].room;
  renderLocales(examples[0].id);
  itemPosition.value = '右上、布製の収納ボックスの中';
  itemNote.value = '冬の前に縫い目を確認する。';
  renderLocationPreview();
} else if (!demo) {
  try {
    items = JSON.parse(localStorage.getItem(itemKey) || '[]');
    if (!Array.isArray(items)) throw new Error('形式が正しくありません');
    renderTypeFields();
    renderItems();
  } catch {
    itemStatus.textContent = 'ブラウザーが保存済みの記録を読み込めませんでした。';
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
    const readingTime = Math.max(4200, Array.from(text).length * 160);
    if (!document.querySelector('#demo-voice').checked || !window.speechSynthesis) {
      return wait(readingTime);
    }
    await Promise.all([wait(readingTime), new Promise(resolve => {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'ja-JP';
      speech.rate = 0.83;
      const synth = window.speechSynthesis;
      const voices = synth.getVoices().filter(voice => voice.lang.toLowerCase().startsWith('ja'));
      speech.voice = voices.find(voice => /haruka|nanami|kyoko/i.test(voice.name)) || voices[0] || null;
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
        narrate('エヴァです。最初の部屋から始めましょう。「夫婦の寝室」と入力して一覧に保存します。'),
        typeExample(localeName, '夫婦の寝室')
      ]);
      localeForm.requestSubmit();
      await narrate('一覧に「夫婦の寝室」が追加されました。番号と色付きの丸印で見分けられます。', document.querySelector('#setup-locale-list'));
      for (const [name, explanation] of [
        ['ジャンニの部屋', 'ジャンニの部屋も追加します。この部屋にも番号と色が付きます。'],
        ['ガレージ', 'スポーツ用品を置くガレージも作ります。']
      ]) {
        await Promise.all([narrate(explanation), typeExample(localeName, name)]);
        localeForm.requestSubmit();
      }
      document.querySelector('#locale-done').click();

      await Promise.all([
        narrate('夫婦の寝室に、最初の家具として6枚扉のクローゼットを登録します。'),
        typeExample(nameField, '6枚扉のクローゼット')
      ]);
      form.requestSubmit();
      await Promise.all([narrate('収納付きベッドも登録します。この部屋の家具はすべて同じ色です。'), typeExample(nameField, '収納付きベッド')]);
      form.requestSubmit();
      for (const [roomName, furniture, explanation] of [
        ['ジャンニの部屋', 'ベッド', 'ジャンニの部屋にはベッドを登録します。必要になったら、掛け布団をここに置けます。'],
        ['ガレージ', '棚', 'ガレージには、スキー板とゴムボートを保管する棚を登録します。']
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
      typeFields.object.value = '掛け布団';
      renderLocationPreview();
      await Promise.all([
        narrate('道具から「掛け布団」を選び、見分けやすい説明を入力します。'),
        typeExample(itemName, '緑のダブル掛け布団')
      ]);
      itemSeason.value = 'I';
      itemState.value = 'stored';
      await narrate('この掛け布団は冬用です。今は「収納中」にしておきます。', itemSeason);
      await narrate('今置いてある部屋とクローゼットを選びます。', itemPlace);
      await Promise.all([narrate('探しやすくなるように、詳しい位置も入力します。'), typeExample(itemPosition, '右上、布製の収納ボックスの中')]);
      await narrate('これで掛け布団の記録を保存します。', itemForm.querySelector('button.save'));
      itemForm.requestSubmit();

      const room = localDirectory[0].name;
      activeLocale = room;
      renderLocales(places[0].id);
      showTypeGroup('clothing');
      typeFields.clothing.value = '水着';
      await Promise.all([narrate('同じクローゼットに、夏に使う水着も登録します。'), typeExample(itemName, '青い水着')]);
      itemSeason.value = 'E';
      itemState.value = 'stored';
      itemForm.requestSubmit();
      activeLocale = room;
      renderLocales(places[1].id);
      showTypeGroup('clothing');
      typeFields.clothing.value = 'ジャケット';
      await Promise.all([narrate('収納付きベッドには、一年中着られる薄手のジャケットを入れます。'), typeExample(itemName, '薄手のジャケット')]);
      itemSeason.value = 'A';
      itemState.value = 'in-use';
      itemForm.requestSubmit();
      const shelf = places.find(place => place.room === 'ガレージ' && place.name === '棚');
      for (const [type, name, season, explanation] of [
        ['スキー板', 'ジャンニの赤いスキー板', 'I', 'ジャンニのスキー板をガレージの棚に登録します。冬に使う道具です。'],
        ['ゴムボート', '空気を入れて使うゴムボート', 'E', '同じ棚に、夏に使うゴムボートも置きます。']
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
      if (items.length !== 5) throw new Error('入力が完了していません');

      document.querySelector('#inventory-title').focus();
      inventoryRoom.value = room;
      renderItems();
      await narrate('持ち物一覧で「夫婦の寝室」を選ぶと、この部屋の持ち物がすべて表示されます。', itemList);
      inventoryPlace.value = String(places[0].id);
      inventorySeason.value = 'I';
      renderItems();
      await narrate('クローゼットと「冬」を選ぶと、掛け布団だけが表示されます。', itemList);
      inventorySeason.value = 'E';
      renderItems();
      await narrate('同じクローゼットで「夏」を選ぶと、水着が表示されます。', itemList);
      inventoryRoom.value = '';
      inventorySeason.value = 'E';
      renderItems();
      await narrate('部屋の絞り込みを外すと、寝室の水着とガレージのゴムボートが両方表示されます。', itemList);
      inventoryRoom.value = room;
      inventorySeason.value = 'A';
      renderItems();
      await narrate('寝室で「通年」を選ぶと、薄手のジャケットが見つかります。', itemList);
      inventorySeason.value = 'I';
      renderItems();
      const editor = itemList.querySelector('details');
      editor.open = true;
      await narrate('冬になったら掛け布団の記録を開きます。状態を変更し、新しい置き場所を指定できます。', editor);
      const [moveState, movePlace] = editor.querySelectorAll('select');
      moveState.value = 'in-use';
      movePlace.value = String(places.find(place => place.room === 'ジャンニの部屋' && place.name === 'ベッド').id);
      movePlace.dispatchEvent(new Event('change'));
      await narrate('掛け布団をジャンニのベッドに移して「使用中」にします。部屋と家具は変わりますが、季節は「冬」のままです。', editor);
      editor.querySelector('form').requestSubmit();
      inventoryRoom.value = 'ジャンニの部屋';
      renderItems();
      await narrate('移動が保存されました。持ち物一覧には新しい置き場所と一緒に同じ掛け布団が表示されます。', itemList);
    } catch {
      caption.textContent = 'デモが途中で止まりました。もう一度再生すると最初から確認できます。';
    } finally {
      play.textContent = 'ガイド付きデモをもう一度見る';
      play.disabled = false;
    }
  });
}
