import React, { useEffect, useRef, useState } from 'react';
import { Clock, Coins, Flame, HandCoins, ShieldAlert, Sparkles, Trophy, X, Zap } from 'lucide-react';
import { formatINR } from '../game/economy';
import { POPULAR_COUNTRIES, normalizeCountryCode, validatePlayerName } from '../game/profile';
import { countryFlag } from '../game/firebase';
import type { ManagerDefinition } from '../game/types';
import { ART_ASSETS, useCutoutPortrait } from './artAssets';
import { ManagerAvatar } from './ManagerAvatar';

/* ==================== SPLASH / TITLE SCREEN + FIRST-LAUNCH LEADERBOARD NAME ==================== */
interface SplashScreenProps {
  hasExistingSave: boolean;
  migratedFromV1: boolean;
  playerName: string;
  countryCode: string;
  profileCompleted: boolean;
  onStart: (profile?: { playerName: string; countryCode: string }) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  hasExistingSave,
  migratedFromV1,
  playerName,
  countryCode,
  profileCompleted,
  onStart,
}) => {
  const sheruCutout = useCutoutPortrait(ART_ASSETS.sheruPoor);
  const [editingName, setEditingName] = useState(!profileCompleted);
  const [nameInput, setNameInput] = useState(
    profileCompleted || playerName.toLowerCase() !== 'sheru' ? playerName : ''
  );
  const [countryInput, setCountryInput] = useState(normalizeCountryCode(countryCode));
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA');
      if (isTyping || editingName) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart, editingName]);

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePlayerName(nameInput);
    if (!res.valid) {
      setNameError(res.error);
      return;
    }
    setNameError(null);
    onStart({
      playerName: res.cleanName,
      countryCode: normalizeCountryCode(countryInput),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080C] overflow-y-auto">
      {/* Illustrated Rainy Footpath Key-Art Backdrop */}
      <img
        src={ART_ASSETS.bgFootpath}
        alt="Indian city flyover evening rain"
        className="fixed inset-0 w-full h-full object-cover object-center opacity-55 scale-105 pointer-events-none"
      />
      <div className="fixed inset-0 bg-gradient-to-t from-[#07080C] via-[#07080C]/60 to-[#07080C]/85 pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-5 py-6 flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-12">
        {/* Hero White Lion Showcase */}
        <div className="relative flex flex-col items-center shrink-0">
          <div className="absolute inset-0 m-auto w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-[radial-gradient(circle,rgba(245,184,46,0.45)_0%,transparent_70%)] pointer-events-none" />
          <img
            src={sheruCutout}
            alt="Sheru the White Lion"
            className={`relative w-auto object-contain animate-sheru-breathe drop-shadow-[0_20px_34px_rgba(0,0,0,0.9)] ${
              editingName ? 'h-40 sm:h-56 lg:h-[370px]' : 'h-56 sm:h-72 lg:h-[390px]'
            }`}
          />
        </div>

        {/* Title Emblem & First-Launch Leaderboard Name Entry */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left w-full max-w-md">
          {/* Bespoke Inline SVG Title Crest */}
          <svg
            viewBox="0 0 360 118"
            className="w-64 sm:w-80 lg:w-88 h-auto drop-shadow-[0_8px_22px_rgba(0,0,0,0.85)]"
            role="img"
            aria-label="Sheru Bhai: Indian Business Empire"
          >
            <defs>
              <linearGradient id="titleGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFF4C2" />
                <stop offset="50%" stopColor="#F5B82E" />
                <stop offset="100%" stopColor="#B86B07" />
              </linearGradient>
            </defs>
            <path d="M90 18 L180 6 L270 18" stroke="#F5B82E" strokeWidth="2" fill="none" strokeOpacity="0.7" />
            <polygon points="180,2 186,12 180,18 174,12" fill="#FACC15" />
            <text
              x="180"
              y="62"
              textAnchor="middle"
              fill="url(#titleGold)"
              fontFamily="Cinzel, Georgia, serif"
              fontWeight="900"
              fontSize="44"
              letterSpacing="3"
              stroke="#1A1002"
              strokeWidth="4"
              paintOrder="stroke fill"
            >
              SHERU BHAI
            </text>
            <line x1="36" y1="78" x2="324" y2="78" stroke="#F5B82E" strokeOpacity="0.55" strokeWidth="1.5" />
            <text
              x="180"
              y="102"
              textAnchor="middle"
              fill="#FDE68A"
              fontFamily="Outfit, sans-serif"
              fontWeight="800"
              fontSize="16"
              letterSpacing="4.5"
            >
              INDIAN BUSINESS EMPIRE
            </text>
          </svg>

          {migratedFromV1 && (
            <div className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200">
              Previous Sheru Billionaire save migrated safely!
            </div>
          )}

          {editingName ? (
            <form
              onSubmit={handleSubmitProfile}
              noValidate
              data-testid="leaderboard-onboarding-form"
              className="mt-3.5 w-full rounded-2xl bg-[#111420]/95 border border-amber-400/55 p-4 text-left shadow-[0_16px_40px_rgba(0,0,0,0.75)] space-y-3"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-black tracking-wide text-[#FFE28A]">
                    ENTER LEADERBOARD NAME
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    Your tycoon name will appear on World Rankings
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="onboarding-player-name"
                    className="block text-[11px] font-bold text-amber-200/90 mb-1"
                  >
                    Your Name (2–14 letters)
                  </label>
                  <input
                    id="onboarding-player-name"
                    name="playerName"
                    type="text"
                    maxLength={14}
                    autoComplete="nickname"
                    placeholder="Enter your name..."
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (nameError) setNameError(null);
                    }}
                    className="w-full h-11 rounded-xl bg-[#090B11] border border-amber-400/35 px-3 text-sm font-bold text-white placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="onboarding-country"
                    className="block text-[11px] font-bold text-amber-200/90 mb-1"
                  >
                    Country
                  </label>
                  <select
                    id="onboarding-country"
                    name="countryCode"
                    value={countryInput}
                    onChange={(e) => setCountryInput(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#090B11] border border-amber-400/35 px-2.5 text-sm font-bold text-white focus:border-amber-300 focus:outline-none cursor-pointer"
                  >
                    {POPULAR_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {nameError && (
                <p
                  role="alert"
                  data-testid="onboarding-name-error"
                  className="text-xs font-bold text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-3 py-1.5"
                >
                  {nameError}
                </p>
              )}

              <button
                type="submit"
                data-start="true"
                className="gold-btn w-full min-h-[50px] rounded-xl font-display font-black text-base tracking-wider cursor-pointer relative overflow-hidden"
              >
                <span className="relative z-10">
                  {hasExistingSave ? 'SAVE & CONTINUE EMPIRE' : 'JOIN LEADERBOARD & START'}
                </span>
              </button>
            </form>
          ) : (
            <div className="mt-4 w-full flex flex-col items-center lg:items-start gap-3">
              <div className="w-full max-w-[280px] rounded-xl bg-[#111420]/90 border border-amber-400/35 px-3.5 py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base">{countryFlag(countryCode)}</span>
                  <div className="min-w-0 text-left">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
                      LEADERBOARD TYCOON
                    </div>
                    <div className="font-heading font-extrabold text-sm text-white truncate">
                      {playerName}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(playerName);
                    setCountryInput(normalizeCountryCode(countryCode));
                    setEditingName(true);
                  }}
                  className="text-[11px] font-bold text-amber-300 hover:text-amber-200 px-2 py-1 rounded-lg bg-amber-400/10 cursor-pointer shrink-0"
                >
                  Change
                </button>
              </div>

              <button
                type="button"
                data-start="true"
                onClick={() => onStart()}
                className="gold-btn w-full max-w-[280px] min-h-[56px] rounded-2xl font-display font-black text-lg tracking-wider cursor-pointer relative overflow-hidden"
              >
                <span className="relative z-10">
                  {hasExistingSave ? 'CONTINUE EMPIRE' : 'START EMPIRE'}
                </span>
              </button>
            </div>
          )}

          <p className="mt-3 text-xs text-amber-100/70 font-heading tracking-wide">
            Tap Sheru · Build 61 Ventures · Outbid Bagha Bhai · Compete Worldwide
          </p>
        </div>
      </div>
    </div>
  );
};

