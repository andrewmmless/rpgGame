#!/usr/bin/env python3
"""Prepare generated art for the browser.

- Sprites (characters, enemies, buildings, props, icons): remove leftover magenta from the chroma key along
  the outline, trim transparent padding (so every sprite stands on its bottom edge), save as optimised PNG.
- Scenes (bg-*, title, loading, maps): write an opaque .webp beside the PNG (much smaller to download).
- Writes resources/static/play/art-manifest.js listing every runtime image by name.

Safe to run again; the untouched originals live in art/_atlases/.
"""
import json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'resources', 'static', 'play')
ART = os.path.join(ROOT, 'art')
FOLDERS = ['ninepeaks', 'cindergard', 'ui', 'world', 'combat', 'anim', 'tiles', 'portraits']
SCENE = ('bg-', 'title-', 'loading-', 'map-')


def is_scene(name):
    return name.startswith(SCENE)


def defringe(im):
    a = np.array(im.convert('RGBA')).astype(np.int16)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    magenta = (r > 120) & (b > 120) & (r - g > 60) & (b - g > 60)
    # Only near the outline: within 2 px of transparency, or semi-transparent itself.
    clear = al < 32
    near = clear.copy()
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            near |= np.roll(np.roll(clear, dy, 0), dx, 1)
    edge = magenta & (near | (al < 250))
    al[edge] = 0
    # Despill: soften purple cast on remaining outline pixels.
    spill = (~edge) & near & (al > 0) & (r > g + 40) & (b > g + 40)
    m = np.minimum(r, b)
    r[spill] = np.maximum(g[spill], r[spill] - (m[spill] - g[spill]) // 2)
    b[spill] = np.maximum(g[spill], b[spill] - (m[spill] - g[spill]) // 2)
    a[..., 3] = al
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


def drop_strays(im):
    """Remove pieces of neighbouring atlas cells: small islands at the image edge, and tiny specks anywhere."""
    a = np.array(im.convert('RGBA'))
    solid = a[..., 3] > 16
    lab, n = ndimage.label(solid, structure=np.ones((3, 3)))
    if n < 2:
        return im
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    big = sizes.max()
    h, w = solid.shape
    border = np.zeros_like(solid)
    border[:4, :] = border[-4:, :] = True
    border[:, :4] = border[:, -4:] = True
    edge_labels = set(np.unique(lab[border & solid]).tolist()) - {0}
    for i, size in enumerate(sizes, start=1):
        if size < big * 0.003 or (i in edge_labels and size < big * 0.15):
            a[lab == i, 3] = 0
    return Image.fromarray(a, 'RGBA')


def key_magenta(im):
    """Part 2 art came on opaque magenta: make that background transparent."""
    a = np.array(im.convert('RGBA')).astype(np.int32)
    if a[..., 3].min() < 250:
        return im
    c = a[2, 2, :3]
    if not (c[0] > 200 and c[2] > 200 and c[1] < 80):
        return im
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    dist = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2)
    al = np.clip((dist - 70) * 255 / 70, 0, 255)
    al[al < 48] = 0  # no faint haze left where the background was
    a[..., 3] = al.astype(np.int32)
    return defringe(Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'))


# sheets of equal frames in one row: name -> number of frames
STRIPS = {'ui-quest-marker': 4, 'ui-telegraph-ring': 2, 'ui-hotbar-slot': 2, 'ui-cursor': 2, 'ui-damage-digits': 10,
          'sect-emblems': 4, 'manual-icons': 8, 'realm-badges': 6, 'npc-peaks-villagers': 8,
          'fx-realm-auras': 6}
# Part 10 strips with their exact cell counts (see docs/art-packs/PART-10.md)
STRIPS.update({'fx-move-slash': 6, 'fx-move-slash-heavy': 8, 'fx-move-bash': 6, 'fx-move-fire': 6, 'fx-move-fire-projectile': 4,
               'fx-move-ice': 6, 'fx-move-ice-projectile': 4, 'fx-move-sky': 8, 'fx-move-pillar': 6, 'fx-move-blades': 8,
               'fx-move-heal': 6, 'fx-move-guard': 6, 'fx-move-focus': 6, 'fx-move-stealth': 6, 'fx-move-poison': 6,
               'fx-ult-mountain-falls': 10, 'fx-ult-heavens-ruin': 10, 'fx-ult-dawn-verdict': 10, 'fx-ult-unseen-hundred': 10,
               'fx-hit-sparks': 5, 'fx-hit-crit': 6, 'fx-shield-break': 8, 'fx-charge-ring': 6,
               'natal-blade': 4, 'natal-staff': 4, 'natal-mace': 4, 'natal-daggers': 4, 'ui-flow-pips': 2})
def strip_frames(name):
    if name in STRIPS:
        return STRIPS[name]
    if name.endswith('ult6') and name.startswith('hero-'):
        return 6
    if name.endswith('4') and ('-anim' in name or name.startswith('hero-')):
        return 4
    if name.startswith('fx-'):
        return 4
    return STRIPS.get(name)


def cut_strip(im, n, keep_bits):
    """Split a row of n frames, line their feet up and crop them all to one shared box."""
    a = np.array(im.convert('RGBA'))
    h, w = a.shape[:2]
    cw = w // n
    cells, boxes = [], []
    for i in range(n):
        c = Image.fromarray(a[:, i * cw:(i + 1) * cw].copy(), 'RGBA')
        if not keep_bits:
            ca = np.array(c)
            solid = ca[..., 3] > 16
            lab, k = ndimage.label(solid, structure=np.ones((3, 3)))
            if k > 1:
                sizes = ndimage.sum(solid, lab, range(1, k + 1))
                for j, size in enumerate(sizes, start=1):
                    if size < sizes.max() * 0.002:
                        ca[lab == j, 3] = 0
            c = Image.fromarray(ca, 'RGBA')
        cells.append(c)
        boxes.append(c.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox() or (0, 0, cw, h))
    ground = max(b[3] for b in boxes)
    shifts = [(ground - b[3]) if ground - b[3] <= h * 0.08 and not keep_bits else 0 for b in boxes]
    l = min(b[0] for b in boxes)
    r = max(b[2] for b in boxes)
    t = min(b[1] + s for b, s in zip(boxes, shifts))
    l, t, r, ground = max(0, l - 2), max(0, t - 2), min(cw, r + 2), min(h, ground + 2)
    fw, fh = r - l, ground - t
    out = Image.new('RGBA', (fw * n, fh), (0, 0, 0, 0))
    for i, (c, s) in enumerate(zip(cells, shifts)):
        moved = Image.new('RGBA', (cw, h), (0, 0, 0, 0))
        moved.alpha_composite(c, (0, s))
        out.alpha_composite(moved.crop((l, t, r, ground)), (i * fw, 0))
    b0 = boxes[0]
    meta = {'frames': n, 'fw': fw, 'fh': fh,
            'cx': round(((b0[0] + b0[2]) / 2 - l) / fw, 3),   # where the first frame's body sits across the frame
            'ch': b0[3] - b0[1]}                               # how tall the body is in the first frame
    return out, meta


def trim(im, pad=2):
    box = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
    if not box:
        return im
    l, t, r, b = box
    w, h = im.size
    return im.crop((max(0, l - pad), max(0, t - pad), min(w, r + pad), min(h, b + pad)))


def main():
    manifest = {}
    changed = 0
    for folder in FOLDERS:
        d = os.path.join(ART, folder)
        if not os.path.isdir(d):
            continue
        for fn in sorted(os.listdir(d)):
            if not fn.endswith('.png'):
                continue
            name = fn[:-4]
            path = os.path.join(d, fn)
            im = Image.open(path)
            if is_scene(name):
                webp = os.path.join(d, name + '.webp')
                if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(path):
                    im.convert('RGB').save(webp, 'WEBP', quality=88, method=6)
                    changed += 1
                w, h = im.size
                manifest[name] = {'src': f'/play/art/{folder}/{name}.webp', 'w': w, 'h': h}
            elif folder in ('tiles', 'portraits'):
                webp = os.path.join(d, name + '.webp')
                if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(path):
                    # scatter decals keep their transparency; ground sheets are opaque
                    (im.convert('RGBA') if name.startswith(('decals-', 'ground-v3-objects-')) else im.convert('RGB')).save(webp, 'WEBP', quality=90, alpha_quality=100, method=6)
                    changed += 1
                w, h = im.size
                manifest[name] = {'src': f'/play/art/{folder}/{name}.webp', 'w': w, 'h': h}
            elif name.startswith('scenery-'):
                # map scenery strips: 6 cells of 64x72, kept exactly as drawn so the cells stay aligned
                webp = os.path.join(d, name + '.webp')
                if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(path):
                    im.convert('RGBA').save(webp, 'WEBP', quality=90, alpha_quality=100, method=6)
                    changed += 1
                w, h = im.size
                manifest[name] = {'src': f'/play/art/{folder}/{name}.webp', 'w': w, 'h': h}
            elif strip_frames(name):
                n = strip_frames(name)
                # Part 11 and later effects come on an exact grid (192 px cells, 384 px for ultimates): cut them by that grid
                gw = 384 if name.startswith('fx-ult-') else 192
                if name.startswith('fx-') and im.size[1] == 192 and im.size[0] % gw == 0 and fn not in (json.load(open(os.path.join(d, '.strips.json'))) if os.path.exists(os.path.join(d, '.strips.json')) else {}):
                    n = im.size[0] // gw
                meta_path = os.path.join(d, '.strips.json')
                metas = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
                if fn not in metas:
                    out, meta = cut_strip(key_magenta(im), n, keep_bits=name.startswith(('fx-', 'ui-', 'sect-', 'manual-', 'realm-')))
                    out.save(path, 'PNG', optimize=True)
                    metas[fn] = meta
                    json.dump(metas, open(meta_path, 'w'), indent=0)
                    changed += 1
                webp = os.path.join(d, name + '.webp')
                if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(path):
                    Image.open(path).convert('RGBA').save(webp, 'WEBP', quality=90, alpha_quality=100, method=6)
                    changed += 1
                w, h = Image.open(path).size
                manifest[name] = {'src': f'/play/art/{folder}/{name}.webp', 'w': w, 'h': h, **metas[fn]}
            else:
                marker = os.path.join(d, '.clean2')
                done = set(open(marker).read().split()) if os.path.exists(marker) else set()
                if fn not in done:
                    out = trim(drop_strays(defringe(key_magenta(im))))
                    out.save(path, 'PNG', optimize=True)
                    with open(marker, 'a') as f:
                        f.write(fn + '\n')
                    changed += 1
                    im = out
                w, h = Image.open(path).size
                webp = os.path.join(d, name + '.webp')
                if not os.path.exists(webp) or os.path.getmtime(webp) < os.path.getmtime(path):
                    Image.open(path).convert('RGBA').save(webp, 'WEBP', quality=90, alpha_quality=100, method=6)
                    changed += 1
                manifest[name] = {'src': f'/play/art/{folder}/{name}.webp', 'w': w, 'h': h}
    # the pointer: CSS cursors must be small single images
    cur = os.path.join(ART, 'ui', 'ui-cursor.png')
    if 'ui-cursor' in manifest:
        m = manifest['ui-cursor']
        sheet = Image.open(cur).convert('RGBA')
        for i, tag in enumerate(['arrow', 'hand']):
            c = sheet.crop((i * m['fw'], 0, (i + 1) * m['fw'], m['fh']))
            c = c.crop(c.getchannel('A').getbbox())
            c.thumbnail((28, 28), Image.LANCZOS)
            c.save(os.path.join(ART, 'ui', f'cursor-{tag}.png'), optimize=True)
    js = ('// Generated by scripts/optimize_art.py: every runtime art image by name, with its size.\n'
          '// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.\n'
          'const ART_FILES=' + json.dumps(manifest, separators=(',', ':')) + ';\n')
    with open(os.path.join(ROOT, 'art-manifest.js'), 'w') as f:
        f.write(js)
    print(f'{len(manifest)} images in manifest, {changed} processed')
    # stamp each image with a content version so browsers fetch changed art at once (see version_art.py)
    import importlib.util
    spec = importlib.util.spec_from_file_location('version_art', os.path.join(os.path.dirname(__file__), 'version_art.py'))
    va = importlib.util.module_from_spec(spec); spec.loader.exec_module(va); va.main()


if __name__ == '__main__':
    sys.exit(main())
