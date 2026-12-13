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
              const ser = [1,2,3,5,10,25,100,500,1000,2000], ups = [0,250000,1000000,2500000,5000000,10000000];
              return {
                calc: G.CALC, rates: [25000,50000,110000,250000,500000,1000000,2500000,5000000,10000000].map(c => [c, Math.round(G.rateAt(c))]), tiers: G.TIERS.map(t => t[0]), body: G.BODY, cl: G.CL, dem: G.DEM, miss: G.MISS,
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
ol.st{{padding-left:22px}}ol.st li{{margin:0 0 12px}}.gl2{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}}.gl2 a{{display:block;border:1px solid var(--line);border-radius:16px;padding:18px;text-decoration:none;color:var(--ink);background:var(--bg)}}.gl2 a:hover{{border-color:#e3aa10}}.gl2 b{{display:block;font-size:18px;margin-bottom:4px}}.gl2 span{{color:var(--mut);font-size:14px}}.up{{border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin-bottom:16px}}.up h2{{margin:0 0 2px}}.up .d{{color:var(--mut);font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}}.pill{{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(255,213,74,.18);border:1px solid rgba(227,170,16,.45);font-size:13px;font-weight:700;margin:4px 4px 0 0;text-decoration:none;color:var(--ink)}}td.up1{{color:#138a3e}}td.dn1{{color:#c4362c}}@media(max-width:820px){{.gl2{{grid-template-columns:1fr}}}}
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
<nav class="nav2" aria-label="Main"><a href="/values/">Values</a><a href="/#calculator">Trade Lab</a><a href="/guides/">Guides</a><a class="hide" href="/updates/">Updates</a></nav></div></header>
<main><div class="wrap">
'''

FOOT = '''</div></main>
<footer><div class="wrap">
<nav class="fl" aria-label="Site"><a href="https://discord.gg/UNhfeWVxs6" target="_blank" rel="noopener">Discord: TradeDiego</a><a href="/">Home</a><a href="/values/">All SDRP values</a><a href="/guides/">Guides</a><a href="/updates/">Update log</a><a href="/about.html">About</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a><a href="/contact.html">Contact</a></nav>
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
        if x['c'] == 'Xmas':
            return (f"The {x['n']} is a Christmas car with a serial number, so its base value comes from the game itself. "
                    f"That base is for a high serial: lower serials are rarer and trade for more.")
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
    js = ("(()=>{const B=%d,L=%s,T=%s,M=%s,U=%d;const sm=a=>{for(const[m,x]of T)if(a<=m)return x;return 1};const $=i=>document.getElementById(i);"
          "const sn=()=>{const v=+($('csn')||{}).value;return Number.isInteger(v)&&v>=1&&v<=100000?v:0};"
          "const up=()=>{let s=$('cup').value.toLowerCase().replace(/[$,\\s]/g,'');const m=s.match(/^(\\d*\\.?\\d+)([km]?)$/);if(!m)return 0;return Math.min(U,Math.max(0,+m[1]*(m[2]==='m'?1e6:m[2]==='k'?1e3:1)))};"
          "const f=()=>{const a=sn(),u=up();let v=B*(L&&a?sm(a):1)+u/1e6*M;$('cvv').textContent=Math.round(v).toLocaleString('en-US');"
          "$('cvn').textContent=[a?'serial #'+a:'',u?'$'+(u>=1e6?(u/1e6).toFixed(u%%1e6?1:0)+'M':Math.round(u/1e3)+'k')+' upgrades':''].filter(Boolean).join(' · ')||(L?'high serial, no upgrades':'no upgrades')};"
          "document.querySelectorAll('.calcb input').forEach(i=>i.addEventListener('input',f));"
          "document.querySelectorAll('.calcb [data-s]').forEach(b=>b.onclick=()=>{$('csn').value=b.dataset.s;f()});"
          "document.querySelectorAll('.calcb [data-u]').forEach(b=>b.onclick=()=>{$('cup').value=b.textContent;f()});f()})()"
          ) % (x['v'], 'true' if x['lim'] else 'false', json.dumps(C['T']), C['PER_M'], C['UPMAX'])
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
         + (f" Every $1M of upgrades adds about 95 Gold, so one with $10M of upgrades is worth about {g(x['upg'][-1][1])} Gold." if x['upg'] else "")),
        (f"How do you get the {n}?", how_get),
        ("Do upgrades and serial numbers change the value?",
         ("Yes. Lower serial numbers are worth more, and every $1M of upgrades adds about 95 Gold, up to $10M." if x['lim'] else
          "Upgrades do: every $1M of upgrades adds about 95 Gold, up to $10M. This car has no serial numbers.")),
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
<p style="margin-top:12px;opacity:.8">Want to sell or buy one? Join <a href="https://discord.gg/UNhfeWVxs6" target="_blank" rel="noopener"><b>TradeDiego</b></a>, GoldLine's official Discord server.</p>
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


# ---------- guide pages ----------
GUIDES = [
    ('/guides/serial-values/', 'SDRP serial values', 'How much a low serial number adds to a Limited, with a full table.'),
    ('/guides/best-cars/', 'Best cars in SDRP', 'Most valuable, fastest, quickest and best cheap cars.'),
    ('/guides/how-to-trade/', 'How to trade in SDRP', 'A beginner guide to fair trades at the Trading Hub.'),
    ('/guides/gold-to-cash/', 'SDRP Gold to Cash', 'How Gold and Cash compare for cars of different prices.'),
    ('/updates/', 'SDRP update log', 'New cars and value changes from every update.'),
]

def faq_ld(faqs, crumbs):
    items = [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(crumbs)]
    out = [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}]
    if faqs:
        out.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]})
    return json.dumps(out, ensure_ascii=False).replace('</', '<\\/')

