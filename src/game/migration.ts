import { BUSINESSES } from './data';
import { calculatePendingLegendStars } from './economy';
import type {
  BusinessRuntime,
  DailyMission,
  GameState,
  LegacySaveV1,
} from './types';

export const SAVE_KEY_V2 = 'sheru_empire_v2';
export const SAVE_KEY_V1 = 'sheru_billionaire_v1';

export function getTodayDateKey(now = Date.now()): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDailyMissions(scaleBase: number): DailyMission[] {
  const baseReward = Math.max(500, Math.floor(scaleBase * 0.25));
  return [
    {
      id: 'dm_taps',
      type: 'taps',
      title: 'Tap Sheru 60 times',
      target: 60,
      progress: 0,
      rewardCash: baseReward,
      claimed: false,
    },
    {
      id: 'dm_upgrades',
      type: 'upgrades',
      title: 'Upgrade businesses 10 times',
      target: 10,
      progress: 0,
      rewardCash: Math.floor(baseReward * 1.6),
      claimed: false,
    },
    {
      id: 'dm_aura',
      type: 'aura',
      title: 'Activate 3× Golden Aura 2 times',
      target: 2,
      progress: 0,
      rewardCash: Math.floor(baseReward * 2.2),
      claimed: false,
    },
  ];
}

export function createInitialBusinesses(): BusinessRuntime[] {
  return BUSINESSES.map((_, idx) => ({
    level: idx === 0 ? 1 : 0, // Polish Box starts at LV 1 so player can tap-collect right away
    managerHired: false,
    managerLevel: 1,
    progress: 0,
    running: false,
  }));
}

export function createInitialGameState(now = Date.now()): GameState {
  const today = getTodayDateKey(now);
  return {
    version: 2,
    cash: 25,
    totalEarned: 25,
    lifetimeEarned: 25,
    totalTaps: 0,
    totalUpgrades: 0,
    auraTriggers: 0,
    auraCharge: 0,
    auraActiveUntil: 0,
    boost2xUntil: 0,
    rushActiveUntil: 0,
    blessUntil: 0,
    hustle: {
      tapPowerLv: 1,
      critChanceLv: 0,
      tapMultiplierLv: 0,
      goldenTapLv: 0,
      auraPowerLv: 0,
    },
    businesses: createInitialBusinesses(),
    claimedStories: [],
    claimedTrophies: [],
    auctionsWon: [],
    rebirthCount: 0,
    legendStars: 0,
    daily: {
      streak: 0,
      lastClaimDate: '',
      claimedToday: false,
      missionsDate: today,
      missions: createDailyMissions(2_000),
      bonusChestClaimed: false,
      dailyChallengeDone: false,
      dailyChallengeProgress: 0,
      dailyChallengeTarget: 150,
    },
    miniGames: {
      goldenNotesCaught: 0,
      goldenRainBest: 0,
      goldenRainPlayed: 0,
      businessRushWins: 0,
      taxRaidsSurvived: 0,
      loansRepaid: 0,
    },
    settings: {
      soundOn: true,
      musicOn: true,
      timeOfDay: 'auto',
      playerName: 'Sheru',
      countryCode: 'IN',
      showTutorial: true,
      profileCompleted: false,
    },
    firebase: {
      uid: '',
      token: '',
      refreshToken: '',
      expiresAt: 0,
      lastSentScore: 0,
    },
    migratedFromV1: false,
    lastSavedAt: now,
    createdAt: now,
  };
}

/**
 * Lossless Save Data Migration from old `sheru_billionaire_v1` to `sheru_empire_v2`:
 * Maps old 6 businesses:
 *   0 Chai Thela    -> index 1 (Chai Stall)
 *   1 Dhaba         -> index 15 (Dhaba)
 *   2 Bike Showroom -> index 14 (Garage)
 *   3 Car Showroom  -> index 30 (Automobile Company)
 *   4 5-Star Hotel  -> index 24 (Hotel)
 *   5 Golden Airport-> index 36 (Golden Airport)
 */
const V1_TO_V2_BUSINESS_MAP: Record<number, number> = {
  0: 1,
  1: 15,
  2: 14,
  3: 30,
  4: 24,
  5: 36,
};