/* ==================== MINI-GAMES MODAL (GOLDEN RAIN + BUSINESS RUSH) ==================== */
interface MiniGamesModalProps {
  baseScaleIncome: number;
  onClose: () => void;
  onGoldenRainFinish: (earned: number, caughtCount: number) => void;
  onBusinessRushWin: (bonusCash: number) => void;
  onTriggerTaxRaid: () => void;
  onTriggerUncleLoan: () => void;
}

interface RainDrop {
  x: number;
  y: number;
  vy: number;
  kind: 'note' | 'gold' | 'tax';
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  baseScaleIncome,
  onClose,
  onGoldenRainFinish,
  onBusinessRushWin,
  onTriggerTaxRaid,
  onTriggerUncleLoan,
}) => {
  const [mode, setMode] = useState<'hub' | 'rain' | 'rush'>('hub');
  const [rainTime, setRainTime] = useState(18);
  const [rainScore, setRainScore] = useState(0);
  const [rainEarned, setRainEarned] = useState(0);
  const [rainDone, setRainDone] = useState(false);

  const [rushTime, setRushTime] = useState(15);
  const [rushTaps, setRushTaps] = useState(0);
  const [rushDone, setRushDone] = useState<'none' | 'won' | 'lost'>('none');
  const RUSH_TARGET = 30;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerXRef = useRef(0.5);
  const rainScoreRef = useRef(0);
  const rainEarnedRef = useRef(0);
  const finishRainRef = useRef(onGoldenRainFinish);
  finishRainRef.current = onGoldenRainFinish;

  // Golden Rain 60fps Canvas Loop (decoupled from React state!)
  useEffect(() => {
    if (mode !== 'rain' || rainDone) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const unitReward = Math.max(80, Math.floor(baseScaleIncome * 3));
    const drops: RainDrop[] = [];
    let spawnAcc = 0;
    let timeLeft = 18;
    let lastTs = performance.now();
    let rafId = 0;
    let lastHudSec = 18;
    rainScoreRef.current = 0;
    rainEarnedRef.current = 0;

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      timeLeft -= dt;

      if (Math.ceil(timeLeft) !== lastHudSec) {
        lastHudSec = Math.max(0, Math.ceil(timeLeft));
        setRainTime(lastHudSec);
      }

      if (timeLeft <= 0) {
        setRainScore(rainScoreRef.current);
        setRainEarned(rainEarnedRef.current);
        setRainDone(true);
        finishRainRef.current(rainEarnedRef.current, rainScoreRef.current);
        return;
      }

      const w = canvas.width;
      const h = canvas.height;
      spawnAcc += dt;
      if (spawnAcc > 0.28) {
        spawnAcc = 0;
        const r = Math.random();
        drops.push({
          x: 24 + Math.random() * (w - 48),
          y: -18,
          vy: 155 + Math.random() * 110,
          kind: r < 0.22 ? 'tax' : r < 0.45 ? 'gold' : 'note',
        });
      }

      // Draw dark gold night sky
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#090D1C');
      grad.addColorStop(1, '#1B140C');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Player catcher basket (Sheru Golden Bag)
      const px = playerXRef.current * w;
      const py = h - 38;
      ctx.fillStyle = '#F5B82E';
      ctx.beginPath();
      ctx.roundRect(px - 34, py - 14, 68, 28, 10);
      ctx.fill();
      ctx.fillStyle = '#181103';
      ctx.font = 'bold 13px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHERU ₹', px, py + 5);

      // Update & draw drops
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.vy * dt;

        // Check catch
        if (Math.abs(d.y - py) < 22 && Math.abs(d.x - px) < 42) {
          if (d.kind === 'tax') {
            rainEarnedRef.current = Math.max(0, rainEarnedRef.current - unitReward);
          } else {
            rainScoreRef.current += 1;
            rainEarnedRef.current += d.kind === 'gold' ? unitReward * 3 : unitReward;
          }
          setRainScore(rainScoreRef.current);
          setRainEarned(rainEarnedRef.current);
          drops.splice(i, 1);
          continue;
        }

        if (d.y > h + 25) {
          drops.splice(i, 1);
          continue;
        }

        if (d.kind === 'note') {
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(d.x - 16, d.y - 9, 32, 18);
          ctx.strokeStyle = '#DCFCE7';
          ctx.strokeRect(d.x - 16, d.y - 9, 32, 18);
          ctx.fillStyle = '#052E16';
          ctx.font = 'bold 11px monospace';
          ctx.fillText('₹500', d.x, d.y + 4);
        } else if (d.kind === 'gold') {
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          ctx.arc(d.x, d.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1C1102';
          ctx.font = 'bold 12px monospace';
          ctx.fillText('₹', d.x, d.y + 4);
        } else {
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(d.x - 14, d.y - 12, 28, 24);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText('TAX', d.x, d.y + 4);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, rainDone, baseScaleIncome]);

  // Business Rush Countdown
  useEffect(() => {
    if (mode !== 'rush' || rushDone !== 'none') return;
    const t = window.setInterval(() => {
      setRushTime((prev) => {
        if (prev <= 1) {
          setRushDone('lost');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [mode, rushDone]);

  const handleRushTap = () => {
    if (rushDone !== 'none') return;
    const next = rushTaps + 1;
    setRushTaps(next);
    if (next >= RUSH_TARGET) {
      setRushDone('won');
      onBusinessRushWin(Math.max(2_000, Math.floor(baseScaleIncome * 180)));
    }
  };

  const handleCanvasMove = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    playerXRef.current = Math.max(0.1, Math.min(0.9, (clientX - rect.left) / rect.width));
  };

  return (
    <div
      role="dialog"
      aria-label="Sheru Mini-Games Hub"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#121520] border-2 border-amber-400/55 overflow-hidden shadow-2xl">
        <div className="px-4 py-3 bg-[#171B2A] border-b border-amber-400/20 flex items-center justify-between">
          <h3 className="font-display text-base font-black text-[#FFE28A] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            {mode === 'hub'
              ? 'EMPIRE MINI-GAMES & EVENTS'
              : mode === 'rain'
                ? 'GOLDEN RAIN CATCHER'
                : 'BUSINESS RUSH SPRINT'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mini-Games"
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4">
          {mode === 'hub' && (
            <div className="space-y-2.5">
              <button
                type="button"
                data-testid="start-golden-rain"
                onClick={() => {
                  setRainDone(false);
                  setRainScore(0);
                  setRainEarned(0);
                  setRainTime(18);
                  setMode('rain');
                }}
                className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-r from-[#241E0E] to-[#161925] border border-amber-400/55 hover:border-amber-300 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="font-heading font-extrabold text-sm text-[#FFE28A]">
                    1. Golden Rain Catcher
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Slide to catch falling ₹500 notes &amp; gold coins while dodging Red Tax files!
                  </div>
                </div>
                <Coins className="w-7 h-7 text-amber-400 shrink-0" />
              </button>

              <button
                type="button"
                data-testid="start-business-rush"
                onClick={() => {
                  setRushTaps(0);
                  setRushTime(15);
                  setRushDone('none');
                  setMode('rush');
                }}
                className="w-full text-left p-3.5 rounded-2xl bg-gradient-to-r from-[#1A162B] to-[#161925] border border-sky-400/45 hover:border-sky-300 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="font-heading font-extrabold text-sm text-sky-200">
                    2. Business Rush Challenge
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Hit 30 overdrive taps in 15s to unlock a 2-minute 3× Production Rush!
                  </div>
                </div>
                <Flame className="w-7 h-7 text-sky-400 shrink-0" />
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTriggerTaxRaid();
                  }}
                  className="p-3 rounded-2xl bg-rose-950/35 border border-rose-500/40 text-left hover:bg-rose-950/55 cursor-pointer"
                >
                  <ShieldAlert className="w-5 h-5 text-rose-400 mb-1" />
                  <div className="font-heading font-bold text-xs text-rose-200">Tax Audit Event</div>
                  <div className="text-[10px] text-slate-400">Clear audit for trophy</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTriggerUncleLoan();
                  }}
                  className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 text-left hover:bg-emerald-950/55 cursor-pointer"
                >
                  <HandCoins className="w-5 h-5 text-emerald-400 mb-1" />
                  <div className="font-heading font-bold text-xs text-emerald-200">Uncle Loan Offer</div>
                  <div className="text-[10px] text-slate-400">Instant expansion capital</div>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 text-center pt-1">
                Tip: Floating Golden Notes also appear randomly on the main stage — tap them fast!
              </p>
            </div>
          )}

          {mode === 'rain' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="text-amber-300 font-bold">TIME: {rainTime}s</span>
                <span className="text-emerald-300 font-bold">CAUGHT: {rainScore}</span>
                <span className="text-[#FFE28A] font-black">{formatINR(rainEarned)}</span>
              </div>
              <canvas
                ref={canvasRef}
                width={360}
                height={280}
                onMouseMove={(e) => handleCanvasMove(e.clientX)}
                onTouchMove={(e) => {
                  if (e.touches[0]) handleCanvasMove(e.touches[0].clientX);
                }}
                className="w-full h-[260px] rounded-2xl border border-amber-400/40 touch-none cursor-ew-resize"
              />
              {rainDone ? (
                <div className="text-center space-y-2">
                  <div className="font-display text-lg font-black text-emerald-300">
                    COLLECTED {formatINR(rainEarned)}!
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('hub')}
                    className="gold-btn px-5 py-2.5 rounded-xl font-heading font-black text-xs cursor-pointer"
                  >
                    AWESOME!
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 text-center">
                  Drag left or right inside the arena to catch ₹ notes &amp; dodge red TAX files!
                </p>
              )}
            </div>
          )}

          {mode === 'rush' && (
            <div className="text-center space-y-4 py-2">
              <div className="flex justify-between text-sm font-mono-num px-2">
                <span className="text-rose-300 font-bold">TIME: {rushTime}s</span>
                <span className="text-amber-300 font-black">
                  {rushTaps} / {RUSH_TARGET} TAPS
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#090B11] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 via-amber-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, (rushTaps / RUSH_TARGET) * 100)}%` }}
                />
              </div>

              {rushDone === 'none' ? (
                <button
                  type="button"
                  onClick={handleRushTap}
                  className="gold-btn w-44 h-44 mx-auto rounded-full font-display font-black text-xl flex flex-col items-center justify-center gap-1 cursor-pointer"
                >
                  <Zap className="w-8 h-8" />
                  <span>TAP RUSH!</span>
                </button>
              ) : (
                <div className="space-y-3">
                  <div
                    className={`font-display text-lg font-black ${
                      rushDone === 'won' ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {rushDone === 'won'
                      ? '3× BUSINESS RUSH ACTIVATED!'
                      : 'SO CLOSE! TRY AGAIN!'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('hub')}
                    className="gold-btn px-5 py-2.5 rounded-xl font-heading font-black text-xs cursor-pointer"
                  >
                    CONTINUE
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==================== OFFLINE EARNINGS MODAL ==================== */
export const OfflineEarningsModal: React.FC<{
  earned: number;
  awaySeconds: number;
  onCollect: (multiplier: 1 | 2) => void;
}> = ({ earned, awaySeconds, onCollect }) => {
  const mins = Math.max(1, Math.floor(awaySeconds / 60));
  const hrs = Math.floor(mins / 60);
  const timeText = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;

  return (
    <div role="dialog" aria-label="Welcome Back Offline Earnings" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#211A0E] via-[#131622] to-[#0D1018] border-2 border-amber-400/70 p-5 text-center shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center">
          <Clock className="w-7 h-7 text-amber-300" />
        </div>
        <h3 className="mt-3 font-display text-xl font-black text-[#FFE28A]">WELCOME BACK, SHERU!</h3>
        <p className="mt-1 text-xs text-slate-300">
          Your hired managers kept the empire running for <strong>{timeText}</strong> while you were away.
        </p>
        <div className="mt-4 py-3 rounded-2xl bg-[#090B11] border border-amber-400/30 font-mono-num text-2xl font-black text-emerald-300">
          +{formatINR(earned)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onCollect(1)}
            className="min-h-[48px] rounded-2xl bg-white/10 text-white font-heading font-bold text-xs cursor-pointer hover:bg-white/15"
          >
            COLLECT {formatINR(earned)}
          </button>
          <button
            type="button"
            onClick={() => onCollect(2)}
            className="gold-btn min-h-[48px] rounded-2xl font-heading font-black text-xs cursor-pointer"
          >
            2× ROYAL BONUS
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== MANAGER HIRED CELEBRATION MODAL ==================== */
export const ManagerHireModal: React.FC<{
  manager: ManagerDefinition;
  businessName: string;
  onClose: () => void;
}> = ({ manager, businessName, onClose }) => (
  <div role="dialog" aria-label="Manager Hired" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
    <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#1E1A0E] to-[#121520] border-2 border-amber-400 p-5 text-center shadow-2xl">
      <div className="text-xs font-heading font-black tracking-widest uppercase text-emerald-400">
        NEW MANAGER ON DUTY!
      </div>
      <div className="mt-3 flex justify-center">
        <ManagerAvatar manager={manager} className="w-20 h-20" />
      </div>
      <h3 className="mt-2 font-display text-xl font-black text-[#FFE28A]">{manager.name}</h3>
      <p className="text-xs text-amber-200 font-bold">
        {manager.role} · {businessName}
      </p>
      <p className="mt-3 text-xs text-slate-200 bg-[#0A0C12] rounded-2xl p-3 border border-white/10">
        &ldquo;{manager.story}&rdquo;
      </p>
      <p className="mt-2 text-[11px] text-emerald-300 font-bold">
        Auto-collection &amp; Offline Income are now ACTIVE for {businessName}!
      </p>
      <button
        type="button"
        onClick={onClose}
        className="gold-btn mt-4 w-full min-h-[46px] rounded-2xl font-heading font-black text-sm cursor-pointer"
      >
        WELCOME ABOARD!
      </button>
    </div>
  </div>
);

/* ==================== RANDOM EVENTS (TAX RAID & UNCLE LOAN) ==================== */
export const RandomEventModal: React.FC<{
  eventType: 'tax' | 'loan';
  cash: number;
  autoPerSec: number;
  onResolveTax: (paid: number) => void;
  onResolveLoan: (accepted: boolean, amount: number) => void;
}> = ({ eventType, cash, autoPerSec, onResolveTax, onResolveLoan }) => {
  const taxDue = Math.max(50, Math.floor(cash * 0.05));
  const loanOffer = Math.max(1_500, Math.floor(Math.max(cash * 0.6, autoPerSec * 120)));

  if (eventType === 'tax') {
    return (
      <div role="dialog" aria-label="Income Tax Raid" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#181116] border-2 border-rose-500/70 p-5 text-center shadow-2xl">
          <ShieldAlert className="w-12 h-12 mx-auto text-rose-400" />
          <h3 className="mt-2 font-display text-lg font-black text-rose-200">INCOME TAX AUDIT!</h3>
          <p className="mt-1 text-xs text-slate-300">
            Inspectors arrived to check your books! Settle the 5% compliance filing cleanly to keep your empire spotless.
          </p>
          <div className="mt-3 py-2.5 rounded-2xl bg-[#0B0D14] font-mono-num text-xl font-black text-rose-300">
            Fee: {formatINR(taxDue)}
          </div>
          <button
            type="button"
            onClick={() => onResolveTax(taxDue)}
            className="gold-btn mt-4 w-full min-h-[46px] rounded-2xl font-heading font-black text-xs cursor-pointer"
          >
            PAY &amp; CLEAR AUDIT (+TROPHY PROGRESS)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div role="dialog" aria-label="Uncle Business Loan" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#111918] border-2 border-emerald-400/70 p-5 text-center shadow-2xl">
        <HandCoins className="w-12 h-12 mx-auto text-emerald-400" />
        <h3 className="mt-2 font-display text-lg font-black text-emerald-200">UNCLE&apos;S EXPANSION GRANT!</h3>
        <p className="mt-1 text-xs text-slate-300">
          &ldquo;Beta Sheru, you&apos;re working so hard! Take this instant capital boost to unlock your next business faster!&rdquo;
        </p>
        <div className="mt-3 py-2.5 rounded-2xl bg-[#0B0D14] font-mono-num text-xl font-black text-emerald-300">
          +{formatINR(loanOffer)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onResolveLoan(false, 0)}
            className="min-h-[46px] rounded-2xl bg-white/10 text-slate-200 font-heading font-bold text-xs cursor-pointer"
          >
            No Thanks
          </button>
          <button
            type="button"
            onClick={() => onResolveLoan(true, loanOffer)}
            className="gold-btn min-h-[46px] rounded-2xl font-heading font-black text-xs cursor-pointer"
          >
            ACCEPT CAPITAL
          </button>
        </div>
      </div>
    </div>
  );
};
