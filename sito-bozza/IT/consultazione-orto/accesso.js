'use strict';

const accessoConsultazione = document.querySelector('#accesso-consultazione');
const moduloConsultazione = document.querySelector('#ricerca');
const accettaConsultazione = document.querySelector('#accetta-consultazione');

function mostraAccessoConsultazione() {
  const accettata = window.EatAccettazione?.valida() === true;
  accessoConsultazione.hidden = accettata;
  moduloConsultazione.hidden = !accettata;
}

accettaConsultazione.addEventListener('click', () => {
  try {
    window.EatAccettazione.accetta();
  } catch {
    const errore = document.querySelector('#errore-accesso');
    errore.textContent = errore.dataset.messaggio;
    return;
  }
  mostraAccessoConsultazione();
  document.querySelector('#paese').focus();
});

mostraAccessoConsultazione();
window.addEventListener('pageshow', mostraAccessoConsultazione);
