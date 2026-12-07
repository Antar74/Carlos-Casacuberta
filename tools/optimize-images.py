"""
Builds the web images used by the album pages.

    python tools/optimize-images.py            # write the images
    python tools/optimize-images.py --json     # write the images and print a manifest

Input :  ../temporary/fotos/<Album>/...  (originals: JPG, TIFF and HEIC)
Output:  images/<cover>.jpg                       covers, 1200 px on the long side
         images/gallery/<album>/<slug>-800.jpg    gallery grid (800 px)
         images/gallery/<album>/<slug>-2400.jpg   lightbox (2400 px, never upscaled)
         photos whose original is 800 px or smaller get a single <slug>.jpg

Colour: CMYK TIFFs -> RGB, Adobe RGB JPEG/HEIC -> sRGB, 8-bit greyscale kept.
Requires: Pillow, and pillow-heif for .heic  (pip install pillow pillow-heif)

Edit COVERS / GALLERY when adding photos, then run it again.
If a filename has accents, the exact spelling does not matter (matched ignoring accents).
"""

import argparse
import json
import math
import os
import random
import sys
import unicodedata

from PIL import Image, ImageCms, ImageOps

try:
    import pillow_heif

    pillow_heif.register_heif_opener()
except ImportError:
    pass  # no HEIC support; other formats still work

Image.MAX_IMAGE_PIXELS = None

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
SOURCE_DIR = os.path.join(SITE, "..", "temporary", "fotos")
IMAGES = os.path.join(SITE, "images")
GALLERY_OUT = os.path.join(IMAGES, "gallery")

COVER_EDGE = 1200
COVER_QUALITY = 82
GRID_EDGE = 800
GRID_QUALITY = 78
GRID_MAX_BYTES = 120 * 1024
FULL_EDGE = 2400
FULL_QUALITY = 78
FULL_MAX_BYTES = 600 * 1024

# Ink grain tile (see styles.css / grain.js). The "holes" in the ink are the page
# background colour, so the grain reads as paper showing through the ink.
GRAIN_TILE = 256
GRAIN_LUMA_MIN = 0.94
GRAIN_CONTRAST = 1.30
GRAIN_HOLE_RATIO = 0.04  # share of the tile that is background-coloured
GRAIN_PAPER = (8, 101, 146)  # --bg-primary #086592
GRAIN_SEED = 17
GRAIN_DARKEN = 0.90  # the -dim tile, for hover states

# (source file, output name, crop: None or (left, top, right, bottom) in source pixels)
COVERS = [
    ("logos", "carlos-interbalnearia.png", "carlos-interbalnearia", None),
    ("logos", "carlos-naturaleza.png", "carlos-naturaleza", None),
    ("logos", "carlos-carlos.png", "carlos-carlos", None),
    ("logos", "carlos-retrato.png", "carlos-retrato", None),
    ("logos", "campo-de-espigas.jpg", "campo-de-espigas", None),
]

# Loose artworks used outside the album pages: source in ../temporary, output in images/.
# (source file, output base name, widths in px, quality)
ARTWORK = [
    ("carlos-ascii.png", "carlos-ascii", (500, 800), 88),
]

