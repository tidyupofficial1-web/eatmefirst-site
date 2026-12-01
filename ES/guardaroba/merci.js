'use strict';

const GuardarobaMerci = (() => {
  const articoli = 'guardaroba-capi';
  const riordini = 'guardaroba-riordino';
  const normalizza = value => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('it');
  const quantita = articolo => articolo.quantity ?? 1;
  const intero = numero => Number.isSafeInteger(numero) && numero > 0;
  const identita = articolo => JSON.stringify(
    [articolo.name, articolo.typeGroup, articolo.type, articolo.season, articolo.owner].map(normalizza)
  );
  const stessaScheda = (a, b) => identita(a) === identita(b)
    && String(a.placeId) === String(b.placeId) && a.state === b.state
    && normalizza(a.position) === normalizza(b.position) && normalizza(a.note) === normalizza(b.note)
    && Boolean(a.review) === Boolean(b.review);

  function carica(items, articolo) {
    if (!intero(quantita(articolo))) throw Error('Introduce un número entero mayor que cero.');
    const index = items.findIndex(entry => stessaScheda(entry, articolo));
    if (index === -1) return [...items, articolo];
    const totale = quantita(items[index]) + quantita(articolo);
    if (!intero(totale)) throw Error('La cantidad total es demasiado alta.');
    return items.map((entry, offset) => offset === index ? { ...entry, quantity: totale } : entry);
  }

  function scarica(items, orders, index, numero, destinazione) {
    const articolo = items[index];
    if (!articolo || !intero(numero) || numero > quantita(articolo)) throw Error('Introduce una cantidad entre 1 y el número de unidades disponibles.');
    const rimasti = quantita(articolo) - numero;
    if (destinazione && stessaScheda(articolo, { ...articolo, ...destinazione })) {
      throw Error('Elige otro lugar, una posición distinta o un nuevo estado.');
    }
    const next = [...items];
    next.splice(index, 1, ...(rimasti ? [{ ...articolo, quantity: rimasti }] : []));
    if (destinazione) {
      return { items: carica(next, { ...articolo, ...destinazione, quantity: numero }), orders, aggiunto: false };
    }
    const id = identita(articolo);
    const aggiunto = !next.some(entry => identita(entry) === id) && !orders.some(entry => entry.id === id);
    return { items: next, orders: aggiunto ? [...orders, { id, name: articolo.name, type: articolo.type, owner: articolo.owner, season: articolo.season, quantity: null }] : orders, aggiunto };
  }

  const leggi = raw => {
    const dati = JSON.parse(raw ?? '[]');
    if (!Array.isArray(dati)) throw Error('Formato de datos no válido.');
    return dati;
  };
  const snapshot = () => ({ itemsRaw: localStorage.getItem(articoli), ordersRaw: localStorage.getItem(riordini) });
  const esclusiva = callback => navigator.locks?.request
    ? navigator.locks.request('guardaroba-merci-it', callback) : Promise.resolve().then(callback);

  function salva(atteso, items, orders) {
    const attuale = snapshot();
    if (attuale.itemsRaw !== atteso.itemsRaw || attuale.ordersRaw !== atteso.ordersRaw) {
      throw Error('Los datos han cambiado en otra pestaña. Recarga la página y vuelve a intentarlo.');
    }
    const nextItems = items === undefined ? atteso.itemsRaw : JSON.stringify(items);
    const nextOrders = orders === undefined ? atteso.ordersRaw : JSON.stringify(orders);
    // Scrive il riordino per ultimo. Se manca spazio, ripristina le quantità precedenti.
    if (nextItems !== atteso.itemsRaw) localStorage.setItem(articoli, nextItems);
    try {
      if (nextOrders !== atteso.ordersRaw) localStorage.setItem(riordini, nextOrders);
    } catch (error) {
      if (nextItems !== atteso.itemsRaw) {
        if (atteso.itemsRaw === null) localStorage.removeItem(articoli);
        else localStorage.setItem(articoli, atteso.itemsRaw);
      }
      throw Error('El navegador no pudo guardar la lista de reposición. Se han restaurado las cantidades anteriores.', { cause: error });
    }
    return { itemsRaw: nextItems, ordersRaw: nextOrders };
  }

  return { riordini, quantita, intero, carica, scarica, leggi, snapshot, esclusiva, salva };
})();
