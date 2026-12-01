'use strict';

const itemKey = 'guardaroba-capi';
const wardrobe = [itemKey, 'guardaroba-locali', 'guardaroba-ubicazioni'];
const reorderKey = GuardarobaMerci.riordini;
const garden = ['eat_dispensa_orto_it_v1', 'eat_agenda_orto_it_v1'];
const agenda = 'eat_agenda_personale_it_v1';
const pantry = EatStorico.chiaviBackup.filter(key => !/consent|terms|expiry|questionario|_visto$/.test(key));
pantry.push('emf_dispensa', 'emf_spesa');
const keys = [...new Set([...pantry, ...garden, agenda, ...wardrobe])];
const format = 'EatMeFirst-copia-completa';
const $ = id => document.getElementById(id);
const dialog = $('confirm');
const status = $('status');
let pending;
let reading = 0;

function snapshot(names) {
  return Object.fromEntries(names.map(key => [key, localStorage.getItem(key)]));
}

function put(key, value) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
}

function replace(values, expected) {
  const entries = Object.entries(values);
  for (const [key] of entries) {
    if (localStorage.getItem(key) !== expected[key]) throw Error('The data changed after the preview. Open the action again.');
  }
  const changed = entries.filter(([key, value]) => value !== expected[key]);
  // Free space before growing values, including when rolling back a failed write.
  const size = value => value?.length ?? 0;
  changed.sort(([a, first], [b, second]) => (size(first) - size(expected[a])) - (size(second) - size(expected[b])));
  const applied = [];
  try {
    for (const [key, value] of changed) {
      put(key, value);
      applied.push(key);
    }
  } catch (error) {
    try {
      for (const key of applied.reverse()) put(key, expected[key]);
    } catch {
      throw Error('The browser interrupted data recovery. Keep the backup file before trying again.');
    }
    throw Error('The browser didn’t finish saving. Your previous data was restored.', { cause: error });
  }
}

const records = value => Array.isArray(value) && value.every(row => row && typeof row === 'object' && !Array.isArray(row));
const listKeys = new Set([itemKey, 'guardaroba-locali', agenda, ...['eat_dispensa_locale', 'eat_lista_spesa_v1', 'eat_spesa_locale', 'eat_cose_da_fare_v1', 'eat_bacheca_notes_v1', 'eat_catalogo_prodotti_v1', 'eat_storico_operazioni_v1', 'emf_dispensa', 'emf_spesa']]);
function validate(copy) {
  if (copy?.format !== format || copy.version !== 1 || typeof copy.date !== 'string' || !Number.isFinite(Date.parse(copy.date)) || !copy.data || typeof copy.data !== 'object' ||
      Object.keys(copy.data).length !== keys.length) throw Error('Choose a file created with Export everything.');
  for (const key of keys) {
    const raw = copy.data[key];
    if (raw === null) continue;
    if (typeof raw !== 'string') throw Error('The backup is incomplete or invalid.');
    if (!listKeys.has(key) && !garden.includes(key) && key !== 'guardaroba-ubicazioni') continue;
    const value = JSON.parse(raw);
    const valid = listKeys.has(key) ? records(value)
      : key === garden[0] ? records(value?.scorte) && records(value?.acquisti)
      : key === garden[1] ? records(value) || (records(value?.events) && Array.isArray(value?.categories))
      : records(value) || (records(value?.places) && Array.isArray(value?.extraColors));
    if (!valid) throw Error('The backup contains invalid data.');
    if (key === itemKey && value.some(item => item.quantity !== undefined && !GuardarobaMerci.intero(item.quantity))) {
      throw Error('The backup contains invalid stock quantities.');
    }
  }
  if (copy.wardrobeReorder != null) {
    const orders = typeof copy.wardrobeReorder === 'string' ? JSON.parse(copy.wardrobeReorder) : null;
    if (!records(orders) || orders.some(order => typeof order.id !== 'string' || typeof order.name !== 'string'
        || (order.quantity != null && !GuardarobaMerci.intero(order.quantity)))) {
      throw Error('The backup contains an invalid reorder list.');
    }
  }
  return copy;
}

function showConfirmation(title, detail, values) {
  pending = { title, values, expected: snapshot(Object.keys(values)) };
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = detail;
  dialog.showModal();
}

$('cancel').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { pending = undefined; });
$('apply').addEventListener('click', () => {
  if (!pending) return;
  const { title, values, expected } = pending;
  dialog.close();
  try {
    replace(values, expected);
    status.textContent = title === 'Import everything' ? 'Restore complete. Reload any other open app tabs.' : 'Wardrobe cleanup complete.';
  } catch (error) {
    status.textContent = error.message;
  }
});

$('export').addEventListener('click', async () => {
  $('export').disabled = true;
  try {
    const access = await window.EatServizioEsportazioneIT?.autorizza();
    if (!access?.consentita) throw Error('The export service is unavailable.');
    const copy = validate({ format, version: 1, date: new Date().toISOString(), data: snapshot(keys), wardrobeReorder: localStorage.getItem(reorderKey) });
    const url = URL.createObjectURL(new Blob([JSON.stringify(copy)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `EatMeFirst-copia-completa-${copy.date.replace(/[:.]/g, '-')}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Download started. Keep a copy off the device so you can recover it if the device fails.';
  } catch (error) {
    status.textContent = 'Export failed. ' + error.message;
  } finally {
    $('export').disabled = false;
  }
});

$('import').addEventListener('change', async event => {
  const attempt = ++reading;
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  status.textContent = '';
  try {
    if (file.size > 64 * 1024 * 1024) throw Error('The file is too large.');
    const copy = validate(JSON.parse(await file.text()));
    if (attempt !== reading) return;
    const date = new Date(copy.date).toLocaleString('en-GB');
    showConfirmation('Import everything', `Backup from ${date}. Current data in EatMeFirst, OrtoFirst, Planner and Wardrobe will be replaced, including where the backup is empty.`, { ...copy.data, [reorderKey]: copy.wardrobeReorder ?? null });
  } catch (error) {
    if (attempt === reading) status.textContent = 'Import failed. ' + error.message;
  }
});

$('empty').addEventListener('click', () => {
  showConfirmation('Clear garments and objects', 'All garments, objects, and the reorder list will be cleared. Rooms, colours, and furniture will remain available.', { [itemKey]: null, [reorderKey]: null });
});
$('reset').addEventListener('click', () => {
  showConfirmation('Reset the Wardrobe', 'Garments, objects, rooms, colours, furniture, and the reorder list will be cleared. You can export a backup before confirming.', Object.fromEntries([...wardrobe, reorderKey].map(key => [key, null])));
});