# album folder -> [(source file, slug, alt text, crop)]
GALLERY = {
    "interbalnearia": [
        (
            "_a carlos008.jpg",
            "entrada-autopista",
            "La autopista iluminada entre árboles, detalle panorámico",
            (0, 3150, 5520, 5550),
        ),
        (
            "_a insta nuevas 2.jpg",
            "luna-farolas",
            "Luna llena entre faroles de alumbrado público",
            None,
        ),
        (
            "mvd1.heic",
            "luna-rocas",
            "Luna anaranjada sobre rocas y pasto",
            None,
        ),
    ],
    "naturaleza": [
        (
            "japon otra mas.jpg",
            "acuario-celular",
            "Persona con sombrero fotografiando con un celular frente a un acuario de peces",
            None,
        ),
        (
            "ventanas crudas.JPG",
            "ventanas",
            "Fachada blanca con filas de ventanas pequeñas y árboles abajo",
            None,
        ),
        (
            "1.jpg",
            "textura-1",
            "Textura de fibras en tonos cobre y verde azulado",
            None,
        ),
        (
            "2.jpg",
            "textura-2",
            "Textura de fibras en rojo, verde y cobre",
            None,
        ),
    ],
    "carlos": [
        (
            "centro2.tif",
            "centro",
            "Paisaje de desierto al atardecer con la mitad de un rostro en primer plano",
            None,
        ),
        (
            "columpios.tif",
            "columpios",
            "Persona de pie en un campo con niebla junto a unos columpios",
            None,
        ),
        (
            "bañera.tif",
            "banera",
            "Cabeza asomando de una bañera con espuma, en blanco y negro",
            None,
        ),
        (
            "cerillito.tif",
            "cerillito",
            "Reposera junto a una piscina con una cabeza asomando en el agua, en blanco y negro",
            None,
        ),
        (
            "ojito_largo.tif",
            "ojito",
            "Primer plano de un ojo sobre fondo negro",
            None,
        ),
        (
            "lentejin.tif",
            "lentejin",
            "Primer plano de una nariz y una boca, en blanco y negro",
            None,
        ),
        (
            "foquitos.tif",
            "foquitos",
            "Guirnalda de lamparitas encendidas contra un cielo con nubes",
            None,
        ),
        (
            "transparencia.tif",
            "transparencia",
            "Lamparita con filamento rojo sobre un cable, contra un cielo celeste",
            None,
        ),
        (
            "tapa_contra.tif",
            "paisaje-anteojos",
            "Paisaje verde difuminado con parte de unos anteojos a la derecha",
            None,
        ),
        (
            "contra_exterior_bra.tif",
            "paisaje-verde",
            "Paisaje verde y blanco difuminado",
            (6, 0, 1831, 1488),
        ),
    ],
}

SRGB = ImageCms.createProfile("sRGB")


def log(*args):
    print(*args, file=sys.stderr)


def fold(name):
    """Compare file names ignoring accents, case and Unicode normalisation form."""
    name = unicodedata.normalize("NFKD", name)
    name = "".join(c for c in name if not unicodedata.combining(c))
    return name.casefold()


def find_source(folder, name):
    path = os.path.join(folder, name)
    if os.path.exists(path):
        return path
    wanted = fold(name)
    for candidate in os.listdir(folder):
        if fold(candidate) == wanted:
            return os.path.join(folder, candidate)
    raise FileNotFoundError(f"{name} not found in {folder}")


def to_srgb(im):
    """CMYK -> RGB, Adobe RGB -> sRGB, greyscale kept as greyscale."""
    if im.mode == "CMYK":
        return im.convert("RGB")
    if im.mode == "L":
        return im
    if im.mode in ("RGBA", "P", "LA"):
        im = im.convert("RGB")
    icc = im.info.get("icc_profile")
    if not icc:
        return im if im.mode == "RGB" else im.convert("RGB")
    try:
        import io

        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        return ImageCms.profileToProfile(
            im, src, SRGB, renderingIntent=0, outputMode="RGB"
        )
    except Exception as exc:  # noqa: BLE001 - fall back to untagged pixels
        log(f"    (colour profile skipped: {exc})")
        return im if im.mode == "RGB" else im.convert("RGB")


def load(path, crop=None):
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    if crop:
        im = im.crop(crop)
    return to_srgb(im)


