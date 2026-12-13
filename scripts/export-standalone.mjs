import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const downloadsDir = path.join(publicDir, 'downloads');
const stagingDir = path.join(rootDir, 'github-pages-package');

// Ensure old Firebase Hosting artifacts are removed
fs.rmSync(path.join(rootDir, 'firebase-hosting-package'), { recursive: true, force: true });
fs.rmSync(path.join(rootDir, 'sheru-bhai-firebase-hosting.zip'), { force: true });
fs.rmSync(path.join(downloadsDir, 'sheru-bhai-firebase-hosting.zip'), { force: true });

fs.mkdirSync(downloadsDir, { recursive: true });

const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const adsJsPath = path.join(publicDir, 'ads.js');
const adsTxtPath = path.join(publicDir, 'ads.txt');
if (!fs.existsSync(adsJsPath) || !fs.existsSync(adsTxtPath)) {
  console.error('public/ads.js or public/ads.txt not found.');
  process.exit(1);
}

const adsJsContent = fs.readFileSync(adsJsPath, 'utf8');
const distIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
const distAssetsDir = path.join(distDir, 'assets');
if (!fs.existsSync(distAssetsDir)) {
  console.error('dist/assets directory not found.');
  process.exit(1);
}

const assetFiles = fs
  .readdirSync(distAssetsDir)
  .filter((fname) => fs.statSync(path.join(distAssetsDir, fname)).isFile());
console.log('Bundled dist/assets files:', assetFiles);

/* ============================================================================
 * 1. BUILD COMPLETE STANDALONE HTML5 FILE (ZERO EXTERNAL /assets/ REFERENCES)
 *    NOTE: Always use function replacers (() => ...) so '$' / '$&' in minified
 *    JS bundles NEVER trigger String.prototype.replace special patterns!
 * ============================================================================ */
let standaloneHtml = distIndexHtml;
let inlinedCss = '';
let inlinedJs = '';

// Inline all stylesheet <link> tags safely
const cssTagRegex = /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi;
const cssMatches = [...standaloneHtml.matchAll(cssTagRegex)];
for (const m of cssMatches) {
  const relPath = m[1].replace(/^\.?\//, '');
  const fullPath = path.join(distDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing CSS file referenced by dist/index.html: ${relPath}`);
  }
  const cssText = fs.readFileSync(fullPath, 'utf8');
  inlinedCss += cssText + '\n';
  standaloneHtml = standaloneHtml.replace(m[0], () => `<style>\n${cssText}\n</style>`);
}

// Replace external <script src="./ads.js"></script> with inline editable SHERU_ADS_CONFIG
const adsScriptTagRegex = /<script\b[^>]*src=["']\.?\/ads\.js["'][^>]*><\/script>/gi;
standaloneHtml = standaloneHtml.replace(adsScriptTagRegex, () => '');

// Collect & remove external module <script> tags, then inline them cleanly before </body>
const jsTagRegex = /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>/gi;
const jsMatches = [...standaloneHtml.matchAll(jsTagRegex)];
if (jsMatches.length === 0) {
  throw new Error('No module script tag found in dist/index.html');
}

// Preload base64 data URIs for all bundled images in dist/assets
const imageDataUriMap = new Map();
for (const fname of assetFiles) {
  if (/\.(jpg|jpeg|png|webp|svg)$/i.test(fname)) {
    const ext = path.extname(fname).toLowerCase().replace('.', '');
    const mime =
      ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'svg'
          ? 'image/svg+xml'
          : `image/${ext}`;
    const b64 = fs.readFileSync(path.join(distAssetsDir, fname)).toString('base64');
    imageDataUriMap.set(fname, `data:${mime};base64,${b64}`);
  }
}

for (const m of jsMatches) {
  const relPath = m[1].replace(/^\.?\//, '');
  const fullPath = path.join(distDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing JS file referenced by dist/index.html: ${relPath}`);
  }
  let jsText = fs.readFileSync(fullPath, 'utf8');

  // Replace every image asset URL inside the JS bundle with its base64 data URI
  for (const [fname, dataUri] of imageDataUriMap.entries()) {
    jsText = jsText.split(`./assets/${fname}`).join(dataUri);
    jsText = jsText.split(`/assets/${fname}`).join(dataUri);
    jsText = jsText.split(`assets/${fname}`).join(dataUri);
  }

  inlinedJs += jsText + '\n';
  // Remove original <script src=...> from <head>
  standaloneHtml = standaloneHtml.replace(m[0], () => '');
}