def guide_page(path, title, desc, h1, lead, body, faqs=(), crumb=None):
    crumbs = [('GoldLine', '/'), ('Guides', '/guides/')] + ([(crumb, path)] if crumb else [])
    cr = ' › '.join(f'<a href="{u}">{E(n)}</a>' for n, u in crumbs[:-1]) + f' › {E(crumbs[-1][0])}'
    more = ''.join(f'<a href="{u}"><b>{E(n)}</b><span>{E(d)}</span></a>' for u, n, d in GUIDES if u != path)
    html_ = (f'<div class="crumb">{cr}</div><h1>{E(h1)}</h1><p class="lead">{lead}</p>{body}'
             + (f'<div class="sec faq"><h2>FAQ</h2>' + ''.join(f'<h3>{E(q)}</h3><p>{E(a)}</p>' for q, a in faqs) + '</div>' if faqs else '')
             + (f'<div class="sec"><h2>More guides</h2><div class="gl2">{more}</div></div>' if crumb else ''))
    return HEAD.format(title=E(title), desc=E(desc), url=SITE + path, ogimg=f'\n<meta property="og:image" content="{SITE}/img/brand/og.jpg">',
                       ld=faq_ld(list(faqs), crumbs)) + html_ + FOOT.format(year=TODAY.year, updated=UPDATED)

def car_link(x):
    return f'<a href="/cars/{x["id"]}/">{E(x["n"])}</a>'

def tbl(head, rows, right=()):
    h = ''.join(f'<th{" style=\"text-align:right\"" if i in right else ""}>{E(c)}</th>' for i, c in enumerate(head))
    b = ''.join('<tr>' + ''.join(f'<td{" class=\"n\"" if i in right else ""}>{c}</td>' for i, c in enumerate(r)) + '</tr>' for r in rows)
    return f'<table class="vl"><tr>{h}</tr>{b}</table>'

