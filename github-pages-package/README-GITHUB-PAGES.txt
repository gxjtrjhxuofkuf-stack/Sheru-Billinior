SHERU BHAI: INDIAN BUSINESS EMPIRE — GITHUB PAGES & ADS GUIDE
==============================================================

Files included in this ZIP (ready for GitHub Pages):
  1. index.html               — Game entry page (uses relative ./assets/ paths)
  2. ads.js                   — Editable Ads configuration file (Adsterra, Monetag, AdSense)
  3. ads.txt                  — Publisher verification file for GitHub Pages root
  4. .nojekyll                — Prevents GitHub Pages from ignoring static assets
  5. assets/*                 — Every required JS, CSS, and game image file

HOW TO HOST ON GITHUB PAGES:
  1. Unzip this archive on your computer.
  2. Create a new public repository on GitHub (or open your existing game repo).
  3. Upload all extracted files (index.html, ads.js, ads.txt, .nojekyll, and the assets/ folder)
     into the root of your repository and commit.
  4. Open repository Settings -> Pages -> Source: "Deploy from a branch" -> select "main" / "/ (root)" -> Save.
  5. Your game will go live at: https://<your-username>.github.io/<your-repo>/

HOW TO ADD OR UPDATE ADS ANYTIME (NO REBUILD NEEDED):
  1. Open ads.js right inside GitHub and click the Edit (pencil) icon:
       - adsenseClient: paste your "ca-pub-XXXXXXXXXXXXXXXX" ID (if using Google AdSense)
       - directLink: paste your Adsterra or Monetag Direct Link / Smartlink URL
       - banner320x50: paste your mobile 320x50 HTML/script banner inside backticks (`...`)
       - banner468x60: paste your desktop 468x60 HTML/script banner inside backticks (`...`)
       - banner300x250: paste your 300x250 Market sponsored card code inside backticks (`...`)
       - globalHeadScripts: paste optional Popunder / Social Bar / Monetag tag inside backticks (`...`)
  2. Open ads.txt on GitHub and paste your ad network's authorized seller line (e.g. AdSense pub ID).
  3. Commit changes — GitHub Pages updates automatically within ~1 minute!