// Escape </script> sequences safely inside inline JS so HTML parser never closes the tag early
const safeInlineAdsJs = adsJsContent.replace(/<\/script/gi, '<\\/script');
const safeInlineJs = inlinedJs.replace(/<\/script/gi, '<\\/script');

const adTemplates = `
<!-- OPTIONAL AD PLACEMENT TEMPLATES (Or edit window.SHERU_ADS_CONFIG below) -->
<template id="ad320x50"></template>
<template id="ad468x60"></template>
<template id="ad300x250"></template>
`;

standaloneHtml = standaloneHtml.replace(
  '</body>',
  () =>
    `${adTemplates}\n<script>\n${safeInlineAdsJs}\n</script>\n<script type="module">\n${safeInlineJs}\n</script>\n</body>`
);

// STRICT VERIFICATION: Standalone HTML must contain ZERO external /assets/index-* or <script src=...> references!
const leftoverScriptSrc = standaloneHtml.match(/<script\b[^>]*\bsrc=["'][^"']*assets\/[^"']*["']/gi);
const leftoverAssetsJs = standaloneHtml.match(/\.?\/assets\/index-[A-Za-z0-9_-]+\.js/g);
const leftoverAssetsCss = standaloneHtml.match(/\.?\/assets\/index-[A-Za-z0-9_-]+\.css/g);
if (leftoverScriptSrc || leftoverAssetsJs || leftoverAssetsCss) {
  console.error('FAILED STANDALONE VERIFICATION:', {
    leftoverScriptSrc,
    leftoverAssetsJs,
    leftoverAssetsCss,
  });
  process.exit(1);
}

fs.writeFileSync(path.join(rootDir, 'sheru-bhai-billionaire.html'), standaloneHtml, 'utf8');
fs.writeFileSync(path.join(downloadsDir, 'sheru-bhai-billionaire.html'), standaloneHtml, 'utf8');

/* ============================================================================
 * 2. BUILD UPGRADED BLOGGER XML THEME (ZERO '$&' CORRUPTION)
 * ============================================================================ */
const safeXmlCss = inlinedCss.replace(/\]\]>/g, ']]]]><![CDATA[>');
const safeXmlAdsJs = adsJsContent.replace(/\]\]>/g, ']]]]><![CDATA[>');
const safeXmlJs = inlinedJs.replace(/\]\]>/g, ']]]]><![CDATA[>');

const bloggerXml = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' expr:dir='data:blog.languageDirection' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
  <meta charset='UTF-8'/>
  <meta content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover' name='viewport'/>
  <title>Sheru Bhai: Indian Business Empire</title>
  <meta content='Rise from a rainy Indian footpath to a galactic business empire as Sheru the White Lion across 61 businesses, 61 managers, 20 story chapters, and rival auctions.' name='description'/>
  <meta content='#08090D' name='theme-color'/>
  <link href='https://fonts.googleapis.com' rel='preconnect'/>
  <link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect'/>
  <link href='https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&amp;family=JetBrains+Mono:wght@600;700;800&amp;family=Outfit:wght@500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@500;600;700;800&amp;display=swap' rel='stylesheet'/>
  <b:skin><![CDATA[
${safeXmlCss}
  ]]></b:skin>
</head>
<body class='bg-[#08090D] text-[#F5F2EA] antialiased overflow-hidden'>
  <div id='root'></div>

  <!-- Preserved Blogger Layout Gadget Slots (Adsterra / Monetag / Firebase Config) -->
  <div style='display:none' aria-hidden='true'>
    <b:section id='pb-barm' name='Mobile Banner Ad (320x50)' showaddelement='true'/>
    <b:section id='pb-bard' name='Desktop Banner Ad (468x60)' showaddelement='true'/>
    <b:section id='pb-mid' name='Optional Popup Ad (300x250)' showaddelement='true'/>
    <b:section id='pb-link' name='Optional Direct Link URL' showaddelement='true'/>
    <b:section id='pb-scripts' name='Optional Global Ad Scripts' showaddelement='true'/>
    <b:section id='pb-firebase' name='Firebase Leaderboard Config (API_KEY &amp; DB_URL)' showaddelement='true'/>
  </div>

  <script>//<![CDATA[
${safeXmlAdsJs}
  //]]></script>
  <script type='module'>//<![CDATA[
${safeXmlJs}
  //]]></script>