def build_guides(D):
    cars = D['cars']; C = D['calc']; by = {x['n']: x for x in cars}
    T = C['T']; per_m = C['PER_M']
    pages = {}
    # serial values
    lims = sorted([x for x in cars if x['lim']], key=lambda x: -x['v'])
    rng, lo = [], 1
    for hi, m in T:
        rng.append([f'#{lo:,}' if lo == hi else f'#{lo:,}–#{hi:,}', f'+{round((m - 1) * 100):,}%', f'{m:g}×']); lo = hi + 1
    rng.append([f'#{lo:,}+ or no serial', '+0%', '1×'])
    def sm(s):
        for hi, m in T:
            if s <= hi: return m
        return 1
    ex = [[car_link(x), f'{g(x["v"])}', f'{g(x["v"] * sm(1))}', f'{g(x["v"] * sm(10))}', f'{g(x["v"] * sm(100))}'] for x in lims[:12]]
    body = (f'<div class="sec"><h2>Serial bonus table</h2><p>Every Limited has a serial number. The lower it is, the rarer and more valuable the car. '
            f'GoldLine multiplies the base value (a high serial) by these amounts:</p>{tbl(["Serial", "Bonus", "Value"], rng, (1, 2))}</div>'
            f'<div class="sec"><h2>Example: the top Limiteds by serial</h2><p>Values in Gold, with no upgrades.</p>{tbl(["Car", "Base", "#1", "#10", "#100"], ex, (1, 2, 3, 4))}</div>'
            f'<div class="sec"><h2>Do upgrades stack with serials?</h2><p>Yes. Upgrades add a set amount on top: every $1M of upgrades adds about {round(per_m)} Gold, counted up to $10M ({g(per_m * 10)} Gold). '
            f'So a car with a #7 serial and $5M of upgrades is worth its base × 8.5, plus {g(per_m * 5)} Gold.</p>'
            f'<p>Use the price calculator on any <a href="/values/">car page</a> to work out an exact value, or check a whole trade in the <a href="/#calculator">Trade Lab</a>.</p></div>')
    faqs = [('What is a good serial in SDRP?', 'Anything in the single digits is very rare and worth many times the base value. Serials up to about #500 still carry a clear premium, and above #2,000 the serial adds nothing.'),
            ('How much is a #1 serial worth?', 'GoldLine values a #1 at 26 times the car\'s base value, because there is only one of it.'),
            ('Which cars have serial numbers?', 'Every Limited, plus the Velarri GP-01.')]
    pages['/guides/serial-values/'] = guide_page('/guides/serial-values/', f'SDRP Serial Values: How Much Low Serials Are Worth ({MONTH}) | GoldLine',
        'How much a low serial number adds to a Limited in San Diego Roleplay (SDRP), from #1 to #2,000, with examples for every top Limited.',
        'SDRP serial values', 'How much a low serial number adds to a Limited in San Diego Roleplay, from #1 to #2,000.', body, faqs, 'Serial values')
    # best cars
    top = sorted(cars, key=lambda x: -x['v'])[:10]
    fast = sorted([x for x in cars if x['s']], key=lambda x: -x['s'])[:10]
    def z(x):
        try: return float(str(x['z']).rstrip('s'))
        except: return 99
    quick = sorted([x for x in cars if z(x) < 99], key=z)[:10]
    cheap = sorted([x for x in cars if x['cp'] and x['cp'] <= 250000 and x['s']], key=lambda x: -x['s'])[:10]
    dem = sorted([x for x in cars if x['d'] >= 4], key=lambda x: (-x['d'], -x['v']))[:10]
    body = (f'<div class="sec"><h2>Most valuable cars</h2>{tbl(["#", "Car", "Value"], [[i, car_link(x), g(x["v"]) + " Gold"] for i, x in enumerate(top, 1)], (2,))}</div>'
            f'<div class="sec"><h2>Fastest cars (top speed)</h2>{tbl(["#", "Car", "Top speed", "Value"], [[i, car_link(x), f"{x[chr(115)]} mph", g(x["v"]) + " Gold"] for i, x in enumerate(fast, 1)], (2, 3))}</div>'
            f'<div class="sec"><h2>Quickest cars (0–60 mph)</h2>{tbl(["#", "Car", "0–60", "Value"], [[i, car_link(x), E(x["z"]), g(x["v"]) + " Gold"] for i, x in enumerate(quick, 1)], (2, 3))}</div>'
            f'<div class="sec"><h2>Best cheap cars (shop price up to $250k)</h2>{tbl(["#", "Car", "Shop price", "Top speed"], [[i, car_link(x), E(x["p"]), f"{x[chr(115)]} mph"] for i, x in enumerate(cheap, 1)], (2, 3))}</div>'
            + (f'<div class="sec"><h2>Easiest cars to trade (high demand)</h2>{tbl(["#", "Car", "Demand", "Value"], [[i, car_link(x), E(D["dem"][x["d"]]), g(x["v"]) + " Gold"] for i, x in enumerate(dem, 1)], (3,))}</div>' if dem else ''))
    faqs = [('What is the best car in SDRP?', f'By value, the {top[0]["n"]} at {g(top[0]["v"])} Gold. By top speed, the {fast[0]["n"]} at {fast[0]["s"]} mph.'),
            ('What is the fastest car in SDRP?', f'The {fast[0]["n"]}, with a top speed of {fast[0]["s"]} mph.')]
    pages['/guides/best-cars/'] = guide_page('/guides/best-cars/', f'Best Cars in SDRP ({MONTH}): Fastest, Most Valuable & Best Cheap | GoldLine',
        f'The best cars in San Diego Roleplay (SDRP): the most valuable, the fastest, the quickest 0–60 and the best cheap cars. Updated {MONTH}.',
        'Best cars in SDRP', f'The most valuable, fastest and best cheap cars in San Diego Roleplay, from GoldLine\'s data. Updated {UPDATED}.', body, faqs, 'Best cars')
    # how to trade
    body = ('<div class="sec"><h2>Step by step</h2><ol class="st">'
            '<li><b>Know what your car is worth.</b> Look it up on the <a href="/values/">SDRP values list</a>. For a Limited, add its serial on the car page, since low serials are worth far more.</li>'
            '<li><b>Count your upgrades.</b> Customization adds value: every $1M of upgrades adds about ' + str(round(per_m)) + ' Gold on GoldLine, counted up to $10M.</li>'
            '<li><b>Check the whole offer.</b> Put both sides into the <a href="/#calculator">Trade Lab</a>, cars and any Gold included. It tells you if the trade is a win, fair or a loss, and by how much.</li>'
            '<li><b>Look at demand, not just value.</b> A high-demand car is easier to trade on later. The Trade Lab warns you when what you get has lower demand.</li>'
            '<li><b>Ask for a little more.</b> Trades within about 8% either way count as fair. If an offer is a small loss, a little Gold usually fixes it.</li>'
            '<li><b>Trade in game.</b> Use SDRP\'s own trading so both sides are handed over together.</li></ol></div>'
            '<div class="sec"><h2>Staying safe</h2><ul><li>Never give your Roblox password or account to anyone, even for a "middleman".</li>'
            '<li>Don\'t hand items over first in a deal outside the game\'s own trading.</li>'
            '<li>Be careful with offers that look far too good, or that rush you to accept.</li>'
            '<li>Check values yourself rather than trusting a screenshot from the other player.</li></ul></div>')
    faqs = [('What is a fair trade in SDRP?', 'GoldLine counts a trade as fair when both sides are within 8% of each other in value. More than that is a win for one side and a loss for the other.'),
            ('Do upgrades count in trades?', f'Yes. GoldLine adds about {round(per_m)} Gold for every $1M of upgrades, counted up to $10M.')]
    pages['/guides/how-to-trade/'] = guide_page('/guides/how-to-trade/', 'How to Trade in SDRP: Beginner Guide to Fair Trades | GoldLine',
        'How to trade in San Diego Roleplay (SDRP): check values, count serials and upgrades, spot a fair trade and stay safe.',
        'How to trade in SDRP', 'A beginner guide to making fair trades in San Diego Roleplay.', body, faqs, 'How to trade')
    # gold to cash
    rows = [[money(c), f'{g(r)} Cash', f'{g(c / r)} Gold'] for c, r in D['rates']]
    body = (f'<div class="sec"><h2>How GoldLine converts Cash to Gold</h2><p>Gold is what players trade with at the Trading Hub. Cars you buy in the shop with Cash are valued by turning their price into Gold. '
            f'Cheap cars trade at about {g(D["rates"][0][1])} Cash per Gold. For expensive cars, GoldLine uses more Cash for each Gold, so big shop prices do not turn into unrealistic Gold values. The rate levels off at about {g(D["rates"][-1][1])} Cash per Gold.</p>'
            f'{tbl(["Shop price", "Cash per Gold", "Worth about"], rows, (1, 2))}'
            f'<p style="margin-top:12px">Demand and how many are listed at the Trading Hub then move the value up or down. See each car\'s exact value on the <a href="/values/">values list</a>.</p></div>')
    faqs = [('How much Cash is 1 Gold in SDRP?', f'About {g(D["rates"][0][1])} Cash for cheap cars, rising to about {g(D["rates"][-1][1])} Cash per Gold for the most expensive shop cars. These are GoldLine estimates.')]
    pages['/guides/gold-to-cash/'] = guide_page('/guides/gold-to-cash/', 'SDRP Gold to Cash: How Much Is 1 Gold Worth? | GoldLine',
        'How Gold and Cash compare in San Diego Roleplay (SDRP), and how shop prices turn into Gold trading values.',
        'SDRP Gold to Cash', 'How much Cash a Gold is worth in San Diego Roleplay, and how shop prices turn into trading values.', body, faqs, 'Gold to Cash')
    # update log
    ups = json.loads((ROOT / 'tools' / 'updates.json').read_text())
    def fd(d): return datetime.date.fromisoformat(d).strftime('%-d %B %Y')
    blocks = ''
    for u in ups:
        news = ''.join(f'<a class="pill" href="/cars/{by[n]["id"]}/">{E(n)}</a>' if n in by else f'<span class="pill">{E(n)}</span>' for n in u['new'])
        chg = ''
        if u['changes']:
            chg = '<h3 style="margin:14px 0 6px">Value changes</h3>' + tbl(['Car', 'Before', 'After', 'Change'],
                  [[car_link(by[n]) if n in by else E(n), g(a), g(b), f'<span class="{"up1" if b > a else "dn1"}">{"+" if b > a else "−"}{abs(round((b - a) / a * 100)) if a else 0}%</span>'] for n, a, b in u['changes']], (1, 2, 3))
        blocks += f'<div class="up" id="{u["date"]}"><div class="d">{fd(u["date"])}</div><h2>{E(u["title"])}</h2><p>{E(u["note"])}</p>{("<div>New: " + news + "</div>") if news else ""}{chg}</div>'
    pages['/updates/'] = guide_page('/updates/', f'SDRP Update Log: New Cars & Value Changes ({MONTH}) | GoldLine',
        f'Every San Diego Roleplay (SDRP) update: new cars, Limited releases and value changes. Latest: {ups[0]["title"]}.',
        'SDRP update log', f'New cars and value changes from every San Diego Roleplay update. Latest: {E(ups[0]["title"])}.', '<div class="sec">' + blocks + '</div>', (), 'Update log')
    # hub
    hub = ''.join(f'<a href="{u}"><b>{E(n)}</b><span>{E(d)}</span></a>' for u, n, d in GUIDES)
    pages['/guides/'] = guide_page('/guides/', 'SDRP Guides: Values, Serials, Trading & Updates | GoldLine',
        'Guides for San Diego Roleplay (SDRP) traders: serial values, the best cars, how to trade, Gold to Cash and the update log.',
        'SDRP guides', 'Everything you need to trade well in San Diego Roleplay.', f'<div class="sec"><div class="gl2">{hub}</div></div><div class="sec"><p>Looking for a single car? See the <a href="/values/">full SDRP values list</a>.</p></div>')
    for path, html_ in pages.items():
        d = ROOT / path.strip('/'); d.mkdir(parents=True, exist_ok=True); (d / 'index.html').write_text(html_)
    return list(pages)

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
    gp = build_guides(D)
    urls = [('/', '1.0'), ('/values/', '0.9')] + [(u, '0.8' if u == '/updates/' else '0.7') for u in gp] + [(f'/cars/{x["id"]}/', '0.8') for x in sorted(cars, key=lambda x: -x['v'])] + \
           [('/about.html', '0.4'), ('/privacy.html', '0.2'), ('/terms.html', '0.2'), ('/contact.html', '0.3')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY.isoformat()}</lastmod><priority>{p}</priority></url>\n' for u, p in urls) + '</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sm)
    print(f'built {len(cars)} car pages, values page, sitemap with {len(urls)} urls')

if __name__ == '__main__':
    main()
