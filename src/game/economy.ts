import type {
  BusinessDefinition,
  BusinessRuntime,
  BuyMode,
  GameState,
  HustleState,
} from './types';

/**
 * Formats Indian Rupee numbers using authentic Indian numbering scale:
 * K (Thousand), L (Lakh), Cr (Crore), Ar (Arab), Kh (Kharab),
 * Ni (Neel), Pa (Padma), Sh (Shankh), MSh (Maha Shankh)
 */
export function formatINR(value: number, withSymbol = true): string {
  const prefix = withSymbol ? '₹' : '';
  if (!Number.isFinite(value) || value <= 0) return `${prefix}0`;
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs < 1_000) {
    return `${sign}${prefix}${Math.floor(abs).toLocaleString('en-IN')}`;
  }
  if (abs < 100_000) {
    if (abs < 10_000) {
      return `${sign}${prefix}${Math.floor(abs).toLocaleString('en-IN')}`;
    }
    return `${sign}${prefix}${(abs / 1_000).toFixed(2).replace(/\.?0+$/, '')}K`;
  }

  const units: Array<[number, string]> = [
    [1e21, 'MSh'],
    [1e19, 'Sh'],
    [1e17, 'Pa'],
    [1e15, 'Ni'],
    [1e13, 'Kh'],
    [1e11, 'Ar'],
    [1e7, 'Cr'],
    [1e5, 'L'],
  ];

  for (const [threshold, suffix] of units) {
    if (abs >= threshold) {
      const scaled = abs / threshold;
      const formatted = scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);
      return `${sign}${prefix}${formatted.replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1')}${suffix}`;
    }
  }

  return `${sign}${prefix}${Math.floor(abs).toLocaleString('en-IN')}`;
}

export function formatINRVerbose(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value >= 1e7 && value < 1e11) {
    return `${(value / 1e7).toFixed(2)} Crore`;
  }
  if (value >= 1e5 && value < 1e7) {
    return `${(value / 1e5).toFixed(2)} Lakh`;
  }
  return formatINR(value, false);
}

/**
 * Milestone bonuses for businesses:
 * LV 25: 2x Faster
 * LV 50: 2x Faster + 1.5x Profit
 * LV 100: 2x Profit
 * LV 200: 3x Profit
 * LV 400: 4x Profit
 */
export interface BusinessMilestoneInfo {
  speedMultiplier: number;
  profitMultiplier: number;
  nextMilestone: number;
  nextLabel: string;
  prevMilestone: number;
}

export function getBusinessMilestone(level: number): BusinessMilestoneInfo {
  let speedMultiplier = 1;
  let profitMultiplier = 1;

  if (level >= 25) speedMultiplier *= 2;
  if (level >= 50) {
    speedMultiplier *= 2;
    profitMultiplier *= 1.5;
  }
  if (level >= 100) profitMultiplier *= 2;
  if (level >= 200) profitMultiplier *= 3;
  if (level >= 400) profitMultiplier *= 4;

  if (level < 25) {
    return { speedMultiplier, profitMultiplier, prevMilestone: 0, nextMilestone: 25, nextLabel: 'LV 25: 2× FASTER' };
  }
  if (level < 50) {
    return { speedMultiplier, profitMultiplier, prevMilestone: 25, nextMilestone: 50, nextLabel: 'LV 50: 2× SPEED + 1.5× PROFIT' };
  }
  if (level < 100) {
    return { speedMultiplier, profitMultiplier, prevMilestone: 50, nextMilestone: 100, nextLabel: 'LV 100: 2× PROFIT' };
  }
  if (level < 200) {
    return { speedMultiplier, profitMultiplier, prevMilestone: 100, nextMilestone: 200, nextLabel: 'LV 200: 3× PROFIT' };
  }
  if (level < 400) {
    return { speedMultiplier, profitMultiplier, prevMilestone: 200, nextMilestone: 400, nextLabel: 'LV 400: 4× PROFIT' };
  }
  return { speedMultiplier, profitMultiplier, prevMilestone: 400, nextMilestone: 500, nextLabel: 'EMPIRE MASTERED' };
}

export function getSingleBusinessUpgradeCost(def: BusinessDefinition, currentLevel: number): number {
  return Math.floor(def.baseCost * Math.pow(def.costGrowth, currentLevel));
}

