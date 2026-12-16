// Bio page connectors.
// Inicio -> junction (diagonal, from the middle of Inicio to the middle-left of
// the download row). The junction is where the vertical spine meets the download
// node, and the remaining subtitles join the spine below it.
// SPA-friendly: exposed as window.CarlosBio.init()/destroy().
(function () {
  let cleanup = null;

  function init() {
    destroy();

    const main = document.querySelector('.bio-main');
    const svg = document.querySelector('.bio-lines');
    const column = document.querySelector('.bio-column');
    const inicio = document.getElementById('nav-inicio');
    const download = document.getElementById('bio-download');
    if (!main || !svg || !column || !inicio || !download) return;

    let alive = true;
    const NS = 'http://www.w3.org/2000/svg';
    const diagonal = document.createElementNS(NS, 'path');
    diagonal.classList.add('connection-line');
    svg.appendChild(diagonal);

    function update() {
      if (!alive || !document.contains(main)) return;
      const origin = main.getBoundingClientRect();
      const colRect = column.getBoundingClientRect();
      const i = inicio.getBoundingClientRect();
      const d = download.getBoundingClientRect();

      // Junction: spine x (column left edge), vertical middle of the download node
      const jx = colRect.left - origin.left;
      const jy = d.top - origin.top + d.height / 2;
      // Inicio: right edge, vertical middle
      const sx = i.right - origin.left;
      const sy = i.top - origin.top + i.height / 2;

      diagonal.setAttribute('d', `M ${Math.round(sx)} ${Math.round(sy)} L ${Math.round(jx)} ${Math.round(jy)}`);

      // Spine starts at the middle of the Descargar node
      column.style.setProperty('--spine-top', `${Math.round(d.top - colRect.top + d.height / 2)}px`);
    }

    let frame = null;
    const schedule = () => {
      if (!alive || frame) return;
      frame = requestAnimationFrame(() => { frame = null; update(); });
    };

    const onLoad = () => update();
    const onResize = () => schedule();

    update();
    window.addEventListener('load', onLoad);
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(schedule);
      ro.observe(main);
      ro.observe(document.body);
    }
    document.querySelectorAll('.bio-column img').forEach(img => {
      if (!img.complete) img.addEventListener('load', schedule, { once: true });
    });

    cleanup = () => {
      alive = false;
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', onResize);
      if (ro) ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }

  function destroy() {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
  }

  window.CarlosBio = { init, destroy };
})();
