'use strict';

const form = document.querySelector('#filters');
const fields = form.elements;
const results = document.querySelector('#results');
const count = document.querySelector('#count');
const review = document.querySelector('#review');
const demo = new URLSearchParams(location.search).get('demo') === '1';
const seasons = { I: 'Hiver', E: 'Été', A: 'Toute l’année' };
const states = { 'in-use': 'En cours d’utilisation', stored: 'Rangé' };
const normalize = value => String(value ?? '').trim().toLocaleLowerCase('fr');
const read = key => JSON.parse(localStorage.getItem(key) || '[]');

try {
  const saved = demo ? [
    { id: 1, room: 'Chambre parentale', name: 'Armoire', color: '#42a5f5' },
    { id: 2, room: 'Garage', name: 'Carton', color: '#55ad45' }
  ] : read('guardaroba-ubicazioni');
  const places = Array.isArray(saved) ? saved : saved.places;
  const rooms = demo ? [] : read('guardaroba-locali');
  const items = demo ? [
    { name: 'Couette deux places verte', type: 'Couette', typeGroup: 'object', season: 'I', state: 'stored', placeId: 1, position: 'En haut à droite', note: 'Vérifier la couture', review: true },
    { name: 'Maillot de bain bleu', type: 'Maillot de bain', typeGroup: 'clothing', season: 'E', state: 'stored', placeId: 1, owner: 'Eva' },
    { name: 'Grande valise', type: 'Valise', typeGroup: 'object', season: 'A', state: 'in-use', placeId: 2, owner: 'Tout le monde' }
  ] : read('guardaroba-capi');
  const directory = new Map(rooms.map(room => [room.name, room.color]));
  for (const place of places) if (!directory.has(place.room)) directory.set(place.room, place.color);
  const roomNumbers = new Map([...directory.keys()].map((room, index) => [room, index + 1]));
  const byId = new Map(places.map(place => [String(place.id), place]));

  fields.room.append(new Option('Toutes les pièces', ''));
  for (const [room, number] of roomNumbers) fields.room.append(new Option(`${number} · ${room}`, room));
  fields.owner.append(new Option('Toutes les personnes', ''));
  const owners = new Map(items.filter(item => item.owner).map(item => [normalize(item.owner), item.owner]));
  for (const [value, name] of owners) fields.owner.append(new Option(name, value));

  for (const [group, names] of Object.entries(typeOptions)) {
    const field = fields.namedItem(group);
    field.append(new Option('Tous les types', ''));
    const used = new Map(items.filter(item => item.typeGroup === group && item.type).map(item => [normalize(item.type), item.type]));
    const unused = names.filter(name => !used.has(normalize(name)));
    for (const [label, entries] of [['Types utilisés', [...used.values()]], ['Types encore inutilisés', unused]]) {
      if (!entries.length) continue;
      const options = document.createElement('optgroup');
      options.label = label;
      for (const name of entries.sort((a, b) => a.localeCompare(b, 'fr'))) options.append(new Option(name, normalize(name)));
      field.append(options);
    }
  }

  function updatePlaces() {
    const room = fields.room.value;
    fields.place.replaceChildren(new Option('Tous les meubles', ''));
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
      title.textContent = `${item.name} · ${GuardarobaMerci.quantita(item)} p.`;
      const info = document.createElement('p');
      info.textContent = [item.type, seasons[item.season], states[item.state] || 'État à préciser', item.owner, item.review ? 'À revoir' : '', item.note].filter(Boolean).join(' · ');
      details.append(title, info);
      const location = document.createElement('p');
      if (place) {
        const badge = document.createElement('mark');
        badge.textContent = roomNumbers.get(place.room);
        const color = directory.get(place.room);
        if (/^#[0-9a-f]{6}$/i.test(color)) badge.style.backgroundColor = color;
        location.append(badge, ' ', [place.room, place.name, item.position].filter(Boolean).join(' › '));
      } else location.textContent = 'Emplacement à vérifier';
      row.append(details, location);
      results.append(row);
    }
    const units = matches.reduce((total, item) => total + BigInt(GuardarobaMerci.quantita(item)), 0n);
    count.textContent = matches.length
      ? `${units} ${units === 1n ? 'pièce' : 'pièces'} · ${matches.length} ${matches.length === 1 ? 'fiche' : 'fiches'}`
      : 'Aucun article ne correspond à ces filtres.';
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
  count.textContent = 'Impossible de lire les données du dressing dans ce navigateur.';
  form.hidden = true;
}
