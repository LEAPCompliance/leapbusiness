"""Makes page previews (WebP) of the PDFs in js/notifications-data.js and writes scripts/notification-previews.json.
Run from the site folder:  python scripts/notification-previews.py   (needs pymupdf and Pillow)"""
import re, os, json, pymupdf
from PIL import Image
urls = list(dict.fromkeys(re.findall(r'"(/assets/notifications/[^"]+\.pdf)"', open('js/notifications-data.js', encoding='utf-8').read())))
OUT = 'assets/notifications/previews'; os.makedirs(OUT, exist_ok=True)
info = {}
# pages to show when the automatic choice is not the useful one (0 = first page)
PAGES = {'goa-seva-gaurav-yojna-2026-gazette-23dec2026': [0, 1, 7, 9], 'uttarakhand-holidays-2027': [0, 1, 2, 3], 'chhattisgarh-industrial-relations-rules-2026': [107, 108, 109], 'madhya-pradesh-holidays-2027': [0, 1, 2, 3], 'epf-scheme-2026-gsr-525-29jun2026': [98, 99, 100], 'andhra-pradesh-holidays-2027': [0, 2], 'uttar-pradesh-holidays-2027': [0, 1, 2], 'esi-general-regulations-2026': [0, 116], 'andaman-nicobar-holidays-2027': [3, 5]}
def english(t):
    a = sum(c.isascii() and c.isalpha() for c in t); d = sum('\u0900' <= c <= '\u097f' for c in t)
    return a > 300 and d < a * .25
for u in urls:
    d = pymupdf.open(u[1:]); n = len(d); pages = [0]
    if n <= 3: pages = list(range(n))
    else:   # first page, plus the first English notification page of a bilingual gazette, else page 2
        e = next((i for i in range(1, min(n, 60)) if english(d[i].get_text()) and 'NOTIFICATION' in d[i].get_text()), 1)
        pages = [0, e]
    base = os.path.basename(u)[:-4]; pages = PAGES.get(base, pages); info[u] = {'pages': n, 'bytes': os.path.getsize(u[1:]), 'images': []}
    for p in pages:
        f = f'{OUT}/{base}-p{p + 1}.webp'
        if not os.path.exists(f):
            r = d[p].rect; x = d[p].get_pixmap(matrix=pymupdf.Matrix(1000 / r.width, 1000 / r.width))
            Image.frombytes('RGB', (x.width, x.height), x.samples).save(f, 'WEBP', quality=62, method=5)
        w, h = Image.open(f).size
        info[u]['images'].append({'src': '/' + f, 'page': p + 1, 'w': w, 'h': h})
json.dump(info, open('scripts/notification-previews.json', 'w', newline='\n'), indent=1)
print(len(urls), 'documents', sum(len(v['images']) for v in info.values()), 'previews')
