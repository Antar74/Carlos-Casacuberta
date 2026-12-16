// Persistent site-wide APlayer. Lives immediately before the footer and is never
// destroyed during SPA navigation, so audio keeps playing across album pages.
// Exposed as window.CarlosPlayer.init() / setAlbum(albumKey) / playTrack(albumKey, index)
// / syncVisibility(pageFile) / syncTrackIndicators().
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
      // Starting APlayer stops any Bandcamp or YouTube player that is playing.
      ap.on('play', () => {
        stopMediaPlayers();
        lastActiveMedia = null;
      });
      ['play', 'pause', 'ended', 'listswitch', 'listclear', 'listadd', 'listremove']
        .forEach(ev => ap.on(ev, syncTrackIndicators));
    }
  }

  const interactedMedia = new Set();
  let mediaFocusWatcher = false;
  let lastActiveMedia = null;

  function isMediaIframe(el) {
    if (!el || el.tagName !== 'IFRAME') return false;
    const src = el.src || '';
    return /bandcamp\.com\/EmbeddedPlayer/.test(src) ||
      /^https?:\/\/(?:www\.)?(?:youtube\.com|youtube-nocookie\.com)\/embed\//i.test(src);
  }

  // Reloading a cross-origin media iframe stops whatever it is playing.
  // Only iframes that were actually interacted with are reloaded, so lazy
  // YouTube embeds that were never clicked are not loaded unnecessarily.
  function stopMediaPlayers(except) {
    interactedMedia.forEach(frame => {
      if (!frame.isConnected) {
        interactedMedia.delete(frame);
        return;
      }
      if (frame === except) return;
      try {
        frame.src = frame.src;
      } catch (e) { /* ignore */ }
    });
  }

  function pauseAPlayer() {
    if (ap && ap.audio && !ap.audio.paused) ap.pause();
  }

  // Clicking inside a Bandcamp or YouTube iframe focuses it in the parent
  // document. Pause APlayer and stop any other media player, but leave the
  // clicked one alone so its play action is not interrupted.
  function handleMediaFocus() {
    const el = document.activeElement;
    if (!isMediaIframe(el)) {
      lastActiveMedia = null;
      return;
    }
    if (el === lastActiveMedia) return;
    lastActiveMedia = el;
    interactedMedia.add(el);
    pauseAPlayer();
    stopMediaPlayers(el);
  }

  function init() {
    ensureWrapper();
    if (mediaFocusWatcher) return;
    mediaFocusWatcher = true;

    // Window blur catches the first click into an iframe immediately; the
    // interval also catches moving focus directly from one media iframe to
    // another (where the parent window was already blurred).
    window.addEventListener('blur', () => {
      if (document.hidden) return;
      setTimeout(handleMediaFocus, 0);
    });
    setInterval(handleMediaFocus, 250);
  }

  function setAlbum(albumKey) {
    const album = (window.albumsData || {})[albumKey];
    if (!album) return;

    const tracks = tracksFor(album);
    // No local audio for this release (e.g. Campo de espigas): leave any
    // current playback untouched.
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

  // Marks the "Escuchar" track link for the track currently playing, so its
  // small sound icon is shown only while that track is actually playing.
  function syncTrackIndicators() {
    const links = document.querySelectorAll('.track-link');
    if (!links.length) return;

    const playing = !!(ap && ap.audio && !ap.audio.paused && !ap.audio.ended);
    const current = playing && ap.list && ap.list.audios[ap.list.index]
      ? ap.list.audios[ap.list.index].url
      : null;

    links.forEach(link => {
      const albumKey = link.getAttribute('data-album');
      const index = parseInt(link.getAttribute('data-track-index'), 10);
      const url = albumKey !== null && !Number.isNaN(index) ? trackUrl(albumKey, index) : null;
      link.classList.toggle('is-playing', !!(playing && url && url === current));
    });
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
    syncTrackIndicators: syncTrackIndicators,
    get aplayer() { return ap; }
  };
})();
