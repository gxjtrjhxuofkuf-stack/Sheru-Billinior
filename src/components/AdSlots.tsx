import React, { useEffect, useState } from 'react';
import {
  buildAdIframeSrcDoc,
  getAdsConfig,
  isValidAdSnippet,
  selectBottomBanner,
  type BannerSelection,
} from '../game/ads';

/**
 * Sticky Bottom Banner Ad Slot (320x50 mobile / 468x60 desktop).
 * Renders NOTHING unless the owner pastes an ad snippet in ads.js.
 */
export const BottomAdBanner: React.FC = () => {
  const [banner, setBanner] = useState<BannerSelection | null>(() => {
    if (typeof window === 'undefined') return null;
    return selectBottomBanner(getAdsConfig(), window.innerWidth);
  });

  useEffect(() => {
    const sync = () => {
      setBanner(selectBottomBanner(getAdsConfig(), window.innerWidth));
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  if (!banner) return null;

  return (
    <div
      data-testid="bottom-ad-banner"
      aria-label="Sponsored banner"
      className="shrink-0 w-full bg-[#07080C] border-t border-amber-400/20 py-1 flex items-center justify-center overflow-hidden"
    >
      <iframe
        title="Sponsored Banner"
        width={banner.width}
        height={banner.height}
        scrolling="no"
        frameBorder={0}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
        srcDoc={buildAdIframeSrcDoc(banner.code)}
        className="border-0 block mx-auto bg-transparent max-w-full"
        style={{ width: `${banner.width}px`, height: `${banner.height}px` }}
      />
    </div>
  );
};

/**
 * In-Feed Market Sponsored Card (300x250).
 * Renders NOTHING unless banner300x250 is filled in ads.js.
 */
export const MarketSponsoredCard: React.FC = () => {
  const cfg = getAdsConfig();
  if (!cfg.enabled || !isValidAdSnippet(cfg.banner300x250)) {
    return null;
  }

  return (
    <div
      data-testid="market-ad-card"
      className="rounded-2xl border border-amber-400/25 bg-[#10121B] p-2.5 flex flex-col items-center justify-center gap-1.5"
    >
      <span className="text-[9px] font-heading font-extrabold tracking-[0.18em] text-slate-400 uppercase">
        SPONSORED
      </span>
      <iframe
        title="Sponsored Market Card"
        width={300}
        height={250}
        scrolling="no"
        frameBorder={0}
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
        srcDoc={buildAdIframeSrcDoc(cfg.banner300x250)}
        className="border-0 block mx-auto bg-transparent max-w-full"
        style={{ width: '300px', height: '250px' }}
      />
    </div>
  );
};
