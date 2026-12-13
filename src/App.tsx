import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Gavel,
  Globe,
  RotateCcw,
  Sparkles,
  Store,
  Target,
  Users,
} from 'lucide-react';
import {
  BUSINESSES,
  MANAGERS,
  STORY_CHAPTERS,
  TROPHIES,
  getCurrentTier,
} from './game/data';
import {
  calculateOfflineEarnings,
  formatINR,
  getAuraChargePerTap,
  getAuraDurationMs,
  getBusinessCycleDuration,
  getBusinessCyclePayout,
  getCritChance,
  getGlobalProfitMultiplier,
  getGoldenTapChance,
  getHustleUpgradeCost,
  getMultiBuyQuote,
  getTapBaseReward,
  getTotalAutoIncomePerSec,
} from './game/economy';
import {
  getTodayDateKey,
  loadGameStateFromStorage,
  normalizeLoadedState,
  performRebirth,
  saveGameStateToStorage,
} from './game/migration';
import { audioEngine } from './game/audio';
import { bootstrapGlobalAds, triggerDirectLinkAd } from './game/ads';
import { isFirebaseConfigured, syncPlayerLeaderboard } from './game/firebase';
import type {
  AuctionItem,
  BuyMode,
  GameState,
  HustleState,
  ManagerDefinition,
  ScreenId,
  TrophyDefinition,
} from './game/types';
import { StageScene, type FloatingReward } from './components/StageScene';
import { MarketPanel } from './components/MarketPanel';
import {
  BusinessCollectionScreen,
  ManagerCollectionScreen,
  StoryModeScreen,
  TrophyRoomScreen,
} from './components/CollectionScreens';
import {
  AuctionScreen,
  DailyRewardsScreen,
  MissionsScreen,
  RebirthScreen,
} from './components/ProgressionScreens';
import { LeaderboardScreen, SettingsScreen } from './components/SocialAndSettingsScreens';
import {
  ManagerHireModal,
  MiniGamesModal,
  OfflineEarningsModal,
  RandomEventModal,
  SplashScreen,
} from './components/MiniGamesAndModals';
import { BottomAdBanner } from './components/AdSlots';

