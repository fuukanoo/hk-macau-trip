"""Download chosen Commons photos, compress (<200KB) into site/assets/photos, write credits JSON.

Usage: python3 -I fetch_photos.py <cands_dir> <site_dir>
"""
import html
import io
import json
import re
import sys
import time
import urllib.request

from PIL import Image, ImageOps

UA = "trip-page-builder/1.0 (personal travel page)"

PICKS = {
    "venetian": [0, 3, 9],
    "parisian": [0, 6, 8],
    "stanford": [0, 3, 10],
    "regal": [0, 1, 8],
    "senado": [2, 12, 7],
    "stpaul": [1, 3, 2],
    "taipa": [0, 7, 14],
    "peak": [3, 9, 15],
    "central": [9, 12, 7],
    "lkf": [0, 9, 7],
    "buddha": [0, 3, 12],
    "temple": [0, 1, 3],
    "mongkok": [3, 7, 15],
    "tst": [8, 3, 15],
    "cotai": [0, 2],
    "dimsum": [1, 4, 6],
    "hzmb": [0, 7, 10],
    "ferry": [11, 14, 2],
    "airport": [6, 9],
}


def get(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception:  # noqa: BLE001
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))


def save(im, path, width, limit):
    w, h = im.size
    # crop to 3:2 max so strips look even
    target = 3 / 2
    if w / h > 16 / 9 + 0.05:
        nw = int(h * 16 / 9)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    elif w / h < target - 0.05:
        nh = int(w / target)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((width, int(im.size[1] * width / im.size[0])), Image.LANCZOS)
    for q in (78, 72, 66, 60, 54):
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() <= limit:
            break
    with open(path, "wb") as f:
        f.write(buf.getvalue())
    return buf.tell()


def clean(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return html.unescape(s).strip()[:80] or "unknown"


def main():
    cands_dir, site = sys.argv[1:]
    credits = {}
    for key, idxs in PICKS.items():
        cands = json.load(open(f"{cands_dir}/{key}.json"))
        out = []
        for n, i in enumerate(idxs):
            c = cands[i]
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(c["thumb"])))).convert("RGB")
            base = f"{key}-{n + 1}"
            s1 = save(im, f"{site}/assets/photos/{base}.jpg", 960, 190_000)
            s2 = save(im, f"{site}/assets/photos/{base}-s.jpg", 480, 60_000)
            out.append({
                "file": f"assets/photos/{base}.jpg", "small": f"assets/photos/{base}-s.jpg",
                "title": c["title"][5:], "page": c["page"], "author": clean(c["artist"]),
                "license": c["license"], "licenseUrl": c["licenseUrl"],
            })
            print(base, s1, s2, flush=True)
            time.sleep(0.5)
        credits[key] = out
    with open(f"{site}/assets/photos/credits.json", "w") as f:
        json.dump(credits, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