export function getMultiBuyQuote(
  def: BusinessDefinition,
  currentLevel: number,
  buyMode: BuyMode,
  cash: number
): { count: number; totalCost: number } {
  const firstCost = getSingleBusinessUpgradeCost(def, currentLevel);
  if (buyMode === 'MAX') {
    if (cash < firstCost) {
      return { count: 1, totalCost: firstCost };
    }
    let count = 0;
    let total = 0;
    let lv = currentLevel;
    // Cap loop at 500 to keep O(1) snappy even at extreme wealth
    while (count < 500) {
      const next = getSingleBusinessUpgradeCost(def, lv);
      if (total + next > cash) break;
      total += next;
      lv += 1;
      count += 1;
    }
    return { count: Math.max(1, count), totalCost: count > 0 ? total : firstCost };
  }

  let total = 0;
  for (let i = 0; i < buyMode; i++) {
    total += getSingleBusinessUpgradeCost(def, currentLevel + i);
  }
  return { count: buyMode, totalCost: total };
}

export function getGlobalProfitMultiplier(state: GameState, now: number): number {
  let mult = 1;
  // Legend Stars: +35% permanent profit per star
  mult *= 1 + state.legendStars * 0.35;
  // Auctions won: +15% permanent profit per won auction
  mult *= 1 + state.auctionsWon.length * 0.15;
  // Claimed story bonuses: +5% per claimed chapter
  mult *= 1 + state.claimedStories.length * 0.05;
  // Temporary boosts
  if (state.boost2xUntil > now) mult *= 2;
  if (state.blessUntil > now) mult *= 2;
  if (state.rushActiveUntil > now) mult *= 3;
  return mult;
}

export function getBusinessCycleDuration(def: BusinessDefinition, runtime: BusinessRuntime): number {
  const milestone = getBusinessMilestone(runtime.level);
  const managerSpeedBonus = runtime.managerHired ? 1 + (runtime.managerLevel - 1) * 0.12 : 1;
  return Math.max(0.25, def.cycleSec / (milestone.speedMultiplier * managerSpeedBonus));
}

export function getBusinessCyclePayout(
  def: BusinessDefinition,
  runtime: BusinessRuntime,
  globalMultiplier: number
): number {
  if (runtime.level <= 0) return 0;
  const milestone = getBusinessMilestone(runtime.level);
  const managerProfitBonus = runtime.managerHired ? 1 + runtime.managerLevel * 0.25 : 1;
  return def.baseIncome * runtime.level * milestone.profitMultiplier * managerProfitBonus * globalMultiplier;
}

export function getBusinessIncomePerSec(
  def: BusinessDefinition,
  runtime: BusinessRuntime,
  globalMultiplier: number
): number {
  if (runtime.level <= 0) return 0;
  const payout = getBusinessCyclePayout(def, runtime, globalMultiplier);
  const duration = getBusinessCycleDuration(def, runtime);
  return payout / duration;
}

export function getTotalAutoIncomePerSec(
  defs: BusinessDefinition[],
  state: GameState,
  now: number
): number {
  const globalMult = getGlobalProfitMultiplier(state, now);
  let total = 0;
  for (let i = 0; i < defs.length; i++) {
    const rt = state.businesses[i];
    if (rt && rt.level > 0 && rt.managerHired) {
      total += getBusinessIncomePerSec(defs[i], rt, globalMult);
    }
  }
  return total;
}

export function getTotalPotentialIncomePerSec(
  defs: BusinessDefinition[],
  state: GameState,
  now: number
): number {
  const globalMult = getGlobalProfitMultiplier(state, now);
  let total = 0;
  for (let i = 0; i < defs.length; i++) {
    const rt = state.businesses[i];
    if (rt && rt.level > 0) {
      total += getBusinessIncomePerSec(defs[i], rt, globalMult);
    }
  }
  return total;
}

/**
 * Sheru's Hustle tap economics
 */
export function getHustleUpgradeCost(
  kind: keyof HustleState,
  currentLv: number
): number {
  const baseMap: Record<keyof HustleState, number> = {
    tapPowerLv: 55,
    critChanceLv: 180,
    tapMultiplierLv: 450,
    goldenTapLv: 1_200,
    auraPowerLv: 800,
  };
  const growthMap: Record<keyof HustleState, number> = {
    tapPowerLv: 1.24,
    critChanceLv: 1.48,
    tapMultiplierLv: 1.55,
    goldenTapLv: 1.65,
    auraPowerLv: 1.52,
  };
  return Math.floor(baseMap[kind] * Math.pow(growthMap[kind], currentLv));
}

