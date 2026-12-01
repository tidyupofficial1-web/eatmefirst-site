'use strict';

const { riordini, leggi, snapshot, esclusiva, salva, intero } = GuardarobaMerci;
const orders = document.querySelector('#orders');
const status = document.querySelector('#reorder-status');
let saved;

function renderOrders(message = '') {
  orders.replaceChildren();
  try {
    saved = snapshot();
    const list = leggi(saved.ordersRaw);
    status.textContent = message || (list.length ? '' : 'La lista de reposición está vacía.');
    for (const [index, order] of list.entries()) {
      const card = document.createElement('article');
      const title = document.createElement('h2');
      title.textContent = order.name;
      const detail = document.createElement('p');
      detail.textContent = [order.type, { I: 'Invierno', E: 'Verano', A: 'Todo el año' }[order.season], order.owner].filter(Boolean).join(' · ');
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.htmlFor = `order-quantity-${index}`;
      label.textContent = 'Cantidad que se va a pedir';
      const input = document.createElement('input');
      input.id = label.htmlFor;
      input.type = 'number';
      input.min = '1';
      input.step = '1';
      input.value = order.quantity ?? '';
      const submit = document.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Guardar cantidad';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Quitar de la lista';
      const actions = document.createElement('div');
      actions.append(input, submit, remove);
      form.append(label, actions);
      card.append(title, detail, form);
      orders.append(card);

      async function update(togli) {
        if (submit.disabled) return;
        const quantity = input.value === '' ? null : input.valueAsNumber;
        if (!togli && quantity !== null && !intero(quantity)) {
          status.textContent = 'Introduce un número entero mayor que cero o deja el campo en blanco.';
          return;
        }
        submit.disabled = remove.disabled = true;
        const expected = saved;
        const next = togli ? list.filter(entry => entry !== order)
          : list.map(entry => entry === order ? { ...entry, quantity } : entry);
        try {
          await esclusiva(() => salva(expected, undefined, next));
          renderOrders(togli ? `Se ha quitado «${order.name}» de la lista.` : 'Cantidad guardada.');
        } catch (error) {
          renderOrders(error.message || 'No se pudo actualizar la lista.');
        }
      }

      form.addEventListener('submit', event => { event.preventDefault(); update(false); });
      remove.addEventListener('click', () => update(true));
    }
  } catch {
    status.textContent = 'El navegador no pudo leer la lista de reposición.';
  }
}

window.addEventListener('storage', event => { if (event.key === riordini || event.key === null) renderOrders(); });
renderOrders();
