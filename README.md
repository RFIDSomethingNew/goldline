# GoldLine

Unofficial trading values, trade calculator and trade listings for the Roblox game **San Diego Roleplay**.
Static site (one `index.html`, car images in `img/`), with listings stored in Supabase.

## Files
- `index.html`: the whole site
- `img/`: car images (1600×1000 WebP, transparent, shadow built in). File name = car name in lowercase with hyphens.
- `config.js`: Supabase URL and anon key
- `supabase.sql`: database setup (run once)

## Go live (free)

### 1. Listings database (Supabase)
1. Sign up at supabase.com, then **New project** (any name, free plan).
2. Open **SQL Editor**, then **New query**, paste all of `supabase.sql` and click **Run**.
3. Go to **Project Settings**, then **API**. Copy the **Project URL** and the **anon public** key into `config.js`.

### 2. Hosting (Cloudflare Pages)
1. Put this folder in a GitHub repo (e.g. `goldline`).
2. Sign up at dash.cloudflare.com, then go to **Workers & Pages**, **Create**, **Pages** and **Connect to Git**, and pick the repo.
3. Build settings: framework **None**, build command *(empty)*, output directory `/`. Click **Deploy**.
4. The site is live at `goldline.pages.dev` (or the closest free name), and every push to GitHub redeploys it.

## Updating values
Car data is the `RAW` list near the top of the script in `index.html`:
`[name, class, shop price, top speed, 0-60, value, demand 1-5, trend, body, Hub listings, "game"]`
- Limited, Legend and Xmas cars: `value` is the in-game Gold value, marked `"game"`.
- Cash cars: value comes from the shop price via the formula (`ECON` settings: 4,000 Cash/Gold rising to 9,375 for expensive cars).
- Serial pricing: `SER` settings. Customization: `ECO` settings (up to +35% at $10M).

## AdSense
1. Buy the domain (goldline.space) and connect it in repo Settings → Pages → Custom domain.
2. Set `contactEmail` in `config.js` to a real inbox.
3. Sign up at adsense.google.com with the domain, then put your publisher ID in `config.js` (`adsenseClient`)
   and create `ads.txt` with: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
4. In AdSense → Privacy & messaging, turn on the Google consent message (EEA/UK/Swiss visitors).
5. Optional: create display ad units and paste their IDs into `adSlots`.
Pages for review: about.html, privacy.html, terms.html, contact.html. Ads are non-personalized.

## Sale reports
- Run `sales.sql` in Supabase (SQL Editor) once, then add an admin key hash (see the bottom of the file).
- Players use "Report a sale" (car pages, Listings, footer). Reports stay private until approved.
- Review at `/admin.html` with the admin key. Approved sales show on the car page with a 30-day median.

## Search pages (SEO)
After changing car data or values in index.html, rebuild the static pages:
`python3 tools/build_seo.py` (needs Playwright). It regenerates cars/<id>/, values/ and sitemap.xml.
