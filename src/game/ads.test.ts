import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdIframeSrcDoc,
  countActiveAdSlots,
  isSafeAdUrl,
  isValidAdSenseClient,
  isValidAdSnippet,
  normalizeAdsConfig,
  selectBottomBanner,
  shouldTriggerDirectLink,
} from './ads';

test('isValidAdSnippet rejects empty strings and placeholder hints', () => {
  assert.equal(isValidAdSnippet(''), false);
  assert.equal(isValidAdSnippet('   '), false);
  assert.equal(isValidAdSnippet('PASTE ADSTERRA 320x50 BANNER CODE HERE'), false);
  assert.equal(isValidAdSnippet('<script src="https://example.com/ad.js"></script>'), true);
});

test('isSafeAdUrl allows http/https and rejects javascript: URLs', () => {
  assert.equal(isSafeAdUrl('https://example.com/smartlink'), true);
  assert.equal(isSafeAdUrl('http://ads.example.com/go'), true);
  assert.equal(isSafeAdUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAdUrl(''), false);
});

test('isValidAdSenseClient validates ca-pub publisher IDs', () => {
  assert.equal(isValidAdSenseClient('ca-pub-1234567890123456'), true);
  assert.equal(isValidAdSenseClient('pub-1234567890123456'), false);
  assert.equal(isValidAdSenseClient(''), false);
});

test('selectBottomBanner chooses 468x60 on desktop and 320x50 on mobile', () => {
  const cfg = normalizeAdsConfig({
    enabled: true,
    banner320x50: '<div>mobile-ad</div>',
    banner468x60: '<div>desktop-ad</div>',
  });
  const desktop = selectBottomBanner(cfg, 1024);
  assert.equal(desktop?.slotId, 'banner468x60');
  assert.equal(desktop?.width, 468);
  assert.equal(desktop?.height, 60);

  const mobile = selectBottomBanner(cfg, 390);
  assert.equal(mobile?.slotId, 'banner320x50');
  assert.equal(mobile?.width, 320);
  assert.equal(mobile?.height, 50);

  const disabled = selectBottomBanner({ ...cfg, enabled: false }, 1024);
  assert.equal(disabled, null);
});

test('shouldTriggerDirectLink respects master toggle, flags, and cooldown', () => {
  const cfg = normalizeAdsConfig({
    enabled: true,
    directLink: 'https://example.com/direct',
    directLinkOnPlay: true,
    directLinkOnReward: true,
    directLinkEveryMin: 5,
  });

  assert.equal(shouldTriggerDirectLink(cfg, 0, 1000, 'play'), true);
  assert.equal(shouldTriggerDirectLink(cfg, 0, 1000, 'reward'), true);
  assert.equal(shouldTriggerDirectLink(cfg, 10_000, 100_000, 'periodic'), false);
  assert.equal(shouldTriggerDirectLink(cfg, 10_000, 10_000 + 5 * 60_000, 'periodic'), true);
  assert.equal(shouldTriggerDirectLink({ ...cfg, enabled: false }, 0, 999_999, 'play'), false);
});

test('countActiveAdSlots and buildAdIframeSrcDoc reflect configured slots accurately', () => {
  const emptyCfg = normalizeAdsConfig({});
  assert.equal(countActiveAdSlots(emptyCfg), 0);

  const populatedCfg = normalizeAdsConfig({
    enabled: true,
    adsenseClient: 'ca-pub-1234567890123456',
    directLink: 'https://example.com/smart',
    banner320x50: '<div>320</div>',
    banner300x250: '<div>300</div>',
  });
  assert.equal(countActiveAdSlots(populatedCfg), 4);

  const doc = buildAdIframeSrcDoc('<div>AD</div>');
  assert.ok(doc.includes('<!DOCTYPE html>'));
  assert.ok(doc.includes('<div>AD</div>'));
});
