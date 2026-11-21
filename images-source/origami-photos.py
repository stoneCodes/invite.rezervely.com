# Photos du modèle Origami « Le papier sculpté » (livrées par Glad le 21 nov. 2026, originaux dans images-source/origami/).
# - teinte ramenée vers l'ivoire du modèle (les photos sortent pêche / jaune) ;
# - fond vert détouré (médaillon, accordéons, blocs du save the date) ;
# - relief plié / à plat : version paysage (ordinateur) + version portrait tournée d'un quart de tour (téléphone) ;
# - papier : rendu raccordable (sans couture) pour le fond des feuilles.
# Lancer : py -3.12 images-source/origami-photos.py  →  public/img/origami-*.webp
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

SRC = Path(__file__).parent / "origami"
OUT = Path(__file__).parent.parent / "public" / "img"
IVORY = np.array([246, 239, 226], float)  # ton moyen visé pour le papier


def arr(im):
    return np.asarray(im, float)


def save(a, name, q=84, size=None):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if size:
        im.thumbnail(size, Image.LANCZOS)
    im.save(OUT / f"origami-{name}.webp", "WEBP", quality=q, method=6)
    print(name, im.size)


def ivory(rgb, mask=None, desat=0.6, target=IVORY):
    """Désature en partie puis aligne la moyenne sur l'ivoire visé (gain par canal, contrastes gardés)."""
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    rgb = rgb * (1 - desat) + lum[..., None] * desat
    m = rgb[mask].mean(0) if mask is not None else rgb.reshape(-1, 3).mean(0)
    return rgb * (target / m)


def key(rgb):
    """Alpha d'après la dominance du vert ; le vert débordant sur les bords est retiré."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    d = g - np.maximum(r, b)
    a = 1 - np.clip((d - 18) / 50, 0, 1)
    a = arr(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))) / 255
    spill = g > np.maximum(r, b)
    rgb = rgb.copy()
    rgb[..., 1] = np.where(spill, np.maximum(r, b), g)
    return rgb, a


def crop_alpha(rgb, a, pad=6):
    ys, xs = np.where(a > 0.05)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad, max(0, xs.min() - pad), xs.max() + pad
    return rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]


def rgba(rgb, a):
    return np.dstack([np.clip(rgb, 0, 255), a * 255])


def load(n):
    return arr(Image.open(SRC / f"{n}.webp").convert("RGB"))


# Relief plié / à plat : même correction de teinte pour que le passage de l'un à l'autre ne change pas la couleur.
plie, plat = load("relief-plie"), load("relief-plat")
plie, plat = ivory(plie, target=IVORY * [0.985, 0.98, 0.975]), ivory(plat)
for n, a in (("relief-plie", plie), ("relief-plat", plat)):
    save(a, n, 80)
    # Portrait : quart de tour horaire puis miroir, la lumière reste en haut à gauche.
    save(np.ascontiguousarray(np.flip(np.rot90(a, -1), 1)), n + "-v", 80)

# Papier des feuilles : raccordable (moitiés croisées, fondu sur les bords).
p = ivory(load("papier"), target=IVORY * 1.004)[100:-100, 100:-100]
h, w = p.shape[:2]
sh = np.roll(np.roll(p, h // 2, 0), w // 2, 1)
yy, xx = np.mgrid[0:h, 0:w]
edge = np.minimum(np.minimum(xx, w - 1 - xx) / (w * 0.22), np.minimum(yy, h - 1 - yy) / (h * 0.22))
m = np.clip(edge, 0, 1)[..., None]
save(p * m + sh * (1 - m), "papier", 80, (700, 700))

# Bandeau plissé : la moitié haute (plis + ombre portée), assez large pour les feuilles.
bd = ivory(load("bandeau"))
save(bd[:430], "bandeau", 80, (1400, 400))

# Médaillon doré : détouré, or un peu moins jaune (plus champagne).
md, a = key(load("medaillon"))
lum = md @ np.array([0.299, 0.587, 0.114])
md = md * 0.72 + lum[..., None] * 0.28
md, a = crop_alpha(md, a, 2)
# Découpe en cercle net (le bas du détourage gardait un liseré clair de l'ombre).
h, w = a.shape; ys, xs = np.where(a > 0.5)
cx, cy, rad = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, min(xs.max() - xs.min(), ys.max() - ys.min()) / 2 * 0.975
yy, xx = np.mgrid[0:h, 0:w]
a = np.clip(rad - np.hypot(xx - cx, yy - cy) + 0.5, 0, 1)
s = int(rad * 2) + 4; x0, y0 = int(cx - s / 2), int(cy - s / 2)
md, a = md[max(0, y0):y0 + s, max(0, x0):x0 + s], a[max(0, y0):y0 + s, max(0, x0):x0 + s]
save(rgba(md, a), "medaillon", 86, (520, 520))

# Accordéon fermé / ouvert : détourés, papier ivoire, dorure gardée.
for n in ("accordeon-ferme", "accordeon-ouvert"):
    rgb, a = key(load(n))
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    paper = (a > 0.9) & (rgb[..., 2] > 150)  # zones de papier, pas la dorure
    ys, _ = np.where(a > 0.5); y0, y1 = ys.min(), ys.max(); band = (y1 - y0) * 0.075
    yy = np.arange(rgb.shape[0])[:, None]
    gold = ((rgb[..., 0] - rgb[..., 2]) > 105) & (rgb[..., 2] < 95) & ((yy < y0 + band) | (yy > y1 - band))
    iv = ivory(rgb, paper)
    rgb = np.where(gold[..., None], rgb * 0.8 + lum[..., None] * 0.2, iv)
    rgb, a = crop_alpha(rgb, a)
    save(rgba(rgb, a), n, 84, (1100, 800))

# Save the date : bloc plié et bloc déplié (vue de trois quarts), détourés, papier ivoire, dorure et ruban gardés.
for n in ("std-bloc-ferme", "std-bloc-ouvert"):
    rgb, a = key(load(n))
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    sat = rgb.max(-1) - rgb.min(-1)
    paper = (a > 0.9) & (sat < 70) & (lum > 150)
    gold = (rgb[..., 0] - rgb[..., 2] > 105) & (rgb[..., 2] < 95)
    iv = ivory(rgb, paper, desat=0.5)
    rgb = np.where(gold[..., None], rgb * 0.82 + lum[..., None] * 0.18, iv)
    rgb, a = crop_alpha(rgb, a)
    save(rgba(rgb, a), n, 86, (900, 900))
