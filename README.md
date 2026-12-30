# Modular Connected Gallery System

A flexible gallery system where nodes (text or images) are connected by animated lines. Fully responsive and configurable.

--- 

## Quick Start

1. Open `inicio.html` or `albumes.html` in a browser
2. Edit the `window.galleryConfig` section in the HTML file
3. Refresh to see changes

---

## Configuration Reference

### Basic Structure

```javascript
window.galleryConfig = {
  nodes: [...],        // Array of node definitions
  connections: null,   // null = auto, or array of explicit connections
  layout: null        // null = auto, or array of explicit positions
};
```

---

## 1. NODES

Define each node with `type`, content/source, and a unique `id`.

### Text Node
```javascript
{ type: 'text', content: 'Your text here', id: 'node-0' }
```

### Image Node
```javascript
{ type: 'image', src: 'https://example.com/image.jpg', alt: 'Image description', id: 'node-1' }
```

### Complete Example
```javascript
nodes: [
  { type: 'text',   content: ':carlos 2005',           id: 'node-0' },
  { type: 'image',  src: 'http://example.com/img1.jpg', alt: 'carlos 2005',   id: 'node-1' },
  { type: 'image',  src: 'http://example.com/img2.jpg', alt: 'Naturaleza 2013', id: 'node-2' },
  { type: 'text',   content: 'Naturaleza 2013',        id: 'node-3' }
]
```

---

## 2. CONNECTIONS

Define how nodes are connected. Two modes:

### Mode A: Automatic (Recommended)
```javascript
connections: null
```
Automatically connects:
- Text ↔ Image pairs
- Image → Image sequentially

### Mode B: Explicit
```javascript
connections: [
  { from: 'node-0', to: 'node-1' },
  { from: 'node-1', to: 'node-2' },
  { from: 'node-2', to: 'node-3' }
]
```
Connect any node to any other node by referencing their `id`.

### Connecting External Elements

You can also connect elements outside the gallery (like navigation links) by using their HTML `id`:

```javascript
// First, add an id to the external element in HTML:
// <a href="inicio.html" class="nav-link" id="nav-inicio">Inicio</a>

connections: [
  { from: 'nav-inicio', to: 'node-0', fromAnchor: 'right', toAnchor: 'left' }
]
```

The system will first look for the ID within the gallery nodes, then fall back to `document.getElementById()`.

### Connection Anchor Points

Control where lines start and end on each node.

**Available Anchors:**
| Anchor | Position |
|--------|----------|
| `right` | Right edge middle (default) |
| `left` | Left edge middle (default) |
| `top` | Top edge middle |
| `bottom` | Bottom edge middle |
| `top-left` | Top-left corner |
| `top-right` | Top-right corner |
| `bottom-left` | Bottom-left corner |
| `bottom-right` | Bottom-right corner |

**Usage in Connections:**
```javascript
connections: [
  { 
    from: 'n0', 
    to: 'n1',
    fromAnchor: 'bottom',  // Line starts from bottom of 'n0'
    toAnchor: 'top'       // Line ends at top of 'n1'
  }
]
```

**Usage in Nodes (default for all connections from this node):**
```javascript
nodes: [
  { type: 'text', content: 'Bio', id: 'n1', lineAnchor: 'right' }
]
```

**Priority:** `connection anchor` > `node lineAnchor` > `default`

**Example: Hub layout with lines from center top:**
```javascript
nodes: [
  { type: 'mixed', image: {...}, text: 'Carlos', id: 'n0' },
  { type: 'text', content: 'Bio', id: 'n1' },
  { type: 'text', content: 'Proyectos', id: 'n2' },
  { type: 'text', content: 'Discos', id: 'n3' },
  { type: 'text', content: 'Arte', id: 'n4' }
],
connections: [
  { from: 'n0', to: 'n1', fromAnchor: 'bottom', toAnchor: 'top' },
  { from: 'n0', to: 'n2', fromAnchor: 'bottom', toAnchor: 'top' },
  { from: 'n0', to: 'n3', fromAnchor: 'bottom', toAnchor: 'top' },
  { from: 'n0', to: 'n4', fromAnchor: 'bottom', toAnchor: 'top' }
]
```