export function migrateLegacyV1Save(legacy: LegacySaveV1, now = Date.now()): GameState {
  const base = createInitialGameState(now);
  const cash = Math.max(base.cash, Number(legacy.cash) || 0);
  const earned = Math.max(cash, Number(legacy.earned) || 0);
  const taps = Math.max(0, Math.floor(Number(legacy.taps) || 0));

  base.cash = cash;
  base.totalEarned = earned;
  base.lifetimeEarned = earned;
  base.totalTaps = taps;
  base.boost2xUntil = Number(legacy.boostUntil) || 0;
  base.blessUntil = Number(legacy.blessUntil) || 0;
  base.lastSavedAt = Number(legacy.last) || now;
  base.migratedFromV1 = true;

  // Map legacy look / tap power proportionally
  const legacyLook = Math.max(0, Math.floor(Number(legacy.look) || 0));
  base.hustle.tapPowerLv = Math.max(1, 1 + legacyLook * 5 + Math.floor(taps / 80));

  // Map old 6 business levels and hire their managers automatically so old passive income stays active!
  if (Array.isArray(legacy.lv)) {
    legacy.lv.forEach((lvVal, oldIdx) => {
      const level = Math.max(0, Math.floor(Number(lvVal) || 0));
      const newIdx = V1_TO_V2_BUSINESS_MAP[oldIdx];
      if (newIdx !== undefined && level > 0 && base.businesses[newIdx]) {
        base.businesses[newIdx] = {
          level,
          managerHired: true,
          managerLevel: Math.max(1, Math.floor(level / 10) + 1),
          progress: 0,
          running: true,
        };
      }
    });
  }

  // Ensure Polish Box has Chhotu hired if player already had any v1 business
  if (base.businesses.some((b, idx) => idx > 0 && b.level > 0)) {
    base.businesses[0].level = Math.max(base.businesses[0].level, 5);
    base.businesses[0].managerHired = true;
    base.businesses[0].running = true;
  }

  base.settings.soundOn = legacy.snd !== undefined ? Boolean(legacy.snd) : true;
  if (typeof legacy.name === 'string' && legacy.name.trim()) {
    base.settings.playerName = legacy.name.trim().slice(0, 14);
    if (base.settings.playerName.toLowerCase() !== 'sheru') {
      base.settings.profileCompleted = true;
    }
  }
  if (typeof legacy.cc === 'string' && /^[A-Z]{2}$/.test(legacy.cc)) {
    base.settings.countryCode = legacy.cc;
  }
  base.settings.showTutorial = false;

  // Preserve Firebase auth tokens cleanly
  base.firebase = {
    uid: typeof legacy.uid === 'string' ? legacy.uid : '',
    token: typeof legacy.tok === 'string' ? legacy.tok : '',
    refreshToken: typeof legacy.rtok === 'string' ? legacy.rtok : '',
    expiresAt: Number(legacy.exp) || 0,
    lastSentScore: Number(legacy.sent) || 0,
  };

  return base;
}

