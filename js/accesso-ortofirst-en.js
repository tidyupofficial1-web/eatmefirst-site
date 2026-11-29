(() => {
    'use strict';
    const script = document.currentScript;
    const language = ['FR', 'ES', 'DE'].includes(script.dataset.lang) ? script.dataset.lang : 'EN';
    const entry = new URL('../' + language + '/index.html', script.src);
    const languageRoot = new URL('./', entry);
    const folder = new URL('./agenda-orto/', entry);
    const version = 'IT-2026-11-28-eat-orto-1';
    const lastAppKey = 'eatmefirst_ultima_app_it';
    const pages = new Set(['index.html', 'presentazione.html', 'simulazione-agenda.html']);
    function requested(value) {
        if (!value) return null;
        try {
            const url = new URL(value, folder);
            return url.origin === folder.origin && url.pathname.startsWith(folder.pathname) &&
                pages.has(url.pathname.slice(folder.pathname.length)) ? url.href : null;
        } catch { return null; }
    }
    function accepted() {
        try {
            return localStorage.getItem('eatmefirst_consent') === 'accepted' &&
                localStorage.getItem('eatmefirst_terms_version') === version;
        } catch { return false; }
    }
    function accept() {
        localStorage.setItem('eatmefirst_terms_version', version);
        localStorage.setItem('eatmefirst_terms_accepted_at', new Date().toISOString());
    }
    const params = new URLSearchParams(location.search);
    let eatTarget = null;
    if (params.get('dest') === 'eat' && params.get('next')) {
        try {
            const url = new URL(params.get('next'), languageRoot);
            if (url.origin === languageRoot.origin && url.pathname.startsWith(languageRoot.pathname) &&
                url.pathname.endsWith('.html') && url.pathname !== entry.pathname &&
                !url.pathname.startsWith(folder.pathname)) eatTarget = url.href;
        } catch { /* An invalid destination falls back to the menu. */ }
    }
    let target = requested(params.get('orto'));
    if (!target && !params.has('orto') && params.get('dest') !== 'eat') {
        try {
            if (localStorage.getItem(lastAppKey) === 'orto') target = new URL('index.html', folder).href;
        } catch { /* Il browser può bloccare la memoria locale. */ }
    }
    window.OrtoFirstAccess = {target, eatTarget, accepted, accept};
    if (script.hasAttribute('data-protect')) {
        entry.searchParams.set('orto', requested(location.href) ?? new URL('index.html', folder).href);
        const check = () => {
            if (!accepted()) {
                location.replace(entry);
                return;
            }
            try { localStorage.setItem(lastAppKey, 'orto'); } catch { /* Memoria locale non disponibile. */ }
        };
        check();
        window.addEventListener('pageshow', check);
    }
})();