---

## 3. LAYOUT

Define grid positions for nodes. Two modes:

### Mode A: Automatic (Recommended)
```javascript
layout: null
```
Automatically positions nodes in a staggered grid pattern.

### Mode B: Explicit
```javascript
layout: [
  { row: 1, col: 1, alignSelf: 'flex-start' },  // Top-left
  { row: 1, col: 2, alignSelf: 'center' },       // Top-center
  { row: 1, col: 3, alignSelf: 'flex-end' },       // Top-right
  { row: 2, col: 2, alignSelf: 'center' }          // Bottom-center
]
```

| Property | Values |
|----------|--------|
| `row` | 1, 2, 3... |
| `col` | 1, 2, 3... |
| `alignSelf` | `'flex-start'`, `'center'`, `'flex-end'`, `'stretch'` |

### Tablet layout (768–1199px)

`layout` is the desktop (3-column) composition. When the grid drops to 2 columns on tablets, `script.js`
uses `layoutTablet` if the page provides one:

```javascript
layoutTablet: [
  { row: 1, col: 1, alignSelf: 'center' },
  { row: 1, col: 2, alignSelf: 'center' },
  { row: 2, col: 1, colSpan: 2, alignSelf: 'center' }
]
```

It accepts the same properties as `layout` (`row`, `col`, `colSpan`, `alignSelf`). Without `layoutTablet`,
an explicit layout is kept only if its columns fit in 2 (or use `colSpan >= 2` for full width); otherwise
the automatic 2-column layout is used. Mobile (<768px) always stacks in one column.

---

## Complete Example

```javascript
window.galleryConfig = {
  nodes: [
    { type: 'text',   content: ':carlos 2005',                    id: 'n0' },
    { type: 'image',  src: 'http://example.com/photo1.jpg',       alt: 'Carlos 2005', id: 'n1' },
    { type: 'text',   content: 'Naturaleza 2013',                 id: 'n2' },
    { type: 'image',  src: 'http://example.com/photo2.jpg',       alt: 'Nature 2013',  id: 'n3' }
  ],
  connections: [
    { from: 'n0', to: 'n1' },
    { from: 'n1', to: 'n2' },
    { from: 'n2', to: 'n3' }
  ],
  layout: [
    { row: 1, col: 1, alignSelf: 'flex-start' },
    { row: 1, col: 2, alignSelf: 'flex-start' },
    { row: 2, col: 1, alignSelf: 'flex-end' },
    { row: 2, col: 2, alignSelf: 'flex-end' }
  ]
};
```

---

## Node Properties Reference

| Property | Required | Description |
|----------|----------|-------------|
| `type` | Yes | `'text'`, `'image'`, `'mixed'`, `'embed'` or `'feature'` |
| `id` | Yes | Unique identifier (used for connections) |
| `content` | For text | The text to display |
| `link` | No | Makes a text or image node a link |
| `large` | No (text) | Renders a larger text/link node |
| `text` | No (feature) | Intro paragraph (string or array of paragraphs) |
| `images` | No (feature) | `[{ src, alt, width, height }]` images shown in a row (static, not clickable) |
| `links` | No (feature) | `[{ href, label }]` row of boxed links (Bandcamp, official site...) |
| `featureClass` | No (feature) | Extra CSS classes, e.g. `is-article` for long left-aligned texts |
| `colSpan` | No (layout) | Number of grid columns the node spans |
| `src` | For images | Image URL |
| `alt` | For images | Image alt text |
| `image` | No (text nodes) | Image shown above the label, e.g. the portrait on `inicio.html` |
| `imageSmall` | No | Smaller copy for phones; adds a `<picture>` source for ≤767 px |
| `imageAlt` | No | Alt text for `image` |
| `imageWidth` / `imageHeight` | Recommended | Pixel size, reserves space so the layout does not jump |
| `imageSizes` | No | `sizes` attribute for the desktop srcset (default `380px`) |
| `imageCompact` | No | Shrinks the text-node portrait to ~85% of the node width (55% on phones) |
| `imageFull` | No | Larger copy of `image` opened in the lightbox when the portrait is clicked (with the © Matilde Campodónico credit) |
| `note` | No (videos) | Small clarification shown under a video player |
| `filmCredits` | No | `'Label: value'` lines shown in a ?Cr?ditos de la pel?cula? section after the videos |

