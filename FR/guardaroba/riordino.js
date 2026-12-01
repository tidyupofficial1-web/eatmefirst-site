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
    status.textContent = message || (list.length ? '' : 'La liste de réapprovisionnement est vide.');
    for (const [index, order] of list.entries()) {
      const card = document.createElement('article');
      const title = document.createElement('h2');
      title.textContent = order.name;
      const detail = document.createElement('p');
      detail.textContent = [order.type, { I: 'Hiver', E: 'Été', A: 'Toute l’année' }[order.season], order.owner].filter(Boolean).join(' · ');
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.htmlFor = `order-quantity-${index}`;
      label.textContent = 'Quantité à commander';
      const input = document.createElement('input');
      input.id = label.htmlFor;
      input.type = 'number';
      input.min = '1';
      input.step = '1';
      input.value = order.quantity ?? '';
      const submit = document.createElement('button');
      submit.type = 'submit';
      submit.textContent = 'Enregistrer la quantité';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Retirer de la liste';
      const actions = document.createElement('div');
      actions.append(input, submit, remove);
      form.append(label, actions);
      card.append(title, detail, form);
      orders.append(card);

      async function update(togli) {
        if (submit.disabled) return;
        const quantity = input.value === '' ? null : input.valueAsNumber;
        if (!togli && quantity !== null && !intero(quantity)) {
          status.textContent = 'Saisissez un nombre entier supérieur à zéro ou laissez le champ vide.';
          return;
        }
        submit.disabled = remove.disabled = true;
        const expected = saved;
        const next = togli ? list.filter(entry => entry !== order)
          : list.map(entry => entry === order ? { ...entry, quantity } : entry);
        try {
          await esclusiva(() => salva(expected, undefined, next));
          renderOrders(togli ? `« ${order.name} » a été retiré de la liste.` : 'Quantité enregistrée.');
        } catch (error) {
          renderOrders(error.message || 'Impossible de mettre à jour la liste.');
        }
      }

      form.addEventListener('submit', event => { event.preventDefault(); update(false); });
      remove.addEventListener('click', () => update(true));
    }
  } catch {
    status.textContent = 'Le navigateur n’a pas pu lire la liste de réapprovisionnement.';
  }
}

window.addEventListener('storage', event => { if (event.key === riordini || event.key === null) renderOrders(); });
renderOrders();
