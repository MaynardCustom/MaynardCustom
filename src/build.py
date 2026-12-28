#!/usr/bin/env python3
"""Turns src/content.py and src/pages/*.html into the finished site in site/.   python3 src/build.py
Needs nothing but Python. In the pages, {{ ... }} is a piece of Python from this file or from content.py."""
import html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SITE_DIR = os.path.dirname(HERE) + "/site"
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from content import *

SIZES = json.load(open(HERE + "/images.json")); e = html.escape
MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M3 4h5.2v32H3zM10.2 11h5.2v25h-5.2zM17.4 18h5.2v18h-5.2zM24.6 11h5.2v25h-5.2zM31.8 4H37v32h-5.2z" fill="currentColor"/></svg>'
if EXTRA["area"]: FAQ.insert(4, ("Where are you?", EXTRA["area"]))
if EXTRA["warranty"]: FAQ.insert(5, ("Is there a warranty?", EXTRA["warranty"]))


def pic(name, sizes="100vw"):
    """A photo in several sizes, so phones download small ones."""
    w, h, color, widths = SIZES[name]
    files = ", ".join(f"shared/img/{name}-{x}.avif {x}w" for x in widths)
    return (f'<picture><source type="image/avif" srcset="{files}" sizes="{sizes}"><img src="shared/img/{name}.webp" width="{w}" height="{h}" '
            f'alt="{e(PHOTOS[name][0])}" style="background:{color}" loading="lazy" decoding="async"></picture>')


def specs(build):
    used = lambda v: e(v).replace("(used)", '<em class="used">used</em>')
    return '<dl class="specs">' + "".join(f"<div><dt>{k}</dt><dd>{used(v)}</dd></div>" for k, v in BUILDS[build]["specs"]) + "</dl>"


def each(items, tpl):
    """Repeats tpl for every item. {i} counts from 1, {0} {1} are the item's fields."""
    return "".join(tpl.format(*[e(str(v)) for v in (it if isinstance(it, (tuple, list)) else (it,))], i=i) for i, it in enumerate(items, 1))


def ready():
    if not READY: return ""
    card = lambda n, price, parts, photo: (f'<article>{pic(photo, "320px") if photo else ""}<b>{e(n)}</b><strong>{e(price)}</strong><p>{e(parts)}</p>'
                                           f'<a href="#start" data-want="{e(n)}, {e(price)}">Ask about this one</a></article>')
    return '<div class="ready"><h3>Ready to go now</h3><div>' + "".join(card(*r) for r in READY) + "</div></div>"


def faq():
    return '<div class="faq">' + "".join(f"<details name=faq><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q, a in FAQ) + "</div>"


def bars(res):
    """The fps chart. res: 0 is 1080p, 1 is 1440p, 2 is 4K."""
    top = max(c[2 + res] for c in CARDS) * 1.03
    row = lambda name, note, f, mine: (f'<li class="{"mine" if mine else ""}" style="--v:{f / top:.3f}"><b>{name}</b><span>{note}</span>'
                                       f'<i><u></u></i><strong>{round(f)}<small> fps</small></strong></li>')
    return '<ol class="bars">' + "".join(row(c[0], c[1], c[2 + res], c[5]) for c in CARDS) + "</ol>"


def form(button="Send it to Walter"):
    phone = f' Or text <a href="sms:{re.sub("[^+0-9]", "", EXTRA["phone"])}">{e(EXTRA["phone"])}</a>.' if EXTRA["phone"] else ""
    return f'''<form class="form" data-form action="{SITE["form"]}" method="POST">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="trap" aria-hidden="true"><input type="hidden" name="_subject" value="New request from maynardcustom">
<div class="brief" data-brief-out hidden><b>Your build so far</b><p></p><button type="button" data-brief-clear>Clear</button></div>
<label><span>Your name</span><input name="name" autocomplete="name" required></label>
<label><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
<label><span>What do you need?</span><select name="type" required><option value="new-build">A new custom PC</option><option value="upgrade">An upgrade for my PC</option><option value="repair">A repair</option><option value="other">Something else</option></select></label>
<label><span>Rough budget <small>optional</small></span><input name="budget" inputmode="text" placeholder="$1,200"></label>
<label class="wide"><span>Tell me about it</span><textarea name="message" rows="4" required placeholder="What you want to play or do, the look you like, anything you already have"></textarea></label>
<button class="send" type="submit">{button}</button><p class="status" role="status" aria-live="polite"></p>
<p class="direct">I reply within 24 hours. Prefer email? <a href="mailto:{SITE["email"]}">{SITE["email"]}</a>{phone}</p></form>'''


def social():
    return "".join(f'<a href="{e(EXTRA[k])}" rel="me">{k.capitalize()}</a>' for k in ("instagram", "facebook", "discord") if EXTRA[k])


def head(theme, title=SITE["title"], path="", index=True):
    about = {"@context": "https://schema.org", "@type": "ProfessionalService", "name": SITE["name"], "url": SITE["url"], "email": SITE["email"], "description": SITE["desc"],
             "founder": {"@type": "Person", "name": "Walter Maynard"}, "image": SITE["url"] + "shared/img/og.jpg",
             "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": a, "description": b}} for a, b in SERVICES]}
    share = f'''<link rel="canonical" href="{SITE["url"]}{path}">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE["url"]}"><meta property="og:title" content="{title}"><meta property="og:description" content="{SITE["desc"]}"><meta property="og:image" content="{SITE["url"]}shared/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(about)}</script>''' if index else '<meta name="robots" content="noindex">'
    return f'''<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title}</title>
<meta name="description" content="{SITE["desc"]}"><meta name="theme-color" content="{theme}">
{share}
<link rel="icon" href="shared/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="shared/img/touch-icon.png"><link rel="preload" href="shared/fonts/headline.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="shared/base.css"><script>document.documentElement.classList.add("js")</script>'''


def photo_list():
    return json.dumps([dict(n=n, c=PHOTOS[n][1], a=PHOTOS[n][0], w=SIZES[n][0], h=SIZES[n][1]) for n in GALLERY])


def write(path, text):
    os.makedirs(os.path.dirname(f"{SITE_DIR}/{path}"), exist_ok=True)
    with open(f"{SITE_DIR}/{path}", "w") as f: f.write(text)
    print(f"  site/{path}")


if __name__ == "__main__":
    env = dict(globals())
    for page, out, up in (("home.html", "index.html", ""), ("review.html", "review/index.html", "../"), ("404.html", "404.html", "/")):
        with open(f"{HERE}/pages/{page}") as f: t = f.read()
        t = re.sub(r"\{\{(.+?)\}\}", lambda m: str(eval(m.group(1), env)), t, flags=re.S)
        write(out, re.sub(r'(?<=["\s])shared/', up + "shared/", t))
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE['url']}sitemap.xml\n")
    write("sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE["url"]}</loc></url></urlset>\n')
    # The old address (GitHub Pages) shows the main folder: send those visitors to the new site.
    write("../index.html", f'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{SITE["title"]}</title>\n'
          f'<link rel="canonical" href="{SITE["url"]}"><meta http-equiv="refresh" content="0; url={SITE["url"]}"></head>\n'
          f'<body><p>Maynard Custom has moved: <a href="{SITE["url"]}">{SITE["url"]}</a></p></body></html>\n')