---

## Tips

1. **Start Simple**: Use `connections: null` and `layout: null` for automatic behavior
2. **ID Naming**: Use simple IDs like `n0`, `n1`, `n2` or `node-0`, `node-1`
3. **Images**: Use absolute URLs (start with `http://` or `https://`)
4. **Testing**: Make small changes and refresh to see results

---

## File Structure

```
DEV/Carlos Casacuberta/
├── inicio.html      # Home (connected gallery)
├── albumes.html     # Discos (connected gallery)
├── peyote.html      # Peyote Asesino (feature node + website link)
├── artes-visuales.html # Música para artes visuales (feature nodes)
├── produccion-de-discos.html # Producción de Discos (feature nodes, covers + Spotify links)
├── contacto.html    # Contacto + Management
├── album.html       # Album detail page (album.html?id=<key>)
├── bio.html         # Bio + CV
├── proyectos.html   # Proyectos
├── images/produccion/ # Covers for the produced albums
├── script.js        # Gallery logic (window.CarlosGallery)
├── bio.js           # Bio connectors (window.CarlosBio)
├── album.js         # Album page renderer (window.CarlosAlbum)
├── lightbox.js      # Photo lightbox shared by album galleries and the home portrait (window.CarlosLightbox)
├── player.js        # Persistent APlayer (window.CarlosPlayer)
├── router.js        # SPA navigation that keeps the player alive
├── audio-config.js  # CARLOS_AUDIO_BASE (public base URL for the MP3s)
├── albums-data.js   # Album metadata + tracks
├── vendor/aplayer/  # APlayer v1.10.1 (MIT)
├── styles.css       # Styling
├── .nojekyll        # Lets GitHub Pages serve files whose names start with "_"
└── tools/           # Image build script
```

The converted MP3s are generated into `audio-export/` (one level up, outside this repo) and uploaded to the
audio host; they are not committed to the site. Upload its contents so the base URL in `audio-config.js`
resolves to `.../audio/<album>/<track>.mp3`.

---

## Responsive Behavior

| Screen Size | Columns |
|-------------|---------|
| Large (1200px+) | 3 columns |
| Medium (768-1199px) | 2 columns |
| Small (<768px) | 1 column |

---

*Last updated: December 2026*

## Album pages (album.html)

Each album page is built from two places:

| What | Where |
|---|---|
| Title, year, cover, tracks (audio playlist), videos, photos, press | `albums-data.js` (one independent block per album) |

Albums reached from somewhere other than the Discos page can set `parent: 'inicio'`; the hero connector
then starts at the Inicio button and the Discos nav link is hidden on that page.
| Track list, credits and any long text | `albums/<key>.txt`, e.g. `albums/carlos.txt` |

The page for an album is `album.html?id=<key>`. Keys today: `interbalnearia`, `naturaleza`, `carlos`, `campo-de-espigas` (film music, linked from the
"Música para películas" node on the home page).

### Editing the text file

Open `albums/<key>.txt`, paste your text as-is (no quotes, no escaping), save it as **UTF-8**.
It appears in the album's credits section. The structure is detected automatically:

| In the text file | Result on the page |
|---|---|
| A blank line | New paragraph |
| A line break inside a paragraph | Kept as a line break |
| `Lista de temas:` alone on a line (or `# Lista de temas`) | Shown as the **Escuchar** heading |
| Lines starting `1.`, `2.`, ... | Numbered list; when the album has audio these are links that play each track |
| `Batería: Pepe Canedo` | Label in bold |
| A title line followed only by `Label: value` lines (e.g. `Donde nunca voy` then its musician lines) | Collapsible box, closed by default |
| Anything else (`Producido por ...`) | Plain text |

