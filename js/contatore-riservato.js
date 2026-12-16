(() => {
    'use strict';

    const areas = new Set(['sito-pubblico', 'app-eatmefirst', 'app-ortofirst', 'consultazione-orto']);
    const area = document.currentScript?.dataset.area;
    const isSharedEntry = /\/eatmefirst-site\/(?:AR|DE|EN|ES|FR|IT|JA|PT)\/index\.html$/.test(location.pathname);
    const isOrtoEntry = isSharedEntry && new URLSearchParams(location.search).get('dest') === 'orto';
    if (!areas.has(area) || isOrtoEntry || location.origin !== 'https://tidyupofficial1-web.github.io' ||
        !location.pathname.startsWith('/eatmefirst-site/') ||
        navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    const isOrto = area === 'app-ortofirst';
    const nutural = area === 'sito-pubblico' && location.pathname === '/eatmefirst-site/sito-bozza/negozi/IT/nutural-world.html';
    const isConsultation = area === 'consultazione-orto';
    const channels = new Set(['facebook', 'youtube', 'email-circoli']);
    const params = new URLSearchParams(location.search);
    const requestedSource = params.get('utm_source');
    const source = (area === 'sito-pubblico' && channels.has(requestedSource)) ||
        (isConsultation && (requestedSource === 'tiktok' || requestedSource === 'youtube' || requestedSource === 'facebook'))
        ? requestedSource : '';
    const isChannelTest = source !== '' && params.get('utm_campaign') === 'verifica-canali';
    const referrer = isChannelTest ? 'test-' + source : source;

    function count() {
        const script = document.createElement('script');
        script.src = 'https://gc.zgo.at/count.js';
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.dataset.goatcounter = isOrto || isConsultation
            ? 'https://ortofirst.goatcounter.com/count'
            : 'https://eatmefirst.goatcounter.com/count';
        script.dataset.goatcounterSettings = JSON.stringify({
            path: nutural ? location.pathname : isOrto ? '/menu' : '/' + area,
            title: nutural ? 'Nutural World IT' : isOrto ? 'Menu OrtoFirst' : isConsultation ? 'Ricerca OrtoFirst' : area,
            referrer,
            no_session: isChannelTest,
            no_events: true
        });
        document.head.append(script);
    }

    if (!isOrto) {
        count();
        return;
    }

    const menu = document.querySelector('#home[data-orto-vista]');
    if (!menu) return;

    function countMenu() {
        if (menu.hidden) return;
        window.removeEventListener('hashchange', countMenu);
        count();
    }

    window.addEventListener('hashchange', countMenu);
    countMenu();
})();
