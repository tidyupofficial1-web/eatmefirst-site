(() => {
    'use strict';

    const catalogs = {
        eat: {
            IT: [{
                id: 'valserena-parmigiano', language: 'it',
                title: 'Un Parmigiano da provare anche a scaglie',
                shop: 'Caseificio Valserena', place: 'Gainago di Torrile (PR)',
                text: 'Ci ha incuriosito questo Parmigiano Reggiano oltre 24 mesi fatto con latte di vacche di razza Bruna. Noi lo proveremmo a scaglie con qualche fetta di pera.',
                label: 'Date un’occhiata al Parmigiano sul sito del caseificio',
                url: 'https://valserena.com/products/parmigiano-reggiano-24-mesi-solo-di-bruna%C2%AE-valserena'
            }]
        },
        orto: {
            IT: [{
                id: 'ingegnoli-principe-borghese', language: 'it',
                title: 'Un pomodoro da tenere per l’inverno',
                shop: 'Fratelli Ingegnoli', place: 'Milano',
                text: 'Ci ha incuriosito il Principe Borghese. È un pomodoro piccolo con la punta, da provare sia in salsa sia essiccato.',
                label: 'Date un’occhiata ai semi sul sito di Ingegnoli',
                url: 'https://www.ingegnoli.it/ita/sementi/sementi-da-orto/pomodori/pomodoro-principe-borghese.html'
            }],
            SE: [{
                id: 'runabergs-dina', language: 'sv',
                title: 'En orange tomat att prova i odlingen',
                shop: 'Runåbergs Fröer', place: 'Hjälteby',
                text: 'Vi fastnade för Dina, en tidig orange tomat. Den gjorde oss nyfikna på att prova en annan färg bland sommarens tomater.',
                label: 'Ta en titt på fröna hos Runåbergs Fröer',
                url: 'https://www.runabergsfroer.se/?p=671'
            }],
            JP: [{
                id: 'takii-orange-chika', language: 'ja',
                title: '菜園にもう一色、オレンジのミニトマト',
                shop: 'タキイ種苗', place: '京都市',
                text: '気になったのは、鮮やかなオレンジ色のミニトマト「オレンジ千果」。赤い品種と一緒に育てて、食べ比べてみたくなりました。',
                label: 'タキイのサイトで種を見る',
                url: 'https://shop.takii.co.jp/shop/g/gC0000000382/'
            }],
            US: [{
                id: 'baker-creek-black-cherry', language: 'en-US',
                title: 'A cherry tomato with a different look',
                shop: 'Baker Creek Heirloom Seeds', place: 'Mansfield, MO',
                text: 'The dusky colour of Black Cherry caught our eye. We’d try it alongside a red cherry tomato to see how they compare straight from the vine.',
                label: 'Take a look at the Black Cherry seeds',
                url: 'https://www.rareseeds.com/products/tomato-black-cherry'
            }]
        }
    };

    const mount = document.querySelector('[data-trafiletto]');
    if (!mount) return;
    const area = mount.dataset.trafiletto;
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
        for (const language of navigator.languages?.length ? navigator.languages : [navigator.language]) {
            try {
                const region = new Intl.Locale(language).region;
                if (/^[A-Z]{2}$/.test(region || '')) return region;
            } catch (_) {
                continue;
            }
        }
        return '';
    }

    function market() {
        const selected = country?.value.trim();
        if (!selected) return countryEdited ? '' : browserMarket();
        if (selected.toLowerCase() === 'sverige') return 'SE';
        return window.countryCode?.(selected);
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
        for (const shop of catalogs[area]?.[next] || []) {
            const card = document.createElement('article');
            card.className = 'trafiletto-negozio';
            card.dataset.shop = shop.id;
            card.lang = shop.language;
            card.dir = 'auto';
            const heading = document.createElement('h2');
            heading.textContent = shop.title;
            const description = document.createElement('p');
            description.textContent = shop.text;
            const source = document.createElement('p');
            const name = document.createElement('strong');
            name.textContent = shop.shop;
            source.append(name, ' · ' + shop.place);
            const link = document.createElement('a');
            link.textContent = shop.label;
            link.href = shop.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.addEventListener('click', () => count('clic', shop.id));
            card.append(heading, description, source, link);
            mount.append(card);
            observer?.observe(card);
        }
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
