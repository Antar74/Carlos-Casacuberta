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
//                bandcamp: '<iframe style="border: 0; width: 350px; height: 470px;" src="https://bandcamp.com/EmbeddedPlayer/album=XXXX/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/" seamless></iframe>'
//              - Only the iframe's src, width and height are used; src must be an https bandcamp.com URL.
//              - A bare URL (the src alone) also works.
//              - '' (empty) shows a "Reproductor de Bandcamp próximamente" box.
//              - Delete the line to hide the section.
// - videos   : [{ title, youtubeId }]. Empty youtubeId shows "Video próximamente".
//              Use as many as you need; empty array [] (or delete the line) hides the section.
// - gallery  : [{ src, width, height, alt }] related photos. width/height are the image's real pixel size
//              (they keep the layout from jumping while photos load). Put web-sized JPGs in
//              images/gallery/<key>/ (about 1600 px on the long side). Empty array or no line hides the section.
// - press    : [{ title, outlet, url }]. url '#' = placeholder. Empty array or no line hides the section.

window.albumsData = {

  // ---------------------------------------------------------------- Interbalnearia
  interbalnearia: {
    title: 'Interbalnearia',
    year: 2026,
    cover: './images/carlos-interbalnearia.png',
    bandcamp: '<iframe style="border: 0; width: 100%; height: 42px;" src="https://bandcamp.com/EmbeddedPlayer/album=3655840525/size=small/bgcol=333333/linkcol=4ec5ec/transparent=true/" seamless><a href="https://littlebutterflyrecords.bandcamp.com/album/interbalnearia">Interbalnearia by Carlos Casacuberta</a></iframe>',

    videos: [
      { title: 'Interbalnearia - video 1', youtubeId: '' },
      { title: 'Interbalnearia - video 2', youtubeId: '' }
    ],

    gallery: [
      { src: './images/gallery/interbalnearia/carlos008.jpg', width: 1067, height: 1600, alt: 'Ruta entre árboles al atardecer, imagen difuminada' },
      { src: './images/gallery/interbalnearia/luna-farolas.jpg', width: 1600, height: 1067, alt: 'Luna llena entre faroles de alumbrado público' },
      { src: './images/gallery/interbalnearia/luna-rocas.jpg', width: 1600, height: 1067, alt: 'Luna anaranjada sobre rocas y pasto' }
    ],

    press: [
      { title: 'Interbalnearia: lorem ipsum dolor sit amet, consectetur adipiscing', outlet: 'Medio de prensa A', url: '#' },
      { title: 'Sed ut perspiciatis unde omnis iste natus error sit voluptatem', outlet: 'Medio de prensa B', url: '#' },
      { title: 'Neque porro quisquam est qui dolorem ipsum quia dolor', outlet: 'Medio de prensa C', url: '#' }
    ]
  },

  // ---------------------------------------------------------------- Naturaleza
  naturaleza: {
    title: 'Naturaleza',
    year: 2013,
    cover: './images/carlos-naturaleza.png',
    bandcamp: '',

    videos: [
      { title: 'Naturaleza - video 1', youtubeId: '' },
      { title: 'Naturaleza - video 2', youtubeId: '' },
      { title: 'Naturaleza - video 3', youtubeId: '' }
    ],

    gallery: [
      { src: './images/gallery/naturaleza/acuario-celular.jpg', width: 1591, height: 1600, alt: 'Persona con sombrero fotografiando con un celular frente a un acuario de peces' },
      { src: './images/gallery/naturaleza/ventanas.jpg', width: 1600, height: 1600, alt: 'Fachada blanca con filas de ventanas pequeñas y árboles abajo' },
      { src: './images/gallery/naturaleza/textura-1.jpg', width: 600, height: 600, alt: 'Textura de fibras en tonos cobre y verde azulado' },
      { src: './images/gallery/naturaleza/textura-2.jpg', width: 600, height: 600, alt: 'Textura de fibras en rojo, verde y cobre' },
      { src: './images/gallery/naturaleza/japon-tres.jpg', width: 1600, height: 533, alt: 'Tres fotos: persona frente a un acuario, fachada con ventanas y un pingüino' }
    ],

    press: [
      { title: 'Naturaleza: pellentesque habitant morbi tristique senectus', outlet: 'Medio de prensa D', url: '#' },
      { title: 'Aenean fermentum, elit eget tincidunt condimentum eros ipsum', outlet: 'Medio de prensa E', url: '#' }
    ]
  },

  // ---------------------------------------------------------------- :Carlos
  carlos: {
    title: ':Carlos',
    year: 2006,
    cover: './images/carlos-carlos.png',
    bandcamp: '',

    videos: [
      { title: ':Carlos - video 1', youtubeId: '' }
    ],

    gallery: [
      { src: './images/gallery/carlos/centro.jpg', width: 1600, height: 863, alt: 'Paisaje de desierto al atardecer con la mitad de un rostro en primer plano' },
      { src: './images/gallery/carlos/columpios.jpg', width: 1600, height: 801, alt: 'Persona de pie en un campo con niebla junto a unos columpios' },
      { src: './images/gallery/carlos/banera.jpg', width: 1600, height: 800, alt: 'Cabeza asomando de una bañera con espuma, en blanco y negro' },
      { src: './images/gallery/carlos/cerillito.jpg', width: 1600, height: 1600, alt: 'Reposera junto a una piscina con una cabeza asomando en el agua, en blanco y negro' },
      { src: './images/gallery/carlos/ojito.jpg', width: 1600, height: 800, alt: 'Primer plano de un ojo sobre fondo negro' },
      { src: './images/gallery/carlos/lentejin.jpg', width: 1600, height: 1600, alt: 'Primer plano de una nariz y una boca, en blanco y negro' },
      { src: './images/gallery/carlos/foquitos.jpg', width: 1600, height: 820, alt: 'Guirnalda de lamparitas encendidas contra un cielo con nubes' },
      { src: './images/gallery/carlos/transparencia.jpg', width: 1600, height: 1280, alt: 'Lamparita con filamento rojo sobre un cable, contra un cielo celeste' },
      { src: './images/gallery/carlos/paisaje-anteojos.jpg', width: 1600, height: 819, alt: 'Paisaje verde difuminado con parte de unos anteojos a la derecha' },
      { src: './images/gallery/carlos/paisaje-verde.jpg', width: 1600, height: 1305, alt: 'Paisaje verde y blanco difuminado' }
    ],

    press: [
      { title: ':Carlos: curabitur pretium tincidunt lacus nulla gravida', outlet: 'Medio de prensa F', url: '#' },
      { title: 'Maecenas fermentum consequat mi donec fermentum', outlet: 'Medio de prensa G', url: '#' },
      { title: 'Aenean magna nisl, mollis quis, molestie eu', outlet: 'Medio de prensa H', url: '#' },
      { title: 'Vivamus facilisis diam at odio mauris dictum', outlet: 'Medio de prensa I', url: '#' }
    ]
  }

};
