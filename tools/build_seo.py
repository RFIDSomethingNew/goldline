"""Build search-friendly static pages from the live site data.

Generates:
  cars/<id>/index.html   one page per car (68)
  values/index.html      full SDRP values list
  sitemap.xml

Run from the repo root after changing car data in index.html:
  python3 tools/build_seo.py
Needs: pip install playwright && playwright install chromium
"""
import asyncio, json, os, re, subprocess, sys, time, html, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://goldline.space'
TODAY = datetime.date.today()
UPDATED = TODAY.strftime('%-d %B %Y')
MONTH = TODAY.strftime('%B %Y')
E = html.escape

async def extract():
    from playwright.async_api import async_playwright
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8799', '-d', str(ROOT)],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            pg = await b.new_page()
            await pg.route(re.compile(r'supabase|google'), lambda r: r.abort())
            await pg.goto('http://localhost:8799/index.html')
            await pg.wait_for_function('window.__GL')
            data = await pg.evaluate('''() => {
              const G = window.__GL;
              const ser = [1,2,3,5,10,25,50,100,250,500,1000], ups = [0,250000,1000000,2500000,5000000,10000000];
              return {
                calc: G.CALC, tiers: G.TIERS.map(t => t[0]), body: G.BODY, cl: G.CL, dem: G.DEM, miss: G.MISS,
                cars: G.V.map(x => ({
                  id: x.id, n: x.n, c: x.c, p: x.p, s: x.s, z: x.z, v: x.v, d: x.d, b: x.b, L: x.L,
                  ti: x.ti, gv: !!x.gv, fv: x.fv || '', cp: x.cp || 0,
                  rate: x.cp ? Math.round(G.rateAt(x.cp)) : 0,
                  lim: G.isLim(x.n),
                  serial: G.isLim(x.n) ? ser.map(n => [n, G.sv(x.n, n, 0)]) : [],
                  upg: ups.map(u => [u, G.sv(x.n, null, u)])
                }))
              };
            }''')
            await b.close()
            return data
    finally:
        srv.terminate()

def money(c):
    if c >= 1e6:
        v = c / 1e6
        return '$' + (f'{v:.1f}'.rstrip('0').rstrip('.')) + 'M'
    if c >= 1e3:
        return f'${round(c/1e3)}k'
    return f'${c}'

g = lambda n: f'{round(n):,}'

