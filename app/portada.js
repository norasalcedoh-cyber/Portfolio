const collage = document.querySelector('.portada__imagenes');
const pauseButton = document.querySelector('.portada__pausa');
const extraImages = document.querySelector('#portada-imagenes');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const allImages = [...collage.children, ...extraImages.content.children];
const sets = [];
for (let i = 0; i < allImages.length; i += 2) sets.push(allImages.slice(i, i + 2));
// Precarga para que no aparezcan huecos al cambiar
allImages.forEach(item => { new Image().src = item.querySelector('img').getAttribute('src'); });
let activeSet = 0;
let timer;

function startRotation() {
  timer = window.setInterval(async () => {
    if (document.hidden || collage.matches(':focus-within')) return;
    const currentTimer = timer;
    let fadeOut;
    if (!reducedMotion.matches) {
      fadeOut = collage.animate(
        [{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(12px)', opacity: .25 }],
        { duration: 220, easing: 'ease-in', fill: 'forwards' }
      );
      await fadeOut.finished;
      fadeOut.cancel();
    }
    if (timer !== currentTimer || document.hidden || collage.matches(':focus-within')) return;

    activeSet = (activeSet + 1) % sets.length;
    collage.replaceChildren(...sets[activeSet]);
    if (!reducedMotion.matches) {
      collage.animate(
        [{ filter: 'blur(12px)', opacity: .25 }, { filter: 'blur(0)', opacity: 1 }],
        { duration: 380, easing: 'ease-out' }
      );
    }
  }, 5000);
  pauseButton.textContent = 'Pausar imágenes';
}

function stopRotation() {
  window.clearInterval(timer);
  timer = undefined;
  pauseButton.textContent = 'Reanudar imágenes';
}

pauseButton.hidden = false;
pauseButton.addEventListener('click', () => {
  if (timer === undefined) startRotation();
  else stopRotation();
});
reducedMotion.addEventListener('change', event => {
  if (event.matches) stopRotation();
});

if (reducedMotion.matches) stopRotation();
else startRotation();

const words = document.querySelectorAll('.portada__letras');
const liquidFilter = document.querySelector('#portada-distorsion');
const displacement = liquidFilter.querySelector('feDisplacementMap');
const blur = liquidFilter.querySelector('feGaussianBlur');
let liquidFrame;
let liquidWord;

function animateWord(word) {
  if (reducedMotion.matches) return;

  cancelAnimationFrame(liquidFrame);
  liquidWord?.classList.remove('portada__letras--liquido');
  liquidWord = word;
  const fontSize = parseFloat(getComputedStyle(word).fontSize);
  const start = performance.now();
  word.classList.add('portada__letras--liquido');

  function settle(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / 1050, 1);
    const phase = elapsed < 260 ? elapsed / 260 : (1 - progress) / (1 - 260 / 1050);
    const intensity = (1 - Math.cos(Math.PI * phase)) / 2;
    displacement.setAttribute('scale', fontSize * .24 * intensity);
    blur.setAttribute('stdDeviation', fontSize * .145 * intensity);
    if (progress < 1) liquidFrame = requestAnimationFrame(settle);
    else word.classList.remove('portada__letras--liquido');
  }

  settle(start);
}

words.forEach(word => {
  word.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') animateWord(word);
  });
  word.addEventListener('click', () => animateWord(word));
});
