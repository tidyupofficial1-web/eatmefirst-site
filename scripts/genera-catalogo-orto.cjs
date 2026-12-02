const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');

const source = process.argv[2] || resolve(__dirname, '../../tidyup-data/orto/colture.it.json');
const destination = process.argv[3] || resolve(__dirname, 'dist/catalogo-orto-generato.js');
const catalog = JSON.parse(readFileSync(source, 'utf8'));
const crops = Object.fromEntries(catalog.colture.map(crop => {
  const { id, nome, giorniDaUltimaGelataPrimaverile, lunarioSemina, substratoGerminazioneC,
    minimaNotturnaIndicativaTrapiantoC, margineMinimaMediaMensileC, minimaTerrenoSeminaDirettaC } = crop;
  return [id, { nome, giorniDaUltimaGelataPrimaverile, lunarioSemina, substratoGerminazioneC,
    minimaNotturnaIndicativaTrapiantoC, margineMinimaMediaMensileC, minimaTerrenoSeminaDirettaC }];
}));

if (catalog.versioneSchema !== 1 || ['pomodoro', 'lattuga', 'fagiolino'].some(id => !crops[id])) {
  throw new Error('Il catalogo non contiene le tre colture della prova nello schema atteso.');
}

writeFileSync(destination,
  `// Generato da genera-catalogo.cjs.\nconst ortoCrops = ${JSON.stringify(crops, null, 2)};\n`);
