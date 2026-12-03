'use strict';

const lingueConsultazione = document.querySelector('.orto-lingue');
const avvisoLingua = lingueConsultazione.querySelector('[role="status"]');

for (const link of lingueConsultazione.querySelectorAll('[data-in-preparazione]')) {
  link.addEventListener('click', async event => {
    event.preventDefault();
    try {
      const risposta = await fetch(link.href, {method: 'HEAD', signal: AbortSignal.timeout(5000)});
      if (risposta.ok) {
        window.location.assign(link.href);
        return;
      }
    } catch {
      // La pagina può essere in preparazione oppure il sito può essere irraggiungibile.
    }
    avvisoLingua.textContent = lingueConsultazione.dataset.avviso;
  });
}
