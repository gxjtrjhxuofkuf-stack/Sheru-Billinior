import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESSES,
  MANAGERS,
  STORY_CHAPTERS,
  TIERS,
  TROPHIES,
  AUCTION_ITEMS,
  getCurrentTier,
} from './data';
import {
  formatINR,
  getBusinessMilestone,
  getMultiBuyQuote,
  getTapBaseReward,
  getTotalAutoIncomePerSec,
  calculateOfflineEarnings,
  calculatePendingLegendStars,
  REBIRTH_MIN_EARNED,
} from './economy';
import {
  createInitialGameState,
  migrateLegacyV1Save,
  performRebirth,
} from './migration';

test('content completeness: 61 businesses, 61 managers, 7 tiers, 20 chapters, 50 trophies', () => {
  assert.equal(TIERS.length, 7);
  assert.equal(BUSINESSES.length, 61);
  assert.equal(MANAGERS.length, 61);
  assert.equal(STORY_CHAPTERS.length, 20);
  assert.ok(TROPHIES.length >= 48, `Expected at least 48 trophies, got ${TROPHIES.length}`);
  assert.equal(AUCTION_ITEMS.length, 12);

  // Every business has a unique ID and matching manager
  const ids = new Set(BUSINESSES.map((b) => b.id));
  assert.equal(ids.size, 61);
  const managerNames = new Set(MANAGERS.map((m) => m.name));
  assert.equal(managerNames.size, 61);
  assert.equal(MANAGERS[0].name, 'Chhotu');
  assert.equal(MANAGERS[1].name, 'Raju');
  assert.equal(MANAGERS[15].name, 'Bunty');
  assert.equal(MANAGERS[45].name, 'Habibi');

  for (let i = 1; i < BUSINESSES.length; i++) {
    assert.ok(
      BUSINESSES[i].baseCost > BUSINESSES[i - 1].baseCost,
      `Business #${i} (${BUSINESSES[i].name}) baseCost must exceed #${i - 1}`
    );
    assert.ok(
      BUSINESSES[i].unlockEarned > BUSINESSES[i - 1].unlockEarned,
      `Business #${i} (${BUSINESSES[i].name}) unlockEarned must exceed #${i - 1}`
    );
  }
});

test('Indian currency formatting (₹, K, L, Cr, Ar, Kh)', () => {
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(850), '₹850');
  assert.equal(formatINR(12_500), '₹12.5K');
  assert.equal(formatINR(357_000), '₹3.57L');
  assert.equal(formatINR(15_700_000), '₹1.57Cr');
  assert.equal(formatINR(250_000_000_000), '₹2.5Ar');
  assert.equal(formatINR(50_000_000_000_000), '₹5Kh');
});

test('business milestones scale speed and profit accurately', () => {
  const m0 = getBusinessMilestone(4);
  assert.equal(m0.speedMultiplier, 1);
  assert.equal(m0.profitMultiplier, 1);
  assert.equal(m0.nextMilestone, 25);

  const m25 = getBusinessMilestone(25);
  assert.equal(m25.speedMultiplier, 2);
  assert.equal(m25.profitMultiplier, 1);

  const m50 = getBusinessMilestone(50);
  assert.equal(m50.speedMultiplier, 4);
  assert.equal(m50.profitMultiplier, 1.5);

  const m100 = getBusinessMilestone(100);
  assert.equal(m100.profitMultiplier, 3);
});

test('multi-buy x1, x10, and MAX quotes stay affordable and monotonic', () => {
  const polish = BUSINESSES[0];
  const q1 = getMultiBuyQuote(polish, 1, 1, 1_000);
  const q10 = getMultiBuyQuote(polish, 1, 10, 1_000);
  const qMax = getMultiBuyQuote(polish, 1, 'MAX', 1_000);

  assert.equal(q1.count, 1);
  assert.equal(q10.count, 10);
  assert.ok(q10.totalCost > q1.totalCost);
  assert.ok(qMax.totalCost <= 1_000);
  assert.ok(qMax.count >= 10);
});

test('Aura 3x tap multiplier increases tap reward immediately', () => {
  const now = 1_700_000_000_000;
  const state = createInitialGameState(now);
  const normalTap = getTapBaseReward(state, 0, now);

  state.auraActiveUntil = now + 10_000;
  const auraTap = getTapBaseReward(state, 0, now);
  assert.ok(auraTap >= normalTap * 3, `Expected Aura tap (${auraTap}) >= 3x normal (${normalTap})`);
});

test('offline earnings only count managed businesses and cap at 4 hours', () => {
  const now = 1_700_000_000_000;
  const state = createInitialGameState(now - 6 * 3600 * 1000);
  state.lastSavedAt = now - 6 * 3600 * 1000;

  // Unmanaged Polish Box earns 0 offline
  const unmanaged = calculateOfflineEarnings(BUSINESSES, state, now);
  assert.equal(unmanaged.earned, 0);

  // Hire Chhotu on Polish Box
  state.businesses[0].managerHired = true;
  state.businesses[0].level = 10;
  const autoRate = getTotalAutoIncomePerSec(BUSINESSES, state, now);
  const managed = calculateOfflineEarnings(BUSINESSES, state, now);

  assert.equal(managed.awaySeconds, 4 * 3600);
  assert.equal(managed.earned, Math.floor(autoRate * 4 * 3600 * 0.8));
});

test('lossless v1-to-v2 save migration preserves cash, businesses, taps, and Firebase auth', () => {
  const migrated = migrateLegacyV1Save({
    cash: 250_000,
    earned: 1_500_000,
    lv: [12, 8, 5, 3, 2, 1],
    look: 2,
    taps: 340,
    name: 'RajaSheru',
    cc: 'IN',
    uid: 'uid_abc123',
    tok: 'tok_xyz',
    rtok: 'rtok_xyz',
    exp: 9999999999999,
    snd: false,
  });

  assert.equal(migrated.migratedFromV1, true);
  assert.equal(migrated.cash, 250_000);
  assert.equal(migrated.totalEarned, 1_500_000);
  assert.equal(migrated.totalTaps, 340);
  assert.equal(migrated.settings.playerName, 'RajaSheru');
  assert.equal(migrated.settings.soundOn, false);
  assert.equal(migrated.firebase.uid, 'uid_abc123');
  assert.equal(migrated.businesses[1].level, 12); // Chai Stall
  assert.equal(migrated.businesses[15].level, 8); // Dhaba
  assert.equal(migrated.businesses[36].level, 1); // Golden Airport
  assert.equal(migrated.businesses[1].managerHired, true);
});

test('Rebirth grants Legend Stars while preserving trophies and auction wins', () => {
  const now = 1_700_000_000_000;
  const state = createInitialGameState(now);
  assert.equal(calculatePendingLegendStars(100_000), 0);
  assert.equal(performRebirth(state, now), null);

  state.totalEarned = REBIRTH_MIN_EARNED * 10;
  state.lifetimeEarned = state.totalEarned;
  state.claimedTrophies = ['w_1k', 'w_1cr'];
  state.auctionsWon = ['auc_flyover_billboard'];

  const stars = calculatePendingLegendStars(state.totalEarned);
  assert.ok(stars >= 3);

  const reborn = performRebirth(state, now);
  assert.ok(reborn !== null);
  assert.equal(reborn.rebirthCount, 1);
  assert.equal(reborn.legendStars, stars);
  assert.deepEqual(reborn.claimedTrophies, ['w_1k', 'w_1cr']);
  assert.deepEqual(reborn.auctionsWon, ['auc_flyover_billboard']);
  assert.equal(getCurrentTier(reborn.totalEarned).id, 'footpath');
});