def fit(im, edge):
    """Downscale so the long side is at most `edge`. Never upscales."""
    w, h = im.size
    if max(w, h) <= edge:
        return im
    scale = edge / max(w, h)
    return im.resize(
        (max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS
    )


def save(im, path, quality):
    kwargs = dict(quality=quality, optimize=True, progressive=True)
    if im.mode == "RGB":
        kwargs["subsampling"] = 2  # 4:2:0
    im.save(path, "JPEG", **kwargs)
    return os.path.getsize(path)


def save_within(im, path, quality, max_bytes):
    """Saves at `quality`, stepping quality down (never below 64) to stay under max_bytes."""
    size = save(im, path, quality)
    q = quality
    while size > max_bytes and q > 64:
        q -= 4
        size = save(im, path, q)
    return size


def build_covers():
    made = []
    for folder, name, out_name, crop in COVERS:
        try:
            src = find_source(os.path.join(SOURCE_DIR, folder), name)
        except (FileNotFoundError, OSError):
            src = os.path.join(
                IMAGES, name
            )  # original not available: use the copy in images/
        if not os.path.exists(src):
            # The optimized cover is already committed; nothing to rebuild.
            log(
                f"  cover {out_name}.jpg  (source not found, keeping the existing file)"
            )
            continue
        im = load(src, crop).convert("RGB")  # covers never need transparency
        im = fit(im, COVER_EDGE)
        out = os.path.join(IMAGES, out_name + ".jpg")
        size = save(im, out, COVER_QUALITY)
        made.append(
            {
                "file": out_name + ".jpg",
                "width": im.width,
                "height": im.height,
                "bytes": size,
            }
        )
        log(f"  cover {out_name}.jpg  {im.width}x{im.height}  {size / 1024:.0f} KB")
    return made


def _tileable_noise(size, cells, rng):
    """Smooth value noise on a `cells` grid, wrapping at the tile edges."""
    lattice = [[rng.random() for _ in range(cells)] for _ in range(cells)]

    def value(x, y):
        gx, gy = x / size * cells, y / size * cells
        x0, y0 = int(gx) % cells, int(gy) % cells
        x1, y1 = (x0 + 1) % cells, (y0 + 1) % cells
        tx, ty = gx - int(gx), gy - int(gy)
        tx = tx * tx * (3 - 2 * tx)  # smoothstep
        ty = ty * ty * (3 - 2 * ty)
        top = lattice[y0][x0] * (1 - tx) + lattice[y0][x1] * tx
        bottom = lattice[y1][x0] * (1 - tx) + lattice[y1][x1] * tx
        return top * (1 - ty) + bottom * ty

    return [[value(x, y) for x in range(size)] for y in range(size)]


def build_grain():
    """Tileable ink texture: near-white ink with holes in the page background colour."""
    size = GRAIN_TILE
    rng = random.Random(GRAIN_SEED)
    octaves = [(8, 0.20), (16, 0.22), (32, 0.22), (64, 0.18), (128, 0.18)]
    acc = [[0.0] * size for _ in range(size)]
    for cells, weight in octaves:
        layer = _tileable_noise(size, cells, rng)
        for y in range(size):
            row, src = acc[y], layer[y]
            for x in range(size):
                row[x] += src[x] * weight

    lo, hi = min(map(min, acc)), max(map(max, acc))
    span = (hi - lo) or 1.0
    mean = sum(map(sum, acc)) / (size * size)

    def shaped(x, y):
        n = (acc[y][x] - lo) / span
        # gentle contrast around the mean so the tile reads as paper, not clouds
        return max(0.0, min(1.0, mean + (n - mean) * GRAIN_CONTRAST))

    # Isolated single-pixel holes in the page colour, so the ink looks eaten by the
    # paper. Isolated (not clustered) keeps a 2px line continuous instead of dashed.
    holes = {
        (x, y)
        for y in range(size)
        for x in range(size)
        if rng.random() < GRAIN_HOLE_RATIO
    }

    def pixel(x, y, darken=1.0):
        if (x, y) in holes:
            return GRAIN_PAPER
        n = shaped(x, y)
        luma = GRAIN_LUMA_MIN + (1.0 - GRAIN_LUMA_MIN) * n
        v = max(0, min(255, round(255 * luma * darken)))
        return (v, v, v)

    normal = Image.new("RGB", (size, size))
    dim = Image.new("RGB", (size, size))
    normal.putdata([pixel(x, y) for y in range(size) for x in range(size)])
    dim.putdata([pixel(x, y, GRAIN_DARKEN) for y in range(size) for x in range(size)])

    made = []
    for name, im in (("ink-grain.png", normal), ("ink-grain-dim.png", dim)):
        out = os.path.join(IMAGES, name)
        im.save(out, "PNG", optimize=True)
        size_bytes = os.path.getsize(out)
        made.append({"file": name, "width": size, "height": size, "bytes": size_bytes})
        log(f"  grain {name}  {size}x{size}  {size_bytes / 1024:.0f} KB")
    return made


def build_artwork():
    made = []
    for name, base, widths, quality in ARTWORK:
        try:
            src = find_source(os.path.join(SITE, "..", "temporary"), name)
        except (FileNotFoundError, OSError):
            log(f"  artwork {base}  (source not found, skipped)")
            continue
        im = load(src)  # drops unused alpha, converts to sRGB/RGB
        for w in widths:
            variant = (
                fit(im, w)
                if im.width <= w
                else im.resize(
                    (w, max(1, round(im.height * w / im.width))), Image.LANCZOS
                )
            )
            out = os.path.join(IMAGES, f"{base}-{w}.jpg")
            size = save(variant, out, quality)
            made.append(
                {
                    "file": f"{base}-{w}.jpg",
                    "width": variant.width,
                    "height": variant.height,
                    "bytes": size,
                }
            )
            log(
                f"  artwork {base}-{w}.jpg  {variant.width}x{variant.height}  {size / 1024:.0f} KB"
            )
    return made


def build_gallery():
    manifest = {}
    produced = set()
    for album, items in GALLERY.items():
        folder = os.path.join(SOURCE_DIR, album)
        dest = os.path.join(GALLERY_OUT, album)
        os.makedirs(dest, exist_ok=True)
        manifest[album] = []
        for name, slug, alt, crop in items:
            src = find_source(folder, name)
            im = load(src, crop)
            rel = f"./images/gallery/{album}/"

            if max(im.size) <= GRID_EDGE:
                out = os.path.join(dest, slug + ".jpg")
                size = save_within(im, out, GRID_QUALITY, GRID_MAX_BYTES)
                entry = {
                    "src": rel + slug + ".jpg",
                    "width": im.width,
                    "height": im.height,
                    "alt": alt,
                    "bytes": size,
                }
                produced.add(f"{album}/{slug}.jpg")
                log(
                    f"  {album}/{slug}.jpg  {im.width}x{im.height}  {size / 1024:.0f} KB"
                )
            else:
                grid = fit(im, GRID_EDGE)
                full = fit(im, FULL_EDGE)
                g_path = os.path.join(dest, f"{slug}-800.jpg")
                f_path = os.path.join(dest, f"{slug}-2400.jpg")
                g_size = save_within(grid, g_path, GRID_QUALITY, GRID_MAX_BYTES)
                f_size = save_within(full, f_path, FULL_QUALITY, FULL_MAX_BYTES)
                entry = {
                    "src": f"{rel}{slug}-800.jpg",
                    "full": f"{rel}{slug}-2400.jpg",
                    "width": grid.width,
                    "height": grid.height,
                    "alt": alt,
                    "bytes": g_size,
                    "fullBytes": f_size,
                }
                produced.add(f"{album}/{slug}-800.jpg")
                produced.add(f"{album}/{slug}-2400.jpg")
                log(
                    f"  {album}/{slug}  grid {grid.width}x{grid.height} {g_size / 1024:.0f} KB"
                    f"  full {full.width}x{full.height} {f_size / 1024:.0f} KB"
                )
            manifest[album].append(entry)
    return manifest, produced


def prune(keep):
    """Removes generated files that the current plan no longer produces."""
    removed = 0
    for root, _, files in os.walk(GALLERY_OUT):
        for f in files:
            if not f.lower().endswith(".jpg"):
                continue
            rel = os.path.relpath(os.path.join(root, f), GALLERY_OUT).replace("\\", "/")
            if rel not in keep:
                os.remove(os.path.join(root, f))
                removed += 1
                log(f"  removed stale {rel}")
    return removed


def main():
    if not os.path.isdir(SOURCE_DIR):
        sys.exit(f"Source folder not found: {SOURCE_DIR}")

    log("Covers:")
    covers = build_covers()
    log("Artwork:")
    artwork = build_artwork()
    log("Grain:")
    grain = build_grain()
    log("Gallery:")
    gallery, produced = build_gallery()
    log("Cleanup:")
    removed = prune(produced)

    grid_bytes = sum(e["bytes"] for items in gallery.values() for e in items)
    full_bytes = sum(e.get("fullBytes", 0) for items in gallery.values() for e in items)
    count = sum(len(items) for items in gallery.values())
    log(
        f"\n{count} gallery photos: {grid_bytes / 1e6:.2f} MB of grid images, "
        f"{full_bytes / 1e6:.2f} MB of full-size (loaded on demand), {removed} stale files removed"
    )

    if as_json or manifest_path:
        payload = json.dumps(
            {"covers": covers, "artwork": artwork, "grain": grain, "gallery": gallery},
            ensure_ascii=False,
            indent=2,
        )
        if as_json:
            print(payload)
        if manifest_path:
            with open(manifest_path, "w", encoding="utf-8") as fh:
                fh.write(payload + "\n")
            log(f"manifest written to {manifest_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--json",
        action="store_true",
        help="also print a JSON manifest (dimensions, sizes, alt text)",
    )
    parser.add_argument(
        "--manifest", metavar="PATH", help="write the JSON manifest to PATH as UTF-8"
    )
    args = parser.parse_args()
    as_json = args.json
    manifest_path = args.manifest
    main()
