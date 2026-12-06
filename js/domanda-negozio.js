(() => {
    'use strict';

    const form = document.getElementById('shop-question-form');
    const status = document.getElementById('shop-question-status');
    const submit = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;

        submit.disabled = true;
        form.setAttribute('aria-busy', 'true');
        status.textContent = '';
        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: {Accept: 'application/json'}
            });
            if (!response.ok) throw new Error('Question submission failed');
            form.reset();
            status.textContent = form.dataset.success;
        } catch {
            status.textContent = form.dataset.error;
        } finally {
            submit.disabled = false;
            form.removeAttribute('aria-busy');
        }
    });
})();
