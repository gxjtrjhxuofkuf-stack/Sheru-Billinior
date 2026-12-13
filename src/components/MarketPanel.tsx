import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Gift, Lock, Play, Sparkles, Star, UserPlus, Zap } from 'lucide-react';
import { BUSINESSES, MANAGERS, TIERS, getCurrentTier } from '../game/data';
import {
  formatINR,
  getBusinessCycleDuration,
  getBusinessCyclePayout,
  getBusinessIncomePerSec,
  getBusinessMilestone,
  getCritChance,
  getGlobalProfitMultiplier,
  getGoldenTapChance,
  getHustleUpgradeCost,
  getMultiBuyQuote,
  getTapBaseReward,
} from '../game/economy';
import type { BuyMode, GameState, HustleState, TierId } from '../game/types';
import { getSheruPortraitForTier } from './artAssets';
import { BusinessArt } from './BusinessArt';
import { ManagerAvatar } from './ManagerAvatar';
import { MarketSponsoredCard } from './AdSlots';

interface MarketPanelProps {
  state: GameState;
  autoPerSec: number;
  now: number;
  buyMode: BuyMode;
  freeLevelsCooldownEnd: number;
  onChangeBuyMode: (mode: BuyMode) => void;
  onUpgradeHustle: (kind: keyof HustleState) => void;
  onUpgradeBusiness: (bizIndex: number) => void;
  onManualRunBusiness: (bizIndex: number) => void;
  onHireManager: (bizIndex: number) => void;
  onFreeFiveLevels: (bizIndex: number) => void;
}

const BUY_MODES: BuyMode[] = [1, 10, 100, 'MAX'];

