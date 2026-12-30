# YouTube thumbnails: python3 thumb.py 2.1 "First line" "Second line" "Word 1" "*Word 2" "Word 3"     (short words; * = the dark one)
import sys; from playwright.sync_api import sync_playwright
n, a, z, *w = sys.argv[1:]; out = f"/home/claude/videos/thumbnail-{n.replace('.', '-')}.png"
pills = "".join(f'<div class="p{" hot" if x[0] == "*" else ""}">{x.lstrip("*")}</div>' for x in w)
html = f"""<!doctype html><meta charset=utf-8><style>@font-face{{font-family:B;font-weight:800;src:url(file:///tmp/v/f/bricolage-grotesque-latin-800-normal.woff2)}}*{{box-sizing:border-box}}body{{margin:0;width:1280px;height:720px;position:relative;overflow:hidden;background:linear-gradient(125deg,#2d55e8,#1f3fbf 55%,#14246b);color:#fff;font:800 40px B}}
h1{{position:absolute;left:56px;top:190px;margin:0;font-size:104px;line-height:1.05;letter-spacing:-3px;white-space:nowrap}}h1 span{{color:#ff9a2b}}.b{{position:absolute;left:56px;top:48px;display:flex;align-items:center;gap:18px;font-size:36px}}.b img{{width:64px;height:64px;object-fit:contain;padding:8px;background:#2d55e8;border-radius:16px;border:2px solid #8bb8ff}}.n{{position:absolute;left:56px;bottom:52px;background:#fff;color:#14246b;border-radius:20px;padding:12px 28px;font-size:46px}}
.r{{position:absolute;right:0;top:0;width:470px;height:720px;padding:0 44px 90px;background:#ff8c0b;display:flex;flex-direction:column;justify-content:center;gap:26px}}.p{{background:#fff;color:#14246b;border-radius:24px;padding:24px;text-align:center;font-size:48px;line-height:1.1}}.hot{{background:#14246b;color:#fff}}</style><div class=b><img src="file:///tmp/v/f/logo.webp">Satya Academy</div><h1>{a}<br><span>{z}</span></h1><div class=n>Power BI · Lesson {n}</div><div class=r>{pills}</div>"""
open("/tmp/v/th.html", "w").write(html)
with sync_playwright() as p:
    g = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"]).new_page(viewport={"width": 1280, "height": 720}); g.goto("file:///tmp/v/th.html"); g.wait_for_timeout(200)
    if g.evaluate("document.querySelector('h1').getBoundingClientRect().right > document.querySelector('.r').getBoundingClientRect().left - 10 || [...document.querySelectorAll('.p')].some(e => e.scrollWidth > e.clientWidth)"): sys.exit("TOO WIDE: use shorter words")
    g.screenshot(path=out); print(out)
