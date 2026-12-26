"""Descarga de ARASAAC los pictogramas que falten en pictos/ (necesita Python con Pillow)."""
import re, io, pathlib, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
ids = set(re.findall(r"'(\d{4,5})'", (R/'js/contenido.js').read_text()))
def baja(i):
    f = R/'pictos'/f'{i}.webp'
    if f.exists(): return 0
    d = urllib.request.urlopen(f'https://static.arasaac.org/pictograms/{i}/{i}_500.png', timeout=30).read()
    Image.open(io.BytesIO(d)).convert('RGBA').resize((400, 400), Image.LANCZOS).save(f, 'WEBP', quality=82)
    return 1
with ThreadPoolExecutor(8) as p: n = sum(p.map(baja, ids))
print(f'{len(ids)} pictogramas en uso, {n} nuevos')