export default function App() {
  const initialLoad = useMemo(() => loadGameStateFromStorage(Date.now()), []);
  const [state, setState] = useState<GameState>(initialLoad.state);
  const [now, setNow] = useState<number>(() => Date.now());
  const [buyMode, setBuyMode] = useState<BuyMode>(1);
  const [activeScreen, setActiveScreen] = useState<ScreenId>('game');

  // Auto-skip splash when ?autostart=1 is present (supports automated verification)
  const autoStart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);
  const [showSplash, setShowSplash] = useState<boolean>(() => !autoStart);

  // Visual animations & toast feedback
  const [tapAnimKey, setTapAnimKey] = useState(0);
  const [transformAnimKey, setTransformAnimKey] = useState(0);
  const [floats, setFloats] = useState<FloatingReward[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [goldenNotePos, setGoldenNotePos] = useState<{ x: number; y: number } | null>(null);
  const [freeLevelsCooldownEnd, setFreeLevelsCooldownEnd] = useState(0);

  // Modals
  const [showMiniGames, setShowMiniGames] = useState(false);
  const [offlineOffer, setOfflineOffer] = useState<{ earned: number; awaySeconds: number } | null>(null);
  const [hiredModal, setHiredModal] = useState<{ mgr: ManagerDefinition; bizName: string } | null>(null);
  const [randomEvent, setRandomEvent] = useState<'tax' | 'loan' | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const lastTierIndexRef = useRef(getCurrentTier(state.totalEarned).index);
  const floatIdRef = useRef(1);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Mirror game shell state to document.body.dataset.state & bootstrap ads.js scripts
  useEffect(() => {
    document.body.dataset.state = showSplash ? 'title' : 'playing';
  }, [showSplash]);

  useEffect(() => {
    bootstrapGlobalAds();
  }, []);

  // Configure audio engine whenever settings change
  useEffect(() => {
    audioEngine.configure(state.settings.soundOn, state.settings.musicOn);
  }, [state.settings.soundOn, state.settings.musicOn]);

  // Detect Sheru stage evolution & trigger celebration burst!
  const currentTierIndex = getCurrentTier(state.totalEarned).index;
  useEffect(() => {
    if (currentTierIndex > lastTierIndexRef.current) {
      lastTierIndexRef.current = currentTierIndex;
      setTransformAnimKey((k) => k + 1);
      audioEngine.play('celebrate');
      showToast(`SHERU EVOLVED! Welcome to ${getCurrentTier(state.totalEarned).name}!`);
    } else if (currentTierIndex < lastTierIndexRef.current) {
      lastTierIndexRef.current = currentTierIndex;
    }
  }, [currentTierIndex, state.totalEarned, showToast]);

  // Compute offline earnings on start
  useEffect(() => {
    const off = calculateOfflineEarnings(BUSINESSES, initialLoad.state, Date.now());
    if (off.earned >= 10) {
      setOfflineOffer(off);
    }
    if (initialLoad.migratedJustNow) {
      showToast('Legacy Sheru Billionaire save migrated cleanly!');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main 100ms Simulation Tick for all 61 business production progress bars & auto-earnings
  useEffect(() => {
    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const perfNow = performance.now();
      const dt = Math.min(0.25, (perfNow - lastTick) / 1000);
      lastTick = perfNow;
      const wallNow = Date.now();
      setNow(wallNow);

      setState((prev) => {
        const globalMult = getGlobalProfitMultiplier(prev, wallNow);
        let earnedThisTick = 0;
        let changed = false;

        const nextBusinesses = prev.businesses.map((rt, idx) => {
          if (rt.level <= 0) return rt;
          const shouldRun = rt.managerHired || rt.running;
          if (!shouldRun) return rt;

          const def = BUSINESSES[idx];
          const duration = getBusinessCycleDuration(def, rt);
          let nextProg = rt.progress + dt / duration;
          let nextRunning = rt.running || rt.managerHired;

          if (nextProg >= 1) {
            const cyclesCompleted = Math.floor(nextProg);
            const payout = getBusinessCyclePayout(def, rt, globalMult);
            if (rt.managerHired) {
              earnedThisTick += payout * cyclesCompleted;
              nextProg = nextProg - cyclesCompleted;
              nextRunning = true;
            } else {
              earnedThisTick += payout;
              nextProg = 0;
              nextRunning = false;
            }
          }

          if (nextProg !== rt.progress || nextRunning !== rt.running) {
            changed = true;
            return { ...rt, progress: nextProg, running: nextRunning };
          }
          return rt;
        });

        // Natural gentle aura decay when inactive
        let nextAura = prev.auraCharge;
        if (prev.auraActiveUntil <= wallNow && prev.auraCharge > 0) {
          nextAura = Math.max(0, prev.auraCharge - dt * 2.2);
          if (nextAura !== prev.auraCharge) changed = true;
        }

        if (!changed && earnedThisTick <= 0) return prev;

        return {
          ...prev,
          cash: prev.cash + earnedThisTick,
          totalEarned: prev.totalEarned + earnedThisTick,
          lifetimeEarned: prev.lifetimeEarned + earnedThisTick,
          auraCharge: nextAura,
          businesses: nextBusinesses,
        };
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, []);

  // Periodic Auto-Save + Page Exit Save + Occasional Firebase Sync
  useEffect(() => {
    const saveTimer = window.setInterval(() => {
      saveGameStateToStorage(stateRef.current);
    }, 6000);

    const fbTimer = window.setInterval(() => {
      if (isFirebaseConfigured()) {
        syncPlayerLeaderboard(stateRef.current).then((auth) => {
          if (auth) {
            setState((prev) => ({ ...prev, firebase: auth }));
          }
        });
      }
    }, 45_000);

    const onHide = () => saveGameStateToStorage(stateRef.current);
    window.addEventListener('beforeunload', onHide);
    document.addEventListener('visibilitychange', onHide);

    return () => {
      window.clearInterval(saveTimer);
      window.clearInterval(fbTimer);
      window.removeEventListener('beforeunload', onHide);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  // Spawn Random Floating Golden Note Collectible on Stage every ~35s
  useEffect(() => {
    if (showSplash) return;
    const spawner = window.setInterval(() => {
      setGoldenNotePos((curr) => {
        if (curr) return curr;
        return {
          x: 24 + Math.random() * 52,
          y: 26 + Math.random() * 44,
        };
      });
    }, 34_000);
    return () => window.clearInterval(spawner);
  }, [showSplash]);

  // Auto-hide uncollected Golden Note after 10s
  useEffect(() => {
    if (!goldenNotePos) return;
    const t = window.setTimeout(() => setGoldenNotePos(null), 10_000);
    return () => window.clearTimeout(t);
  }, [goldenNotePos]);

  const autoPerSec = useMemo(
    () => getTotalAutoIncomePerSec(BUSINESSES, state, now),
    [state, now]
  );

  // Badge counts for left rail icons
  const unclaimedStories = useMemo(
    () =>
      STORY_CHAPTERS.filter(
        (ch) => state.lifetimeEarned >= ch.unlockEarned && !state.claimedStories.includes(ch.id)
      ).length,
    [state.lifetimeEarned, state.claimedStories]
  );

  const unclaimedTrophies = useMemo(
    () =>
      TROPHIES.filter(
        (tr) => !state.claimedTrophies.includes(tr.id) && tr.check(state).unlocked
      ).length,
    [state]
  );

  const hasDailyBadge =
    !state.daily.claimedToday ||
    state.daily.missions.some((m) => m.progress >= m.target && !m.claimed);

  const pushFloat = useCallback(
    (x: number, y: number, text: string, variant: FloatingReward['variant'] = 'normal') => {
      const id = floatIdRef.current++;
      setFloats((prev) => [...prev.slice(-10), { id, x, y, text, variant }]);
      window.setTimeout(() => {
        setFloats((prev) => prev.filter((f) => f.id !== id));
      }, 950);
    },
    []
  );

  const handleStartGame = useCallback(
    (profile?: { playerName: string; countryCode: string }) => {
      audioEngine.unlock();
      audioEngine.play('celebrate');
      triggerDirectLinkAd('play');
      if (profile) {
        setState((prev) => {
          const next: GameState = {
            ...prev,
            settings: {
              ...prev.settings,
              playerName: profile.playerName,
              countryCode: profile.countryCode,
              profileCompleted: true,
            },
          };
          saveGameStateToStorage(next);
          if (isFirebaseConfigured()) {
            syncPlayerLeaderboard(next).then((auth) => {
              if (auth) {
                setState((curr) => ({ ...curr, firebase: auth }));
              }
            });
          }
          return next;
        });
        showToast(`Welcome, ${profile.playerName}! Rise to #1 on World Rankings!`);
      }
      setShowSplash(false);
    },
    [showToast]
  );

  /* ==================== CORE PLAYER ACTIONS ==================== */
  const handleTapSheru = useCallback(
    (clientX: number, clientY: number, rect: DOMRect) => {
      audioEngine.unlock();
      triggerDirectLinkAd('periodic');
      const wallNow = Date.now();
      const s = stateRef.current;
      const baseAuto = getTotalAutoIncomePerSec(BUSINESSES, s, wallNow);
      let reward = getTapBaseReward(s, baseAuto, wallNow);
      let variant: FloatingReward['variant'] = 'normal';

      const roll = Math.random();
      if (roll < getGoldenTapChance(s.hustle)) {
        reward *= 15;
        variant = 'golden';
        audioEngine.play('golden');
      } else if (roll < getGoldenTapChance(s.hustle) + getCritChance(s.hustle)) {
        reward *= 5;
        variant = 'crit';
        audioEngine.play('crit');
      } else {
        audioEngine.play('tap');
      }

      const relX = rect.width > 0 ? Math.max(18, Math.min(82, ((clientX - rect.left) / rect.width) * 100)) : 50;
      const relY = rect.height > 0 ? Math.max(18, Math.min(72, ((clientY - rect.top) / rect.height) * 100)) : 45;
      const label =
        variant === 'golden'
          ? `GOLDEN! +${formatINR(reward)}`
          : variant === 'crit'
            ? `CRIT! +${formatINR(reward)}`
            : `+${formatINR(reward)}`;
      pushFloat(relX, relY, label, variant);
      setTapAnimKey((k) => k + 1);

      setState((prev) => {
        let nextCharge = prev.auraCharge;
        let nextAuraUntil = prev.auraActiveUntil;
        let nextAuraTriggers = prev.auraTriggers;
        let triggeredAura = false;

        if (prev.auraActiveUntil <= wallNow) {
          nextCharge = prev.auraCharge + getAuraChargePerTap(prev.hustle);
          if (nextCharge >= 100) {
            nextCharge = 100;
            nextAuraUntil = wallNow + getAuraDurationMs(prev.hustle);
            nextAuraTriggers += 1;
            triggeredAura = true;
          }
        }

        if (triggeredAura) {
          audioEngine.play('aura');
        }

        const nextMissions = prev.daily.missions.map((m) => {
          if (m.type === 'taps') return { ...m, progress: m.progress + 1 };
          if (m.type === 'aura' && triggeredAura) return { ...m, progress: m.progress + 1 };
          return m;
        });

        return {
          ...prev,
          cash: prev.cash + reward,
          totalEarned: prev.totalEarned + reward,
          lifetimeEarned: prev.lifetimeEarned + reward,
          totalTaps: prev.totalTaps + 1,
          auraCharge: nextCharge,
          auraActiveUntil: nextAuraUntil,
          auraTriggers: nextAuraTriggers,
          daily: {
            ...prev.daily,
            missions: nextMissions,
            dailyChallengeProgress: prev.daily.dailyChallengeProgress + 1,
          },
        };
      });
    },
    [pushFloat]
  );

  const handleUpgradeHustle = useCallback((kind: keyof HustleState) => {
    audioEngine.unlock();
    setState((prev) => {
      const cost = getHustleUpgradeCost(kind, prev.hustle[kind]);
      if (prev.cash < cost) return prev;
      audioEngine.play('upgrade');
      return {
        ...prev,
        cash: prev.cash - cost,
        totalUpgrades: prev.totalUpgrades + 1,
        hustle: {
          ...prev.hustle,
          [kind]: prev.hustle[kind] + 1,
        },
        daily: {
          ...prev.daily,
          dailyChallengeProgress: prev.daily.dailyChallengeProgress + 1,
        },
      };
    });
  }, []);

  const handleManualRunBusiness = useCallback((bizIndex: number) => {
    audioEngine.unlock();
    audioEngine.play('coin');
    setState((prev) => {
      const rt = prev.businesses[bizIndex];
      if (!rt || rt.level <= 0 || rt.running) return prev;
      const nextBiz = [...prev.businesses];
      nextBiz[bizIndex] = { ...rt, running: true };
      return { ...prev, businesses: nextBiz };
    });
  }, []);

  const handleUpgradeBusiness = useCallback(
    (bizIndex: number) => {
      audioEngine.unlock();
      setState((prev) => {
        const def = BUSINESSES[bizIndex];
        const rt = prev.businesses[bizIndex];
        if (!def || !rt) return prev;
        const quote = getMultiBuyQuote(def, rt.level, buyMode, prev.cash);
        if (prev.cash < quote.totalCost) return prev;

        audioEngine.play(rt.level === 0 ? 'purchase' : 'upgrade');
        const nextBiz = [...prev.businesses];
        nextBiz[bizIndex] = {
          ...rt,
          level: rt.level + quote.count,
        };

        const nextMissions = prev.daily.missions.map((m) =>
          m.type === 'upgrades' ? { ...m, progress: m.progress + quote.count } : m
        );

        return {
          ...prev,
          cash: prev.cash - quote.totalCost,
          totalUpgrades: prev.totalUpgrades + quote.count,
          businesses: nextBiz,
          daily: {
            ...prev.daily,
            missions: nextMissions,
            dailyChallengeProgress: prev.daily.dailyChallengeProgress + quote.count,
          },
        };
      });
    },
    [buyMode]
  );

  const handleHireManager = useCallback((bizIndex: number) => {
    audioEngine.unlock();
    const mgr = MANAGERS[bizIndex];
    const biz = BUSINESSES[bizIndex];
    if (!mgr || !biz) return;

    setState((prev) => {
      const rt = prev.businesses[bizIndex];
      if (!rt || rt.level <= 0 || rt.managerHired || prev.cash < mgr.hireCost) return prev;

      audioEngine.play('manager');
      const nextBiz = [...prev.businesses];
      nextBiz[bizIndex] = { ...rt, managerHired: true, managerLevel: 1, running: true };
      setHiredModal({ mgr, bizName: biz.name });
      return {
        ...prev,
        cash: prev.cash - mgr.hireCost,
        businesses: nextBiz,
      };
    });
  }, []);

  const handleUpgradeManager = useCallback((bizIndex: number) => {
    audioEngine.unlock();
    const mgr = MANAGERS[bizIndex];
    if (!mgr) return;
    setState((prev) => {
      const rt = prev.businesses[bizIndex];
      if (!rt || !rt.managerHired) return prev;
      const cost = Math.floor(mgr.upgradeBaseCost * Math.pow(2.3, rt.managerLevel - 1));
      if (prev.cash < cost) return prev;
      audioEngine.play('levelup');
      const nextBiz = [...prev.businesses];
      nextBiz[bizIndex] = { ...rt, managerLevel: rt.managerLevel + 1 };
      return {
        ...prev,
        cash: prev.cash - cost,
        businesses: nextBiz,
      };
    });
  }, []);

  const handleFreeFiveLevels = useCallback(
    (bizIndex: number) => {
      audioEngine.unlock();
      const wallNow = Date.now();
      if (freeLevelsCooldownEnd > wallNow) return;
      triggerDirectLinkAd('reward');
      audioEngine.play('celebrate');
      setFreeLevelsCooldownEnd(wallNow + 90_000);
      setState((prev) => {
        const rt = prev.businesses[bizIndex];
        if (!rt || rt.level <= 0) return prev;
        const nextBiz = [...prev.businesses];
        nextBiz[bizIndex] = { ...rt, level: rt.level + 5 };
        return { ...prev, businesses: nextBiz, totalUpgrades: prev.totalUpgrades + 5 };
      });
      showToast(`+5 Free Levels added to ${BUSINESSES[bizIndex].name}!`);
    },
    [freeLevelsCooldownEnd, showToast]
  );

  const handleCatchGoldenNote = useCallback(() => {
    audioEngine.unlock();
    audioEngine.play('golden');
    setGoldenNotePos(null);
    const bonus = Math.max(400, Math.floor(Math.max(autoPerSec * 25, stateRef.current.cash * 0.12)));
    pushFloat(50, 35, `GOLDEN NOTE +${formatINR(bonus)}!`, 'note');
    setState((prev) => ({
      ...prev,
      cash: prev.cash + bonus,
      totalEarned: prev.totalEarned + bonus,
      lifetimeEarned: prev.lifetimeEarned + bonus,
      miniGames: { ...prev.miniGames, goldenNotesCaught: prev.miniGames.goldenNotesCaught + 1 },
    }));
    showToast(`Caught Golden Note for +${formatINR(bonus)}!`);
  }, [autoPerSec, pushFloat, showToast]);

  const handleClaimStory = useCallback(
    (chapterId: number) => {
      audioEngine.unlock();
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (!ch) return;
      setState((prev) => {
        if (prev.claimedStories.includes(chapterId) || prev.lifetimeEarned < ch.unlockEarned) {
          return prev;
        }
        audioEngine.play('celebrate');
        return {
          ...prev,
          cash: prev.cash + ch.rewardCash,
          totalEarned: prev.totalEarned + ch.rewardCash,
          lifetimeEarned: prev.lifetimeEarned + ch.rewardCash,
          claimedStories: [...prev.claimedStories, chapterId],
        };
      });
      showToast(`Chapter ${ch.id} claimed! +${formatINR(ch.rewardCash)} & +5% Permanent Profit!`);
    },
    [showToast]
  );

  const handleClaimTrophy = useCallback(
    (trophy: TrophyDefinition) => {
      audioEngine.unlock();
      setState((prev) => {
        if (prev.claimedTrophies.includes(trophy.id) || !trophy.check(prev).unlocked) return prev;
        audioEngine.play('trophy');
        return {
          ...prev,
          cash: prev.cash + trophy.rewardCash,
          totalEarned: prev.totalEarned + trophy.rewardCash,
          lifetimeEarned: prev.lifetimeEarned + trophy.rewardCash,
          claimedTrophies: [...prev.claimedTrophies, trophy.id],
        };
      });
      showToast(`Trophy "${trophy.name}" claimed! +${formatINR(trophy.rewardCash)}`);
    },
    [showToast]
  );

  const handleClaimDaily = useCallback(
    (dayIndex: number, rewardCash: number, boostMinutes?: number, bonusStar?: number) => {
      audioEngine.unlock();
      audioEngine.play('celebrate');
      const today = getTodayDateKey(Date.now());
      setState((prev) => {
        if (prev.daily.claimedToday) return prev;
        const boostEnd = boostMinutes
          ? Math.max(prev.boost2xUntil, Date.now()) + boostMinutes * 60_000
          : prev.boost2xUntil;
        return {
          ...prev,
          cash: prev.cash + rewardCash,
          totalEarned: prev.totalEarned + rewardCash,
          lifetimeEarned: prev.lifetimeEarned + rewardCash,
          boost2xUntil: boostEnd,
          legendStars: prev.legendStars + (bonusStar || 0),
          daily: {
            ...prev.daily,
            streak: dayIndex + 1,
            lastClaimDate: today,
            claimedToday: true,
          },
        };
      });
      showToast(`Day ${dayIndex + 1} Reward claimed! +${formatINR(rewardCash)}`);
    },
    [showToast]
  );

  const handleClaimMission = useCallback(
    (missionId: string) => {
      audioEngine.unlock();
      audioEngine.play('trophy');
      setState((prev) => {
        const target = prev.daily.missions.find((m) => m.id === missionId);
        if (!target || target.claimed || target.progress < target.target) return prev;
        return {
          ...prev,
          cash: prev.cash + target.rewardCash,
          totalEarned: prev.totalEarned + target.rewardCash,
          lifetimeEarned: prev.lifetimeEarned + target.rewardCash,
          daily: {
            ...prev.daily,
            missions: prev.daily.missions.map((m) =>
              m.id === missionId ? { ...m, claimed: true } : m
            ),
          },
        };
      });
      showToast('Daily Mission reward collected!');
    },
    [showToast]
  );

  const handleClaimBonusChest = useCallback(() => {
    audioEngine.unlock();
    audioEngine.play('celebrate');
    const reward = Math.max(5_000, Math.floor(autoPerSec * 450));
    setState((prev) => {
      if (prev.daily.bonusChestClaimed) return prev;
      return {
        ...prev,
        cash: prev.cash + reward,
        totalEarned: prev.totalEarned + reward,
        lifetimeEarned: prev.lifetimeEarned + reward,
        boost2xUntil: Math.max(prev.boost2xUntil, Date.now()) + 5 * 60_000,
        daily: { ...prev.daily, bonusChestClaimed: true },
      };
    });
    showToast(`Bonus Chest opened! +${formatINR(reward)} & 5m 2× Boost!`);
  }, [autoPerSec, showToast]);

  const handleClaimDailyChallenge = useCallback(() => {
    audioEngine.unlock();
    audioEngine.play('celebrate');
    const reward = Math.max(8_000, Math.floor(autoPerSec * 600));
    setState((prev) => {
      if (prev.daily.dailyChallengeDone) return prev;
      return {
        ...prev,
        cash: prev.cash + reward,
        totalEarned: prev.totalEarned + reward,
        lifetimeEarned: prev.lifetimeEarned + reward,
        daily: { ...prev.daily, dailyChallengeDone: true },
      };
    });
    showToast(`Daily Challenge conquered! +${formatINR(reward)}`);
  }, [autoPerSec, showToast]);

  const handleWinAuction = useCallback(
    (item: AuctionItem, paidAmount: number) => {
      audioEngine.unlock();
      audioEngine.play('celebrate');
      setState((prev) => {
        if (prev.auctionsWon.includes(item.id)) return prev;
        const netCash = Math.max(0, prev.cash - paidAmount) + item.rewardCashBonus;
        return {
          ...prev,
          cash: netCash,
          totalEarned: prev.totalEarned + item.rewardCashBonus,
          lifetimeEarned: prev.lifetimeEarned + item.rewardCashBonus,
          auctionsWon: [...prev.auctionsWon, item.id],
        };
      });
      showToast(`Sold to Sheru Bhai! ${item.name} (+15% Permanent Profit)!`);
    },
    [showToast]
  );

  const handleConfirmRebirth = useCallback(() => {
    audioEngine.unlock();
    setState((prev) => {
      const reborn = performRebirth(prev, Date.now());
      if (!reborn) return prev;
      audioEngine.play('celebrate');
      saveGameStateToStorage(reborn);
      showToast(`Rebirth Complete! Permanent Multiplier: +${reborn.legendStars * 35}%!`);
      return reborn;
    });
    setActiveScreen('game');
  }, [showToast]);

  const handleImportSaveJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<GameState>;
      if (typeof parsed !== 'object' || !parsed) return false;
      const normalized = normalizeLoadedState(parsed, Date.now());
      setState(normalized);
      saveGameStateToStorage(normalized);
      return true;
    } catch {
      return false;
    }
  }, []);

  /* ==================== SCREEN CONTENT RENDERER ==================== */
  const renderRightOrOverlayPanel = () => {
    switch (activeScreen) {
      case 'businesses':
        return (
          <BusinessCollectionScreen
            state={state}
            now={now}
            onBack={() => setActiveScreen('game')}
            onJumpToMarket={() => setActiveScreen('market')}
          />
        );
      case 'managers':
        return (
          <ManagerCollectionScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onHireManager={handleHireManager}
            onUpgradeManager={handleUpgradeManager}
          />
        );
      case 'story':
        return (
          <StoryModeScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onClaimStory={handleClaimStory}
          />
        );
      case 'trophies':
        return (
          <TrophyRoomScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onClaimTrophy={handleClaimTrophy}
          />
        );
      case 'daily':
        return (
          <DailyRewardsScreen
            state={state}
            autoPerSec={autoPerSec}
            onBack={() => setActiveScreen('game')}
            onClaimDaily={handleClaimDaily}
          />
        );
      case 'missions':
        return (
          <MissionsScreen
            state={state}
            autoPerSec={autoPerSec}
            onBack={() => setActiveScreen('game')}
            onClaimMission={handleClaimMission}
            onClaimBonusChest={handleClaimBonusChest}
            onClaimDailyChallenge={handleClaimDailyChallenge}
          />
        );
      case 'auction':
        return (
          <AuctionScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onWinAuction={handleWinAuction}
            onBidSound={() => audioEngine.play('bid')}
          />
        );
      case 'rebirth':
        return (
          <RebirthScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onConfirmRebirth={handleConfirmRebirth}
          />
        );
      case 'leaderboard':
        return (
          <LeaderboardScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onUpdateFirebaseAuth={(auth) => setState((prev) => ({ ...prev, firebase: auth }))}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            state={state}
            onBack={() => setActiveScreen('game')}
            onUpdateSettings={(patch) =>
              setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
            }
            onImportSaveJson={handleImportSaveJson}
          />
        );
      case 'game':
      case 'market':
      default:
        return (
          <MarketPanel
            state={state}
            autoPerSec={autoPerSec}
            now={now}
            buyMode={buyMode}
            freeLevelsCooldownEnd={freeLevelsCooldownEnd}
            onChangeBuyMode={setBuyMode}
            onUpgradeHustle={handleUpgradeHustle}
            onUpgradeBusiness={handleUpgradeBusiness}
            onManualRunBusiness={handleManualRunBusiness}
            onHireManager={handleHireManager}
            onFreeFiveLevels={handleFreeFiveLevels}
          />
        );
    }
  };

  const navItems: Array<{ id: ScreenId; label: string; icon: React.ReactNode }> = [
    { id: 'game', label: 'Empire', icon: <Store className="w-5 h-5" /> },
    { id: 'businesses', label: '61 Biz', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'managers', label: 'Managers', icon: <Users className="w-5 h-5" /> },
    { id: 'missions', label: 'Missions', icon: <Target className="w-5 h-5" /> },
    { id: 'auction', label: 'Auction', icon: <Gavel className="w-5 h-5" /> },
    { id: 'rebirth', label: 'Rebirth', icon: <RotateCcw className="w-5 h-5" /> },
    { id: 'leaderboard', label: 'Rank', icon: <Globe className="w-5 h-5" /> },
  ];

  const isSubScreenOnMobile = activeScreen !== 'game' && activeScreen !== 'market';

  return (
    <div className="h-[100dvh] w-full bg-[#08090D] text-[#F5F2EA] flex flex-col overflow-hidden">
      {/* Splash Screen + First-Launch Leaderboard Name Entry */}
      {showSplash && (
        <SplashScreen
          hasExistingSave={state.totalTaps > 0 || state.totalEarned > 50}
          migratedFromV1={state.migratedFromV1}
          playerName={state.settings.playerName}
          countryCode={state.settings.countryCode}
          profileCompleted={state.settings.profileCompleted}
          onStart={handleStartGame}
        />
      )}

      {/* Main Responsive Game Layout:
          - Mobile (<1024px): Authentic vertical portrait tycoon (Top Stage + Bottom Sheru Market; sub-screens smoothly replace view)
          - Desktop (>=1024px): Full-viewport 2-column empire shell (Left Live Interactive Stage + Right Sheru Market / Active Screen) */}
      <main className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
        {/* Left / Top Live Interactive Stage */}
        <div
          className={`${
            isSubScreenOnMobile ? 'hidden lg:block' : 'h-[46%] min-h-[285px] lg:h-full'
          } lg:col-span-6 xl:col-span-7 relative overflow-hidden`}
        >
          <StageScene
            state={state}
            autoPerSec={autoPerSec}
            now={now}
            tapAnimKey={tapAnimKey}
            transformAnimKey={transformAnimKey}
            floats={floats}
            goldenNotePos={goldenNotePos}
            unclaimedStories={unclaimedStories}
            unclaimedTrophies={unclaimedTrophies}
            hasDailyBadge={hasDailyBadge}
            onTapSheru={handleTapSheru}
            onCatchGoldenNote={handleCatchGoldenNote}
            onOpenScreen={setActiveScreen}
            onOpenMiniGames={() => {
              audioEngine.unlock();
              setShowMiniGames(true);
            }}
            onDismissTutorial={() =>
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, showTutorial: false },
              }))
            }
          />
        </div>

        {/* Right / Bottom Market & Sub-Screens Column */}
        <div
          className={`${
            isSubScreenOnMobile ? 'flex-1 h-full' : 'flex-1 min-h-0 lg:h-full'
          } lg:col-span-6 xl:col-span-5 flex flex-col overflow-hidden`}
        >
          {renderRightOrOverlayPanel()}
        </div>
      </main>

      {/* Compact Fixed Bottom Navigation Dock */}
      <nav
        aria-label="Game navigation"
        className="shrink-0 z-30 bg-[#0A0C13]/95 border-t border-amber-400/25 px-1.5 py-1 pb-safe"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-7 gap-1">
          {navItems.map((item) => {
            const active =
              activeScreen === item.id || (item.id === 'game' && activeScreen === 'market');
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  audioEngine.unlock();
                  setActiveScreen(item.id);
                }}
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-400/20 text-[#FFE28A] border border-amber-400/50'
                    : 'text-slate-400 hover:text-amber-100 hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-heading font-bold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Optional Sticky Bottom Banner Ad Slot (from ads.js; hidden when unconfigured) */}
      <BottomAdBanner />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#161924]/95 border border-amber-400/70 text-amber-100 font-heading font-bold text-xs sm:text-sm shadow-[0_12px_32px_rgba(0,0,0,0.75)] flex items-center gap-2 max-w-[92vw]"
        >
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Modals */}
      {showMiniGames && (
        <MiniGamesModal
          baseScaleIncome={Math.max(10, autoPerSec)}
          onClose={() => setShowMiniGames(false)}
          onGoldenRainFinish={(earned, caught) => {
            audioEngine.play('celebrate');
            setState((prev) => ({
              ...prev,
              cash: prev.cash + earned,
              totalEarned: prev.totalEarned + earned,
              lifetimeEarned: prev.lifetimeEarned + earned,
              miniGames: {
                ...prev.miniGames,
                goldenRainPlayed: prev.miniGames.goldenRainPlayed + 1,
                goldenRainBest: Math.max(prev.miniGames.goldenRainBest, caught),
              },
            }));
            showToast(`Golden Rain complete! Earned +${formatINR(earned)}!`);
          }}
          onBusinessRushWin={(bonusCash) => {
            audioEngine.play('celebrate');
            setState((prev) => ({
              ...prev,
              cash: prev.cash + bonusCash,
              totalEarned: prev.totalEarned + bonusCash,
              lifetimeEarned: prev.lifetimeEarned + bonusCash,
              rushActiveUntil: Math.max(prev.rushActiveUntil, Date.now()) + 120_000,
              miniGames: {
                ...prev.miniGames,
                businessRushWins: prev.miniGames.businessRushWins + 1,
              },
            }));
            showToast(`3× Business Rush active for 2 mins! +${formatINR(bonusCash)}`);
          }}
          onTriggerTaxRaid={() => setRandomEvent('tax')}
          onTriggerUncleLoan={() => setRandomEvent('loan')}
        />
      )}

      {offlineOffer && !showSplash && (
        <OfflineEarningsModal
          earned={offlineOffer.earned}
          awaySeconds={offlineOffer.awaySeconds}
          onCollect={(mult) => {
            audioEngine.unlock();
            if (mult > 1) {
              triggerDirectLinkAd('reward');
            }
            audioEngine.play('celebrate');
            const total = offlineOffer.earned * mult;
            setState((prev) => ({
              ...prev,
              cash: prev.cash + total,
              totalEarned: prev.totalEarned + total,
              lifetimeEarned: prev.lifetimeEarned + total,
            }));
            setOfflineOffer(null);
            showToast(`Collected ${formatINR(total)} offline profits!`);
          }}
        />
      )}

      {hiredModal && (
        <ManagerHireModal
          manager={hiredModal.mgr}
          businessName={hiredModal.bizName}
          onClose={() => setHiredModal(null)}
        />
      )}

      {randomEvent && (
        <RandomEventModal
          eventType={randomEvent}
          cash={state.cash}
          autoPerSec={autoPerSec}
          onResolveTax={(paid) => {
            audioEngine.play('hazard');
            setState((prev) => ({
              ...prev,
              cash: Math.max(0, prev.cash - paid),
              miniGames: { ...prev.miniGames, taxRaidsSurvived: prev.miniGames.taxRaidsSurvived + 1 },
            }));
            setRandomEvent(null);
            showToast(`Audit cleared cleanly (${formatINR(paid)} paid)!`);
          }}
          onResolveLoan={(accepted, amount) => {
            if (accepted) {
              audioEngine.play('celebrate');
              setState((prev) => ({
                ...prev,
                cash: prev.cash + amount,
                totalEarned: prev.totalEarned + amount,
                lifetimeEarned: prev.lifetimeEarned + amount,
                miniGames: { ...prev.miniGames, loansRepaid: prev.miniGames.loansRepaid + 1 },
              }));
              showToast(`Uncle's Grant received: +${formatINR(amount)}!`);
            }
            setRandomEvent(null);
          }}
        />
      )}
    </div>
  );
}
