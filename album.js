// Renders an album page from window.albumsData.
// SPA-friendly: exposed as window.CarlosAlbum.render(id)/destroy().
(function () {
  let disposers = [];
  let renderToken = 0;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function section(title, className) {
    const s = el('section', 'album-section ' + (className || ''));
    s.appendChild(el('h2', 'album-section-title', title));
    return s;
  }

  // ---- Lightbox ------------------------------------------------------------
  // Native <dialog>: no library, native focus trap and Esc handling.
  // Cycles through the album's photos with arrows, keyboard and swipe.
  function createLightbox(photos) {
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
    const text = el('span', 'lb-text');

    frame.appendChild(img);
    frame.appendChild(prev);
    frame.appendChild(next);
    frame.appendChild(close);
    caption.appendChild(count);
    caption.appendChild(text);
    dialog.appendChild(frame);
    dialog.appendChild(caption);

    let current = 0;
    let opener = null;
    const preloaded = new Set();

    function preload(i) {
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
      count.textContent = `${current + 1} / ${total}`;
      text.textContent = photo.alt ? ` — ${photo.alt}` : '';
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

  // ---- Plain-text credits parser -------------------------------------------
  // Turns the contents of albums/<id>.txt into DOM nodes (textContent only, never
  // innerHTML). Structure is auto-detected:
  //   - blank line                        -> new block
  //   - "Something:" alone on a line      -> heading        ("# Something" also works)
  //   - lines starting "1." "2." ...      -> numbered list
  //   - "Title" + only "Label: value"     -> collapsible block (e.g. per-song musicians)
  //     lines under it
  //   - "Label: value"                    -> label in bold
  //   - anything else                     -> plain text, line breaks kept
  const NUM_RE = /^\s*(\d+)[.)]\s+(.*\S)\s*$/;
  const CREDIT_RE = /^([^:]+?):\s+(\S.*)$/;

  function isNumbered(line) { return NUM_RE.test(line); }
  function isCredit(line) { return CREDIT_RE.test(line); }
  function headingText(line) {
    const t = line.trim();
    if (/^#+\s+\S/.test(t)) return t.replace(/^#+\s+/, '').replace(/:\s*$/, '');
    if (/^[^:]+:$/.test(t) && !isNumbered(t)) return t.slice(0, -1).trim();
    return null;
  }

  function appendCreditLine(parent, line) {
    const m = CREDIT_RE.exec(line);
    if (m) {
      parent.appendChild(el('strong', 'credit-label', m[1].trim() + ':'));
      parent.appendChild(document.createTextNode(' ' + m[2].trim()));
    } else {
      parent.appendChild(document.createTextNode(line.trim()));
    }
  }

  function linesBlock(lines) {
    const p = el('p', 'credits-block');
    lines.forEach((line, i) => {
      if (i) p.appendChild(document.createElement('br'));
      appendCreditLine(p, line);
    });
    return p;
  }

  function renderBlock(lines, out) {
    if (!lines.length) return;

    // Heading followed by more lines in the same block
    const h = headingText(lines[0]);
    if (h !== null) {
      // The track list heading is shown as "Escuchar" on album pages.
      const heading = /^lista de temas$/i.test(h) ? 'Escuchar' : h;
      out.appendChild(el('h3', 'credits-heading', heading));
      renderBlock(lines.slice(1), out);
      return;
    }

    // Numbered list
    if (lines.every(isNumbered)) {
      const ol = el('ol', 'credits-list');
      const first = parseInt(NUM_RE.exec(lines[0])[1], 10);
      if (first !== 1) ol.start = first;
      lines.forEach(line => ol.appendChild(el('li', '', NUM_RE.exec(line)[2])));
      out.appendChild(ol);
      return;
    }

    // Title line + "Label: value" lines -> collapsible
    if (lines.length > 1 && !isCredit(lines[0]) && !isNumbered(lines[0]) &&
        lines.slice(1).every(isCredit)) {
      const details = el('details', 'credits-song');
      details.appendChild(el('summary', '', lines[0].trim()));
      const body = el('div', 'credits-song-body');
      body.appendChild(linesBlock(lines.slice(1)));
      details.appendChild(body);
      out.appendChild(details);
      return;
    }

    out.appendChild(linesBlock(lines));
  }

  function parseCredits(text) {
    const out = document.createDocumentFragment();
    const clean = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    clean.split(/\n[ \t]*(?:\n[ \t]*)+/).forEach(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      renderBlock(lines, out);
    });
    return out;
  }

  // Turns each item of the "Escuchar" numbered list into a link that switches
  // the persistent player to that track and starts playback.
  function linkTrackList(scope, album, albumKey) {
    if (!album || !Array.isArray(album.tracks) || !album.tracks.length) return;

    const heading = Array.from(scope.querySelectorAll('.credits-heading'))
      .find(h => /^(lista de temas|escuchar)$/i.test(h.textContent.trim()));
    if (!heading) return;

    let list = heading.nextElementSibling;
    while (list && !(list.matches && list.matches('ol.credits-list'))) {
      list = list.nextElementSibling;
    }
    if (!list) return;

    Array.from(list.children).forEach((li, index) => {
      if (index >= album.tracks.length) return;
      const text = li.textContent.trim();
      if (!text) return;

      li.textContent = '';
      const a = document.createElement('a');
      a.className = 'track-link';
      a.href = '#';
      a.setAttribute('data-album', albumKey);
      a.setAttribute('data-track-index', String(index));

      const name = document.createElement('span');
      name.className = 'track-name';
      name.textContent = text;
      a.appendChild(name);

      const icon = document.createElement('span');
      icon.className = 'track-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z"/></svg>';
      a.appendChild(icon);

      a.addEventListener('click', event => {
        event.preventDefault();
        if (window.CarlosPlayer && window.CarlosPlayer.playTrack) {
          window.CarlosPlayer.playTrack(albumKey, index);
        }
      });
      li.appendChild(a);
    });

    if (window.CarlosPlayer && window.CarlosPlayer.syncTrackIndicators) {
      window.CarlosPlayer.syncTrackIndicators();
    }
  }

  function render(albumId) {
    destroy();
    const token = ++renderToken;
    const root = document.getElementById('album-root');
    const data = window.albumsData || {};
    const id = albumId;
    const album = id && Object.prototype.hasOwnProperty.call(data, id) ? data[id] : null;
    if (!root) return;
    root.innerHTML = '';

  if (!album) {
    document.title = 'CARLOS / ÁLBUM NO ENCONTRADO';
    const box = el('section', 'album-section album-notfound');
    box.appendChild(el('p', 'album-paragraph', 'No se encontró el álbum solicitado.'));
    const back = el('a', 'nav-link', 'Volver a Discos');
    back.href = 'albumes.html';
    box.appendChild(back);
    root.appendChild(box);
    return;
  }

  // The year is shown in parentheses when present; titles can omit it.
  const fullTitle = album.year ? `${album.title} (${album.year})` : album.title;
  document.title = `CARLOS / ${fullTitle}`;

  // Connector lines (drawn over the page, positioned by connectHero below)
  const NS = 'http://www.w3.org/2000/svg';
  const lines = document.createElementNS(NS, 'svg');
  lines.setAttribute('class', 'album-lines');
  lines.setAttribute('aria-hidden', 'true');
  lines.setAttribute('focusable', 'false');
  root.appendChild(lines);

  // Hero: [title box -> cover box] on the left, text column on the right
  const hero = el('section', 'album-hero');
  const side = el('div', 'album-side');

  const titleBox = el('h2', 'album-title-box', fullTitle);
  titleBox.id = 'album-title-box';

  const coverBox = el('div', 'album-cover');
  coverBox.id = 'album-cover-box';
  const cover = el('img');
  cover.src = album.cover;
  cover.alt = `Tapa de ${fullTitle}`;
  cover.decoding = 'async';
  coverBox.appendChild(cover);

  side.appendChild(titleBox);
  side.appendChild(coverBox);

  hero.appendChild(side);

  // Optional short intro text kept in albums-data.js (`text`). Not required:
  // the long text and credits come from albums/<id>.txt (see "Créditos" below).
  const intro = (Array.isArray(album.text) ? album.text : [album.text || '']).filter(Boolean);
  if (intro.length) {
    const textCol = el('div', 'album-text');
    intro.forEach(p => textCol.appendChild(el('p', 'album-paragraph', p)));
    hero.appendChild(textCol);
  } else {
    hero.classList.add('album-hero-solo'); // no intro text: single column
  }
  root.appendChild(hero);

  connectHero();

  // Nav (Inicio or ?lbumes) -> title box (diagonal), title box -> cover box (vertical).
  // Albums with `parent: 'inicio'` are not listed on the ?lbumes page, so the
  // ?lbumes link is removed and the line comes from Inicio instead.
  function connectHero() {
    const fromInicio = album.parent === 'inicio';
    if (fromInicio) {
      const albumes = document.getElementById('nav-albumes');
      if (albumes) albumes.remove();
    }
    const nav = document.getElementById(fromInicio ? 'nav-inicio' : 'nav-albumes');
    if (!nav) return;

    const make = () => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', 'connection-line');
      lines.appendChild(p);
      return p;
    };
    const navLine = make();
    const coverLine = make();

    const point = (rect, side, origin) => {
      const x = rect.left - origin.left;
      const y = rect.top - origin.top;
      if (side === 'right') return { x: x + rect.width, y: y + rect.height / 2 };
      if (side === 'top') return { x: x + rect.width / 2, y };
      return { x: x + rect.width / 2, y: y + rect.height }; // bottom
    };
    const path = (a, b) =>
      `M ${Math.round(a.x)} ${Math.round(a.y)} L ${Math.round(b.x)} ${Math.round(b.y)}`;

    const update = () => {
      if (!root.isConnected) return;
      const origin = root.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      const t = titleBox.getBoundingClientRect();
      const c = coverBox.getBoundingClientRect();
      navLine.setAttribute('d', path(point(n, 'right', origin), point(t, 'top', origin)));
      coverLine.setAttribute('d', path(point(t, 'bottom', origin), point(c, 'top', origin)));
    };

    let frame = null;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = null; update(); });
    };

    let ro = null;
    const onLoad = () => update();
    const onResize = () => schedule();
    update();
    window.addEventListener('load', onLoad);
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onLoad);
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule);
      ro.observe(root);
      ro.observe(document.body);
    }
    if (!cover.complete) cover.addEventListener('load', schedule, { once: true });
    disposers.push(() => {
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    });
  }

  // Credits: text loaded from albums/<id>.txt (or album.textFile). The track
  // list heading ("Lista de temas" in the text) is shown as "Escuchar". The
  // section keeps its place in the page and is filled in when the file arrives.
  // If the file is empty it is removed; if it fails, a short note is shown.
  if (album.textFile !== false) {
    const s = el('section', 'album-section album-credits');
    s.hidden = true;
    root.appendChild(s);

    const file = typeof album.textFile === 'string' ? album.textFile : `albums/${id}.txt`;
    fetch(file, { cache: 'no-cache' })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then(text => {
        if (token !== renderToken) return;
        if (!text.trim()) { s.remove(); return; }
        const body = el('div', 'credits-body');
        body.appendChild(parseCredits(text));
        linkTrackList(body, album, id);
        s.appendChild(body);
        s.hidden = false;
      })
      .catch(() => {
        if (token !== renderToken) return;
        s.appendChild(el('p', 'credits-block credits-missing', 'Texto no disponible.'));
        s.hidden = false;
      });
  }

  // Small Bandcamp player, same style as the Artes Visuales feature embeds,
  // placed after the text and before the videos (Campo de espigas).
  if (album.bandcampEmbed && album.bandcampEmbed.trackId) {
    const wrap = el('div', 'feature-embed');
    const iframe = document.createElement('iframe');
    iframe.src = `https://bandcamp.com/EmbeddedPlayer/track=${album.bandcampEmbed.trackId}/size=small/bgcol=086592/linkcol=ffffff/transparent=true/`;
    iframe.style.border = '0';
    iframe.style.width = '100%';
    iframe.style.height = '42px';
    iframe.setAttribute('seamless', '');
    iframe.setAttribute('loading', 'lazy');
    iframe.title = `Bandcamp: ${album.title}`;
    wrap.appendChild(iframe);
    root.appendChild(wrap);
  }

  // Videos
  if (album.videos && album.videos.length) {
    const s = section('Videos');
    const grid = el('div', 'video-grid');
    album.videos.forEach(v => {
      const frame = el('div', 'video-frame');
      if (v.youtubeId) {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtubeId)}`;
        iframe.title = v.title || 'Video';
        iframe.loading = 'lazy';
        iframe.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.setAttribute('frameborder', '0');
        frame.appendChild(iframe);
      } else {
        frame.classList.add('video-empty');
        frame.appendChild(el('span', '', 'Video próximamente'));
      }
      const cell = el('div', 'video-item');
      cell.appendChild(frame);
      if (v.note) cell.appendChild(el('p', 'video-note', v.note));
      grid.appendChild(cell);
    });
    s.appendChild(grid);
    root.appendChild(s);
  }

  // Optional film credits, shown after the videos (e.g. the film a video belongs to)
  if (album.filmCredits && album.filmCredits.length) {
    const s = section(album.filmCreditsTitle || 'Cr\u00e9ditos de la pel\u00edcula', 'album-film-credits');
    const list = el('div', 'film-credits');
    album.filmCredits.forEach(line => {
      const row = el('p', 'film-credit');
      const idx = line.indexOf(':');
      if (idx > 0) {
        row.appendChild(el('strong', 'credit-label', line.slice(0, idx + 1)));
        row.appendChild(document.createTextNode(' ' + line.slice(idx + 1).trim()));
      } else {
        row.textContent = line;
      }
      list.appendChild(row);
    });
    s.appendChild(list);
    root.appendChild(s);
  }

  // Related photos: each tile opens the lightbox (see createLightbox)
  if (album.gallery && album.gallery.length) {
    const s = section('Fotos');
    const grid = el('div', 'photo-grid');
    const lightbox = createLightbox(album.gallery);
    const tiles = [];

    album.gallery.forEach((photo, index) => {
      const box = el('figure', 'photo-item');
      const button = el('button', 'photo-open');
      button.type = 'button';
      button.setAttribute('aria-label', `Ampliar foto: ${photo.alt || 'sin título'}`);

      const img = el('img');
      img.src = photo.src;
      img.alt = photo.alt || '';
      // width/height reserve the right amount of space before the file loads
      if (photo.width > 0 && photo.height > 0) {
        img.width = photo.width;
        img.height = photo.height;
      }
      img.loading = 'lazy';
      img.decoding = 'async';

      button.appendChild(img);
      button.addEventListener('click', () => lightbox.open(index, button));
      box.appendChild(button);
      grid.appendChild(box);
      tiles.push(button);
    });

    s.appendChild(grid);
    s.appendChild(lightbox.dialog);
    root.appendChild(s);

    // Arrow keys move between tiles when a tile has focus
    grid.addEventListener('keydown', event => {
      const i = tiles.indexOf(document.activeElement);
      if (i === -1 || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
      event.preventDefault();
      const next = (i + (event.key === 'ArrowRight' ? 1 : -1) + tiles.length) % tiles.length;
      tiles[next].focus();
    });
  }

  // Press
  if (album.press && album.press.length) {
    const s = section('Prensa');
    const list = el('ul', 'press-list');
    album.press.forEach(item => {
      const li = el('li', 'press-item');
      const a = el('a', 'press-link', item.title);
      a.href = item.url || '#';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      li.appendChild(a);
      const meta = [item.outlet, item.author, item.date].filter(Boolean).join(' · ');
      if (meta) li.appendChild(el('span', 'press-outlet', meta));
      list.appendChild(li);
    });
    s.appendChild(list);
    root.appendChild(s);
  }

    // Update the persistent player with this album's playlist (if provided).
    if (window.CarlosPlayer && window.CarlosPlayer.setAlbum) {
      window.CarlosPlayer.setAlbum(id);
    }
  }

  function destroy() {
    renderToken++;
    disposers.forEach(fn => { try { fn(); } catch (e) {} });
    disposers = [];
    document.documentElement.classList.remove('lb-open');
  }

  window.CarlosAlbum = { render, destroy };
})();