</body>
</html>
`;

if (/\.?\/assets\/index-[A-Za-z0-9_-]+\.js/.test(bloggerXml)) {
  throw new Error('FAILED BLOGGER XML VERIFICATION: External /assets/index-*.js reference found!');
}

fs.writeFileSync(path.join(rootDir, 'sheru-bhai-billionaire-blogger-theme.xml'), bloggerXml, 'utf8');
fs.writeFileSync(path.join(downloadsDir, 'sheru-bhai-billionaire-blogger-theme.xml'), bloggerXml, 'utf8');

/* ============================================================================
 * 3. BUILD COMPLETE GITHUB PAGES DEPLOYMENT FOLDER & ZIP ARCHIVE (WITH ADS)
 *    Contains at repo root (ready to drag-and-drop into GitHub):
 *      - index.html      (relative ./assets/* and ./ads.js paths for GitHub Pages)
 *      - ads.js          (editable ads config: Adsterra, Monetag, AdSense, banners)
 *      - ads.txt         (IAB publisher verification at domain root)
 *      - .nojekyll       (ensures GitHub Pages serves all assets directly)
 *      - assets/*        (every required JS, CSS, and image file)
 *      - README-GITHUB-PAGES.txt
 * ============================================================================ */
fs.rmSync(stagingDir, { recursive: true, force: true });
fs.mkdirSync(path.join(stagingDir, 'assets'), { recursive: true });

// Copy index.html, ads.js, ads.txt, .nojekyll, and EVERY file from dist/assets/
fs.copyFileSync(indexHtmlPath, path.join(stagingDir, 'index.html'));
fs.copyFileSync(adsJsPath, path.join(stagingDir, 'ads.js'));
fs.copyFileSync(adsTxtPath, path.join(stagingDir, 'ads.txt'));
fs.writeFileSync(path.join(stagingDir, '.nojekyll'), '', 'utf8');

for (const fname of assetFiles) {
  fs.copyFileSync(path.join(distAssetsDir, fname), path.join(stagingDir, 'assets', fname));
}

// Verify EVERY ./assets/... and /assets/... reference exists in stagingDir/assets/
const verifyRefs = (content, sourceLabel) => {
  const refs = content.match(/\.?\/assets\/[A-Za-z0-9._-]+/g) || [];
  for (const ref of refs) {
    const fileName = ref.replace(/^\.?\/assets\//, '');
    const targetPath = path.join(stagingDir, 'assets', fileName);
    if (!fs.existsSync(targetPath)) {
      throw new Error(`Missing asset referenced by ${sourceLabel}: ${ref}`);
    }
  }
};

const stagedHtml = fs.readFileSync(path.join(stagingDir, 'index.html'), 'utf8');
if (!stagedHtml.includes('./ads.js')) {
  throw new Error('Staged index.html does not load ./ads.js');
}
verifyRefs(stagedHtml, 'github-pages-package/index.html');
for (const fname of assetFiles) {
  if (fname.endsWith('.js') || fname.endsWith('.css')) {
    verifyRefs(
      fs.readFileSync(path.join(stagingDir, 'assets', fname), 'utf8'),
      `github-pages-package/assets/${fname}`
    );
  }
}

const deployReadme = `SHERU BHAI: INDIAN BUSINESS EMPIRE — GITHUB PAGES & ADS GUIDE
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
       - banner320x50: paste your mobile 320x50 HTML/script banner inside backticks (\`...\`)
       - banner468x60: paste your desktop 468x60 HTML/script banner inside backticks (\`...\`)
       - banner300x250: paste your 300x250 Market sponsored card code inside backticks (\`...\`)
       - globalHeadScripts: paste optional Popunder / Social Bar / Monetag tag inside backticks (\`...\`)
  2. Open ads.txt on GitHub and paste your ad network's authorized seller line (e.g. AdSense pub ID).
  3. Commit changes — GitHub Pages updates automatically within ~1 minute!
`;
fs.writeFileSync(path.join(stagingDir, 'README-GITHUB-PAGES.txt'), deployReadme, 'utf8');

// Create ZIP archive using Python's built-in zipfile module
const zipRootPath = path.join(rootDir, 'sheru-bhai-github-pages.zip');
const zipDownloadPath = path.join(downloadsDir, 'sheru-bhai-github-pages.zip');

const pyScript = `
import os, sys, zipfile
src_dir = sys.argv[1]
out_zip = sys.argv[2]
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for root, _, files in os.walk(src_dir):
        for f in sorted(files):
            full = os.path.join(root, f)
            rel = os.path.relpath(full, src_dir)
            zf.write(full, rel)
print("ZIP_CREATED:", out_zip, "ENTRIES:", len(zipfile.ZipFile(out_zip).namelist()))
`;

execFileSync('python3', ['-c', pyScript, stagingDir, zipRootPath], { stdio: 'inherit' });
fs.copyFileSync(zipRootPath, zipDownloadPath);

console.log('SUCCESS: Verified standalone HTML, Blogger XML, and GitHub Pages + Ads ZIP package!');
