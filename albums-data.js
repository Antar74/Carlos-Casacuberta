// Album page content. Each album below is fully independent: nothing is shared
// between them, so edit one without affecting the others.
// album.html?id=<key> shows the album stored under that key.
//
// To add an album: copy one whole block (from `key: {` to its closing `},`),
// give it a new key, and link to album.html?id=<newkey> from albumes.html.
//
// Fields (every one is per album):
// - title, year, cover : header, "Title (year)" and the cover image
// - text/credits : NOT in this file. Write them in albums/<key>.txt (e.g. albums/carlos.txt),
//              plain text, pasted as-is. See DEV/README.md for the auto-detected format.
//              (Optional: a short text: ['paragraph', ...] here shows beside the cover.)
//              (Optional: textFile: 'other/path.txt' to use another file, or textFile: false to hide the section.)
// - bandcamp : Bandcamp embed ("Escuchar"), shown after the hero and before Créditos/videos/photos.
//              Paste the full embed code from Bandcamp (Share / Embed -> Embed this album):
//                bandcamp: '<iframe style="border: 0; width: 350px; height: 470px;" src="https://bandcamp.com/EmbeddedPlayer/album=XXXX/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=none/transparent=true/" seamless></iframe>'
//              - Only the iframe's src, width and height are used; src must be an https bandcamp.com URL.
//              - A bare URL (the src alone) also works.
//              - '' (empty) shows a "Reproductor de Bandcamp próximamente" box.
//              - Delete the line to hide the section.
// - spotify  : Optional Spotify embed ("Escuchar"), shown next to Bandcamp:
//                spotify: '<iframe src="https://open.spotify.com/embed/album/XXXX" ...></iframe>'
//              - Only the iframe's src is used; it must be an https open.spotify.com/embed/... URL.
//              - spotifyBg: colour behind the cropped player (sample it from the player background).
//              - Delete the line to show Bandcamp only.
// - videos   : [{ title, youtubeId, note }]. Empty youtubeId shows "Video próximamente".
//              `note` is optional: a short clarification shown under the player.
//              Use as many as you need; empty array [] (or delete the line) hides the section.
// - parent   : optional. 'inicio' makes the hero connector start at the Inicio button and
//              hides the Discos link (for releases not listed on the Discos page).
// - gallery  : [{ src, full, width, height, alt }] related photos, in display order.
//              src   = grid image (images/gallery/<key>/<slug>-800.jpg)
//              full  = large image shown in the lightbox (<slug>-2400.jpg); omit if there is no bigger version
//              width/height are the image's real pixel size
//              (they keep the layout from jumping while photos load). Put web-sized JPGs in
//              images/gallery/<key>/ (about 1600 px on the long side). Empty array or no line hides the section.
// - filmCredits : optional list of "Label: value" lines, shown in a "Créditos de la película"
//              section after the videos (for film music pages).
// - press    : [{ title, author, outlet, date, url }] press clips, newest first.
//              url points to the clip in prensa/<key>/ (PDF or JPG); it opens in a new tab.
//              author / outlet / date are optional and shown under the title.
//              Empty array or no line hides the section.

