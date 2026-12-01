'use strict';

const form = document.querySelector('#filters');
const fields = form.elements;
const results = document.querySelector('#results');
const count = document.querySelector('#count');
const review = document.querySelector('#review');
const demo = new URLSearchParams(location.search).get('demo') === '1';
const seasons = { I: '冬', E: '夏', A: '通年' };
const states = { 'in-use': '使用中', stored: '収納中' };
const normalize = value => String(value ?? '').trim().toLocaleLowerCase('ja');
const read = key => JSON.parse(localStorage.getItem(key) || '[]');

try {
  const saved = demo ? [
    { id: 1, room: '夫婦の寝室', name: 'クローゼット', color: '#42a5f5' },
    { id: 2, room: 'ガレージ', name: '収納箱', color: '#55ad45' }
  ] : read('guardaroba-ubicazioni');
  const places = Array.isArray(saved) ? saved : saved.places;
  const rooms = demo ? [] : read('guardaroba-locali');
  const items = demo ? [
    { name: '緑のダブル掛け布団', type: '掛け布団', typeGroup: 'object', season: 'I', state: 'stored', placeId: 1, position: '右上', note: '縫い目を確認する', review: true },
    { name: '青い水着', type: '水着', typeGroup: 'clothing', season: 'E', state: 'stored', placeId: 1, owner: 'Eva' },
    { name: '大型スーツケース', type: 'スーツケース', typeGroup: 'object', season: 'A', state: 'in-use', placeId: 2, owner: '家族共用' }
  ] : read('guardaroba-capi');
  const directory = new Map(rooms.map(room => [room.name, room.color]));
  for (const place of places) if (!directory.has(place.room)) directory.set(place.room, place.color);
  const roomNumbers = new Map([...directory.keys()].map((room, index) => [room, index + 1]));
  const byId = new Map(places.map(place => [String(place.id), place]));

  fields.room.append(new Option('すべての部屋', ''));
  for (const [room, number] of roomNumbers) fields.room.append(new Option(`${number} · ${room}`, room));
  fields.owner.append(new Option('すべての持ち主', ''));
  const owners = new Map(items.filter(item => item.owner).map(item => [normalize(item.owner), item.owner]));
  for (const [value, name] of owners) fields.owner.append(new Option(name, value));

  for (const [group, names] of Object.entries(typeOptions)) {
    const field = fields.namedItem(group);
    field.append(new Option('すべての種類', ''));
    const used = new Map(items.filter(item => item.typeGroup === group && item.type).map(item => [normalize(item.type), item.type]));
    const unused = names.filter(name => !used.has(normalize(name)));
    for (const [label, entries] of [['使用済みの種類', [...used.values()]], ['未使用の種類', unused]]) {
      if (!entries.length) continue;
      const options = document.createElement('optgroup');
      options.label = label;
      for (const name of entries.sort((a, b) => a.localeCompare(b, 'ja'))) options.append(new Option(name, normalize(name)));
      field.append(options);
    }
  }

  function updatePlaces() {
    const room = fields.room.value;
    fields.place.replaceChildren(new Option('すべての家具', ''));
    for (const place of places.filter(entry => entry.room === room)) fields.place.append(new Option(place.name, place.id));
    fields.place.disabled = !room;
  }

  function render() {
    const matches = items.filter(item => {
      const place = byId.get(String(item.placeId));
      const state = Object.hasOwn(states, item.state) ? item.state : 'unknown';
      return normalize(fields.search.value).split(/\s+/).every(word => normalize(item.name).includes(word))
        && (!fields.season.value || item.season === fields.season.value)
        && (!fields.state.value || state === fields.state.value)
        && (!fields.room.value || place?.room === fields.room.value)
        && (!fields.place.value || String(item.placeId) === fields.place.value)
        && (!fields.clothing.value || (item.typeGroup === 'clothing' && normalize(item.type) === fields.clothing.value))
        && (!fields.object.value || (item.typeGroup === 'object' && normalize(item.type) === fields.object.value))
        && (!fields.owner.value || normalize(item.owner) === fields.owner.value)
        && (review.getAttribute('aria-pressed') !== 'true' || item.review);
    });
    results.replaceChildren();
    for (const item of matches) {
      const place = byId.get(String(item.placeId));
      const row = document.createElement('li');
      const details = document.createElement('details');
      const title = document.createElement('summary');
      title.textContent = `${item.name} · ${GuardarobaMerci.quantita(item)}個`;
      const info = document.createElement('p');
      info.textContent = [item.type, seasons[item.season], states[item.state] || '状態未設定', item.owner, item.review ? '要確認' : '', item.note].filter(Boolean).join(' · ');
      details.append(title, info);
      const location = document.createElement('p');
      if (place) {
        const badge = document.createElement('mark');
        badge.textContent = roomNumbers.get(place.room);
        const color = directory.get(place.room);
        if (/^#[0-9a-f]{6}$/i.test(color)) badge.style.backgroundColor = color;
        location.append(badge, ' ', [place.room, place.name, item.position].filter(Boolean).join(' › '));
      } else location.textContent = '収納場所を確認してください';
      row.append(details, location);
      results.append(row);
    }
    const units = matches.reduce((total, item) => total + BigInt(GuardarobaMerci.quantita(item)), 0n);
    count.textContent = matches.length
      ? `${units} ${units === 1n ? '個' : '個'} · ${matches.length} ${matches.length === 1 ? '件' : '件'}`
      : '条件に合う持ち物がありません。';
  }

  form.addEventListener('submit', event => event.preventDefault());
  fields.search.addEventListener('input', render);
  form.addEventListener('change', event => {
    if (event.target === fields.room) updatePlaces();
    if (event.target === fields.clothing && fields.clothing.value) fields.object.value = '';
    if (event.target === fields.object && fields.object.value) fields.clothing.value = '';
    render();
  });
  form.addEventListener('reset', () => {
    review.setAttribute('aria-pressed', 'false');
    queueMicrotask(() => { updatePlaces(); render(); });
  });
  review.addEventListener('click', () => {
    const active = review.getAttribute('aria-pressed') === 'true';
    if (!active) {
      for (const field of form.querySelectorAll('input, select')) field.value = '';
      updatePlaces();
    }
    review.setAttribute('aria-pressed', String(!active));
    render();
  });
  document.querySelector('#demo').hidden = !demo;
  updatePlaces();
  render();
} catch {
  count.textContent = 'このブラウザーではクローゼットのデータを読み込めませんでした。';
  form.hidden = true;
}
