export interface SheruAdsConfig {
  enabled: boolean;
  adsenseClient: string;
  directLink: string;
  directLinkOnPlay: boolean;
  directLinkOnReward: boolean;
  directLinkEveryMin: number;
  banner320x50: string;
  banner468x60: string;
  banner300x250: string;
  globalHeadScripts: string;
}

export interface BannerSelection {
  code: string;
  width: number;
  height: number;
  slotId: 'banner320x50' | 'banner468x60';
}

export type DirectLinkTriggerKind = 'play' | 'reward' | 'periodic';

declare global {
  interface Window {
    SHERU_ADS_CONFIG?: Partial<SheruAdsConfig>;
  }
}

export const DEFAULT_ADS_CONFIG: SheruAdsConfig = {
  enabled: true,
  adsenseClient: '',
  directLink: '',
  directLinkOnPlay: true,
  directLinkOnReward: true,
  directLinkEveryMin: 5,
  banner320x50: '',
  banner468x60: '',
  banner300x250: '',
  globalHeadScripts: '',
};

const PLACEHOLDER_REGEX = /PASTE\s+(ADSTERRA|MONETAG|ADSENSE|AD\s+CODE)/i;

export function isValidAdSnippet(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_REGEX.test(trimmed)) return false;
  return true;
}

export function isSafeAdUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidAdSenseClient(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  return /^ca-pub-\d{10,20}$/.test(raw.trim());
}

export function normalizeAdsConfig(raw?: Partial<SheruAdsConfig> | null): SheruAdsConfig {
  const src = raw ?? {};
  return {
    enabled: src.enabled !== false,
    adsenseClient: typeof src.adsenseClient === 'string' ? src.adsenseClient.trim() : '',
    directLink: typeof src.directLink === 'string' ? src.directLink.trim() : '',
    directLinkOnPlay: src.directLinkOnPlay !== false,
    directLinkOnReward: src.directLinkOnReward !== false,
    directLinkEveryMin:
      typeof src.directLinkEveryMin === 'number' && Number.isFinite(src.directLinkEveryMin)
        ? Math.max(0, src.directLinkEveryMin)
        : DEFAULT_ADS_CONFIG.directLinkEveryMin,
    banner320x50: typeof src.banner320x50 === 'string' ? src.banner320x50.trim() : '',
    banner468x60: typeof src.banner468x60 === 'string' ? src.banner468x60.trim() : '',
    banner300x250: typeof src.banner300x250 === 'string' ? src.banner300x250.trim() : '',
    globalHeadScripts: typeof src.globalHeadScripts === 'string' ? src.globalHeadScripts.trim() : '',
  };
}

function readLegacyTemplateSnippet(id: string): string {
  if (typeof document === 'undefined') return '';
  const el = document.getElementById(id);
  if (!el) return '';
  const html = (el.innerHTML || '').trim();
  return isValidAdSnippet(html) ? html : '';
}

export function getAdsConfig(): SheruAdsConfig {
  const raw = typeof window !== 'undefined' ? window.SHERU_ADS_CONFIG : undefined;
  const cfg = normalizeAdsConfig(raw);
  // Fallback to legacy <template id="ad320x50"> slots in standalone HTML if ads.js slot is empty
  if (!isValidAdSnippet(cfg.banner320x50)) {
    cfg.banner320x50 = readLegacyTemplateSnippet('ad320x50');
  }
  if (!isValidAdSnippet(cfg.banner468x60)) {
    cfg.banner468x60 = readLegacyTemplateSnippet('ad468x60');
  }
  if (!isValidAdSnippet(cfg.banner300x250)) {
    cfg.banner300x250 = readLegacyTemplateSnippet('ad300x250');
  }
  return cfg;
}

export function selectBottomBanner(
  config: SheruAdsConfig,
  viewportWidth: number
): BannerSelection | null {
  if (!config.enabled) return null;
  const hasDesktop = isValidAdSnippet(config.banner468x60);
  const hasMobile = isValidAdSnippet(config.banner320x50);
  const isWide = viewportWidth >= 520;

  if (isWide && hasDesktop) {
    return { code: config.banner468x60, width: 468, height: 60, slotId: 'banner468x60' };
  }
  if (hasMobile) {
    return { code: config.banner320x50, width: 320, height: 50, slotId: 'banner320x50' };
  }
  if (isWide && hasDesktop) {
    return { code: config.banner468x60, width: 468, height: 60, slotId: 'banner468x60' };
  }
  return null;
}

export function shouldTriggerDirectLink(
  config: SheruAdsConfig,
  lastTriggerMs: number,
  nowMs: number,
  kind: DirectLinkTriggerKind
): boolean {
  if (!config.enabled || !isSafeAdUrl(config.directLink)) return false;
  if (kind === 'play') return config.directLinkOnPlay;
  if (kind === 'reward') return config.directLinkOnReward;
  const cooldownMs = config.directLinkEveryMin * 60_000;
  return cooldownMs === 0 || nowMs - lastTriggerMs >= cooldownMs;
}

export function countActiveAdSlots(config: SheruAdsConfig): number {
  if (!config.enabled) return 0;
  let count = 0;
  if (isValidAdSenseClient(config.adsenseClient)) count += 1;
  if (isSafeAdUrl(config.directLink)) count += 1;
  if (isValidAdSnippet(config.banner320x50)) count += 1;
  if (isValidAdSnippet(config.banner468x60)) count += 1;
  if (isValidAdSnippet(config.banner300x250)) count += 1;
  if (isValidAdSnippet(config.globalHeadScripts)) count += 1;
  return count;
}

export function buildAdIframeSrcDoc(code: string): string {
  return (
    '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;width:100%;height:100%}</style>' +
    '</head><body>' +
    code +
    '</body></html>'
  );
}

let lastDirectLinkAt = 0;
let globalScriptsBootstrapped = false;

export function triggerDirectLinkAd(kind: DirectLinkTriggerKind): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const cfg = getAdsConfig();
  const now = Date.now();
  if (!shouldTriggerDirectLink(cfg, lastDirectLinkAt, now, kind)) {
    return false;
  }
  lastDirectLinkAt = now;
  const link = document.createElement('a');
  link.href = cfg.directLink;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function bootstrapGlobalAds(): void {
  if (globalScriptsBootstrapped || typeof document === 'undefined') return;
  globalScriptsBootstrapped = true;
  const cfg = getAdsConfig();
  if (!cfg.enabled) return;

  // 1. Optional Google AdSense Auto Ads script
  if (isValidAdSenseClient(cfg.adsenseClient)) {
    const existing = document.querySelector('script[data-sheru-adsense="1"]');
    if (!existing) {
      const s = document.createElement('script');
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.dataset.sheruAdsense = '1';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClient)}`;
      document.head.appendChild(s);
    }
  }

  // 2. Optional global scripts (Adsterra Social Bar, Popunder, Monetag Multitag)
  if (isValidAdSnippet(cfg.globalHeadScripts)) {
    const tpl = document.createElement('template');
    tpl.innerHTML = cfg.globalHeadScripts;
    const nodes = Array.from(tpl.content.childNodes);
    for (const node of nodes) {
      if (node.nodeName === 'SCRIPT') {
        const orig = node as HTMLScriptElement;
        const script = document.createElement('script');
        for (const attr of Array.from(orig.attributes)) {
          script.setAttribute(attr.name, attr.value);
        }
        if (orig.textContent) {
          script.textContent = orig.textContent;
        }
        document.body.appendChild(script);
      }
    }
  }
}