window.albumsData = {

  // ---------------------------------------------------------------- Interbalnearia
  interbalnearia: {
    title: 'Interbalnearia',
    year: 2026,
    cover: './images/carlos-interbalnearia.jpg',
    bandcamp: '<iframe style="border: 0; width: 100%; height: 120px;" src="https://bandcamp.com/EmbeddedPlayer/album=3655840525/size=large/bgcol=333333/linkcol=4ec5ec/tracklist=false/artwork=none/transparent=true/" seamless><a href="https://littlebutterflyrecords.bandcamp.com/album/interbalnearia">Interbalnearia by Carlos Casacuberta</a></iframe>',
    spotify: '<iframe data-testid="embed-iframe" style="border-radius:12px" src="https://open.spotify.com/embed/album/20UNeJS70gH8lpkcQ6eXyG" width="100%" height="120" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
    spotifyBg: '#305068',

    videos: [
      { title: 'Cerca de nada', youtubeId: 'x88LTEj6FcE' },
      { title: 'Divina Razón', youtubeId: 'jGfusHfDxoE' }
    ],

    gallery: [
      { src: './images/gallery/interbalnearia/entrada-autopista-800.jpg', full: './images/gallery/interbalnearia/entrada-autopista-2400.jpg', width: 800, height: 348, alt: 'La autopista iluminada entre árboles, detalle panorámico' },
      { src: './images/gallery/interbalnearia/luna-farolas-800.jpg', full: './images/gallery/interbalnearia/luna-farolas-2400.jpg', width: 800, height: 533, alt: 'Luna llena entre faroles de alumbrado público' },
      { src: './images/gallery/interbalnearia/luna-rocas-800.jpg', full: './images/gallery/interbalnearia/luna-rocas-2400.jpg', width: 800, height: 533, alt: 'Luna anaranjada sobre rocas y pasto' }
    ],

    press: [
      { title: 'Carlos Casacuberta: “El bufón es un personaje importante, porque es el único al que se le permite decir la verdad”', author: 'Federico Medina', outlet: 'la diaria', date: '30 de mayo de 2026', url: './prensa/interbalnearia/entrevista-la-diaria-2026.pdf' },
      { title: 'Carlos Casacuberta trae su “Interbalnearia” al Planetario: “Le tengo mucha fe al sonido”', author: 'Gastón González Napoli', outlet: 'Latido Beat', date: '9 de septiembre de 2026', url: './prensa/interbalnearia/entrevista-latido-beat-2026.pdf' },
      { title: 'Carlos Casacuberta: “Uno se pone al servicio de lo que cada canción pide y necesita”', author: 'Liber Aicardi', outlet: 'Metrónomo', url: './prensa/interbalnearia/entrevista-metronomo.pdf' }
    ]
  },

  // ---------------------------------------------------------------- Naturaleza
  naturaleza: {
    title: 'Naturaleza',
    year: 2013,
    cover: './images/carlos-naturaleza.jpg',
    bandcamp: '<iframe style="border: 0; width: 100%; height: 120px;" src="https://bandcamp.com/EmbeddedPlayer/album=3311724105/size=large/bgcol=333333/linkcol=4ec5ec/tracklist=false/artwork=none/transparent=true/" seamless><a href="https://carloscasacuberta.bandcamp.com/album/naturaleza">Naturaleza by Carlos Casacuberta</a></iframe>',
    spotify: '<iframe data-testid="embed-iframe" style="border-radius:12px" src="https://open.spotify.com/embed/album/1vIVupIycq1oUtip02Uzkx" width="100%" height="120" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
    spotifyBg: '#8f2c4f',

    videos: [
      { title: 'Lo que merecías', youtubeId: 'cdWt9UQ0Zi8' },
      { title: 'Ninguna parte', youtubeId: 'bxIpcImdWnY' },
      { title: 'Cuando ya no quede luz', youtubeId: '2qHFyqDlSP4' }
    ],

    gallery: [
      { src: './images/gallery/naturaleza/acuario-celular-800.jpg', full: './images/gallery/naturaleza/acuario-celular-2400.jpg', width: 796, height: 800, alt: 'Persona con sombrero fotografiando con un celular frente a un acuario de peces' },
      { src: './images/gallery/naturaleza/ventanas-800.jpg', full: './images/gallery/naturaleza/ventanas-2400.jpg', width: 800, height: 800, alt: 'Fachada blanca con filas de ventanas pequeñas y árboles abajo' },
      { src: './images/gallery/naturaleza/textura-1.jpg', width: 600, height: 600, alt: 'Textura de fibras en tonos cobre y verde azulado' },
      { src: './images/gallery/naturaleza/textura-2.jpg', width: 600, height: 600, alt: 'Textura de fibras en rojo, verde y cobre' }
    ],

    press: [
      { title: 'El osito', outlet: 'Brecha', date: '13 de mayo de 2014', url: './prensa/naturaleza/critica-brecha-el-osito-2014.pdf' },
      { title: 'Naturaleza', outlet: 'Zona de Obras', date: '5 de noviembre de 2013', url: './prensa/naturaleza/critica-zona-de-obras-2013.pdf' },
      { title: 'Naturaleza', outlet: 'Revista BLa',  url: './prensa/naturaleza/critica-naturaleza.jpg' }
    ]
  },

  // ---------------------------------------------------------------- :carlos
  carlos: {
    title: ':carlos',
    year: 2005,
    cover: './images/carlos-carlos.jpg',
    bandcamp: '<iframe style="border: 0; width: 100%; height: 120px;" src="https://bandcamp.com/EmbeddedPlayer/album=3636774828/size=large/bgcol=333333/linkcol=4ec5ec/tracklist=false/artwork=none/transparent=true/" seamless><a href="https://carloscasacuberta.bandcamp.com/album/carlos">:carlos by Carlos Casacuberta</a></iframe>',
    spotify: '<iframe data-testid="embed-iframe" style="border-radius:12px" src="https://open.spotify.com/embed/album/7iULY9NixYVByKi4qMOOiG" width="100%" height="120" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
    spotifyBg: '#4e554e',

    videos: [
      { title: 'Donde nunca voy', youtubeId: 'dE7K1nbjLi0' },
      { title: 'La primera vez', youtubeId: 'hJSAHGwRlNQ' },
      { title: 'Estrella fugaz', youtubeId: 'fHIXkFTIP58' }
    ],

    gallery: [
      { src: './images/gallery/carlos/centro-800.jpg', full: './images/gallery/carlos/centro-2400.jpg', width: 800, height: 432, alt: 'Paisaje de desierto al atardecer con la mitad de un rostro en primer plano' },
      { src: './images/gallery/carlos/columpios-800.jpg', full: './images/gallery/carlos/columpios-2400.jpg', width: 800, height: 400, alt: 'Persona de pie en un campo con niebla junto a unos columpios' },
      { src: './images/gallery/carlos/banera-800.jpg', full: './images/gallery/carlos/banera-2400.jpg', width: 800, height: 400, alt: 'Cabeza asomando de una bañera con espuma, en blanco y negro' },
      { src: './images/gallery/carlos/cerillito-800.jpg', full: './images/gallery/carlos/cerillito-2400.jpg', width: 800, height: 800, alt: 'Reposera junto a una piscina con una cabeza asomando en el agua, en blanco y negro' },
      { src: './images/gallery/carlos/ojito-800.jpg', full: './images/gallery/carlos/ojito-2400.jpg', width: 800, height: 400, alt: 'Primer plano de un ojo sobre fondo negro' },
      { src: './images/gallery/carlos/lentejin-800.jpg', full: './images/gallery/carlos/lentejin-2400.jpg', width: 800, height: 800, alt: 'Primer plano de una nariz y una boca, en blanco y negro' },
      { src: './images/gallery/carlos/foquitos-800.jpg', full: './images/gallery/carlos/foquitos-2400.jpg', width: 800, height: 410, alt: 'Guirnalda de lamparitas encendidas contra un cielo con nubes' },
      { src: './images/gallery/carlos/transparencia-800.jpg', full: './images/gallery/carlos/transparencia-2400.jpg', width: 800, height: 640, alt: 'Lamparita con filamento rojo sobre un cable, contra un cielo celeste' }
    ],

    press: [
      { title: 'El borde mínimo de la canción', author: 'Gabriel Peveroni', outlet: 'Ocio / Caras y Caretas', date: '15 de julio de 2005', url: './prensa/carlos/critica-peveroni-2005.jpg' },
      { title: 'Con la guitarra y el sampler al hombro', author: 'Roy Berocay', outlet: 'Búsqueda', date: '7 de julio de 2005', url: './prensa/carlos/entrevista-busqueda-2005.jpg' },
      { title: 'Tecnolírico', author: 'Guilherme de Alencar Pinto', outlet: 'Brecha', date: '2005', url: './prensa/carlos/nota-alencar-pinto-brecha-2005.pdf' },
      { title: '20 en 10 palabras', author: 'Victoria Melián', outlet: 'elObservador', date: '8 de mayo de 2005', url: './prensa/carlos/contratapa-el-observador-2005.pdf' }
    ]
  },

  // ------------------------------------------- Alcira y el campo de Espigas
  'campo-de-espigas': {
    title: 'Alcira y el campo de Espigas',
    cover: './images/campo-de-espigas.jpg',
    // Reached from Inicio (it is not listed on the Discos page): the hero line
    // comes from the Inicio button and the Discos link is hidden.
    parent: 'inicio',

    bandcamp: '<iframe style="border: 0; width: 100%; height: 120px;" src="https://bandcamp.com/EmbeddedPlayer/track=1118379649/size=large/bgcol=333333/linkcol=4ec5ec/tracklist=false/artwork=none/transparent=true/" seamless><a href="https://carloscasacuberta.bandcamp.com/track/campo-de-espigas">Campo de espigas by Carlos Casacuberta/ Ana Prada</a></iframe>',
    spotify: '<iframe data-testid="embed-iframe" style="border-radius:12px" src="https://open.spotify.com/embed/album/5E9csjwDwgRQavaqFl0xxB" width="100%" height="120" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
    spotifyBg: '#402828',

    videos: [
      {
        title: 'Alcira y el campo de espigas. Película completa',
        youtubeId: 'xXD5FmGBWOQ',
        note: 'Película completa de Agustín Fernández Gabard. «Campo de espigas» es parte de su banda sonora.'
      }
    ],

    filmCredits: [
      'Dirección y guión: Agustín Fernández Gabard',
      'Producción: Margarita Brum',
      'Fotografía: Jorge Fierro',
      'Montaje: Paola Perkal',
      'Música: Carlos Casacuberta'
    ]
  }

};
