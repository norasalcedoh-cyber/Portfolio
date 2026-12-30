document.addEventListener('DOMContentLoaded', () => {

  const viewport = document.querySelector('.trabajos-index__marquee');
  const track    = document.querySelector('.trabajos-index__track');
  if (!track || !viewport) return;

  const originals = [...track.children];
  const gridButton = document.querySelector('.trabajos-index__vista');
  const listButton = document.querySelector('.trabajos-index__vista--lista');
  const disciplines = document.querySelector('.trabajos-disciplinas');
  let tween;
  let view = 'carousel';

  function toggleView(next) {
    view = view === next ? 'carousel' : next;
    viewport.hidden = view === 'disciplines';
    disciplines.hidden = view !== 'disciplines';
    viewport.classList.toggle('trabajos-index__marquee--grid', view === 'grid');
    gridButton.setAttribute('aria-pressed', String(view === 'grid'));
    listButton.setAttribute('aria-pressed', String(view === 'disciplines'));
    tween?.paused(view !== 'carousel');
  }

  initDisciplines(disciplines, originals);
  gridButton.hidden = false;
  listButton.hidden = false;
  gridButton.addEventListener('click', () => toggleView('grid'));
  listButton.addEventListener('click', () => toggleView('disciplines'));

  // Tablet/móvil: scroll nativo, sin GSAP
  if (window.matchMedia('(max-width: 900px)').matches) {
    document.querySelectorAll('.project-card video').forEach(video => {
      const obs = new IntersectionObserver(
        entries => entries.forEach(e => e.isIntersecting ? video.play() : video.pause()),
        { threshold: 0.3 }
      );
      obs.observe(video);
    });
    return;
  }

  // Desktop: carrusel infinito con GSAP
  if (!window.gsap) return;

  for (let copy = 0; copy < 2; copy++) {
    originals.forEach(card => {
      const clone = card.cloneNode(true);
      clone.classList.add('project-card--copia');
      track.appendChild(clone);
    });
  }

  // Se suma un hueco para que la vuelta del bucle no dé un salto
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  const oneSet = (track.scrollWidth + gap) / 3;

  tween = gsap.fromTo(
    track,
    { x: 0 },
    { x: -oneSet, duration: 32, ease: 'none', repeat: -1 }
  );

  const pulse = { rate: 0.8 };
  gsap.to(pulse, {
    rate: 1.5, duration: 4.5, ease: 'sine.inOut', repeat: -1, yoyo: true,
    onUpdate: () => tween.timeScale(pulse.rate)
  });

  viewport.addEventListener('mouseenter', () =>
    gsap.to(tween, { timeScale: 0.06, duration: 0.5, ease: 'power2.out' }));
  viewport.addEventListener('mouseleave', () =>
    gsap.to(tween, { timeScale: 1, duration: 0.8, ease: 'power2.inOut' }));

});

function initDisciplines(view, cards) {
  const groups = {
    'Identidad visual': ['chimpatia', 'teatros-canal', 'bandcamp', 'rakuten-tv', 'un-break'],
    'Editorial': ['fanzine-sientate', 'poster'],
    'Motion': ['fashion-week', 'rakuten-tv', 'un-break'],
    'Dirección de arte': ['delfines-de-plata'],
    'Diseño digital': ['bandcamp', 'rakuten-tv', 'un-break'],
    'Diseño tipográfico': ['un-break']
  };
  const projects = view.querySelector('.trabajos-disciplinas__proyectos');
  const list = view.querySelector('.trabajos-disciplinas__lista');
  projects.id = 'trabajos-disciplina-proyectos';

  for (const [name, slugs] of Object.entries(groups)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-controls', projects.id);

    const previews = cards.filter(card => slugs.some(slug => card.getAttribute('href') === slug + '.html'))
      .map(card => {
        const preview = card.cloneNode(true);
        const image = preview.querySelector('img');
        const video = preview.querySelector('video');
        if (image) image.loading = 'lazy';
        if (video) {
          video.removeAttribute('autoplay');
          video.preload = 'metadata';
        }
        return preview;
      });

    function select() {
      if (button.getAttribute('aria-pressed') === 'true') return;
      list.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      projects.replaceChildren(...previews);
    }

    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') select();
    });
    button.addEventListener('focus', select);
    button.addEventListener('click', select);
    list.append(button);
    if (list.firstElementChild === button) select();
  }
}