export function normalizeLoadedState(raw: Partial<GameState>, now = Date.now()): GameState {
  const fresh = createInitialGameState(now);
  const businesses = createInitialBusinesses();
  if (Array.isArray(raw.businesses)) {
    for (let i = 0; i < businesses.length; i++) {
      const saved = raw.businesses[i];
      if (saved) {
        businesses[i] = {
          level: Math.max(0, Math.floor(Number(saved.level) || 0)),
          managerHired: Boolean(saved.managerHired),
          managerLevel: Math.max(1, Math.floor(Number(saved.managerLevel) || 1)),
          progress: Math.max(0, Math.min(1, Number(saved.progress) || 0)),
          running: Boolean(saved.running) || Boolean(saved.managerHired),
        };
      }
    }
  }
  if (businesses[0].level < 1) businesses[0].level = 1;

  const today = getTodayDateKey(now);
  const savedDaily = raw.daily;
  let daily = { ...fresh.daily, ...(savedDaily ?? {}) };

  if (daily.missionsDate !== today) {
    daily = {
      ...daily,
      missionsDate: today,
      missions: createDailyMissions(Math.max(2_000, Number(raw.totalEarned) || 2_000)),
      bonusChestClaimed: false,
      dailyChallengeDone: false,
      dailyChallengeProgress: 0,
      dailyChallengeTarget: 150,
    };
  }
  if (daily.lastClaimDate === today) {
    daily.claimedToday = true;
  } else {
    daily.claimedToday = false;
  }

  return {
    ...fresh,
    ...raw,
    version: 2,
    cash: Math.max(0, Number(raw.cash) || 0),
    totalEarned: Math.max(0, Number(raw.totalEarned) || 0),
    lifetimeEarned: Math.max(Number(raw.totalEarned) || 0, Number(raw.lifetimeEarned) || 0),
    hustle: { ...fresh.hustle, ...(raw.hustle ?? {}) },
    businesses,
    claimedStories: Array.isArray(raw.claimedStories) ? raw.claimedStories : [],
    claimedTrophies: Array.isArray(raw.claimedTrophies) ? raw.claimedTrophies : [],
    auctionsWon: Array.isArray(raw.auctionsWon) ? raw.auctionsWon : [],
    daily,
    miniGames: { ...fresh.miniGames, ...(raw.miniGames ?? {}) },
    settings: {
      ...fresh.settings,
      ...(raw.settings ?? {}),
      profileCompleted:
        typeof raw.settings?.profileCompleted === 'boolean'
          ? raw.settings.profileCompleted
          : Boolean(
              raw.settings?.playerName &&
                raw.settings.playerName.trim().length >= 2 &&
                raw.settings.playerName.trim().toLowerCase() !== 'sheru'
            ),
    },
    firebase: { ...fresh.firebase, ...(raw.firebase ?? {}) },
  };
}

export function performRebirth(state: GameState, now = Date.now()): GameState | null {
  const gainedStars = calculatePendingLegendStars(state.totalEarned);
  if (gainedStars <= 0) return null;

  const next = createInitialGameState(now);
  next.rebirthCount = state.rebirthCount + 1;
  next.legendStars = state.legendStars + gainedStars;
  next.lifetimeEarned = state.lifetimeEarned;
  next.totalTaps = state.totalTaps;
  next.totalUpgrades = state.totalUpgrades;
  next.auraTriggers = state.auraTriggers;
  next.claimedTrophies = [...state.claimedTrophies];
  next.auctionsWon = [...state.auctionsWon];
  next.daily = { ...state.daily };
  next.miniGames = { ...state.miniGames };
  next.settings = { ...state.settings, showTutorial: false };
  next.firebase = { ...state.firebase };
  next.migratedFromV1 = state.migratedFromV1;
  next.createdAt = state.createdAt;
  // Rebirth headstart bonus based on Legend Stars
  next.cash = 100 + next.legendStars * 250;
  next.totalEarned = next.cash;
  return next;
}

export function loadGameStateFromStorage(now = Date.now()): {
  state: GameState;
  migratedJustNow: boolean;
} {
  try {
    const v2Raw = localStorage.getItem(SAVE_KEY_V2);
    if (v2Raw) {
      const parsed = JSON.parse(v2Raw) as Partial<GameState>;
      return { state: normalizeLoadedState(parsed, now), migratedJustNow: false };
    }
    const v1Raw = localStorage.getItem(SAVE_KEY_V1);
    if (v1Raw) {
      const legacy = JSON.parse(v1Raw) as LegacySaveV1;
      const migrated = migrateLegacyV1Save(legacy, now);
      localStorage.setItem(SAVE_KEY_V2, JSON.stringify(migrated));
      return { state: migrated, migratedJustNow: true };
    }
  } catch {
    // Corrupted storage falls back cleanly
  }
  return { state: createInitialGameState(now), migratedJustNow: false };
}

export function saveGameStateToStorage(state: GameState): void {
  try {
    const payload = { ...state, lastSavedAt: Date.now() };
    localStorage.setItem(SAVE_KEY_V2, JSON.stringify(payload));
  } catch {
    // Ignore quota errors gracefully
  }
}
