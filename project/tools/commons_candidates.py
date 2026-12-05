"""Search Wikimedia Commons for candidate photos per place and build contact sheets.

Usage: python3 -I commons_candidates.py <outdir> <key> "<query1>" ["<query2>" ...]
Writes <outdir>/<key>.json (candidate metadata) and <outdir>/<key>.jpg (contact sheet).
"""
import io
import json
import sys
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

UA = "trip-page-builder/1.0 (personal travel page; contact via github)"
API = "https://commons.wikimedia.org/w/api.php"
OK_LICENSES = ("cc0", "cc-by", "public domain", "pd", "cc by")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()


def search(q, limit=12):
    params = {
        "action": "query", "format": "json", "generator": "search",
        "gsrnamespace": "6", "gsrsearch": q + " filetype:bitmap", "gsrlimit": str(limit),
        "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": "1280",
    }
    data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
    out = []
    for p in sorted(data.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]
        if ii.get("mime") not in ("image/jpeg", "image/png"):
            continue
        if ii["width"] < 1000 or ii["width"] < ii["height"]:
            continue  # want landscape, reasonably large
        md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not any(k in lic.lower() for k in OK_LICENSES):
            continue
        artist = md.get("Artist", {}).get("value", "")
        out.append({
            "title": p["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"],
            "license": lic, "licenseUrl": md.get("LicenseUrl", {}).get("value", ""),
            "artist": artist, "w": ii["width"], "h": ii["height"],
        })
    return out


def main():
    outdir, key, *queries = sys.argv[1:]
    seen, cands = set(), []
    for q in queries:
        for c in search(q):
            if c["title"] not in seen:
                seen.add(c["title"])
                cands.append(c)
    cands = cands[:16]
    tw, th = 300, 170
    sheet = Image.new("RGB", (tw * 4, (th + 20) * ((len(cands) + 3) // 4 or 1)), "white")
    d = ImageDraw.Draw(sheet)
    for i, c in enumerate(cands):
        try:
            small = c["thumb"].replace("/1280px-", "/330px-")
            im = Image.open(io.BytesIO(get(small))).convert("RGB")
            im.thumbnail((tw, th))
            x, y = (i % 4) * tw, (i // 4) * (th + 20)
            sheet.paste(im, (x, y + 20))
            d.text((x + 4, y + 4), f"{i}: {c['title'][5:40]}", fill="black")
        except Exception as e:  # noqa: BLE001
            print("thumb fail", c["title"], e, file=sys.stderr)
    sheet.save(f"{outdir}/{key}.jpg", quality=80)
    with open(f"{outdir}/{key}.json", "w") as f:
        json.dump(cands, f, ensure_ascii=False, indent=1)
    print(key, len(cands))


if __name__ == "__main__":
    main()
