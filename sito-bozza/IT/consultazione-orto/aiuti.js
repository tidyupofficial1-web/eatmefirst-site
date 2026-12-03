'use strict';

for (const field of document.querySelectorAll('.campo')) {
  const button = field.querySelector('.info');
  for (const control of field.querySelectorAll('input, select')) {
    control.setAttribute('aria-describedby', button.getAttribute('aria-controls'));
  }
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    field.classList.toggle('chiuso', expanded);
  });
  field.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    button.setAttribute('aria-expanded', 'false');
    field.classList.add('chiuso');
  });
  field.addEventListener('pointerleave', () => field.classList.remove('chiuso'));
  field.addEventListener('focusout', event => {
    if (field.contains(event.relatedTarget)) return;
    button.setAttribute('aria-expanded', 'false');
    field.classList.remove('chiuso');
  });
}
