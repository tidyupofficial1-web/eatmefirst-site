(() => {
    'use strict';

    const areas = new Set(['sito-pubblico', 'app-eatmefirst', 'app-ortofirst']);
    const pageArea = document.currentScript?.dataset.area;
    const isSharedEntry = /\/eatmefirst-site\/(?:AR|DE|EN|ES|FR|IT|JA|PT)\/index\.html$/.test(location.pathname);
    const isOrtoEntry = isSharedEntry && new URLSearchParams(location.search).get('dest') === 'orto';
    const area = isOrtoEntry ? 'app-ortofirst' : pageArea;
    if (!areas.has(area) || location.origin !== 'https://tidyupofficial1-web.github.io' ||
        !location.pathname.startsWith('/eatmefirst-site/') ||
        navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    const script = document.createElement('script');
    script.src = 'https://gc.zgo.at/count.js';
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.dataset.goatcounter = area === 'app-ortofirst'
        ? 'https://ortofirst.goatcounter.com/count'
        : 'https://eatmefirst.goatcounter.com/count';
    script.dataset.goatcounterSettings = JSON.stringify({
        path: '/' + area,
        title: area,
        referrer: '',
        no_events: true
    });
    document.head.append(script);
})();
