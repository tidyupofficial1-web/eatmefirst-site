(() => {
    'use strict';

    const event = document.currentScript?.dataset.visita;
    if (location.origin !== 'https://tidyupofficial1-web.github.io' ||
        !location.pathname.startsWith('/eatmefirst-site/') ||
        navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;

    function count(site, name, title) {
        const url = new URL(`https://${site}.goatcounter.com/count`);
        url.search = new URLSearchParams({p:name, t:title, e:'true', r:'', rnd:Math.random().toString(36).slice(2)});
        fetch(url, {mode:'no-cors', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true}).catch(() => {});
    }

    const shopForms = {
        'eat-shop-form': ['eatmefirst', 'Apertura modulo negozio EatMeFirst'],
        'orto-shop-form': ['ortofirst', 'Apertura modulo negozio OrtoFirst']
    };
    if (Object.hasOwn(shopForms, event)) {
        const [site, title] = shopForms[event];
        const currentForm = location.pathname.replace(/\/index\.html$/, '/').split('/').slice(4).join('/');
        if (document.referrer) {
            const previous = new URL(document.referrer);
            const previousForm = previous.pathname.replace(/\/index\.html$/, '/').split('/').slice(4).join('/');
            if (previous.origin === location.origin && previousForm === currentForm) return;
        }
        count(site, event, title);
        const language = document.documentElement.lang.toLowerCase();
        const languageLabels = {
            it: 'Italiano', en: 'Inglese', fr: 'Francese', de: 'Tedesco',
            es: 'Spagnolo', ja: 'Giapponese', ar: 'Arabo', 'pt-br': 'Portoghese (Brasile)'
        };
        if (Object.hasOwn(languageLabels, language)) {
            count(site, `${event}-${language}`, `${title} · ${languageLabels[language]}`);
        }
        return;
    }

    if (event === 'orto') {
        const params = new URLSearchParams(location.search);
        const channels = new Set(['tiktok', 'youtube', 'facebook']);
        const source = [params.get('da'), params.get('utm_source')].find(value => channels.has(value)) || 'direct';
        const label = {tiktok:'TikTok', youtube:'YouTube', facebook:'Facebook', direct:'Senza codice campagna'}[source];
        count('ortofirst', `orto-visit-${source}`, `Presentazione OrtoFirst · ${label}`);
        document.querySelector('[data-orto-apri]')?.addEventListener('click', () => {
            count('ortofirst', `orto-open-${source}`, `Clic Apri OrtoFirst · ${label}`);
        });
        return;
    }

    const names = {apertura:'Apertura EatMeFirst', menu:'Menu EatMeFirst', carico:'Carico EatMeFirst'};
    const sharedOrtoEntry = event === 'apertura' && new URLSearchParams(location.search).get('dest') === 'orto';
    if (Object.hasOwn(names, event) && !sharedOrtoEntry) count('eatmefirst', `eat-${event}`, names[event]);
})();
