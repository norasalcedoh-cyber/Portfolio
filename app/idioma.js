// Interruptor ES / EN. El HTML está en español; en inglés se sustituyen los textos
// usando el diccionario de idioma-en.js.
(function () {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let english = false;
  try { english = localStorage.getItem('idioma') === 'en'; } catch (e) {}

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'idioma';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-checked', String(english));
  button.setAttribute('aria-label', 'English');
  button.innerHTML = `<span class="idioma__pista" aria-hidden="true"><span class="idioma__bola">${english ? 'EN' : 'ES'}</span></span>`;
  header.appendChild(button);

  // Al cambiar se recarga la página, así todo se vuelve a pintar en el idioma elegido
  button.addEventListener('click', () => {
    button.setAttribute('aria-checked', String(!english));
    button.querySelector('.idioma__bola').textContent = english ? 'ES' : 'EN';
    try { localStorage.setItem('idioma', english ? 'es' : 'en'); } catch (e) {}
    window.location.reload();
  });

  if (!english) return;
  document.documentElement.lang = 'en';

  const dictionary = window.TRADUCCIONES || {};
  const attributes = ['alt', 'aria-label', 'title'];

  function translate(text) {
    const key = text.replace(/\s+/g, ' ').trim();
    if (!Object.prototype.hasOwnProperty.call(dictionary, key)) return text;
    return text.match(/^\s*/)[0] + dictionary[key] + text.match(/\s*$/)[0];
  }

  function translateNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = translate(node.nodeValue);
      if (value !== node.nodeValue) node.nodeValue = value;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style')) return;
    attributes.forEach(name => {
      if (!node.hasAttribute(name)) return;
      const value = translate(node.getAttribute(name));
      if (value !== node.getAttribute(name)) node.setAttribute(name, value);
    });
    node.childNodes.forEach(translateNode);
  }

  translateNode(document.documentElement);

  // Traduce también lo que se añade después (fichas de proyecto, botones...)
  new MutationObserver(changes => {
    changes.forEach(change => {
      if (change.type === 'childList') change.addedNodes.forEach(translateNode);
      else translateNode(change.target);
    });
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: attributes
  });
})();
