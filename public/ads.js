/**
 * ============================================================================
 * SHERU BHAI: INDIAN BUSINESS EMPIRE — ADS CONFIGURATION FILE (ads.js)
 * ============================================================================
 * Edit this file directly in your GitHub repository to turn ads ON or OFF
 * without rebuilding the game!
 *
 * Supported Ad Networks:
 *   - Adsterra (320x50, 468x60, 300x250 banners, Direct Link, Popunder, Social Bar)
 *   - Monetag (Smartlink / Direct Link, In-Page Push, Vignette, Multitag)
 *   - Google AdSense (Auto Ads + ads.txt verification)
 *   - Any custom HTML / JavaScript banner ad code
 * ============================================================================
 */
window.SHERU_ADS_CONFIG = {
  // Master switch: set to false to pause all ads instantly
  enabled: true,

  // 1. GOOGLE ADSENSE (Optional)
  // Example: "ca-pub-1234567890123456" (also add your line to ads.txt)
  adsenseClient: "",

  // 2. DIRECT LINK / SMARTLINK (Adsterra or Monetag)
  // Paste your full https:// direct link URL below. Leave "" to disable.
  directLink: "",
  directLinkOnPlay: true,      // Open Direct Link when player taps START EMPIRE
  directLinkOnReward: true,    // Open Direct Link on "+5 LV BOOST" and "2x Collect"
  directLinkEveryMin: 5,       // Minimum minutes between automatic Direct Link opens

  // 3. STICKY BOTTOM BANNER — MOBILE (320x50)
  // Paste your Adsterra / AdSense 320x50 HTML/script banner code inside backticks (`...`)
  banner320x50: ``,

  // 4. STICKY BOTTOM BANNER — DESKTOP / TABLET (468x60)
  // Paste your Adsterra / AdSense 468x60 HTML/script banner code inside backticks (`...`)
  banner468x60: ``,

  // 5. IN-MARKET SPONSORED CARD (300x250)
  // Shows smoothly inside the Sheru Market business list. Leave empty to hide.
  banner300x250: ``,

  // 6. GLOBAL AD SCRIPTS (Optional: Adsterra Social Bar / Popunder / Monetag Tag)
  // Paste <script ...></script> tags inside backticks (`...`)
  globalHeadScripts: ``,
};
