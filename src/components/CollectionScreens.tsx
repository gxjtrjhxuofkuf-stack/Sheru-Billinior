import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Sparkles, Star, Trophy as TrophyIcon, Users, X } from 'lucide-react';
import { BUSINESSES, MANAGERS, STORY_CHAPTERS, TIERS, TROPHIES } from '../game/data';
import { formatINR, getBusinessIncomePerSec, getGlobalProfitMultiplier } from '../game/economy';
import type { GameState, ManagerDefinition, TierId, TrophyDefinition } from '../game/types';
import { ART_ASSETS } from './artAssets';
import { BusinessArt } from './BusinessArt';
import { ManagerAvatar } from './ManagerAvatar';

/* ==================== 1. BUSINESS COLLECTION SCREEN ==================== */
interface BusinessCollectionProps {
  state: GameState;
  now: number;
  onBack: () => void;
  onJumpToMarket: () => void;
}

export const BusinessCollectionScreen: React.FC<BusinessCollectionProps> = ({
  state,
  now,
  onBack,
  onJumpToMarket,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | TierId>('all');
  const globalMult = getGlobalProfitMultiplier(state, now);
  const ownedCount = state.businesses.filter((b) => b.level > 0).length;
  const filtered = tierFilter === 'all' ? BUSINESSES : BUSINESSES.filter((b) => b.tier === tierFilter);

  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center justify-between gap-3 bg-[#0E1019]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Empire"
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A]">
              BUSINESS EMPIRE
            </h2>
            <p className="text-xs text-slate-400 font-mono-num">
              {ownedCount} / {BUSINESSES.length} Ventures Active
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onJumpToMarket}
          className="gold-btn px-3 py-2 rounded-xl font-heading font-black text-xs cursor-pointer"
        >
          OPEN MARKET
        </button>
      </div>

      {/* Tier Filter Bar */}
      <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-b border-white/5">
        <button
          type="button"
          onClick={() => setTierFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
            tierFilter === 'all'
              ? 'bg-amber-400 text-[#181103]'
              : 'bg-[#151822] text-slate-300 hover:text-white'
          }`}
        >
          All 61
        </button>
        {TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTierFilter(t.id)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tierFilter === t.id
                ? 'bg-amber-400 text-[#181103]'
                : 'bg-[#151822] text-slate-300 hover:text-white'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-20 lg:pb-6">
        {filtered.map((biz) => {
          const rt = state.businesses[biz.index];
          const perSec = getBusinessIncomePerSec(biz, rt, globalMult);
          const unlocked = rt.level > 0 || state.totalEarned >= biz.unlockEarned;
          return (
            <div
              key={biz.id}
              className={`rounded-2xl border p-3 flex items-center gap-3 ${
                rt.level > 0
                  ? 'bg-[#141824] border-amber-400/35'
                  : 'bg-[#0E1018] border-white/10 opacity-70'
              }`}
            >
              <div className="relative shrink-0">
                <BusinessArt business={biz} className="w-14 h-14" />
                {!unlocked && (
                  <div className="absolute inset-0 rounded-xl bg-black/65 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-slate-300" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading font-bold text-sm text-white truncate">
                    #{biz.index + 1} {biz.name}
                  </h3>
                  <span className="font-mono-num text-[11px] font-bold text-amber-300">
                    LV {rt.level}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{biz.shortDesc}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono-num">
                  <span className={rt.level > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {rt.level > 0 ? `+${formatINR(perSec)}/s` : `Unlock: ${formatINR(biz.unlockEarned)}`}
                  </span>
                  <span className="text-slate-400">
                    {rt.managerHired ? `Mgr: ${MANAGERS[biz.index].name}` : 'Manual'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 2. MANAGER COLLECTION SCREEN ==================== */
interface ManagerCollectionProps {
  state: GameState;
  onBack: () => void;
  onHireManager: (bizIndex: number) => void;
  onUpgradeManager: (bizIndex: number) => void;
}

export const ManagerCollectionScreen: React.FC<ManagerCollectionProps> = ({
  state,
  onBack,
  onHireManager,
  onUpgradeManager,
}) => {
  const [filter, setFilter] = useState<'all' | 'hired' | 'available'>('all');
  const [selectedManager, setSelectedManager] = useState<ManagerDefinition | null>(null);

  const hiredCount = state.businesses.filter((b) => b.managerHired).length;
  const list = MANAGERS.filter((m) => {
    const rt = state.businesses[m.businessIndex];
    if (filter === 'hired') return rt.managerHired;
    if (filter === 'available') return !rt.managerHired && rt.level > 0;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-[#0A0C12] relative">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center justify-between gap-2 bg-[#0E1019]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Empire"
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A]">
              SHERU&apos;S MANAGERS
            </h2>
            <p className="text-xs text-slate-400 font-mono-num flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              {hiredCount} / {MANAGERS.length} Hired · Tap any manager for story
            </p>
          </div>
        </div>
      </div>

      <div className="px-3 py-2 flex gap-2 border-b border-white/5">
        {(['all', 'available', 'hired'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-heading font-bold capitalize cursor-pointer ${
              filter === tab
                ? 'bg-amber-400 text-[#181103]'
                : 'bg-[#151822] text-slate-300 hover:text-white'
            }`}
          >
            {tab === 'all' ? `All (${MANAGERS.length})` : tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20 lg:pb-6">
        {list.map((mgr) => {
          const biz = BUSINESSES[mgr.businessIndex];
          const rt = state.businesses[mgr.businessIndex];
          const upgradeCost = Math.floor(mgr.upgradeBaseCost * Math.pow(2.3, rt.managerLevel - 1));
          const canHire = rt.level > 0 && !rt.managerHired && state.cash >= mgr.hireCost;
          const canUpgrade = rt.managerHired && state.cash >= upgradeCost;

          return (
            <div
              key={mgr.id}
              className={`rounded-2xl border p-3 flex items-center gap-3 ${
                rt.managerHired
                  ? 'bg-[#151B26] border-emerald-500/35'
                  : 'bg-[#11141E] border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedManager(mgr)}
                aria-label={`Read ${mgr.name}'s story`}
                className="shrink-0 hover:scale-105 transition-transform cursor-pointer"
              >
                <ManagerAvatar manager={mgr} className="w-12 h-12" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedManager(mgr)}
                className="flex-1 min-w-0 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="font-heading font-extrabold text-sm text-white truncate">
                    {mgr.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 font-bold">
                    {biz.name}
                  </span>
                </div>
                <div className="text-[11px] text-amber-200/80 font-semibold mt-0.5">
                  {mgr.role} · {mgr.abilityName}
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">{mgr.story}</div>
              </button>

              {rt.managerHired ? (
                <button
                  type="button"
                  disabled={!canUpgrade}
                  onClick={() => onUpgradeManager(mgr.businessIndex)}
                  className="gold-btn min-h-[44px] px-3 py-1.5 rounded-xl font-heading font-black text-xs text-center leading-tight shrink-0 cursor-pointer"
                >
                  <div>RANK {rt.managerLevel + 1}</div>
                  <div className="font-mono-num">{formatINR(upgradeCost)}</div>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canHire}
                  onClick={() => onHireManager(mgr.businessIndex)}
                  className="gold-btn min-h-[44px] px-3 py-1.5 rounded-xl font-heading font-black text-xs text-center leading-tight shrink-0 cursor-pointer"
                >
                  <div>{rt.level === 0 ? 'LOCKED' : 'HIRE'}</div>
                  <div className="font-mono-num">{formatINR(mgr.hireCost)}</div>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Manager Story Detail Sheet */}
      {selectedManager && (
        <div className="absolute inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#131622] border-2 border-amber-400/60 p-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <ManagerAvatar manager={selectedManager} className="w-16 h-16" />
                <div>
                  <h3 className="font-display text-lg font-black text-[#FFE28A]">
                    {selectedManager.name}
                  </h3>
                  <p className="text-xs text-amber-300 font-bold">{selectedManager.role}</p>
                  <p className="text-[11px] text-slate-400">
                    Manages {BUSINESSES[selectedManager.businessIndex].name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedManager(null)}
                aria-label="Close manager profile"
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-200 leading-relaxed bg-[#0B0D14] rounded-2xl p-3.5 border border-white/10">
              &ldquo;{selectedManager.story}&rdquo;
            </p>
            <div className="mt-3 rounded-xl bg-amber-400/10 border border-amber-400/35 p-3">
              <div className="text-xs font-heading font-extrabold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Special Ability: {selectedManager.abilityName}
              </div>
              <p className="text-xs text-amber-100/80 mt-1">
                {selectedManager.abilityDesc} (+25% profit &amp; +12% speed per rank, plus offline income!)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== 3. STORY MODE (20 CHAPTERS) ==================== */
interface StoryModeProps {
  state: GameState;
  onBack: () => void;
  onClaimStory: (chapterId: number) => void;
}

export const StoryModeScreen: React.FC<StoryModeProps> = ({ state, onBack, onClaimStory }) => {
  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center justify-between bg-[#0E1019]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Empire"
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A]">
              STORY CHRONICLES
            </h2>
            <p className="text-xs text-slate-400 font-mono-num">
              {state.claimedStories.length} / {STORY_CHAPTERS.length} Chapters · +{state.claimedStories.length * 5}% Permanent Profit
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 pb-20 lg:pb-6">
        {STORY_CHAPTERS.map((ch) => {
          const unlocked = state.lifetimeEarned >= ch.unlockEarned;
          const claimed = state.claimedStories.includes(ch.id);
          const speakerImg =
            ch.speaker === 'Bagha Bhai'
              ? ART_ASSETS.baghaRival
              : ch.tier === 'footpath' || ch.tier === 'market'
                ? ART_ASSETS.sheruPoor
                : ch.tier === 'town' || ch.tier === 'city'
                  ? ART_ASSETS.sheruBusinessman
                  : ART_ASSETS.sheruEmperor;

          return (
            <article
              key={ch.id}
              className={`rounded-2xl border p-3.5 transition-all ${
                claimed
                  ? 'bg-[#12191D] border-emerald-500/35'
                  : unlocked
                    ? 'bg-gradient-to-br from-[#201B11] to-[#131621] border-amber-400/60 shadow-[0_8px_22px_rgba(245,184,46,0.12)]'
                    : 'bg-[#0E1017] border-white/10 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono-num font-extrabold uppercase tracking-wider text-amber-400">
                    CHAPTER {ch.id} · {ch.location}
                  </span>
                  <h3 className="font-display text-base font-black text-white">{ch.title}</h3>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-amber-200">
                  {ch.badgeLabel}
                </span>
              </div>

              {unlocked ? (
                <>
                  <p className="mt-1.5 text-xs text-slate-400 italic">{ch.narration}</p>
                  <div className="mt-2.5 rounded-xl bg-[#0A0C12] border border-amber-400/20 p-2.5 flex items-start gap-2.5">
                    {ch.speaker === 'Chhotu' ? (
                      <ManagerAvatar manager={MANAGERS[0]} className="w-10 h-10 shrink-0" />
                    ) : (
                      <img
                        src={speakerImg}
                        alt={ch.speaker}
                        className="w-10 h-10 rounded-full object-cover object-top border border-amber-400 shrink-0"
                      />
                    )}
                    <div className="text-xs text-amber-50 leading-relaxed">
                      <span className="font-extrabold text-amber-300">{ch.speaker}: </span>
                      &ldquo;{ch.dialogue}&rdquo;
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="text-xs font-mono-num text-emerald-300 font-bold">
                      Reward: {formatINR(ch.rewardCash)} + 5% Profit
                    </div>
                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" /> Claimed
                      </span>
                    ) : (
                      <button
                        type="button"
                        data-testid={`claim-story-${ch.id}`}
                        onClick={() => onClaimStory(ch.id)}
                        className="gold-btn px-4 py-2 rounded-xl font-heading font-black text-xs cursor-pointer"
                      >
                        CLAIM REWARD
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> Earn {formatINR(ch.unlockEarned)} lifetime to unlock
                  </span>
                  <span className="font-mono-num text-amber-300">
                    {Math.min(99, Math.floor((state.lifetimeEarned / Math.max(1, ch.unlockEarned)) * 100))}%
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 4. TROPHY ROOM (50 ACHIEVEMENTS) ==================== */
interface TrophyRoomProps {
  state: GameState;
  onBack: () => void;
  onClaimTrophy: (trophy: TrophyDefinition) => void;
}

export const TrophyRoomScreen: React.FC<TrophyRoomProps> = ({ state, onBack, onClaimTrophy }) => {
  const [cat, setCat] = useState<'all' | TrophyDefinition['category']>('all');
  const filtered = cat === 'all' ? TROPHIES : TROPHIES.filter((t) => t.category === cat);

  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center justify-between bg-[#0E1019]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Empire"
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 hover:bg-white/10 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A] flex items-center gap-1.5">
              <TrophyIcon className="w-5 h-5 text-amber-400" />
              TROPHY HALL
            </h2>
            <p className="text-xs text-slate-400 font-mono-num">
              {state.claimedTrophies.length} / {TROPHIES.length} Trophies Claimed
            </p>
          </div>
        </div>
      </div>

      <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-b border-white/5">
        {(['all', 'wealth', 'business', 'tap', 'manager', 'story', 'auction', 'minigame', 'rebirth'] as const).map(
          (c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-heading font-bold capitalize cursor-pointer ${
                cat === c
                  ? 'bg-amber-400 text-[#181103]'
                  : 'bg-[#151822] text-slate-300 hover:text-white'
              }`}
            >
              {c}
            </button>
          )
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20 lg:pb-6">
        {filtered.map((tr) => {
          const status = tr.check(state);
          const claimed = state.claimedTrophies.includes(tr.id);
          const pct = Math.min(100, Math.floor((status.current / Math.max(1, status.target)) * 100));

          return (
            <div
              key={tr.id}
              className={`rounded-2xl border p-3 flex items-center gap-3 ${
                claimed
                  ? 'bg-[#111919] border-emerald-500/30'
                  : status.unlocked
                    ? 'bg-gradient-to-r from-[#261E0F] to-[#151824] border-amber-400/65'
                    : 'bg-[#10131C] border-white/10'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#090B10] border border-amber-400/30 flex items-center justify-center text-2xl shrink-0">
                {tr.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading font-extrabold text-sm text-white truncate">
                    {tr.name}
                  </h3>
                  <span className="font-mono-num text-xs text-amber-300 font-bold shrink-0">
                    +{formatINR(tr.rewardCash)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{tr.description}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-[#080A0F] overflow-hidden">
                    <div
                      className={`h-full ${claimed ? 'bg-emerald-400' : 'bg-amber-400'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-[10px] text-slate-300">{pct}%</span>
                </div>
              </div>

              {claimed ? (
                <Star className="w-5 h-5 text-emerald-400 fill-emerald-400 shrink-0" />
              ) : status.unlocked ? (
                <button
                  type="button"
                  onClick={() => onClaimTrophy(tr)}
                  className="gold-btn px-3 py-2 rounded-xl font-heading font-black text-xs shrink-0 cursor-pointer"
                >
                  CLAIM
                </button>
              ) : (
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