Notes:
- Use one blank line between blocks. A heading directly above a block of lines applies to that block.
- A line like `excepto` or `Errantes: ...` inside a block stays in that block.
- If a file is missing, the section shows "Texto no disponible." and the rest of the page still works. If the file is empty, the section is not shown.
- HTML is never interpreted: `<b>` in the file is displayed literally.
- GitHub Pages may take a few minutes to show an edited file.
- Optional in `albums-data.js`: `textFile: 'other/path.txt'` to use a different file, `textFile: false` to hide the section, or a short `text: ['paragraph']` array to show a short intro beside the cover.

### Audio and the persistent player

- `audio-config.js` sets `window.CARLOS_AUDIO_BASE` — the public base URL for the MP3s (with a trailing slash).
- Each album in `albums-data.js` lists `tracks: [{ name, file }]`, where `file` is relative to that base
  (e.g. `interbalnearia/01-cerca-de-nada.mp3`). `artist` for APlayer is the album title.
- The album page has no separate Bandcamp/Spotify section: the track list from `albums/<key>.txt`
  (heading `Lista de temas`) is shown as **Escuchar**, and each track is a link that plays it in the persistent
  APlayer. A small sound icon appears beside the currently playing track and hides when paused.
- Albums without audio (currently `campo-de-espigas`) have no `tracks` and no track list. Campo de espigas
  shows a small Bandcamp player (`bandcampEmbed: { trackId }`), styled like the Artes Visuales feature embeds,
  placed after the text and before the videos.
- APlayer, Bandcamp embeds and YouTube videos are mutually exclusive: starting one stops the others.
- `player.js` creates one APlayer immediately before the footer. It is sticky to the bottom and is never
  destroyed during navigation, so playback continues while moving between album pages (and the rest of the site).
  When entering another album while music is playing, the current track is kept at the top of the playlist and
  the new album's tracks are appended. Playback is not automatic.
- The playlist is collapsed by default; expand it with the list button in the player bar.
- The player shows the current track's album cover; APlayer is vendored in `vendor/aplayer/` (v1.10.1, MIT).
- `router.js` swaps only `#page-content` (header + main) and updates history; the footer and the persistent
  player stay in place. Every page still works as a normal direct URL. `galleryConfig` is extracted from the
  fetched page and passed to `CarlosGallery.init()`; album pages call `CarlosAlbum.render(id)`.

### Adding an album

1. Copy an album block in `albums-data.js` and give it a new key.
2. Create `albums/<newkey>.txt`.
3. Link to `album.html?id=<newkey>` from `albumes.html`.
4. To add audio: convert the WAVs to MP3 (192 kbps, ID3 tags) and add the files under `audio/<key>/` (or your
   configured `CARLOS_AUDIO_BASE`), then add the `tracks` array to the album block. Without audio, simply omit `tracks`.

### Photos and the lightbox

Photos live in `images/gallery/<key>/` and are listed in the album's `gallery` array, in display order:

```js
gallery: [
  { src: './images/gallery/carlos/centro-800.jpg',
    full: './images/gallery/carlos/centro-2400.jpg',
    width: 800, height: 432,
    alt: 'Paisaje de desierto al atardecer...' },
]
```

| Field | Meaning |
|---|---|
| `src` | Image shown in the gallery grid (`-800.jpg`) |
| `full` | Large image opened in the lightbox (`-2400.jpg`). Leave it out if the original is small; `src` is then used |
| `width`, `height` | Pixel size of the grid image. They keep the layout from jumping while photos load |
| `alt` | Describes the photo (screen readers only; no visible caption is shown) |

Clicking a photo opens it in a modal window built with the native `<dialog>` element (no library):
- arrows on both sides, plus `←` / `→` keys, cycle through the album (it wraps around);
- `Home` / `End` jump to the first / last photo;
- `Esc`, the `×` button or a click on the dark backdrop closes it, returning focus to the photo you clicked;
- on touch screens you can swipe left/right;
- only the grid images load with the page; the large ones load when the lightbox opens (one ahead/behind preloaded).

