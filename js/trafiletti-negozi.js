(() => {
    'use strict';

    const catalogs = {eat: {}, orto: {}};

    const labels = {
        it: 'Date un’occhiata al negozio', en: 'Take a look at the shop',
        fr: 'Découvrir la boutique', de: 'Zum Onlineshop',
        es: 'Echa un vistazo a la tienda', sv: 'Ta en titt i webbutiken',
        'pt-PT': 'Ver a loja', 'pt-BR': 'Visite a loja'
    };
    for (const [market, slot, language, id, shop, title, text, url, place, label, offer, category] of window.trafilettiCatalogo || []) {
        const application = slot === 'semina' || slot === 'orto-agenda' ? 'orto' : 'eat';
        (catalogs[application][market] ||= []).push({slot, language, id, shop, title, text, url, place, label: label || labels[language] || labels[language.split('-')[0]], offer, category});
    }

    const mount = document.querySelector('[data-trafiletto]');
    if (!mount) return;
    const area = mount.dataset.trafiletto;
    const slot = mount.dataset.funzione || (area === 'orto' ? 'semina' : 'carico');
    const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
    const sessionPicks = new Map();
    const country = area === 'orto' ? document.querySelector('#paese') : null;
    let countryEdited = false;
    const seen = new Set();
    const visible = new Set();
    const observer = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.intersectionRatio >= 0.5) visible.add(entry.target);
                else visible.delete(entry.target);
                countVisible(entry.target);
            }
        }, { threshold: 0.5 })
        : null;

    function browserMarket() {
        for (const language of preferences) {
            try {
                const region = new Intl.Locale(language).region;
                if (/^[A-Z]{2}$/.test(region || '')) return region;
            } catch (_) {
                continue;
            }
        }
        return {it: 'IT', fr: 'FR', de: 'DE', es: 'ES', sv: 'SE', ja: 'JP'}[preferences[0]?.split('-')[0]] || '';
    }

    function pickShop(candidates, key) {
        if (!candidates.length) return null;
        const browserLanguage = preferences[0]?.split('-')[0];
        const translated = candidates.filter(shop => shop.language.split('-')[0] === browserLanguage);
        const choices = translated.length ? translated : candidates;
        let saved = sessionPicks.get(key);
        try { saved ||= sessionStorage.getItem(key); } catch (_) {}
        const shop = choices.find(item => item.id === saved) || choices[Math.floor(Math.random() * choices.length)];
        sessionPicks.set(key, shop.id);
        try { sessionStorage.setItem(key, shop.id); } catch (_) {}
        return shop;
    }

    function recommendedShops(marketCode) {
        const regional = catalogs[area]?.[marketCode] || [];
        const key = 'trafiletto:' + area + ':' + slot + ':' + marketCode;
        const offers = area === 'eat' && slot === 'carico'
            ? regional.filter(shop => shop.offer && Date.now() < Date.parse(shop.offer.expiresAt))
            : [];
        const offer = pickShop(offers, key + ':offerta');
        const editorial = regional.filter(shop => !shop.offer &&
            (!offer || (shop.category && offer.category && shop.category !== offer.category && shop.shop !== offer.shop)));
        const direct = editorial.filter(shop => shop.slot === slot);
        const candidates = slot === 'semina' || !direct.length ? editorial : direct;
        return [offer, pickShop(candidates, key)].filter(Boolean);
    }

    function market() {
        const selected = country?.value.trim();
        if (!selected) return countryEdited ? '' : browserMarket();
        if (selected.toLowerCase() === 'sverige') return 'SE';
        if (window.countryCode) return window.countryCode(selected);
        return /^[a-z]{2}$/i.test(selected) ? selected.toUpperCase() : undefined;
    }

    function count(type, id) {
        if (location.origin !== 'https://tidyupofficial1-web.github.io' ||
            !location.pathname.startsWith('/eatmefirst-site/') ||
            navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
        const site = area === 'orto' ? 'ortofirst' : 'eatmefirst';
        const query = new URLSearchParams({p: 'trafiletto-' + type + '-' + id, e: 'true', rnd: String(Date.now())});
        fetch('https://' + site + '.goatcounter.com/count?' + query, {
            mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true
        }).catch(() => {});
    }

    function countVisible(element) {
        const id = element.dataset.shop;
        if (document.hidden || !visible.has(element) || seen.has(id)) return;
        seen.add(id);
        count('vista', id);
    }

    function render() {
        const next = market() || '';
        if (mount.dataset.market === next) return;
        mount.dataset.market = next;
        observer?.disconnect();
        visible.clear();
        mount.replaceChildren();
        if (mount.dataset.farmText && document.documentElement.lang.split('-')[0] === 'it' &&
            Date.now() < Date.parse('2027-06-15T00:00:00+02:00')) {
            appendCard({
                id: 'farmzillo-it-' + slot, language: 'it', shop: 'Farmzillo',
                title: mount.dataset.farmTitle, text: mount.dataset.farmText,
                place: 'Spazio gratuito · Italia', label: 'Scopri il progetto →',
                url: 'https://tidyupofficial1-web.github.io/eatmefirst-site/sito-bozza/negozi/IT/farmzillo.html'
            });
        }
        if (area === 'eat' && slot === 'scarico' && document.documentElement.lang.split('-')[0] === 'it' &&
            Date.now() < Date.parse('2027-06-16T00:00:00+02:00')) {
            appendCard({
                id: 'nutural-world-it-scarico', language: 'it', shop: 'Nutural World',
                title: 'Due fette di pane di ieri e una pera matura?',
                text: 'Tosta il pane, spalma un velo di burro di pistacchio croccante Nutural World e aggiungi qualche fettina di pera. Una colazione per due, senza sprecare nulla.',
                place: 'Spazio gratuito · Italia', label: 'Scopri la ricetta e il prodotto →',
                url: '../../sito-bozza/negozi/IT/nutural-world.html'
            });
        }
        // Approved language editions, independent of the browser country.
        const teaser = mount.dataset.minnelea;
        if (area === 'eat' && slot === 'carico' && teaser && Date.now() < Date.parse('2027-06-13T00:00:00+02:00')) {
            const lang = document.documentElement.lang.split('-')[0].toLowerCase();
            const card = document.createElement('article');
            card.className = 'trafiletto-negozio';
            card.dataset.shop = 'minnelea-' + lang;
            card.lang = lang;
            const source = document.createElement('strong');
            source.textContent = mount.dataset.disclosure;
            const link = document.createElement('a');
            link.textContent = teaser;
            link.href = '../../sito-bozza/negozi/' + lang.toUpperCase() + '/minnelea.html';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.addEventListener('click', () => count('clic', card.dataset.shop));
            const p = document.createElement('p');
            p.append(link);
            card.append(source, p);
            mount.append(card);
            observer?.observe(card);
        }
        const ad = mount.dataset;
        if (area === 'eat' && ad.lekkerMarkets?.split(' ').includes(next) &&
            Date.now() < Date.parse('2027-06-15T00:00:00+02:00')) {
            const language = document.documentElement.lang.split('-')[0].toLowerCase();
            appendCard({
                id: 'lekkerhoning-' + language + '-' + slot, language, shop: 'Lekkerhoning',
                title: ad.lekkerTitle, text: ad.lekkerText, place: ad.lekkerLabel,
                label: ad.lekkerLink + ' →',
                url: '../../sito-bozza/negozi/' + language.toUpperCase() + '/lekkerhoning.html#' + ad.lekkerSection
            });
        }
        for (const shop of recommendedShops(next)) appendCard(shop);
    }

    function appendCard(shop) {
        const card = document.createElement('article');
        card.className = 'trafiletto-negozio';
        card.dataset.shop = shop.id;
        card.lang = shop.language;
        card.dir = 'auto';
        const heading = document.createElement('h2');
        heading.textContent = shop.title;
        const description = document.createElement('p');
        description.textContent = shop.offer
            ? new Intl.NumberFormat(shop.language, {style: 'currency', currency: shop.offer.currency}).format(shop.offer.price) + ' · ' + shop.text
            : shop.text;
        const source = document.createElement('p');
        const name = document.createElement('strong');
        name.textContent = shop.shop;
        source.append(name);
        if (shop.place) source.append(' · ' + shop.place);
        const link = document.createElement('a');
        link.textContent = shop.label;
        link.href = shop.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.addEventListener('click', () => count('clic', shop.id));
        card.append(heading);
        if (description.textContent) card.append(description);
        card.append(source, link);
        mount.append(card);
        observer?.observe(card);
    }

    function updateCountry() {
        countryEdited = true;
        render();
    }

    country?.addEventListener('input', updateCountry);
    country?.addEventListener('change', updateCountry);
    document.addEventListener('visibilitychange', () => visible.forEach(countVisible));
    render();
})();
