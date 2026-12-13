import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  Flame,
  Gavel,
  Gift,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Timer,
} from 'lucide-react';
import { AUCTION_ITEMS, DAILY_REWARDS } from '../game/data';
import {
  REBIRTH_MIN_EARNED,
  calculatePendingLegendStars,
  formatINR,
} from '../game/economy';
import type { AuctionItem, GameState } from '../game/types';
import { ART_ASSETS } from './artAssets';

/* ==================== 5. DAILY REWARDS SCREEN ==================== */
interface DailyRewardsProps {
  state: GameState;
  autoPerSec: number;
  onBack: () => void;
  onClaimDaily: (dayIndex: number, rewardCash: number, boostMinutes?: number, bonusStar?: number) => void;
}

export const DailyRewardsScreen: React.FC<DailyRewardsProps> = ({
  state,
  autoPerSec,
  onBack,
  onClaimDaily,
}) => {
  const nextDayIdx = state.daily.streak % 7;

  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center gap-2.5 bg-[#0E1019]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Empire"
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A] flex items-center gap-1.5">
            <CalendarCheck2 className="w-5 h-5 text-amber-400" />
            7-DAY DAILY REWARDS
          </h2>
          <p className="text-xs text-slate-400">
            Current Streak: <strong className="text-amber-300">{state.daily.streak} Day(s)</strong>
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-20 lg:pb-6">
        <div className="grid grid-cols-2 gap-2.5">
          {DAILY_REWARDS.map((item, idx) => {
            const rewardCash = Math.max(item.minCash, Math.floor(autoPerSec * item.multiplierSec));
            const isPast = idx < nextDayIdx;
            const isToday = idx === nextDayIdx && !state.daily.claimedToday;
            const isDay7 = idx === 6;

            return (
              <div
                key={item.day}
                className={`rounded-2xl border p-3 flex flex-col justify-between ${
                  isDay7 ? 'col-span-2 bg-gradient-to-r from-[#2B1E08] via-[#1C1612] to-[#2B1E08]' : 'bg-[#131622]'
                } ${
                  isToday
                    ? 'border-amber-400 ring-2 ring-amber-400/35'
                    : isPast
                      ? 'border-emerald-500/35 opacity-75'
                      : 'border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono-num font-black uppercase text-amber-400">
                      DAY {item.day}
                    </span>
                    <h3 className="font-heading font-extrabold text-sm text-white">{item.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.subtitle}</p>
                  </div>
                  <span className="text-2xl">{item.icon}</span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-extrabold text-emerald-300">
                    +{formatINR(rewardCash)}
                    {item.bonusStar ? ' + 1★' : ''}
                  </span>

                  {isPast ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Claimed
                    </span>
                  ) : isToday ? (
                    <button
                      type="button"
                      data-testid="claim-daily-btn"
                      onClick={() => onClaimDaily(idx, rewardCash, item.boostMinutes, item.bonusStar)}
                      className="gold-btn px-3.5 py-2 rounded-xl font-heading font-black text-xs cursor-pointer"
                    >
                      CLAIM
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500 font-bold">
                      {idx === nextDayIdx && state.daily.claimedToday ? 'Come back tomorrow' : 'Locked'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== 6. MISSIONS & DAILY CHALLENGE ==================== */
interface MissionsProps {
  state: GameState;
  autoPerSec: number;
  onBack: () => void;
  onClaimMission: (missionId: string) => void;
  onClaimBonusChest: () => void;
  onClaimDailyChallenge: () => void;
}

export const MissionsScreen: React.FC<MissionsProps> = ({
  state,
  autoPerSec,
  onBack,
  onClaimMission,
  onClaimBonusChest,
  onClaimDailyChallenge,
}) => {
  const allClaimed = state.daily.missions.every((m) => m.claimed);
  const chestReward = Math.max(5_000, Math.floor(autoPerSec * 450));
  const challengeReward = Math.max(8_000, Math.floor(autoPerSec * 600));
  const challengeReady =
    state.daily.dailyChallengeProgress >= state.daily.dailyChallengeTarget &&
    !state.daily.dailyChallengeDone;

  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center gap-2.5 bg-[#0E1019]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Empire"
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A] flex items-center gap-1.5">
            <Target className="w-5 h-5 text-amber-400" />
            DAILY MISSIONS
          </h2>
          <p className="text-xs text-slate-400">Complete all 3 to unlock the Golden Bonus Chest</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-20 lg:pb-6">
        {state.daily.missions.map((m) => {
          const pct = Math.min(100, Math.floor((m.progress / Math.max(1, m.target)) * 100));
          const ready = m.progress >= m.target && !m.claimed;
          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-3.5 ${
                m.claimed
                  ? 'bg-[#101818] border-emerald-500/30'
                  : ready
                    ? 'bg-[#221C10] border-amber-400/70'
                    : 'bg-[#131622] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-heading font-extrabold text-sm text-white">{m.title}</h3>
                <span className="font-mono-num text-xs font-bold text-amber-300">
                  +{formatINR(m.rewardCash)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex-1 h-2 rounded-full bg-[#080A0F] overflow-hidden">
                  <div
                    className={`h-full ${m.claimed ? 'bg-emerald-400' : 'bg-amber-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono-num text-xs text-slate-300">
                  {Math.min(m.progress, m.target)}/{m.target}
                </span>
                {m.claimed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : ready ? (
                  <button
                    type="button"
                    onClick={() => onClaimMission(m.id)}
                    className="gold-btn px-3 py-1.5 rounded-xl font-heading font-black text-xs cursor-pointer"
                  >
                    CLAIM
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}

        {/* Bonus Chest */}
        <div className="rounded-2xl bg-gradient-to-r from-[#281E0B] via-[#191512] to-[#281E0B] border border-amber-400/50 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-sm font-black text-[#FFE28A]">MISSION BONUS CHEST</h3>
              <p className="text-xs text-amber-100/80">
                +{formatINR(chestReward)} + 5m 2× Income Boost
              </p>
            </div>
          </div>
          {state.daily.bonusChestClaimed ? (
            <span className="text-xs font-bold text-emerald-400">Opened</span>
          ) : (
            <button
              type="button"
              disabled={!allClaimed}
              onClick={onClaimBonusChest}
              className="gold-btn px-3.5 py-2 rounded-xl font-heading font-black text-xs cursor-pointer"
            >
              OPEN
            </button>
          )}
        </div>

        {/* Special Daily Challenge Mini-Objective */}
        <div className="rounded-2xl bg-[#131929] border border-sky-400/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-sky-400" />
              <h3 className="font-heading font-extrabold text-sm text-sky-200">
                DAILY CHALLENGE: HUSTLE SPRINT
              </h3>
            </div>
            <span className="font-mono-num text-xs font-bold text-emerald-300">
              +{formatINR(challengeReward)}
            </span>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            Land {state.daily.dailyChallengeTarget} combined Sheru taps &amp; upgrades today to claim the Special Daily Challenge trophy bonus.
          </p>
          <div className="mt-2.5 flex items-center gap-3">
            <div className="flex-1 h-2.5 rounded-full bg-[#090D16] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-teal-300"
                style={{
                  width: `${Math.min(100, Math.floor((state.daily.dailyChallengeProgress / Math.max(1, state.daily.dailyChallengeTarget)) * 100))}%`,
                }}
              />
            </div>
            <span className="font-mono-num text-xs font-bold text-sky-200">
              {Math.min(state.daily.dailyChallengeProgress, state.daily.dailyChallengeTarget)}/
              {state.daily.dailyChallengeTarget}
            </span>
          </div>
          <div className="mt-3 flex justify-end">
            {state.daily.dailyChallengeDone ? (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Completed Today
              </span>
            ) : (
              <button
                type="button"
                disabled={!challengeReady}
                onClick={onClaimDailyChallenge}
                className="gold-btn px-4 py-2 rounded-xl font-heading font-black text-xs cursor-pointer"
              >
                CLAIM CHALLENGE
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== 7. BAGHA BHAI AUCTION ARENA ==================== */
interface AuctionScreenProps {
  state: GameState;
  onBack: () => void;
  onWinAuction: (item: AuctionItem, paidAmount: number) => void;
  onBidSound: () => void;
}

const BAGHA_TAUNTS = [
  'Heh! Is that all you have, Sheru? Let me raise the stakes!',
  'This property belongs to Bagha Bhai! Step aside, cub!',
  'Still bidding?! My gold vaults never run dry!',
  'Grrr... You actually have nerve! One more bid!',
];

export const AuctionScreen: React.FC<AuctionScreenProps> = ({
  state,
  onBack,
  onWinAuction,
  onBidSound,
}) => {
  const [activeItem, setActiveItem] = useState<AuctionItem | null>(null);
  const [currentBid, setCurrentBid] = useState(0);
  const [highestBidder, setHighestBidder] = useState<'none' | 'sheru' | 'bagha'>('none');
  const [timeLeft, setTimeLeft] = useState(12);
  const [baghaLine, setBaghaLine] = useState(
    'Welcome to the Royal Auction Hall! Virtual Rupees only — may the sharpest lion win!'
  );
  const [resultBanner, setResultBanner] = useState<'won' | 'lost' | null>(null);

  const startAuction = (item: AuctionItem) => {
    setActiveItem(item);
    setCurrentBid(item.startingBid);
    setHighestBidder('bagha');
    setTimeLeft(12);
    setResultBanner(null);
    setBaghaLine(`I open the bid for ${item.name} at ${formatINR(item.startingBid)}! Beat that, Sheru!`);
  };

  useEffect(() => {
    if (!activeItem || resultBanner) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (highestBidder === 'sheru') {
            setResultBanner('won');
            setBaghaLine('Impossible! You actually outsmarted me this time, Sheru Bhai!');
            onWinAuction(activeItem, currentBid);
          } else {
            setResultBanner('lost');
            setBaghaLine('Haha! Sold to Bagha Bhai! Come back when your pockets are deeper!');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeItem, highestBidder, currentBid, resultBanner, onWinAuction]);

  const placeBid = (pctIncrease: number) => {
    if (!activeItem || resultBanner) return;
    const nextBid = Math.max(currentBid + 100, Math.ceil(currentBid * (1 + pctIncrease)));
    if (state.cash < nextBid) return;

    onBidSound();
    setCurrentBid(nextBid);
    setHighestBidder('sheru');
    setTimeLeft(8);

    // Bagha Bhai decides whether to counter-bid up to his secret ceiling
    if (nextBid < activeItem.baghaMaxBid) {
      const counter = Math.min(
        activeItem.baghaMaxBid,
        Math.ceil(nextBid * (1.08 + Math.random() * 0.1))
      );
      window.setTimeout(() => {
        setCurrentBid((latest) => {
          if (latest !== nextBid) return latest;
          setHighestBidder('bagha');
          setTimeLeft(9);
          setBaghaLine(BAGHA_TAUNTS[Math.floor(Math.random() * BAGHA_TAUNTS.length)]);
          return counter;
        });
      }, 950);
    } else {
      setBaghaLine('Ugh... Too rich even for me! Hold on... going once, going twice...');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0B11]">
      <div className="px-4 py-3 border-b border-rose-500/30 flex items-center justify-between bg-[#150D12]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Empire"
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A] flex items-center gap-1.5">
              <Gavel className="w-5 h-5 text-rose-400" />
              RIVAL AUCTION HALL
            </h2>
            <p className="text-xs text-rose-200/80 font-mono-num">
              {state.auctionsWon.length}/{AUCTION_ITEMS.length} Won · +{state.auctionsWon.length * 15}% Permanent Profit
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-20 lg:pb-6">
        {/* Bagha Bhai Rival Showcase Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#231015] via-[#15121B] to-[#0D0E14] border border-rose-500/45 p-3.5 flex items-center gap-3.5 shadow-xl">
          <img
            src={ART_ASSETS.baghaRival}
            alt="Bagha Bhai rival lion"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.3)]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-black text-rose-300">BAGHA BHAI</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200">
                RIVAL TYCOON
              </span>
            </div>
            <p className="mt-1 text-xs text-amber-50 leading-snug">&ldquo;{baghaLine}&rdquo;</p>
          </div>
        </div>

        {/* Active Live Auction Stage */}
        {activeItem ? (
          <div className="rounded-3xl bg-[#131622] border-2 border-amber-400/60 p-4 space-y-3.5 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  LIVE VIRTUAL BIDDING
                </span>
                <h3 className="font-display text-lg font-black text-white">{activeItem.name}</h3>
                <p className="text-xs text-slate-300">{activeItem.subtitle}</p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-200 font-mono-num font-black text-base flex items-center gap-1">
                <Timer className="w-4 h-4" />
                {timeLeft}s
              </div>
            </div>

            <div className="rounded-2xl bg-[#090B11] border border-amber-400/25 p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                  CURRENT HIGHEST BID
                </div>
                <div className="font-mono-num text-2xl font-black text-[#FFE28A]">
                  {formatINR(currentBid)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase text-slate-400 font-bold">LEADER</div>
                <div
                  className={`font-heading font-black text-sm ${
                    highestBidder === 'sheru' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {highestBidder === 'sheru' ? 'SHERU BHAI (YOU)' : 'BAGHA BHAI'}
                </div>
              </div>
            </div>

            {resultBanner ? (
              <div
                className={`rounded-2xl p-4 text-center border ${
                  resultBanner === 'won'
                    ? 'bg-emerald-950/50 border-emerald-400 text-emerald-200'
                    : 'bg-rose-950/50 border-rose-400 text-rose-200'
                }`}
              >
                <div className="font-display text-lg font-black">
                  {resultBanner === 'won'
                    ? 'SOLD TO SHERU BHAI!'
                    : 'OUTBID BY BAGHA BHAI'}
                </div>
                <p className="text-xs mt-1">
                  {resultBanner === 'won'
                    ? `You claimed ${activeItem.name} (+15% Permanent Empire Profit & ${formatINR(activeItem.rewardCashBonus)} rebate)!`
                    : 'Earn more rupees and challenge Bagha Bhai again!'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="gold-btn mt-3 px-5 py-2.5 rounded-xl font-heading font-black text-xs cursor-pointer"
                >
                  BACK TO LOTS
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-xs text-slate-400 flex justify-between font-mono-num">
                  <span>Your Cash: {formatINR(state.cash)}</span>
                  <span>Target: Outbid Bagha before 0s</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '+10% BID', pct: 0.1 },
                    { label: '+25% BID', pct: 0.25 },
                    { label: '+50% POWER', pct: 0.5 },
                  ].map((opt) => {
                    const nextAmt = Math.max(currentBid + 100, Math.ceil(currentBid * (1 + opt.pct)));
                    const affordable = state.cash >= nextAmt;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={!affordable}
                        onClick={() => placeBid(opt.pct)}
                        className="gold-btn min-h-[52px] px-2 py-2 rounded-xl font-heading font-black text-xs leading-tight cursor-pointer"
                      >
                        <div>{opt.label}</div>
                        <div className="font-mono-num text-[11px]">{formatINR(nextAmt)}</div>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="w-full py-2 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
                >
                  Walk Away from Auction
                </button>
              </div>
            )}
          </div>
        ) : (
          /* List of 12 Auction Properties */
          <div className="space-y-2">
            {AUCTION_ITEMS.map((item) => {
              const won = state.auctionsWon.includes(item.id);
              const canEnter = !won && state.cash >= item.startingBid;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3 flex items-center justify-between gap-3 ${
                    won
                      ? 'bg-[#101918] border-emerald-500/35'
                      : 'bg-[#131622] border-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-heading font-extrabold text-sm text-white truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-slate-400">{item.subtitle}</p>
                    <p className="text-[11px] font-mono-num text-amber-300 font-bold mt-0.5">
                      Opening Bid: {formatINR(item.startingBid)}
                    </p>
                  </div>
                  {won ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> Owned
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid={`enter-auction-${item.id}`}
                      disabled={!canEnter}
                      onClick={() => startAuction(item)}
                      className="gold-btn min-h-[44px] px-3.5 py-2 rounded-xl font-heading font-black text-xs shrink-0 cursor-pointer"
                    >
                      BID NOW
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== 8. REBIRTH & LEGEND STARS ==================== */
interface RebirthScreenProps {
  state: GameState;
  onBack: () => void;
  onConfirmRebirth: () => void;
}

export const RebirthScreen: React.FC<RebirthScreenProps> = ({
  state,
  onBack,
  onConfirmRebirth,
}) => {
  const [confirmStep, setConfirmStep] = useState(false);
  const pendingStars = calculatePendingLegendStars(state.totalEarned);
  const unlockPct = Math.min(100, Math.floor((state.totalEarned / REBIRTH_MIN_EARNED) * 100));

  return (
    <div className="flex flex-col h-full bg-[#0A0C14]">
      <div className="px-4 py-3 border-b border-amber-400/25 flex items-center gap-2.5 bg-[#12101F]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Empire"
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A] flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            REBIRTH &amp; LEGEND STARS
          </h2>
          <p className="text-xs text-purple-200/80">
            Rebirths: {state.rebirthCount} · Current Stars: ★ {state.legendStars}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 lg:pb-6">
        <div className="rounded-3xl bg-gradient-to-b from-[#23193A] via-[#151324] to-[#0D0F18] border border-amber-400/50 p-5 text-center shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center shadow-[0_0_30px_rgba(245,184,46,0.45)]">
            <Star className="w-9 h-9 text-amber-300 fill-amber-300" />
          </div>
          <h3 className="mt-3 font-display text-xl font-black text-[#FFE28A]">
            +{pendingStars} LEGEND STARS READY
          </h3>
          <p className="mt-1 text-xs text-slate-300 max-w-sm mx-auto">
            Each Legend Star grants a permanent <strong className="text-emerald-300">+35% Empire Profit Multiplier</strong> across all 61 businesses and taps forever!
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
            <div className="rounded-2xl bg-[#0A0C14] border border-white/10 p-3">
              <div className="text-[10px] uppercase text-slate-400 font-bold">CURRENT BONUS</div>
              <div className="font-mono-num text-lg font-black text-amber-300">
                +{state.legendStars * 35}%
              </div>
            </div>
            <div className="rounded-2xl bg-[#0A0C14] border border-emerald-400/35 p-3">
              <div className="text-[10px] uppercase text-slate-400 font-bold">AFTER REBIRTH</div>
              <div className="font-mono-num text-lg font-black text-emerald-300">
                +{(state.legendStars + pendingStars) * 35}%
              </div>
            </div>
          </div>

          {pendingStars === 0 && (
            <div className="mt-4 text-left">
              <div className="flex justify-between text-xs font-mono-num text-slate-300 mb-1">
                <span>Unlock Rebirth at {formatINR(REBIRTH_MIN_EARNED)}</span>
                <span>{unlockPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#090B12] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 via-amber-400 to-yellow-200"
                  style={{ width: `${unlockPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-left">
            <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/30 p-2.5">
              <div className="font-extrabold text-emerald-300 mb-1">KEPT FOREVER</div>
              <ul className="space-y-0.5 text-slate-300">
                <li>• Legend Stars &amp; Multiplier</li>
                <li>• All Claimed Trophies</li>
                <li>• Auction Victories</li>
                <li>• Lifetime Leaderboard Score</li>
              </ul>
            </div>
            <div className="rounded-xl bg-rose-950/30 border border-rose-500/25 p-2.5">
              <div className="font-extrabold text-rose-300 mb-1">RESETS FRESH</div>
              <ul className="space-y-0.5 text-slate-300">
                <li>• Current Cash &amp; Levels</li>
                <li>• Manager Contracts</li>
                <li>• Hustle Levels</li>
                <li>• Stage (Starts with Bonus Cash!)</li>
              </ul>
            </div>
          </div>

          {!confirmStep ? (
            <button
              type="button"
              disabled={pendingStars <= 0}
              onClick={() => setConfirmStep(true)}
              className="gold-btn mt-5 w-full min-h-[48px] rounded-2xl font-heading font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {pendingStars > 0
                ? `REBIRTH FOR +${pendingStars} LEGEND STARS`
                : `EARN ${formatINR(REBIRTH_MIN_EARNED)} TO UNLOCK`}
            </button>
          ) : (
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmStep(false)}
                className="flex-1 min-h-[48px] rounded-2xl bg-white/10 text-white font-heading font-bold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmStep(false);
                  onConfirmRebirth();
                }}
                className="flex-1 gold-btn min-h-[48px] rounded-2xl font-heading font-black text-sm cursor-pointer"
              >
                CONFIRM REBIRTH!
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
