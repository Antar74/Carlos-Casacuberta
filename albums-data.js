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
// - tracks   : audio playlist for the site's persistent APlayer (album pages).
//              [{ name, file }] where `file` is relative to window.CARLOS_AUDIO_BASE
//              (see audio-config.js), e.g. 'interbalnearia/01-cerca-de-nada.mp3'.
//              Omit for albums with no audio (those show external links only).
// - bandcampUrl / spotifyUrl : external listening links ("Escuchar" section).
//              Shown as small links on the album page; useful for albums without tracks.
// - bandcampEmbed : optional small Bandcamp player in "Escuchar", e.g. { trackId: 1118379649 }.
//              Used for releases that have no local audio tracks (Campo de espigas).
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
    bandcampUrl: 'https://littlebutterflyrecords.bandcamp.com/album/interbalnearia',
    spotifyUrl: 'https://open.spotify.com/album/20UNeJS70gH8lpkcQ6eXyG',
    tracks: [
      { name: 'Cerca de nada', file: 'interbalnearia/01-cerca-de-nada.mp3' },
      { name: 'Divina razón', file: 'interbalnearia/02-divina-razon.mp3' },
      { name: 'Otra fase', file: 'interbalnearia/03-otra-fase.mp3' },
      { name: 'Errantes', file: 'interbalnearia/04-errantes.mp3' },
      { name: 'Donde ya no estás', file: 'interbalnearia/05-donde-ya-no-estas.mp3' },
      { name: 'La noche se está por ir', file: 'interbalnearia/06-la-noche-se-esta-por-ir.mp3' },
      { name: 'Alimento del amor', file: 'interbalnearia/07-alimento-del-amor.mp3' },
      { name: 'Decir adiós', file: 'interbalnearia/08-decir-adios.mp3' },
      { name: 'Hoy porque sí', file: 'interbalnearia/09-hoy-porque-si.mp3' },
      { name: 'Jazmín', file: 'interbalnearia/10-jazmin.mp3' }
    ],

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
    bandcampUrl: 'https://carloscasacuberta.bandcamp.com/album/naturaleza',
    spotifyUrl: 'https://open.spotify.com/album/1vIVupIycq1oUtip02Uzkx',
    tracks: [
      { name: 'Ninguna parte', file: 'naturaleza/01-ninguna-parte.mp3' },
      { name: 'Lo que merecías', file: 'naturaleza/02-lo-que-merecias.mp3' },
      { name: 'Naturaleza', file: 'naturaleza/03-naturaleza.mp3' },
      { name: 'No te vas a morir', file: 'naturaleza/04-no-te-vas-a-morir.mp3' },
      { name: 'Por un día', file: 'naturaleza/05-por-un-dia.mp3' },
      { name: 'Cuando ya no quede luz', file: 'naturaleza/06-cuando-ya-no-quede-luz.mp3' },
      { name: 'Próximo vuelo', file: 'naturaleza/07-proximo-vuelo.mp3' },
      { name: 'Punto fijo', file: 'naturaleza/08-punto-fijo.mp3' },
      { name: 'Visita', file: 'naturaleza/09-visita.mp3' },
      { name: 'Que no sea todo', file: 'naturaleza/10-que-no-sea-todo.mp3' }
    ],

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
    bandcampUrl: 'https://carloscasacuberta.bandcamp.com/album/carlos',
    spotifyUrl: 'https://open.spotify.com/album/7iULY9NixYVByKi4qMOOiG',
    tracks: [
      { name: 'Donde nunca voy', file: 'carlos/01-donde-nunca-voy.mp3' },
      { name: 'Alguien', file: 'carlos/02-alguien.mp3' },
      { name: 'Luna Tucumana', file: 'carlos/03-luna-tucumana.mp3' },
      { name: 'El color del cristal', file: 'carlos/04-el-color-del-cristal.mp3' },
      { name: 'Casi sin pensar', file: 'carlos/05-casi-sin-pensar.mp3' },
      { name: 'No vas a llorar', file: 'carlos/06-no-vas-a-llorar.mp3' },
      { name: 'Cuatro palabras', file: 'carlos/07-cuatro-palabras.mp3' },
      { name: 'Otro cielo', file: 'carlos/08-otro-cielo.mp3' },
      { name: 'La primera vez', file: 'carlos/09-la-primera-vez.mp3' },
      { name: 'Cuando vuelvas', file: 'carlos/10-cuando-vuelvas.mp3' },
      { name: 'Además', file: 'carlos/11-ademas.mp3' },
      { name: 'Estrella Fugaz', file: 'carlos/12-estrella-fugaz.mp3' }
    ],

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

    bandcampUrl: 'https://carloscasacuberta.bandcamp.com/track/campo-de-espigas',
    spotifyUrl: 'https://open.spotify.com/album/5E9csjwDwgRQavaqFl0xxB',
    // No local audio files for this release: no tracks array; use a small
    // Bandcamp player plus the external links.
    bandcampEmbed: { trackId: 1118379649 },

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
