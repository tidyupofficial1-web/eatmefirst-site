(() => {
    'use strict';
    if (location.origin !== 'https://tidyupofficial1-web.github.io' ||
        navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    const allowed = ['tiktok', 'youtube', 'facebook'];
    const code = new URLSearchParams(location.search).get('da');
    const source = allowed.includes(code) ? code : 'direct';
    const endpoint = 'https://eatmefirst-visite.eatmefirst-contatti.workers.dev/count/orto-';
    function count(action) {
        fetch(endpoint + action + '-' + source, {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            keepalive: true
        }).catch(() => {});
    }
    document.querySelector('[data-orto-apri]')?.addEventListener('click', () => count('open'));
    count('visit');
})();
