// Lightweight SPA router: swaps #page-content (header + main) while keeping the
// footer and the persistent APlayer alive. Supports back/forward and initial
// deep links (each page is still a normal HTML document).
(function () {
  let currentAbort = null;

  function isInternalPage(url) {
    try {
      const u = new URL(url, location.href);
      if (u.origin !== location.origin) return false;
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
      const p = u.pathname;
      return /\.html?$/.test(p) || p.endsWith('/') || p === '';
    } catch (e) {
      return false;
    }
  }

  function extractGalleryConfig(doc) {
    const scripts = doc.querySelectorAll('script:not([src])');
    for (const s of scripts) {
      const text = s.textContent || '';
      if (!text.includes('window.galleryConfig')) continue;
      const sandbox = {};
      try {
        new Function('window', text)(sandbox);
      } catch (e) {
        console.warn('Could not read galleryConfig from page', e);
      }
      if (sandbox.galleryConfig) return sandbox.galleryConfig;
    }
    return null;
  }

  function destroyCurrent() {
    if (window.CarlosGallery) window.CarlosGallery.destroy();
    if (window.CarlosBio) window.CarlosBio.destroy();
    if (window.CarlosAlbum) window.CarlosAlbum.destroy();
  }

  function initPage(url, config) {
    const file = url.pathname.split('/').pop() || 'inicio.html';
    if (file === 'album.html') {
      if (window.CarlosAlbum) window.CarlosAlbum.render(url.searchParams.get('id'));
    } else if (file === 'bio.html') {
      if (window.CarlosBio) window.CarlosBio.init();
    } else if (config && window.CarlosGallery) {
      window.CarlosGallery.init(config);
    }
    if (window.CarlosPlayer && window.CarlosPlayer.syncVisibility) {
      window.CarlosPlayer.syncVisibility(file);
    }
  }

  async function navigate(url, push) {
    const target = new URL(url, location.href);
    if (currentAbort) currentAbort.abort();
    const ctrl = new AbortController();
    currentAbort = ctrl;

    let res;
    try {
      res = await fetch(target.href, {
        signal: ctrl.signal,
        credentials: 'same-origin',
        headers: { 'X-Requested-With': 'spa' },
      });
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      location.href = target.href;
      return;
    }
    if (!res.ok) {
      location.href = target.href;
      return;
    }

    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nextContent = doc.querySelector('#page-content');
    const currentContent = document.querySelector('#page-content');
    if (!nextContent || !currentContent) {
      location.href = target.href;
      return;
    }

    const config = extractGalleryConfig(doc);
    destroyCurrent();

    currentContent.innerHTML = nextContent.innerHTML;
    document.title = doc.title || document.title;
    const bodyClass = doc.body ? doc.body.className : '';
    document.body.className = (bodyClass + ' loaded').trim();

    if (push) history.pushState({ url: target.href }, '', target.href);
    window.scrollTo(0, 0);
    initPage(target, config);
  }

  function onClick(event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const a = event.target.closest ? event.target.closest('a') : null;
    if (!a) return;
    if (a.hasAttribute('download')) return;
    if (a.target && a.target !== '_self') return;

    const href = a.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    if (!isInternalPage(a.href)) return;

    event.preventDefault();
    navigate(a.href, true);
  }

  function boot() {
    if (window.CarlosPlayer) window.CarlosPlayer.init();

    const url = new URL(location.href);
    const file = url.pathname.split('/').pop() || 'inicio.html';
    const config = (file === 'album.html' || file === 'bio.html')
      ? null
      : extractGalleryConfig(document);
    initPage(url, config);

    document.addEventListener('click', onClick);
    window.addEventListener('popstate', () => navigate(location.href, false));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