export function getTapBaseReward(
  state: GameState,
  autoIncomePerSec: number,
  now: number
): number {
  const h = state.hustle;
  const hustleMilestoneMult =
    h.tapPowerLv >= 100 ? 8 : h.tapPowerLv >= 50 ? 4 : h.tapPowerLv >= 10 ? 2 : 1;
  const flatBase = (1 + h.tapPowerLv * 2.5 + Math.pow(h.tapPowerLv, 1.35) * 0.9) * hustleMilestoneMult;
  const tapMult = 1 + h.tapMultiplierLv * 0.45;
  const incomeSynergy = autoIncomePerSec * (0.04 + h.tapMultiplierLv * 0.015);
  const globalMult = getGlobalProfitMultiplier(state, now);
  const auraMult = state.auraActiveUntil > now ? 3 + Math.min(2, h.auraPowerLv * 0.25) : 1;
  return Math.max(1, Math.round((flatBase * tapMult * globalMult + incomeSynergy) * auraMult));
}

export function getCritChance(h: HustleState): number {
  return Math.min(0.65, 0.05 + h.critChanceLv * 0.03);
}

export function getGoldenTapChance(h: HustleState): number {
  return Math.min(0.30, 0.01 + h.goldenTapLv * 0.018);
}

export function getAuraDurationMs(h: HustleState): number {
  return (12 + Math.min(18, h.auraPowerLv * 1.5)) * 1000;
}

export function getAuraChargePerTap(h: HustleState): number {
  return 4 + Math.min(6, h.auraPowerLv * 0.55);
}

/**
 * Offline earnings calculation:
 * Only managed businesses earn offline, capped at 4 hours (14400s),
 * minimum away duration 45 seconds.
 */
export function calculateOfflineEarnings(
  defs: BusinessDefinition[],
  state: GameState,
  now: number
): { earned: number; awaySeconds: number } {
  const elapsedSec = Math.max(0, Math.floor((now - state.lastSavedAt) / 1000));
  if (elapsedSec < 45) return { earned: 0, awaySeconds: elapsedSec };
  const cappedSec = Math.min(elapsedSec, 4 * 3600);
  const autoPerSec = getTotalAutoIncomePerSec(defs, state, now);
  if (autoPerSec <= 0) return { earned: 0, awaySeconds: cappedSec };
  // 80% offline efficiency (fair idle standard)
  return {
    earned: Math.floor(autoPerSec * cappedSec * 0.8),
    awaySeconds: cappedSec,
  };
}

/**
 * Rebirth & Legend Stars calculation:
 * Unlocks once totalEarned >= 10 Crore (1e8)
 */
export const REBIRTH_MIN_EARNED = 1e8; // ₹10 Crore

export function calculatePendingLegendStars(totalEarned: number): number {
  if (totalEarned < REBIRTH_MIN_EARNED) return 0;
  return Math.max(1, Math.floor(Math.pow(totalEarned / REBIRTH_MIN_EARNED, 0.42) * 3));
}

export function getPlayerLevel(state: GameState): number {
  const businessLevels = state.businesses.reduce((acc, b) => acc + b.level, 0);
  const managerLevels = state.businesses.reduce((acc, b) => acc + (b.managerHired ? b.managerLevel : 0), 0);
  return Math.max(1, Math.floor(1 + businessLevels / 8 + managerLevels / 3 + state.hustle.tapPowerLv / 4 + state.rebirthCount * 10));
}

export function getEmpireScore(state: GameState): number {
  const earnedFactor = Math.floor(Math.log10(Math.max(10, state.lifetimeEarned)) * 120);
  const ownedCount = state.businesses.filter((b) => b.level > 0).length;
  const managerCount = state.businesses.filter((b) => b.managerHired).length;
  return (
    earnedFactor +
    ownedCount * 45 +
    managerCount * 60 +
    state.claimedTrophies.length * 100 +
    state.auctionsWon.length * 180 +
    state.legendStars * 250
  );
}
