(() => {
  const languageLinks = document.querySelectorAll('.wardrobe-languages a');
  const current = new URL(location.href);
  if (current.searchParams.get('demo') !== '1') return;
  for (const link of languageLinks) {
    const target = new URL(link.href);
    target.searchParams.set('demo', '1');
    if (current.searchParams.get('esempio') === '1') target.searchParams.set('esempio', '1');
    if (current.hash === '#guided-demo') target.hash = current.hash;
    link.href = target.href;
  }
})();