HEAD = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="google-adsense-account" content="ca-pub-3101573744812871">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="GoldLine">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">{ogimg}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#070605">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&family=Russo+One&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/pages.css">
<style>
.wrap{{max-width:1040px}}main{{padding:28px 0 64px}}
.crumb{{font-size:13px;color:var(--mut);margin-bottom:18px}}.crumb a{{color:var(--mut);text-decoration:none}}.crumb a:hover{{text-decoration:underline}}
.cp{{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:start}}
.pic{{aspect-ratio:16/10;border-radius:18px;background:radial-gradient(120% 90% at 50% 15%,#fff,#eceae5);display:grid;place-items:center;overflow:hidden;border:1px solid var(--line)}}
.pic img{{width:100%;height:100%;object-fit:contain}}.pic span{{color:var(--mut);font-size:14px}}
.tier{{display:inline-block;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--goldink)}}
h1{{margin:6px 0 4px}}.lead{{margin:0 0 14px}}
.vbox{{border:1px solid var(--line);border-radius:16px;padding:18px 20px;background:var(--soft)}}
.vbox .k{{font-size:13px;color:var(--mut)}}.vbox .big{{font:800 40px/1.1 Manrope,sans-serif;letter-spacing:-.03em;display:flex;align-items:center;gap:10px;margin:4px 0 6px}}
.bar{{width:16px;height:12px;clip-path:polygon(20% 0,80% 0,100% 100%,0 100%);background:linear-gradient(180deg,#fff3b8,#ffd54a 45%,#c48e07);display:inline-block;flex:none}}
.vbox p{{margin:6px 0 0;font-size:14px;color:var(--mut)}}
.calcb{{margin-top:14px;border:1px solid rgba(227,170,16,.45);border-radius:16px;padding:16px 18px;background:linear-gradient(180deg,rgba(255,213,74,.10),rgba(255,213,74,.02))}}.calcb .k{{font:700 12px/1 Manrope,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#a87905;margin-bottom:10px}}
.calcb .cl{{display:block;font-size:13px;color:var(--mut);margin-top:8px}}.calcb .ci{{display:flex;align-items:center;margin-top:5px;border:1px solid var(--line);border-radius:11px;background:var(--card,#fff);overflow:hidden}}.calcb .ci i{{font-style:normal;padding:0 10px;color:var(--mut);font-weight:700}}.calcb input{{flex:1;min-width:0;border:0;outline:0;height:42px;font:600 16px Manrope,sans-serif;background:none;color:inherit}}
.calcb .cch{{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}}.calcb .cch button{{border:1px solid var(--line);background:none;border-radius:999px;padding:6px 11px;font:600 13px Manrope,sans-serif;color:inherit;cursor:pointer}}.calcb .cch button:hover{{border-color:#e3aa10;color:#a87905}}
.calcb .cout{{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;font:800 30px/1.1 Manrope,sans-serif;letter-spacing:-.02em}}.calcb .cout small{{flex-basis:100%;font:500 13px Manrope,sans-serif;color:var(--mut);letter-spacing:0}}
.cta{{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}}
.cta a{{display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:999px;font-weight:700;text-decoration:none;border:1px solid var(--line);color:var(--ink);background:var(--bg)}}
.cta a.dk{{background:linear-gradient(180deg,#ffe27a,#e3aa10);color:#1a1202;border-color:#c99512}}
table{{width:100%;border-collapse:collapse;border:1px solid var(--line);border-radius:14px;overflow:hidden;font-size:15px}}
td,th{{padding:11px 14px;border-bottom:1px solid var(--line);text-align:left}}tr:last-child td{{border-bottom:0}}
th{{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);background:var(--soft)}}
td.n{{text-align:right;font-weight:700;white-space:nowrap}}td.k{{color:var(--mut);width:42%}}
.grid2{{display:grid;grid-template-columns:1fr 1fr;gap:28px}}
.rel{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}
.rel a{{border:1px solid var(--line);border-radius:14px;padding:10px;text-decoration:none;color:var(--ink);background:var(--bg)}}
.rel a:hover{{border-color:var(--ink)}}.rel .th{{aspect-ratio:16/10;border-radius:10px;background:#f1f0ec;display:grid;place-items:center;overflow:hidden;margin-bottom:8px}}
.rel img{{width:100%;height:100%;object-fit:contain}}.rel b{{display:block;font-size:14px}}.rel small{{color:var(--mut);font-weight:700}}
.faq h3{{margin:18px 0 4px}}.faq p{{margin:0;color:var(--mut)}}
.vl td a{{color:var(--ink);font-weight:700;text-decoration:none}}.vl td a:hover{{text-decoration:underline}}
.vl .t{{color:var(--mut);font-size:13px}}
.nav2{{display:flex;gap:6px;flex-wrap:wrap}}.nav2 a{{font-size:14px;font-weight:600;color:rgba(255,255,255,.85);text-decoration:none;padding:7px 12px;border-radius:999px}}.nav2 a:hover{{background:rgba(255,255,255,.08);color:#fff}}
@media(max-width:820px){{.cp,.grid2{{grid-template-columns:1fr}}.rel{{grid-template-columns:repeat(2,minmax(0,1fr))}}.vbox .big{{font-size:34px}}.nav2 .hide{{display:none}}.hm{{display:none}}td,th{{padding:10px 10px}}}}
</style>
<script src="/config.js"></script>
<script src="/ads.js"></script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3101573744812871" crossorigin="anonymous"></script>
<!-- Google tag (Analytics) -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WQQMBVB5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());</script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<header><div class="wrap hb"><a class="brand" href="/"><img src="/img/brand/badge-96.webp" width="38" height="38" alt=""><b>GOLDLINE</b></a>
<nav class="nav2" aria-label="Main"><a href="/values/">Values</a><a href="/#calculator">Trade Lab</a><a class="hide" href="/#trading">Listings</a></nav></div></header>
<main><div class="wrap">
'''

FOOT = '''</div></main>
<footer><div class="wrap">
<nav class="fl" aria-label="Site"><a href="/">Home</a><a href="/values/">All SDRP values</a><a href="/about.html">About</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a><a href="/contact.html">Contact</a></nav>
<div>© {year} GoldLine. An unofficial fan site, not affiliated with or endorsed by Roblox Corporation, San Diego Roleplay or San Diego Border Community. Limited values come from the game; cash-car values are GoldLine estimates. Values updated {updated}.</div>
</div></footer>
</body>
</html>
'''

def img_html(x, miss, cls='pic', alt=None):
    if x['id'] in miss:
        return f'<div class="{cls}"><span>Photo coming soon</span></div>'
    return (f'<div class="{cls}"><img src="/img/{x["id"]}.webp?v=5" alt="{E(alt or x["n"] + " in San Diego Roleplay")}" '
            f'width="1600" height="1000" loading="{"eager" if cls=="pic" else "lazy"}" decoding="async"></div>')

def kind(x, D):
    c = x['c']
    if c == 'Limited': return 'Limited'
    if c == 'Legend': return 'Legend'
    if c == 'Xmas': return 'Christmas'
    return D['cl'].get(c, c)

def source_text(x):
    if x['gv']:
        if x['c'] == 'Limited':
            return (f"The {x['n']} is a Limited, so its base value comes from the game itself. That base is for a high serial number: "
                    f"lower serials are rarer and trade for more, so a #1 or a single-digit serial can be worth a lot more than the base.")
        return (f"The {x['n']} isn't sold in the shop any more, so its value comes from the game's own Gold value for it.")
    if x['cp']:
        return (f"The {x['n']} costs {x['p']} in the shop. GoldLine turns that into Gold using the cash-to-Gold rate players trade at "
                f"(about {g(x['rate'])} Cash per Gold at this price), then adjusts for demand ({x['dem'].lower()}) and how many are listed at the Trading Hub. "
                f"It's an estimate: the real price is whatever two players agree on.")
    return f"The {x['n']} value is an early estimate until more sales are reported."

def calc_html(x, D):
    C = D['calc']
    ser = ('<label class="cl">Serial number<span class="ci"><i>#</i><input id="csn" type="number" min="1" inputmode="numeric" placeholder="e.g. 7"></span></label>'
           '<div class="cch">' + ''.join(f'<button type="button" data-s="{n}">#{n}</button>' for n in (1, 5, 10, 100, 500)) + '</div>') if x['lim'] else ''
    js = ("(()=>{const B=%d,L=%s,T=%s,M=%s,S=%d,U=%d;const sm=a=>{for(const[m,x]of T)if(a<=m)return x;return 1};const $=i=>document.getElementById(i);"
          "const sn=()=>{const v=+($('csn')||{}).value;return Number.isInteger(v)&&v>=1&&v<=100000?v:0};"
          "const up=()=>{let s=$('cup').value.toLowerCase().replace(/[$,\\s]/g,'');const m=s.match(/^(\\d*\\.?\\d+)([km]?)$/);if(!m)return 0;return Math.min(U,Math.max(0,+m[1]*(m[2]==='m'?1e6:m[2]==='k'?1e3:1)))};"
          "const f=()=>{const a=sn(),u=up();let v=B*(L&&a?sm(a):1)*(u>0?1+M*Math.log(1+u/S)/Math.log(1+U/S):1);$('cvv').textContent=Math.round(v).toLocaleString('en-US');"
          "$('cvn').textContent=[a?'serial #'+a:'',u?'$'+(u>=1e6?(u/1e6).toFixed(u%%1e6?1:0)+'M':Math.round(u/1e3)+'k')+' upgrades':''].filter(Boolean).join(' · ')||(L?'high serial, no upgrades':'no upgrades')};"
          "document.querySelectorAll('.calcb input').forEach(i=>i.addEventListener('input',f));"
          "document.querySelectorAll('.calcb [data-s]').forEach(b=>b.onclick=()=>{$('csn').value=b.dataset.s;f()});"
          "document.querySelectorAll('.calcb [data-u]').forEach(b=>b.onclick=()=>{$('cup').value=b.textContent;f()});f()})()"
          ) % (x['v'], 'true' if x['lim'] else 'false', json.dumps(C['T']), C['MAXP'], C['STEP'], C['UPMAX'])
    return f'''<div class="calcb"><div class="k">Price calculator</div>
{ser}<label class="cl">Upgrades spent<span class="ci"><i>$</i><input id="cup" inputmode="decimal" placeholder="e.g. 5M or 250k"></span></label>
<div class="cch">{''.join(f'<button type="button" data-u>{l}</button>' for l in ('250k','1M','2.5M','5M','10M'))}</div>
<div class="cout"><span class="bar" aria-hidden="true"></span><b id="cvv">{g(x['v'])}</b> Gold<small id="cvn"></small></div></div>
<script>{js}</script>'''

def car_page(x, D, rel):
    x = dict(x); x['dem'] = D['dem'][x['d']] or 'Okay'
    n, v = x['n'], x['v']
    url = f"{SITE}/cars/{x['id']}/"
    tier = D['tiers'][x['ti']]
    title = f"{n} Value in SDRP: {g(v)} Gold | GoldLine"
    desc = (f"How much is the {n} worth in San Diego Roleplay? About {g(v)} Gold. "
            f"See its SDRP trading value{', serial values' if x['lim'] else ''}, upgrade values, shop price and stats. Updated {MONTH}.")
    how_get = (f"The {n} is a Limited and isn't sold in the shop any more, so you get it from other players at the Trading Hub."
               if x['c'] == 'Limited' else
               f"The {n} is a {kind(x,D)} vehicle and is no longer in the regular shop, so the Trading Hub is the main way to get one."
               if x['c'] in ('Legend', 'Xmas') else
               f"You can buy the {n} in the shop for {x['p']}, or buy one from another player at the Trading Hub for Gold.")
    faqs = [
        (f"How much is the {n} worth in SDRP?",
         f"The {n} is worth about {g(v)} Gold in San Diego Roleplay's Trading Hub" + (" for a high serial number." if x['lim'] else ".")
         + (f" Upgrades add up to 35%, so a fully upgraded one is worth about {g(x['upg'][-1][1])} Gold." if x['upg'] else "")),
        (f"How do you get the {n}?", how_get),
        ("Do upgrades and serial numbers change the value?",
         ("Yes. Lower serial numbers are worth more, and customization adds up to +35% at $10M of upgrades." if x['lim'] else
          "Upgrades do: customization adds up to +35% at $10M spent. This car has no serial numbers.")),
    ]
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "GoldLine", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "SDRP values", "item": SITE + "/values/"},
            {"@type": "ListItem", "position": 3, "name": n, "item": url}]},
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]},
    ], ensure_ascii=False).replace('</', '<\\/')
    ogimg = f'\n<meta property="og:image" content="{SITE}/img/brand/og.jpg">' if x['id'] in D['miss'] else f'\n<meta property="og:image" content="{SITE}/img/{x["id"]}.webp">'
    rows = [('Class', kind(x, D)), ('Body', D['body'].get(x['b'], x['b'])), ('Shop price', x['p'] if x['cp'] else ('Not in the shop' if x['c'] in ('Limited','Legend','Xmas') else x['p'])),
            ('Top speed', f"{x['s']} mph" if x['s'] else '–'), ('0–60 mph', x['z'] or '–'), ('Demand', x['dem']),
            ('Rarity tier', tier), ('Listed in the Trading Hub', f"{x['L']} (when last checked)"),
            ('Value source', 'In-game value' if x['gv'] else ('Shop price estimate' if x['cp'] else 'Estimate'))]
    body = f'''<div class="crumb"><a href="/">GoldLine</a> › <a href="/values/">SDRP values</a> › {E(n)}</div>
<div class="cp">{img_html(x, D['miss'])}
<div><span class="tier">{E(tier)} · {E(kind(x,D))}</span>
<h1>{E(n)} value</h1>
<p class="lead">San Diego Roleplay (SDRP) trading value</p>
<div class="vbox"><div class="k">{'Base value (high serial)' if x['lim'] else 'Current value'}</div><div class="big"><span class="bar" aria-hidden="true"></span>{g(v)} Gold</div>
<p>{E(source_text(x))}</p></div>
{calc_html(x, D)}
<div class="cta"><a class="dk" href="/#car-{x['id']}">Check a trade with this car</a><a href="/#car-{x['id']}">Recent sales &amp; report a sale</a></div>
</div></div>
<div class="grid2 sec" style="margin-top:36px"><div><h2>Details</h2><table>{''.join(f'<tr><td class="k">{E(k)}</td><td class="n">{E(str(val))}</td></tr>' for k,val in rows)}</table></div>
<div>{f'<h2>Value by serial number</h2><table><tr><th>Serial</th><th style="text-align:right">Value</th></tr>' + ''.join(f'<tr><td>#{s}</td><td class="n">{g(val)} Gold</td></tr>' for s,val in x['serial']) + '</table>' if x['lim'] else ''}
<h2{' style="margin-top:28px"' if x['lim'] else ''}>Value with upgrades</h2><table><tr><th>Upgrades spent</th><th style="text-align:right">Value</th></tr>{''.join(f'<tr><td>{"None" if u==0 else money(u)}</td><td class="n">{g(val)} Gold</td></tr>' for u,val in x['upg'])}</table></div></div>
<div class="sec faq"><h2>{E(n)} FAQ</h2>{''.join(f'<h3>{E(q)}</h3><p>{E(a)}</p>' for q,a in faqs)}</div>
<div class="sec"><h2>Cars worth a similar amount</h2><div class="rel">{''.join(f'<a href="/cars/{y["id"]}/">{img_html(y, D["miss"], "th", y["n"])}<b>{E(y["n"])}</b><small>{g(y["v"])} Gold</small></a>' for y in rel)}</div></div>
'''
    return HEAD.format(title=E(title), desc=E(desc), url=url, ogimg=ogimg, ld=ld) + body + FOOT.format(year=TODAY.year, updated=UPDATED)

def values_page(D):
    cars = sorted(D['cars'], key=lambda x: -x['v'])
    top = cars[0]
    special = [x for x in cars if x['c'] in ('Limited', 'Legend', 'Xmas')]
    cash = [x for x in cars if x not in special]
    title = f"SDRP Values List ({MONTH}): Every Car's Trading Value | GoldLine"
    desc = (f"The full San Diego Roleplay (SDRP) values list: trading values in Gold for all {len(cars)} cars, "
            f"including Limiteds. The most valuable is the {top['n']} at {g(top['v'])} Gold. Updated {MONTH}.")
    faqs = [
        ("What is the most valuable car in SDRP?",
         f"The {top['n']} is the most valuable car in San Diego Roleplay at about {g(top['v'])} Gold, followed by the {cars[1]['n']} ({g(cars[1]['v'])} Gold) and the {cars[2]['n']} ({g(cars[2]['v'])} Gold)."),
        ("How are SDRP values worked out?",
         "Limited, Legend and Christmas cars use their in-game Gold values. Cars you buy with cash are estimated from their shop price, the cash-to-Gold rate players trade at, demand and how many are listed at the Trading Hub."),
        ("What is Gold in San Diego Roleplay?",
         "Gold is the currency used at the Trading Hub, where players list cars and buy them from each other. Values on GoldLine are all in Gold."),
    ]
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "GoldLine", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "SDRP values", "item": SITE + "/values/"}]},
    ], ensure_ascii=False).replace('</', '<\\/')
    def table(rows, show_price):
        return ('<table class="vl"><tr><th>#</th><th>Car</th><th class="hm">Tier</th>' + ('<th class="hm">Shop price</th>' if show_price else '') +
                '<th style="text-align:right">Value</th></tr>' +
                ''.join(f'<tr><td class="t">{i}</td><td><a href="/cars/{x["id"]}/">{E(x["n"])}</a></td><td class="t hm">{E(D["tiers"][x["ti"]])}</td>'
                        + (f'<td class="t hm">{E(x["p"])}</td>' if show_price else '') +
                        f'<td class="n">{g(x["v"])} Gold</td></tr>' for i, x in enumerate(rows, 1)) + '</table>')
    body = f'''<div class="crumb"><a href="/">GoldLine</a> › SDRP values</div>
<h1>SDRP values list</h1>
<p class="lead">Trading values in Gold for every car in San Diego Roleplay, updated {UPDATED}. Tap a car for serial and upgrade values, or check a whole trade in the <a href="/#calculator">Trade Lab</a>.</p>
<div class="sec"><h2>Limited &amp; special cars</h2><p style="color:var(--mut);margin-top:-6px">Base values for a high serial number. Lower serials are worth more.</p>{table(special, False)}</div>
<div class="sec"><h2>Cash cars</h2><p style="color:var(--mut);margin-top:-6px">Estimated from shop price, demand and Trading Hub supply.</p>{table(cash, True)}</div>
<div class="sec faq"><h2>FAQ</h2>{''.join(f'<h3>{E(q)}</h3><p>{E(a)}</p>' for q,a in faqs)}</div>
'''
    return HEAD.format(title=E(title), desc=E(desc), url=SITE + '/values/', ogimg=f'\n<meta property="og:image" content="{SITE}/img/brand/og.jpg">', ld=ld) + body + FOOT.format(year=TODAY.year, updated=UPDATED)

def main():
    D = asyncio.run(extract())
    cars = D['cars']
    # similar-value cars: closest values, excluding itself
    for x in cars:
        rel = sorted((y for y in cars if y is not x), key=lambda y: abs(y['v'] - x['v']))[:6]
        d = ROOT / 'cars' / x['id']; d.mkdir(parents=True, exist_ok=True)
        (d / 'index.html').write_text(car_page(x, D, rel))
    (ROOT / 'values').mkdir(exist_ok=True)
    (ROOT / 'values' / 'index.html').write_text(values_page(D))
    urls = [('/', '1.0'), ('/values/', '0.9')] + [(f'/cars/{x["id"]}/', '0.8') for x in sorted(cars, key=lambda x: -x['v'])] + \
           [('/about.html', '0.4'), ('/privacy.html', '0.2'), ('/terms.html', '0.2'), ('/contact.html', '0.3')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY.isoformat()}</lastmod><priority>{p}</priority></url>\n' for u, p in urls) + '</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sm)
    print(f'built {len(cars)} car pages, values page, sitemap with {len(urls)} urls')

if __name__ == '__main__':
    main()
