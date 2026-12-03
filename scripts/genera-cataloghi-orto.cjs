const fs = require('node:fs');
const path = require('node:path');

const [gardenPath, openPath, output] = process.argv.slice(2);
const garden = JSON.parse(fs.readFileSync(gardenPath, 'utf8'));
const open = JSON.parse(fs.readFileSync(openPath, 'utf8'));
const groups = {
  ortaggi: [], aromatiche: [], fiori: [], piante_da_frutto: [], altre: [],
};
const openGroups = {
  vegetable: 'ortaggi', herb: 'aromatiche', flower: 'fiori',
  fruit: 'piante_da_frutto', berry: 'piante_da_frutto', 'cover-crop': 'altre',
};
const gardenByIdentity = new Map();
const identity = (id, name) => `${id}:${name?.trim().toLowerCase() || ''}`;
function roseFilters(row) {
  if (!/^Rosa\b/i.test(row.scientific_name || '')) return undefined;
  const label = `${row.common_name || ''} ${row.subcategory || ''}`;
  const type = /climb|rambl/i.test(label) ? 'rampicante'
    : /miniature|patio/i.test(label) ? 'miniatura'
    : /shrub|floribunda|hybrid tea/i.test(label) ? 'arbustiva' : undefined;
  const colors = {
    bianco: /\bwhite\b/i, rosa: /\bpink\b/i, rosso: /\bred|crimson|scarlet\b/i,
    giallo: /\byellow\b/i, arancio: /\borange|apricot\b/i, viola: /\bpurple|mauve\b/i,
  };
  const color = Object.entries(colors).filter(([, pattern]) => pattern.test(label)).map(([key]) => key);
  const flowering = /repeat[- ]bloom|rebloom|repeat flowering|repeat[- ]flowering/i.test(row.directions || '')
    ? 'rifiorente' : /once[- ]bloom|blooms once|flowers once/i.test(row.directions || '') ? 'unica' : undefined;
  return {type, color, flowering};
}
for (const row of garden.crops) {
  const categoria = openGroups[row.category] || (/vegetable|leafy_green|legume/.test(row.category) ? 'ortaggi' : 'altre');
  const plant = {
    idFontePrincipale: row.slug, nome: row.display || row.name, specie: row.botanical || '',
    categoria, alias: [...new Set([row.name, row.slug, ...row.varieties.map(variety => variety.name)].filter(Boolean))],
    datiPerFonte: { gardentrack: { datiTempiOriginali: row.timing || {}, sun: row.sun } },
  };
  groups[categoria].push(plant);
  if (plant.specie) gardenByIdentity.set(identity(row.slug, plant.specie), plant);
}
for (const row of open) {
  const record = {
    sow_method: row.sow_method,
    sun: row.sun,
    planting: row.planting && { anchor: row.planting.anchor, weeks: row.planting.weeks_from_anchor },
    days_to_germination: row.days_to_germination,
    germination_soil_temp_f: row.germination_soil_temp_f,
  };
  const existing = row.scientific_name && gardenByIdentity.get(identity(row.slug, row.scientific_name));
  if (existing) {
    if (row.common_name) existing.alias.push(row.common_name);
    existing.datiPerFonte.openplantdb = record;
    continue;
  }
  const categoria = openGroups[row.category] || 'altre';
  const rosa = roseFilters(row);
  groups[categoria].push({
    idFontePrincipale: row.slug, nome: row.common_name || row.slug, specie: row.scientific_name || '',
    categoria, alias: rosa ? [row.slug, 'rosa', 'rose'] : [row.slug], rosa, datiPerFonte: { openplantdb: record },
  });
}
fs.mkdirSync(output, { recursive: true });
for (const [category, rows] of Object.entries(groups)) {
  fs.writeFileSync(path.join(output, category + '.js'),
    `// GardenTrack CC BY 4.0 e OpenPlantDB CC0. Vedi ../fonti.html.\nwindow.ortoCataloghi[${JSON.stringify(category)}] = ${JSON.stringify(rows)};\n`);
}
console.log(`${garden.crops.length} record GardenTrack e ${open.length} record OpenPlantDB elaborati.`);
