// Persistent site-wide APlayer. Lives immediately before the footer and is never
// destroyed during SPA navigation, so audio keeps playing across album pages.
// Exposed as window.CarlosPlayer.init() / setAlbum(albumKey) / playTrack(albumKey, index)
// / syncVisibility(pageFile).
(function () {
  let ap = null;
  let wrapper = null;
  let container = null;
  let currentAlbumKey = null;
  let albumVisited = false;

  function audioBase() {
    return (window.CARLOS_AUDIO_BASE || 'audio/').replace(/\/?$/, '/');
  }

  function ensureWrapper() {
    if (wrapper) return wrapper;
    const footer = document.querySelector('footer.page-footer');
    wrapper = document.createElement('div');
    wrapper.id = 'persistent-player';
    wrapper.className = 'persistent-player';
    wrapper.hidden = true;

    container = document.createElement('div');
    container.id = 'aplayer';
    container.className = 'persistent-aplayer';
    wrapper.appendChild(container);

    if (footer && footer.parentNode) footer.parentNode.insertBefore(wrapper, footer);
    else document.body.appendChild(wrapper);
    return wrapper;
  }

  function show() {
    ensureWrapper();
    wrapper.hidden = false;
  }

  function tracksFor(album) {
    const base = audioBase();
    return (album.tracks || []).map(track => ({
      name: track.name,
      artist: album.title,
      cover: album.cover,
      url: base + track.file,
    }));
  }

  function create(audio) {
    ensureWrapper();
    ap = new APlayer({
      container: container,
      audio: audio,
      theme: '#4ec5ec',
      loop: 'all',
      order: 'list',
      preload: 'metadata',
      volume: 0.7,
      mutex: true,
      listFolded: true,
      listMaxHeight: '264px',
      autoplay: false,
      fixed: false,
      mini: false,
    });
    if (ap && ap.audio) ap.audio.preload = 'metadata';
    if (ap && ap.on) {
      // Starting APlayer stops any Bandcamp embed that is currently playing.
      ap.on('play', () => stopBandcampPlayers());
    }
  }

  function bandcampIframes() {
    return Array.from(document.querySelectorAll('iframe'))
      .filter(frame => /bandcamp\.com\/EmbeddedPlayer/.test(frame.src || ''));
  }

  // Reloading a Bandcamp iframe stops its audio (it is cross-origin, so this is
  // the only way to stop it from the parent page).
  function stopBandcampPlayers(except) {
    bandcampIframes().forEach(frame => {
      if (frame === except) return;
      try {
        frame.src = frame.src;
      } catch (e) { /* ignore */ }
    });
  }

  function pauseAPlayer() {
    if (ap && ap.audio && !ap.audio.paused) ap.pause();
  }

  let bandcampFocusWatcher = false;
  let lastActiveBandcamp = null;

  // Clicking inside a Bandcamp iframe focuses it in the parent document.
  // Pause APlayer and stop any other Bandcamp player, but leave the clicked
  // one alone so its play action is not interrupted.
  function handleBandcampFocus() {
    const el = document.activeElement;
    const isBandcamp = el && el.tagName === 'IFRAME' &&
      /bandcamp\.com\/EmbeddedPlayer/.test(el.src || '');
    if (!isBandcamp) {
      lastActiveBandcamp = null;
      return;
    }
    if (el === lastActiveBandcamp) return;
    lastActiveBandcamp = el;
    pauseAPlayer();
    stopBandcampPlayers(el);
  }

  function init() {
    ensureWrapper();
    if (bandcampFocusWatcher) return;
    bandcampFocusWatcher = true;

    // Window blur catches the first click into an iframe immediately; the
    // interval also catches moving focus directly from one Bandcamp iframe to
    // another (where the parent window was already blurred).
    window.addEventListener('blur', () => {
      if (document.hidden) return;
      setTimeout(handleBandcampFocus, 0);
    });
    setInterval(handleBandcampFocus, 250);
  }

  function setAlbum(albumKey) {
    const album = (window.albumsData || {})[albumKey];
    if (!album) return;

    const tracks = tracksFor(album);
    // No local audio for this release (e.g. Campo de espigas): leave any
    // current playback untouched and keep the page's external links.
    if (!tracks.length) return;

    albumVisited = true;

    if (!ap) {
      create(tracks);
      currentAlbumKey = albumKey;
      show();
      return;
    }

    if (currentAlbumKey === albumKey) {
      show();
      return;
    }

    const audio = ap.audio;
    const playing = audio && !audio.paused && !audio.ended;
    const list = ap.list;

    if (playing) {
      // Keep the currently playing track and swap in the new album's tracks.
      const keep = list.audios[list.index];
      const keepUrl = keep && keep.url;

      for (let i = list.audios.length - 1; i >= 0; i--) {
        if (i !== list.index) list.remove(i);
      }

      const rest = keepUrl ? tracks.filter(t => t.url !== keepUrl) : tracks;
      if (rest.length) list.add(rest);
    } else {
      // Nothing is playing: replace the playlist with the new album.
      ap.list.clear();
      ap.list.add(tracks);
    }

    currentAlbumKey = albumKey;
    show();
  }

  function trackUrl(albumKey, trackIndex) {
    const album = (window.albumsData || {})[albumKey];
    const track = album && Array.isArray(album.tracks) ? album.tracks[trackIndex] : null;
    return track ? audioBase() + track.file : null;
  }

  // Used by the "Lista de temas" links on the album page. An explicit click
  // switches to that track and starts playback, even when APlayer was paused
  // right after loading. Pages themselves still never autoplay.
  function playTrack(albumKey, trackIndex) {
    const url = trackUrl(albumKey, trackIndex);
    if (!url) return;

    if (!ap) setAlbum(albumKey);
    if (!ap) return;

    let idx = ap.list.audios.findIndex(a => a.url === url);
    if (idx === -1) {
      setAlbum(albumKey);
      idx = ap.list.audios.findIndex(a => a.url === url);
    }
    if (idx === -1) return;

    if (ap.list.index !== idx) ap.list.switch(idx);
    ap.play();
    show();
  }

  // Home only shows the player when coming back from an album with audio
  // actually playing; everywhere else it stays available once created.
  function syncVisibility(pageFile) {
    ensureWrapper();
    const home = !pageFile || pageFile === 'inicio.html' || pageFile === 'index.html';

    if (!ap) {
      if (home) wrapper.hidden = true;
      return;
    }

    if (home) {
      const playing = ap.audio && !ap.audio.paused && !ap.audio.ended;
      wrapper.hidden = !(albumVisited && playing);
    } else {
      wrapper.hidden = false;
    }
  }

  window.CarlosPlayer = {
    init: init,
    setAlbum: setAlbum,
    playTrack: playTrack,
    syncVisibility: syncVisibility,
    get aplayer() { return ap; }
  };
})();
