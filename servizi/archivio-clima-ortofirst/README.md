# Archivio climatico condiviso di OrtoFirst

Il Worker serve `GET /clima` con i parametri `latitude`, `longitude` e `timezone`. La chiave identifica il punto climatico arrotondato a tre decimali e il fuso orario. La tabella contiene il riepilogo 1991–2020 di quel punto. I dati della ricerca, il nome della coltura e la previsione attuale sono estranei alla tabella.

Il riepilogo contiene l'esito sulle gelate e, quando disponibile, la soglia termica raggiunta nel 70% degli anni per ogni giorno di calendario. Le diverse colture possono confrontare le proprie soglie con la stessa serie. Due richieste simultanee per un punto nuovo condividono una sola interrogazione dello storico. Il codice cliente gestisce la risposta temporanea `202`.

## Collegamento al sito di prova

Creare un database D1 separato dal contatore e applicare `schema.sql`. Distribuire `worker.mjs` dal checkout in modo che il compilatore possa includere il modulo climatico importato. Associare il database al Worker con il binding `CLIMATE_DB`. Impostare `SITE_ORIGIN` solo se l'origine differisce da quella già prevista nel codice.

Verificare il Worker e impostare il suo URL HTTPS con il percorso `/clima` nel meta tag `ortofirst-climate-endpoint` della pagina di ricerca. Con il meta tag vuoto la pagina conserva il percorso attuale, con storico indicizzato per le località già incluse e memoria sul dispositivo per le altre.

Il servizio usa l'archivio Open-Meteo configurato in `ARCHIVE_URL` oppure quello pubblico per il collaudo non commerciale. Il piano meteo e i limiti Cloudflare vanno verificati prima di aprire il servizio al traffico pubblico.
