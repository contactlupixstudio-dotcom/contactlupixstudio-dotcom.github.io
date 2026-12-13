"""Android simge, bildirim simgesi ve açılış ekranını ../pawcard/icons'tan üretir.
Kullanım: python3 scripts/make-icons.py"""
import os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(H, '..', '..', 'pawcard', 'icons')
RES = os.path.join(H, '..', 'android', 'app', 'src', 'main', 'res')
GREEN = (63, 154, 139)
D = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
mk = Image.open(os.path.join(SRC, 'icon-maskable-512.png')).convert('RGB')
full = Image.open(os.path.join(SRC, 'icon-512.png')).convert('RGB')
# beyaz pati maskesi
paw = mk.convert('L').point(lambda v: 255 if v > 235 else 0)
bb = paw.getbbox(); paw = paw.crop(bb)
def white(size, frac):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); w = round(size * frac)
    p = paw.resize((w, round(w * paw.height / paw.width)), Image.LANCZOS)
    im.paste((255, 255, 255, 255), ((size - p.width) // 2, (size - p.height) // 2), p); return im
for d, s in D.items():
    mm = os.path.join(RES, 'mipmap-' + d); os.makedirs(mm, exist_ok=True)
    n = round(48 * s); full.resize((n, n), Image.LANCZOS).save(os.path.join(mm, 'ic_launcher.png'))
    r = full.resize((n, n), Image.LANCZOS).convert('RGBA'); m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255); r.putalpha(m.resize((n, n), Image.LANCZOS))
    r.save(os.path.join(mm, 'ic_launcher_round.png'))
    f = round(108 * s); mk.resize((f, f), Image.LANCZOS).save(os.path.join(mm, 'ic_launcher_foreground.png'))
    dd = os.path.join(RES, 'drawable-' + d); os.makedirs(dd, exist_ok=True)
    white(round(24 * s), .86).save(os.path.join(dd, 'ic_stat_paw.png'))
# açılış ekranı: yeşil zemin, ortada beyaz pati
for root, _, files in os.walk(RES):
    if 'splash.png' in files:
        p = os.path.join(root, 'splash.png'); w, h = Image.open(p).size
        im = Image.new('RGBA', (w, h), GREEN + (255,)); pw = white(min(w, h), .28)
        im.alpha_composite(pw, ((w - pw.width) // 2, (h - pw.height) // 2)); im.convert('RGB').save(p)
open(os.path.join(RES, 'values', 'ic_launcher_background.xml'), 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#3F9A8B</color>\n</resources>\n')
print('simgeler hazır')
