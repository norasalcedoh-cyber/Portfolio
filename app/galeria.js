const pieces = [...document.querySelectorAll('.galeria__pieza')];
const filters = document.querySelector('.galeria__filtros');
const viewer = document.querySelector('.galeria__visor');
const fullImage = viewer.querySelector('img');
const caption = viewer.querySelector('p');
const canvas = document.querySelector('.galeria__lienzo');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let category = 'Todas';

filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  category = selected.textContent.trim();

  filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  selected.setAttribute('aria-pressed', 'true');
  pieces.forEach(piece => {
    piece.hidden = category !== 'Todas' && !piece.dataset.categoria.split(' ').includes(category);
  });
});

window.setInterval(() => {
  if (category !== 'Todas' || reducedMotion.matches || document.hidden || viewer.open ||
      canvas.querySelector('.galeria__pieza:hover, .galeria__pieza:focus-within')) return;

  const positions = new Map(pieces.map(piece => [piece, piece.getBoundingClientRect()]));
  const order = [...canvas.children];
  canvas.append(...order.slice(4), ...order.slice(0, 4));

  pieces.forEach(piece => {
    const before = positions.get(piece);
    const after = piece.getBoundingClientRect();
    piece.animate(
      [{ translate: `${before.left - after.left}px ${before.top - after.top}px` }, { translate: '0 0' }],
      { duration: 750, easing: 'ease-in-out' }
    );
  });
}, 5000);

for (const piece of pieces) {
  piece.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    fullImage.src = piece.href;
    caption.textContent = piece.getAttribute('aria-label');
    viewer.showModal();
  });
}

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
