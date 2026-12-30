// Photo lightbox shared by album galleries and the home portrait.
// Native <dialog>: no library, native focus trap and Esc handling.
// Cycles through the photos with arrows, keyboard and swipe. 
(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function createLightbox(photos, options) {
    const settings = options || {};
    const credit = settings.credit || 'Matilde Campodónico';
    const total = photos.length;
    const url = photo => photo.full || photo.src;

    const dialog = el('dialog', 'lightbox');
    dialog.setAttribute('aria-label', 'Galería de fotos');

    const close = el('button', 'lb-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Cerrar');
    close.textContent = '×';

    const frame = el('div', 'lb-frame');
    const img = el('img', 'lb-img');
    img.decoding = 'async';

    const prev = el('button', 'lb-nav lb-prev');
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Foto anterior');
    prev.textContent = '‹';

    const next = el('button', 'lb-nav lb-next');
    next.type = 'button';
    next.setAttribute('aria-label', 'Foto siguiente');
    next.textContent = '›';

    const caption = el('p', 'lb-caption');
    caption.setAttribute('aria-live', 'polite');
    const count = el('span', 'lb-count');
    const creditEl = el('span', 'lb-credit');
    const copyright = el('span', 'lb-copyright', '©');
    copyright.setAttribute('aria-hidden', 'true');
    creditEl.appendChild(copyright);
    creditEl.appendChild(document.createTextNode(' ' + credit));

    frame.appendChild(img);
    if (total > 1) {
      frame.appendChild(prev);
      frame.appendChild(next);
    }
    frame.appendChild(close);
    dialog.appendChild(frame);
    if (total > 1) caption.appendChild(count);
    caption.appendChild(creditEl);
    dialog.appendChild(caption);

    let current = 0;
    let opener = null;
    const preloaded = new Set();

    function preload(i) {
      if (total < 2) return;
      const photo = photos[(i + total) % total];
      const src = url(photo);
      if (preloaded.has(src)) return;
      preloaded.add(src);
      const scratch = new Image();
      scratch.src = src;
    }

    function show(index) {
      current = (index + total) % total;
      const photo = photos[current];
      img.src = url(photo);
      img.alt = photo.alt || '';
      if (photo.width > 0 && photo.height > 0) {
        img.width = photo.width;
        img.height = photo.height;
      }
      if (total > 1) count.textContent = `${current + 1} / ${total}`;
      preload(current - 1);
      preload(current + 1);
    }

    function open(index, trigger) {
      opener = trigger || null;
      if (typeof dialog.showModal !== 'function') {
        window.open(url(photos[index]), '_blank', 'noopener');
        return;
      }
      show(index);
      dialog.showModal();
      document.documentElement.classList.add('lb-open');
    }

    close.addEventListener('click', () => dialog.close());
    prev.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));

    // Click on the backdrop (the dialog's own area) closes it
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        show(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        show(total - 1);
      }
    });

    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('lb-open');
      if (opener && document.contains(opener)) opener.focus();
    });

    // Swipe on touch / drag with the mouse
    let startX = null;
    frame.addEventListener('pointerdown', event => {
      startX = event.clientX;
    });
    frame.addEventListener('pointerup', event => {
      if (startX === null) return;
      const dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) show(dx > 0 ? current - 1 : current + 1);
    });
    frame.addEventListener('pointercancel', () => {
      startX = null;
    });

    return { dialog, open };
  }

  window.CarlosLightbox = { create: createLightbox };
})();