export const MarketPanel: React.FC<MarketPanelProps> = ({
  state,
  autoPerSec,
  now,
  buyMode,
  freeLevelsCooldownEnd,
  onChangeBuyMode,
  onUpgradeHustle,
  onUpgradeBusiness,
  onManualRunBusiness,
  onHireManager,
  onFreeFiveLevels,
}) => {
  const [selectedTier, setSelectedTier] = useState<'active' | TierId>('active');
  const [hustleExpanded, setHustleExpanded] = useState(false);

  const currentTier = getCurrentTier(state.totalEarned);
  const globalMult = getGlobalProfitMultiplier(state, now);
  const tapReward = getTapBaseReward(state, autoPerSec, now);
  const nextTapReward = getTapBaseReward(
    { ...state, hustle: { ...state.hustle, tapPowerLv: state.hustle.tapPowerLv + 1 } },
    autoPerSec,
    now
  );
  const tapCost = getHustleUpgradeCost('tapPowerLv', state.hustle.tapPowerLv);
  const hustleNextMilestone =
    state.hustle.tapPowerLv < 10 ? 10 : state.hustle.tapPowerLv < 50 ? 50 : 100;

  const visibleBusinesses = useMemo(() => {
    if (selectedTier !== 'active') {
      return BUSINESSES.filter((b) => b.tier === selectedTier);
    }
    // Show all unlocked businesses plus the next 3 upcoming locked businesses for clear progression goals
    let lockedAdded = 0;
    return BUSINESSES.filter((b, idx) => {
      const rt = state.businesses[idx];
      const unlocked = rt.level > 0 || state.totalEarned >= b.unlockEarned;
      if (unlocked) return true;
      if (lockedAdded < 3) {
        lockedAdded += 1;
        return true;
      }
      return false;
    });
  }, [selectedTier, state.businesses, state.totalEarned]);

  const freeCooldownSec = Math.max(0, Math.ceil((freeLevelsCooldownEnd - now) / 1000));

  const hustleSubUpgrades: Array<{
    key: keyof HustleState;
    label: string;
    stat: string;
  }> = [
    {
      key: 'critChanceLv',
      label: 'Critical 5× Chance',
      stat: `${Math.round(getCritChance(state.hustle) * 100)}%`,
    },
    {
      key: 'tapMultiplierLv',
      label: 'Tap Multiplier',
      stat: `${(1 + state.hustle.tapMultiplierLv * 0.45).toFixed(2)}×`,
    },
    {
      key: 'goldenTapLv',
      label: 'Golden 15× Tap',
      stat: `${Math.round(getGoldenTapChance(state.hustle) * 100)}%`,
    },
    {
      key: 'auraPowerLv',
      label: 'Aura Power & Time',
      stat: `LV ${state.hustle.auraPowerLv}`,
    },
  ];

  return (
    <div className="flex flex-col h-full bg-[#0C0E15] border-t lg:border-t-0 lg:border-l border-amber-400/25">
      {/* Header: SHERU MARKET + Buy Multipliers */}
      <div className="sticky top-0 z-20 bg-[#0C0E15]/95 border-b border-amber-400/20 px-3 pt-2.5 pb-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-black tracking-wide text-[#FFE28A]">
            SHERU MARKET
          </h2>

          <div
            role="group"
            aria-label="Purchase multiplier"
            className="flex items-center rounded-full bg-[#171A24] border border-amber-400/25 p-0.5"
          >
            {BUY_MODES.map((mode) => {
              const active = buyMode === mode;
              return (
                <button
                  key={String(mode)}
                  type="button"
                  onClick={() => onChangeBuyMode(mode)}
                  className={`min-h-[30px] px-2.5 rounded-full text-xs font-mono-num font-extrabold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#181103] shadow'
                      : 'text-slate-300 hover:text-amber-200'
                  }`}
                >
                  {mode === 'MAX' ? 'MAX' : `×${mode}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier Filter Pills */}
        <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedTier('active')}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-heading font-bold transition-colors cursor-pointer ${
              selectedTier === 'active'
                ? 'bg-amber-400/20 text-amber-200 border border-amber-400/55'
                : 'bg-[#161923] text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            Active ({visibleBusinesses.length})
          </button>
          {TIERS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTier(tier.id)}
              className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-heading font-bold transition-colors cursor-pointer ${
                selectedTier === tier.id
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/55'
                  : 'bg-[#161923] text-slate-400 border border-white/5 hover:text-white'
              }`}
            >
              {tier.name}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Market Cards */}
      <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5 pb-20 lg:pb-4">
        {/* SHERU'S HUSTLE CARD */}
        <div className="rounded-2xl bg-gradient-to-br from-[#231D12] via-[#171922] to-[#12141C] border border-amber-400/50 p-3 shadow-[0_8px_22px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <img
                src={getSheruPortraitForTier(currentTier.index)}
                alt="Sheru Hustle portrait"
                className="w-14 h-14 rounded-full object-cover object-top border-2 border-amber-400 bg-[#0A0B0F]"
              />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-amber-400 text-[#191103] font-mono-num text-[10px] font-black whitespace-nowrap">
                LV {state.hustle.tapPowerLv}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading text-sm sm:text-base font-extrabold text-[#FFE28A] tracking-wide truncate">
                  SHERU&apos;S HUSTLE
                </h3>
                <button
                  type="button"
                  onClick={() => setHustleExpanded((v) => !v)}
                  aria-label="Toggle advanced Hustle skills"
                  className="text-[11px] font-bold text-amber-300/90 hover:text-amber-200 flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Skills</span>
                  {hustleExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="mt-1 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    TAP NOW → NEXT
                  </div>
                  <div className="font-mono-num font-extrabold text-sm">
                    <span className="text-white">{formatINR(tapReward)}</span>
                    <span className="text-amber-400 mx-1">▸</span>
                    <span className="text-emerald-400">+{formatINR(Math.max(1, nextTapReward - tapReward))}</span>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="upgrade-hustle-btn"
                  disabled={state.cash < tapCost}
                  onClick={() => onUpgradeHustle('tapPowerLv')}
                  className="gold-btn min-h-[44px] px-3.5 py-1.5 rounded-xl font-heading font-black text-xs text-center leading-tight shrink-0 cursor-pointer"
                >
                  <div>UPGRADE TAP</div>
                  <div className="font-mono-num text-sm">{formatINR(tapCost)}</div>
                </button>
              </div>
            </div>
          </div>

          {/* Hustle Milestone Footer */}
          <div className="mt-2.5 pt-2 border-t border-amber-400/20 flex items-center justify-between text-[11px] font-bold">
            <span className="text-amber-200/90 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              LV {hustleNextMilestone}: TAP ×2 BONUS
            </span>
            <span className="font-mono-num text-slate-300">
              {state.hustle.tapPowerLv}/{hustleNextMilestone}
            </span>
          </div>

          {/* Expanded 4 Hustle Skills */}
          {hustleExpanded && (
            <div className="mt-2.5 grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              {hustleSubUpgrades.map((item) => {
                const lv = state.hustle[item.key];
                const cost = getHustleUpgradeCost(item.key, lv);
                const canAfford = state.cash >= cost;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onUpgradeHustle(item.key)}
                    className={`text-left p-2 rounded-xl border transition-all cursor-pointer ${
                      canAfford
                        ? 'bg-[#1D202C] border-amber-400/45 hover:border-amber-300'
                        : 'bg-[#12141D] border-white/5 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-[11px] font-heading font-bold text-amber-100 truncate">
                      {item.label}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-xs font-mono-num">
                      <span className="text-emerald-300 font-bold">{item.stat}</span>
                      <span className="text-amber-300 font-extrabold">{formatINR(cost)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* BUSINESS CARDS */}
        {visibleBusinesses.map((biz, listIdx) => {
          const rt = state.businesses[biz.index];
          const mgr = MANAGERS[biz.index];
          const isUnlocked = rt.level > 0 || state.totalEarned >= biz.unlockEarned;
          const quote = getMultiBuyQuote(biz, rt.level, buyMode, state.cash);
          const canUpgrade = isUnlocked && state.cash >= quote.totalCost;
          const canHireMgr = rt.level > 0 && !rt.managerHired && state.cash >= mgr.hireCost;
          const cycleDuration = getBusinessCycleDuration(biz, rt);
          const cyclePayout = getBusinessCyclePayout(biz, rt, globalMult);
          const perSec = getBusinessIncomePerSec(biz, rt, globalMult);
          const milestone = getBusinessMilestone(rt.level);
          const milestonePct = Math.min(
            100,
            Math.max(
              0,
              ((rt.level - milestone.prevMilestone) /
                Math.max(1, milestone.nextMilestone - milestone.prevMilestone)) *
                100
            )
          );
          const remainingSec = rt.running ? Math.max(0, cycleDuration * (1 - rt.progress)) : cycleDuration;
          const timeDisplay =
            remainingSec >= 60
              ? `${Math.floor(remainingSec / 60)}:${String(Math.floor(remainingSec % 60)).padStart(2, '0')}`
              : `0:${String(Math.ceil(remainingSec)).padStart(2, '0')}`;

          return (
            <React.Fragment key={biz.id}>
              <div
                data-testid={`biz-card-${biz.id}`}
                className={`rounded-2xl border p-2.5 transition-all ${
                  isUnlocked
                    ? 'bg-gradient-to-b from-[#171A25] to-[#11131B] border-amber-400/25 shadow-[0_6px_18px_rgba(0,0,0,0.4)]'
                    : 'bg-[#101219]/80 border-white/10 opacity-75'
                }`}
              >
              <div className="flex items-start gap-2.5">
                {/* Business Art + Tap to Run Button */}
                <button
                  type="button"
                  disabled={!isUnlocked || rt.level === 0 || rt.running}
                  onClick={() => onManualRunBusiness(biz.index)}
                  aria-label={
                    rt.level > 0 && !rt.managerHired
                      ? `Run ${biz.name} cycle`
                      : `${biz.name} artwork`
                  }
                  className={`relative shrink-0 rounded-xl focus:outline-none ${
                    rt.level > 0 && !rt.managerHired && !rt.running
                      ? 'cursor-pointer ring-2 ring-amber-400 animate-pulse'
                      : 'cursor-default'
                  }`}
                >
                  <BusinessArt business={biz} className="w-[68px] h-[68px]" />
                  {!isUnlocked && (
                    <div className="absolute inset-0 rounded-xl bg-black/65 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-slate-300" />
                    </div>
                  )}
                  {rt.level > 0 && !rt.managerHired && !rt.running && (
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-amber-400 text-[#191103] font-heading font-black text-[9px] shadow">
                      TAP!
                    </span>
                  )}
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#10121B] border border-amber-400/60 text-amber-200 font-mono-num text-[10px] font-extrabold whitespace-nowrap">
                    LV {rt.level}
                  </span>
                </button>

                {/* Main Business Controls */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-heading text-sm sm:text-[15px] font-extrabold text-white truncate">
                      {biz.name}
                    </h3>
                    <span className="font-mono-num text-xs font-extrabold text-emerald-400 shrink-0">
                      {rt.level > 0 ? `+${formatINR(perSec)}/s` : biz.tier.toUpperCase()}
                    </span>
                  </div>

                  {!isUnlocked ? (
                    <div className="mt-2 rounded-xl bg-[#0B0D14] border border-white/10 px-2.5 py-2 text-xs text-slate-300 flex items-center justify-between">
                      <span>Unlocks at {formatINR(biz.unlockEarned)} earned</span>
                      <span className="font-mono-num text-amber-300 font-bold">
                        {Math.min(99, Math.floor((state.totalEarned / Math.max(1, biz.unlockEarned)) * 100))}%
                      </span>
                    </div>
                  ) : (
                    <>
                      {/* Production Progress Bar */}
                      <button
                        type="button"
                        disabled={rt.level === 0 || rt.running}
                        onClick={() => onManualRunBusiness(biz.index)}
                        aria-label={`Collect ${biz.name}`}
                        className="mt-1.5 w-full relative h-7 rounded-xl bg-[#0B0D14] border border-emerald-500/30 overflow-hidden text-left cursor-pointer disabled:cursor-default"
                      >
                        <div
                          className="h-full w-full origin-left bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-200"
                          style={{
                            transform: `scaleX(${
                              rt.level === 0 ? 0 : Math.max(rt.running ? 0.08 : 0, Math.min(1, rt.progress))
                            })`,
                          }}
                        />
                        <div className="absolute inset-0 px-2.5 flex items-center justify-between text-xs font-mono-num font-extrabold">
                          <span className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] flex items-center gap-1">
                            {rt.level === 0 ? (
                              'BUY TO START'
                            ) : !rt.running ? (
                              <>
                                <Play className="w-3 h-3 fill-amber-300 text-amber-300" />
                                +{formatINR(cyclePayout)}
                              </>
                            ) : (
                              `+${formatINR(cyclePayout)}`
                            )}
                          </span>
                          <span className="text-slate-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                            {timeDisplay}
                          </span>
                        </div>
                      </button>

                      {/* Manager + Upgrade CTA Row */}
                      <div className="mt-2 flex items-center gap-2">
                        {/* Manager Slot */}
                        <button
                          type="button"
                          data-testid={`hire-mgr-${biz.id}`}
                          disabled={rt.managerHired || !canHireMgr}
                          onClick={() => onHireManager(biz.index)}
                          className={`flex-1 min-h-[44px] px-2 py-1 rounded-xl border flex items-center gap-2 text-left transition-all ${
                            rt.managerHired
                              ? 'bg-emerald-950/35 border-emerald-500/35 cursor-default'
                              : canHireMgr
                                ? 'bg-amber-500/15 border-amber-400/70 hover:bg-amber-500/25 cursor-pointer'
                                : 'bg-[#0F121B] border-white/10 opacity-70 cursor-not-allowed'
                          }`}
                        >
                          <ManagerAvatar manager={mgr} className="w-8 h-8 shrink-0" />
                          <div className="min-w-0 leading-tight">
                            <div className="text-[11px] font-heading font-extrabold text-white truncate">
                              {rt.managerHired ? mgr.name : `HIRE ${mgr.name.toUpperCase()}`}
                            </div>
                            <div className="text-[10px] font-mono-num font-bold truncate">
                              {rt.managerHired ? (
                                <span className="text-emerald-400">ON DUTY · R{rt.managerLevel}</span>
                              ) : (
                                <span className="text-amber-300 flex items-center gap-0.5">
                                  <UserPlus className="w-2.5 h-2.5" />
                                  {formatINR(mgr.hireCost)}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* Buy / Upgrade Button */}
                        <button
                          type="button"
                          data-testid={`upgrade-biz-${biz.id}`}
                          disabled={!canUpgrade}
                          onClick={() => onUpgradeBusiness(biz.index)}
                          className="gold-btn min-h-[44px] min-w-[104px] px-3 py-1 rounded-xl font-heading font-black text-xs text-center leading-tight shrink-0 cursor-pointer"
                        >
                          <div className="text-[10px] opacity-90">
                            {rt.level === 0 ? 'UNLOCK' : `BUY ×${quote.count}`}
                          </div>
                          <div className="font-mono-num text-xs sm:text-sm">
                            {formatINR(quote.totalCost)}
                          </div>
                        </button>
                      </div>

                      {/* Optional Rewarded "+5 Free Levels" Perk on first owned businesses */}
                      {biz.index < 6 && rt.level > 0 && rt.level < 40 && (
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-slate-400 truncate">{biz.shortDesc}</span>
                          <button
                            type="button"
                            disabled={freeCooldownSec > 0}
                            onClick={() => onFreeFiveLevels(biz.index)}
                            className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-heading font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
                              freeCooldownSec > 0
                                ? 'bg-white/5 text-slate-500 cursor-not-allowed'
                                : 'bg-amber-400/15 border border-amber-400/50 text-amber-200 hover:bg-amber-400/25'
                            }`}
                          >
                            {freeCooldownSec > 0 ? (
                              <>
                                <Zap className="w-3 h-3" />
                                <span>Bonus {freeCooldownSec}s</span>
                              </>
                            ) : (
                              <>
                                <Gift className="w-3 h-3 text-amber-300" />
                                <span>+5 LV BOOST</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Milestone Progress Footer */}
              {isUnlocked && (
                <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center gap-2 text-[10px] font-bold">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="text-amber-200/85 truncate">{milestone.nextLabel}</span>
                  <div className="flex-1 h-1.5 rounded-full bg-[#090B11] overflow-hidden max-w-[90px] ml-auto">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-200"
                      style={{ width: `${milestonePct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-slate-300 shrink-0">
                    {rt.level}/{milestone.nextMilestone}
                  </span>
                </div>
              )}
            </div>
            {listIdx === 2 && <MarketSponsoredCard />}
          </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
