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
    if (localStorage.getItem(key) !== expected[key]) throw Error('Les données ont changé depuis l’aperçu. Rouvre la commande.');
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
      throw Error('Le navigateur a interrompu la récupération des données. Garde le fichier de sauvegarde avant de réessayer.');
    }
    throw Error('Le navigateur a interrompu l’enregistrement. Les données précédentes ont été restaurées.', { cause: error });
  }
}

const records = value => Array.isArray(value) && value.every(row => row && typeof row === 'object' && !Array.isArray(row));
const listKeys = new Set([itemKey, 'guardaroba-locali', agenda, ...['eat_dispensa_locale', 'eat_lista_spesa_v1', 'eat_spesa_locale', 'eat_cose_da_fare_v1', 'eat_bacheca_notes_v1', 'eat_catalogo_prodotti_v1', 'eat_storico_operazioni_v1', 'emf_dispensa', 'emf_spesa']]);
function validate(copy) {
  if (copy?.format !== format || copy.version !== 1 || typeof copy.date !== 'string' || !Number.isFinite(Date.parse(copy.date)) || !copy.data || typeof copy.data !== 'object' ||
      Object.keys(copy.data).length !== keys.length) throw Error('Choisis un fichier créé avec Tout exporter.');
  for (const key of keys) {
    const raw = copy.data[key];
    if (raw === null) continue;
    if (typeof raw !== 'string') throw Error('La sauvegarde est incomplète ou invalide.');
    if (!listKeys.has(key) && !garden.includes(key) && key !== 'guardaroba-ubicazioni') continue;
    const value = JSON.parse(raw);
    const valid = listKeys.has(key) ? records(value)
      : key === garden[0] ? records(value?.scorte) && records(value?.acquisti)
      : key === garden[1] ? records(value) || (records(value?.events) && Array.isArray(value?.categories))
      : records(value) || (records(value?.places) && Array.isArray(value?.extraColors));
    if (!valid) throw Error('La sauvegarde contient des données invalides.');
    if (key === itemKey && value.some(item => item.quantity !== undefined && !GuardarobaMerci.intero(item.quantity))) {
      throw Error('La sauvegarde contient des quantités de stock non valides.');
    }
  }
  if (copy.wardrobeReorder != null) {
    const orders = typeof copy.wardrobeReorder === 'string' ? JSON.parse(copy.wardrobeReorder) : null;
    if (!records(orders) || orders.some(order => typeof order.id !== 'string' || typeof order.name !== 'string'
        || (order.quantity != null && !GuardarobaMerci.intero(order.quantity)))) {
      throw Error('La sauvegarde contient une liste de réapprovisionnement non valide.');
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
    status.textContent = title === 'Tout importer' ? 'Restauration terminée. Recharge les autres onglets des applis s’ils sont ouverts.' : 'Nettoyage du dressing terminé.';
  } catch (error) {
    status.textContent = error.message;
  }
});

$('export').addEventListener('click', async () => {
  $('export').disabled = true;
  try {
    const access = await window.EatServizioEsportazioneIT?.autorizza();
    if (!access?.consentita) throw Error('Le service d’exportation est indisponible.');
    const copy = validate({ format, version: 1, date: new Date().toISOString(), data: snapshot(keys), wardrobeReorder: localStorage.getItem(reorderKey) });
    const url = URL.createObjectURL(new Blob([JSON.stringify(copy)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `EatMeFirst-copia-completa-${copy.date.replace(/[:.]/g, '-')}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Téléchargement lancé. Garde aussi une copie du fichier hors de l’appareil pour pouvoir le récupérer en cas de panne.';
  } catch (error) {
    status.textContent = 'Échec de l’exportation. ' + error.message;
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
    if (file.size > 64 * 1024 * 1024) throw Error('Le fichier est trop volumineux.');
    const copy = validate(JSON.parse(await file.text()));
    if (attempt !== reading) return;
    const date = new Date(copy.date).toLocaleString('fr-FR');
    showConfirmation('Tout importer', `Sauvegarde du ${date}. Les données actuelles d’EatMeFirst, d’OrtoFirst, de l’Agenda et du Dressing seront remplacées, y compris lorsque la sauvegarde ne contient aucune donnée.`, { ...copy.data, [reorderKey]: copy.wardrobeReorder ?? null });
  } catch (error) {
    if (attempt === reading) status.textContent = 'Échec de l’importation. ' + error.message;
  }
});

$('empty').addEventListener('click', () => {
  showConfirmation('Supprimer les vêtements et les objets', 'Les vêtements, les objets et la liste de réapprovisionnement seront supprimés. Les pièces, les couleurs et les meubles resteront disponibles.', { [itemKey]: null, [reorderKey]: null });
});
$('reset').addEventListener('click', () => {
  showConfirmation('Réinitialiser le dressing', 'Les vêtements, les objets, les pièces, les couleurs, les meubles et la liste de réapprovisionnement seront supprimés. Vous pouvez exporter une sauvegarde avant de confirmer.', Object.fromEntries([...wardrobe, reorderKey].map(key => [key, null])));
});