The lightbox code lives in `lightbox.js` (`window.CarlosLightbox.create(photos, { credit })`). The footer under
the image shows the credit `© Matilde Campodónico` (option overrides the default name) and, in multi-photo
galleries, the current/total counter (`1 / 3`). The home portrait uses the same lightbox with a single photo
(`imageFull` in the node config): no arrows or counter, only the credit.
Photos have no visible captions or subtitles anywhere on the site; `alt` text is kept for accessibility.
Only the album gallery photos and the home portrait expand on click. Every other image is static (no link,
pointer cursor or hover effect).

### Rebuilding the images

`tools/optimize-images.py` builds every image from the originals. Edit the `COVERS` / `GALLERY` lists at the top
(source file, output name, alt text, optional crop), then:

```
pip install pillow pillow-heif
python tools/optimize-images.py
```

It writes:

| Output | Size |
|---|---|
| `images/<cover>.jpg` | 1200 px on the long side, quality 82 |
| `images/gallery/<key>/<slug>-800.jpg` | gallery grid, 800 px, quality 78 |
| `images/gallery/<key>/<slug>-2400.jpg` | lightbox, 2400 px, quality ≤78 (never upscaled) |

Photos whose source is 800 px or smaller get a single `<slug>.jpg`. CMYK TIFFs are converted to RGB, Adobe RGB
JPEG/HEIC to sRGB, greyscale is kept. Files no longer listed are deleted from `images/gallery/`.
Originals are read from `../temporary/fotos/<Album>/` (and `../temporary/fotos/logos/` for covers); they are not
part of the repository.

### Press clips

Each album's `press` array lists its reviews and interviews, newest first:

```js
press: [
  { title: 'El borde mínimo de la canción',
    author: 'Gabriel Peveroni',
    outlet: 'Ocio / Caras y Caretas',
    date: '15 de julio de 2005',
    url: './prensa/carlos/critica-peveroni-2005.jpg' },
]
```

| Field | Meaning |
|---|---|
| `title` | Headline of the article, as printed |
| `author` | Byline. Leave it out when the piece is credited to the publication |
| `outlet` | Newspaper / magazine / site |
| `date` | Publication date as text (`'2005'` is fine when only the year is known) |
| `url` | The clip itself, stored in `prensa/<key>/`; opens in a new tab |

`outlet`, `author` and `date` are optional and shown under the headline separated by `·`. A missing `outlet` and
`author` (as in one unidentified Naturaleza clipping) shows only the headline. Unknown dates are simply omitted.
Originals of the clips are kept outside the repository in `DEV/temporary/prensa-originales/`.

## Ink grain on the 2px lines and outlines

The connector lines and the 2px white outlines are painted with a subtle paper-grain texture, so the ink looks
like it sits on cotton paper. It is a paint texture, not a filter: the stroke widths and border widths never change.

- `grain.js` injects a hidden `<svg>` with a `<pattern id="ink-grain">` and adds the `ink-grain` class to `<html>`.
  Every textured rule is gated on that class, so if the script ever fails the site renders with plain white ink.
- Lines use `stroke: url(#ink-grain)`; outlines use `border-image` with `images/ink-grain.png`; the bio spine and its
  connectors use the same tile as a background.
- `images/ink-grain.png` and `images/ink-grain-dim.png` (hover) are generated by `tools/optimize-images.py`
  (`build_grain()`). The "holes" in the ink are painted in the page background colour (`--bg-primary`, #086592),
  so the grain reads as the paper showing through; they are isolated single pixels so a 2px line stays continuous.
  Intensity is set by the `GRAIN_*` constants at the top of that file (`GRAIN_HOLE_RATIO` = share of holes,
  `GRAIN_LUMA_MIN` = how light the ink gets). Outlines use `border-image ... round` so long rules have no seams.
  Elements with only some borders (section rules, press rows, footer top) set their own `border-image-width`
  (e.g. `2px 0 0 0`); otherwise `border-image` also paints the sides with no border and the text looks like it
  touches the frame. Bio nodes are opaque and sit above the connector overlay for the same reason.
- `prefers-contrast: more` and print turn the grain off and restore solid white ink.

All content pages load the shared script set at the bottom (including `grain.js`, APlayer, `player.js` and
`router.js`). `index.html` is only a redirect to `inicio.html` (GitHub Pages serves it at the site root), so there
is a single home page to maintain.