import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Crown,
  Flame,
  Gavel,
  ScrollText,
  Settings,
  Sparkles,
  Trophy,
  Gamepad2,
} from 'lucide-react';
import { getNextTierProgress } from '../game/data';
import { formatINR, formatINRVerbose } from '../game/economy';
import type { GameState, ScreenId, TierDefinition } from '../game/types';
import { ART_ASSETS, getSheruPortraitForTier, useCutoutPortrait } from './artAssets';

export interface FloatingReward {
  id: number;
  x: number;
  y: number;
  text: string;
  variant: 'normal' | 'crit' | 'golden' | 'note';
}

interface StageSceneProps {
  state: GameState;
  autoPerSec: number;
  now: number;
  tapAnimKey: number;
  transformAnimKey: number;
  floats: FloatingReward[];
  goldenNotePos: { x: number; y: number } | null;
  unclaimedStories: number;
  unclaimedTrophies: number;
  hasDailyBadge: boolean;
  onTapSheru: (clientX: number, clientY: number, containerRect: DOMRect) => void;
  onCatchGoldenNote: () => void;
  onOpenScreen: (screen: ScreenId) => void;
  onOpenMiniGames: () => void;
  onDismissTutorial: () => void;
}

const StageBackdrop: React.FC<{ tier: TierDefinition; isNight: boolean }> = React.memo(({ tier, isNight }) => {
  const idx = tier.index;

  return (
    <div className="absolute inset-0 overflow-hidden select-none pointer-events-none transition-all duration-700">
      {/* Stage 1: Rainy Footpath Under Flyover (Generated Art + Animated Rain + Moving Auto Lights) */}
      {idx === 0 && (
        <>
          <img
            src={ART_ASSETS.bgFootpath}
            alt="Indian flyover footpath"
            className={`w-full h-full object-cover object-center transition-all duration-700 ${
              isNight ? 'brightness-90 saturate-110' : 'brightness-115 sepia-[.12]'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/70" />
          {/* Animated Monsoon Rain Streaks */}
          <div className="absolute inset-0 opacity-45">
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="absolute w-[1.5px] h-14 bg-gradient-to-b from-transparent via-amber-200/70 to-transparent"
                style={{
                  left: `${(i * 6.5) % 100}%`,
                  top: `-${(i * 13) % 40}%`,
                  animation: `rainFall ${1.1 + (i % 4) * 0.25}s linear infinite`,
                  animationDelay: `${(i % 5) * 0.22}s`,
                }}
              />
            ))}
          </div>
          {/* Passing auto-rickshaw headlight glow */}
          <div
            className="absolute bottom-[22%] w-24 h-6 rounded-full bg-amber-400/30 blur-md"
            style={{ animation: 'vehicleDrive 8.5s linear infinite' }}
          />
        </>
      )}

      {/* Stage 2: Busy Indian Street Market */}
      {idx === 1 && (
        <div
          className="w-full h-full relative"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, #131129 0%, #3b1d2e 45%, #5c2818 75%, #161113 100%)'
              : 'linear-gradient(180deg, #1e5f8a 0%, #64b5d6 40%, #f5b971 75%, #2b1d14 100%)',
          }}
        >
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            {/* Moving clouds */}
            <g style={{ animation: 'cloudDrift 28s linear infinite' }} opacity="0.55">
              <ellipse cx="60" cy="70" rx="45" ry="16" fill="#FFF7ED" />
              <ellipse cx="95" cy="64" rx="32" ry="14" fill="#FFF7ED" />
            </g>
            {/* Coastal bazaar skyline */}
            <rect x="0" y="210" width="90" height="150" fill="#7C2D12" />
            <rect x="85" y="190" width="95" height="170" fill="#9A3412" />
            <rect x="220" y="195" width="90" height="165" fill="#1E3A8A" />
            <rect x="305" y="180" width="95" height="180" fill="#831843" />
            {/* Festive marigold string lights */}
            <path d="M0 175 Q100 215 200 185 Q300 220 400 175" stroke="#FACC15" strokeWidth="2.5" fill="none" strokeDasharray="6 6" />
            {/* Bazaar Stall Canopies */}
            <path d="M10 310 L130 310 L120 278 L20 278 Z" fill="#DC2626" />
            <path d="M270 310 L390 310 L380 278 L280 278 Z" fill="#0D9488" />
            {/* Warm street pavement */}
            <rect x="0" y="340" width="400" height="160" fill="#291E1A" />
            <rect x="0" y="340" width="400" height="8" fill="#F59E0B" opacity="0.6" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/55" />
        </div>
      )}

      {/* Stage 3: Developing Highway Town */}
      {idx === 2 && (
        <div
          className="w-full h-full relative"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, #090d1f 0%, #1c274d 45%, #3d2c2e 78%, #101218 100%)'
              : 'linear-gradient(180deg, #1d4ed8 0%, #60a5fa 42%, #fde68a 75%, #1c1917 100%)',
          }}
        >
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            <rect x="18" y="160" width="70" height="200" fill="#1E293B" stroke="#F59E0B" strokeOpacity="0.3" />
            <rect x="96" y="130" width="84" height="230" fill="#334155" />
            <rect x="230" y="145" width="76" height="215" fill="#1E293B" />
            <rect x="312" y="120" width="80" height="240" fill="#0F172A" />
            {/* Glowing commercial windows */}
            {Array.from({ length: 18 }).map((_, i) => (
              <rect
                key={i}
                x={26 + (i % 6) * 60}
                y={165 + Math.floor(i / 6) * 34}
                width="16"
                height="10"
                rx="2"
                fill="#FDE047"
                opacity={isNight ? 0.8 : 0.45}
              />
            ))}
            <rect x="0" y="345" width="400" height="155" fill="#18181B" />
            <line x1="0" y1="390" x2="400" y2="390" stroke="#FACC15" strokeWidth="3" strokeDasharray="18 14" />
          </svg>
          <div
            className="absolute bottom-[18%] w-16 h-4 rounded-full bg-amber-300/60 blur-[2px]"
            style={{ animation: 'vehicleDrive 6s linear infinite' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/55" />
        </div>
      )}

      {/* Stage 4: Modern Indian City */}
      {idx === 3 && (
        <div
          className="w-full h-full relative"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, #060b1d 0%, #0f2547 50%, #1c2438 80%, #090b10 100%)'
              : 'linear-gradient(180deg, #0284c7 0%, #38bdf8 45%, #e0f2fe 78%, #111827 100%)',
          }}
        >
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            <rect x="10" y="110" width="65" height="250" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.4" />
            <rect x="82" y="75" width="70" height="285" fill="#1E293B" stroke="#F5B82E" strokeOpacity="0.4" />
            <polygon points="245,65 305,95 305,360 245,360" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.5" />
            <rect x="315" y="100" width="75" height="260" fill="#172554" />
            {/* Sea-link suspension bridge cables */}
            <path d="M0 325 Q200 220 400 325" stroke="#F5B82E" strokeWidth="2.2" fill="none" opacity="0.65" />
            <rect x="0" y="340" width="400" height="160" fill="#0B1120" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/50" />
        </div>
      )}

      {/* Stage 5: Billionaire Indian Skyline & Golden Airport (Generated Art) */}
      {idx === 4 && (
        <>
          <img
            src={ART_ASSETS.bgEmpire}
            alt="Billionaire Indian city skyline"
            className={`w-full h-full object-cover object-center transition-all duration-700 ${
              isNight ? 'brightness-85 contrast-110' : 'brightness-110 saturate-115'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/60" />
          {/* Private jet contrail flying across dusk sky */}
          <div
            className="absolute top-[20%] w-28 h-[2px] bg-gradient-to-r from-transparent via-amber-200 to-white"
            style={{ animation: 'vehicleDrive 11s linear infinite' }}
          />
        </>
      )}

      {/* Stage 6: International Global Capitals (Dubai, London, Tokyo, NY) */}
      {idx === 5 && (
        <div
          className="w-full h-full relative"
          style={{
            background: isNight
              ? 'linear-gradient(180deg, #0b061d 0%, #2a1047 45%, #4c1d4f 75%, #09090f 100%)'
              : 'linear-gradient(180deg, #312e81 0%, #7c3aed 40%, #f59e0b 78%, #111118 100%)',
          }}
        >
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            {/* Dubai Burj Spire */}
            <polygon points="72,45 86,355 58,355" fill="#1E1B4B" stroke="#F5B82E" strokeWidth="1.5" />
            {/* London Tower */}
            <rect x="130" y="140" width="38" height="215" fill="#1F2937" stroke="#FDE68A" strokeOpacity="0.5" />
            <circle cx="149" cy="175" r="10" fill="#FEF08A" />
            {/* Tokyo Tower */}
            <polygon points="270,90 296,355 244,355" fill="none" stroke="#FB7185" strokeWidth="3" />
            {/* NY Skyscraper */}
            <rect x="320" y="100" width="60" height="255" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.5" />
            <rect x="0" y="345" width="400" height="155" fill="#0D0A18" />
          </svg>
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/55" />
        </div>
      )}

      {/* Stage 7: Futuristic Space Empire */}
      {idx === 6 && (
        <div
          className="w-full h-full relative"
          style={{
            background: 'radial-gradient(circle at 50% 25%, #1e1b4b 0%, #090d24 45%, #04050c 100%)',
          }}
        >
          <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            {/* Starfield */}
            {Array.from({ length: 38 }).map((_, i) => (
              <circle
                key={i}
                cx={(i * 47 + 19) % 390}
                cy={(i * 31 + 11) % 340}
                r={i % 4 === 0 ? 2 : 1.1}
                fill={i % 3 === 0 ? '#FDE68A' : '#E0F2FE'}
                opacity={0.45 + (i % 5) * 0.12}
              />
            ))}
            {/* Glowing Mars & Moon */}
            <circle cx="78" cy="115" r="34" fill="#EA580C" opacity="0.85" />
            <circle cx="330" cy="140" r="24" fill="#CBD5E1" opacity="0.85" />
            <ellipse cx="330" cy="140" rx="46" ry="11" fill="none" stroke="#2DD4BF" strokeWidth="2" transform="rotate(-18 330 140)" />
            {/* Golden Space Palace Deck */}
            <ellipse cx="200" cy="435" rx="220" ry="70" fill="#0F172A" stroke="#2DD4BF" strokeWidth="2" />
            <ellipse cx="200" cy="435" rx="145" ry="42" fill="none" stroke="#F5B82E" strokeWidth="1.5" strokeDasharray="8 6" />
          </svg>
          <div
            className="absolute top-[28%] w-20 h-1 bg-gradient-to-r from-transparent via-teal-300 to-white rounded-full"
            style={{ animation: 'vehicleDriveReverse 7s linear infinite' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-transparent" />
        </div>
      )}
    </div>
  );
});

export const StageScene: React.FC<StageSceneProps> = ({
  state,
  autoPerSec,
  now,
  tapAnimKey,
  transformAnimKey,
  floats,
  goldenNotePos,
  unclaimedStories,
  unclaimedTrophies,
  hasDailyBadge,
  onTapSheru,
  onCatchGoldenNote,
  onOpenScreen,
  onOpenMiniGames,
  onDismissTutorial,
}) => {
  const { currentTier, percent } = getNextTierProgress(state.totalEarned);
  const portraitSrc = getSheruPortraitForTier(currentTier.index);
  const cutoutSrc = useCutoutPortrait(portraitSrc);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isTapping, setIsTapping] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 3900);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (tapAnimKey === 0) return;
    setIsTapping(true);
    const t = window.setTimeout(() => setIsTapping(false), 120);
    return () => window.clearTimeout(t);
  }, [tapAnimKey]);

  useEffect(() => {
    if (transformAnimKey === 0) return;
    setIsTransforming(true);
    const t = window.setTimeout(() => setIsTransforming(false), 850);
    return () => window.clearTimeout(t);
  }, [transformAnimKey]);

  const isNight =
    state.settings.timeOfDay === 'night' ||
    (state.settings.timeOfDay === 'auto' && currentTier.index % 2 === 0);

  const auraActive = state.auraActiveUntil > now;
  const auraSecLeft = auraActive ? Math.ceil((state.auraActiveUntil - now) / 1000) : 0;
  const auraFillPct = auraActive ? 100 : Math.min(100, Math.round(state.auraCharge));
  const boostActive = state.boost2xUntil > now;
  const rushActive = state.rushActiveUntil > now;

  const handleStageTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onTapSheru(e.clientX, e.clientY, rect);
  };

  const radius = 25;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - auraFillPct / 100);

  return (
    <section
      aria-label="Sheru Empire Stage"
      className="relative w-full h-full flex flex-col justify-between overflow-hidden bg-[#08090D]"
    >
      <StageBackdrop tier={currentTier} isNight={isNight} />

      {/* Top HUD Bar */}
      <div className="relative z-20 px-3 pt-2.5 sm:px-4 sm:pt-3 pointer-events-none">
        <div className="rounded-2xl bg-[#0B0D14]/82 border border-amber-400/35 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.65)] pointer-events-auto">
          <div className="flex items-center justify-between gap-2">
            {/* Rupee Balance */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 border border-amber-200 flex items-center justify-center shadow-[0_0_16px_rgba(245,184,46,0.45)] shrink-0">
                <span className="font-display font-black text-lg text-[#1A1202]">₹</span>
              </div>
              <div className="min-w-0">
                <div
                  data-testid="hud-cash"
                  className="font-mono-num text-2xl sm:text-[1.75rem] leading-none font-extrabold text-[#FFE28A] gold-text-shadow truncate"
                >
                  {formatINRVerbose(state.cash)}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-semibold text-amber-200/80">
                  <span>{currentTier.sheruTitle}</span>
                  {state.legendStars > 0 && (
                    <span className="text-amber-300 font-bold">★ {state.legendStars}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Income / sec & Active Boosts */}
            <div className="flex flex-col items-end shrink-0">
              <div
                data-testid="hud-rate"
                className="flex items-center gap-1 rounded-full bg-[#141925] border border-emerald-400/40 px-2.5 py-1 text-xs sm:text-sm font-mono-num font-bold text-emerald-300"
              >
                <span className="text-emerald-400">▲</span>
                <span>+{formatINR(autoPerSec)}/s</span>
              </div>
              {(boostActive || rushActive || auraActive) && (
                <div className="flex items-center gap-1 mt-1">
                  {auraActive && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-400 text-[#1A1202]">
                      3× AURA {auraSecLeft}s
                    </span>
                  )}
                  {boostActive && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-emerald-400 text-[#071A10]">
                      2× BOOST
                    </span>
                  )}
                  {rushActive && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-500 text-white">
                      3× RUSH
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stage Progress Bar */}
          <div className="mt-1.5 relative h-5 rounded-full bg-[#151822] border border-amber-400/25 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-2.5 text-[10px] sm:text-[11px] font-heading font-extrabold tracking-wide">
              <span className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] truncate pr-2">
                {currentTier.stageTitle}
              </span>
              <span className="font-mono-num text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] shrink-0">
                {percent}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Interactive Stage: Left Rail + Sheru Centerpiece + Right Rail */}
      <div className="relative z-10 flex-1 flex items-center justify-center min-h-[155px] lg:min-h-[260px]">
        {/* Left Vertical Circular Icon Rail */}
        <div className="absolute left-2.5 sm:left-3.5 top-2 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onOpenScreen('settings')}
            aria-label="Open Settings"
            className="w-11 h-11 rounded-full bg-[#10131C]/90 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onOpenScreen('daily')}
            aria-label="Open Daily Rewards"
            className="relative w-11 h-11 rounded-full bg-[#10131C]/90 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <Calendar className="w-5 h-5" />
            {hasDailyBadge && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center border border-[#08090D]">
                !
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenScreen('story')}
            aria-label="Open Story Mode"
            className="relative w-11 h-11 rounded-full bg-[#10131C]/90 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <ScrollText className="w-5 h-5" />
            {unclaimedStories > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-[#05150C] text-[10px] font-extrabold flex items-center justify-center border border-[#08090D]">
                {unclaimedStories}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenScreen('trophies')}
            aria-label="Open Trophy Room"
            className="relative w-11 h-11 rounded-full bg-[#10131C]/90 border-2 border-amber-400/70 flex items-center justify-center text-amber-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <Trophy className="w-5 h-5" />
            {unclaimedTrophies > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-[#181104] text-[10px] font-extrabold flex items-center justify-center border border-[#08090D]">
                {unclaimedTrophies}
              </span>
            )}
          </button>
        </div>

        {/* Right Circular Aura Meter + Mini-Games & Rival Auction */}
        <div className="absolute right-2.5 sm:right-3.5 top-2 z-20 flex flex-col items-center gap-2.5">
          {/* Aura Progress Ring */}
          <div
            aria-label={`Aura meter ${auraFillPct}%`}
            className="flex flex-col items-center"
          >
            <div className={`relative w-14 h-14 rounded-full bg-[#10131C]/90 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.7)] ${auraActive ? 'ring-2 ring-amber-300 shadow-[0_0_24px_rgba(245,184,46,0.8)]' : ''}`}>
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 58 58">
                <circle cx="29" cy="29" r={radius} stroke="#262A38" strokeWidth="4" fill="none" />
                <circle
                  cx="29"
                  cy="29"
                  r={radius}
                  stroke={auraActive ? '#FEF08A' : '#F5B82E'}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-150"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Flame className={`w-5 h-5 ${auraActive ? 'text-yellow-200 animate-pulse' : 'text-amber-400'}`} />
                <span className="font-mono-num text-[9px] font-extrabold text-amber-100">
                  {auraActive ? `${auraSecLeft}s` : `${auraFillPct}%`}
                </span>
              </div>
            </div>
            <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[#0B0D14]/90 border border-amber-400/40 text-[9px] font-heading font-extrabold tracking-wider text-amber-200">
              {auraActive ? '3× AURA' : 'TAP FAST'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenScreen('auction')}
            aria-label="Open Bagha Bhai Auction"
            className="w-11 h-11 rounded-full bg-[#1C0F14]/90 border-2 border-rose-500/80 flex items-center justify-center text-rose-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <Gavel className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenMiniGames}
            aria-label="Open Mini Games"
            className="w-11 h-11 rounded-full bg-[#101824]/90 border-2 border-sky-400/80 flex items-center justify-center text-sky-300 shadow-[0_4px_14px_rgba(0,0,0,0.65)] hover:scale-105 active:scale-95 transition-transform"
          >
            <Gamepad2 className="w-5 h-5" />
          </button>
        </div>

        {/* Center Interactive Sheru Character Button */}
        <button
          type="button"
          data-testid="sheru-tap-target"
          onClick={handleStageTap}
          aria-label="Tap Sheru to earn rupees"
          className="relative group flex items-center justify-center focus:outline-none cursor-pointer w-[68%] max-w-[300px] lg:max-w-[360px] h-full max-h-[340px] lg:max-h-[460px] select-none"
        >
          {/* Golden Aura Halo behind Sheru */}
          <div
            className={`absolute inset-0 m-auto w-52 h-52 sm:w-64 sm:h-64 rounded-full pointer-events-none transition-opacity duration-300 ${
              auraActive
                ? 'opacity-95 bg-[radial-gradient(circle,rgba(253,224,71,0.55)_0%,rgba(245,158,11,0.22)_45%,transparent_72%)]'
                : currentTier.index >= 4
                  ? 'opacity-65 bg-[radial-gradient(circle,rgba(245,184,46,0.35)_0%,transparent_68%)]'
                  : 'opacity-30 bg-[radial-gradient(circle,rgba(245,184,46,0.22)_0%,transparent_65%)]'
            }`}
          />

          {auraActive && (
            <div className="absolute inset-0 m-auto w-56 h-56 sm:w-72 sm:h-72 rounded-full border-2 border-dashed border-amber-300/75 animate-aura-spin pointer-events-none" />
          )}

          {/* Late/Endgame Bodyguard Silhouettes flanking Billionaire Sheru */}
          {currentTier.index >= 4 && (
            <>
              <svg viewBox="0 0 60 120" className="absolute left-0 bottom-6 w-14 h-28 opacity-55 pointer-events-none hidden sm:block">
                <circle cx="30" cy="24" r="11" fill="#111827" stroke="#F5B82E" strokeWidth="1" />
                <rect x="23" y="21" width="14" height="4" rx="1" fill="#F5B82E" />
                <path d="M12 42 C15 36 45 36 48 42 L52 115 H8 Z" fill="#0B0D14" stroke="#F5B82E" strokeOpacity="0.4" />
              </svg>
              <svg viewBox="0 0 60 120" className="absolute right-0 bottom-6 w-14 h-28 opacity-55 pointer-events-none hidden sm:block">
                <circle cx="30" cy="24" r="11" fill="#111827" stroke="#F5B82E" strokeWidth="1" />
                <rect x="23" y="21" width="14" height="4" rx="1" fill="#F5B82E" />
                <path d="M12 42 C15 36 45 36 48 42 L52 115 H8 Z" fill="#0B0D14" stroke="#F5B82E" strokeOpacity="0.4" />
              </svg>
            </>
          )}

          {/* Animated Sheru Character Container (no key remounting for silky 60fps tapping!) */}
          <div
            className={`relative flex items-end justify-center h-full transition-transform duration-100 ease-out ${
              isTransforming ? 'animate-sheru-transform' : ''
            } ${isTapping ? 'scale-[1.07] -translate-y-1.5' : 'scale-100'}`}
          >
            <div className="relative flex items-end justify-center h-full animate-sheru-breathe">
              {/* Endgame Floating Royal Crown Accent */}
              {currentTier.index >= 5 && (
                <div className="absolute -top-2 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-bold">
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>{currentTier.index === 6 ? 'GALACTIC KING' : 'ROYAL EMPEROR'}</span>
                </div>
              )}

              <img
                src={cutoutSrc}
                alt={`Sheru the White Lion — ${currentTier.sheruStageName}`}
                draggable={false}
                className={`h-[88%] max-h-[250px] sm:max-h-[300px] lg:max-h-[410px] w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.8)] transition-all duration-150 ${
                  isBlinking ? 'brightness-[0.97]' : ''
                } ${currentTier.index === 1 ? 'saturate-115 contrast-105' : ''}`}
              />

              {/* Subtle Eye Blink / Shimmer Glint */}
              {isBlinking && (
                <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-12 h-2 rounded-full bg-white/25 blur-[2px] pointer-events-none" />
              )}

              {/* Stage Progression Ground Pedestal Shadow */}
              <div className="absolute bottom-1 w-32 h-3.5 rounded-full bg-black/55 blur-md pointer-events-none" />
            </div>
          </div>

          {/* Floating Rupee & Coin Burst Particles */}
          {floats.map((fl) => (
            <span
              key={fl.id}
              style={{ left: `${fl.x}%`, top: `${fl.y}%` }}
              className={`absolute z-30 pointer-events-none font-mono-num font-black whitespace-nowrap animate-float-up gold-text-shadow ${
                fl.variant === 'golden'
                  ? 'text-xl text-yellow-200'
                  : fl.variant === 'crit'
                    ? 'text-lg text-amber-300'
                    : fl.variant === 'note'
                      ? 'text-lg text-emerald-300'
                      : 'text-base text-[#FFE28A]'
              }`}
            >
              {fl.text}
            </span>
          ))}
        </button>

        {/* Random Floating Golden Note Mini-Game Collectible */}
        {goldenNotePos && (
          <button
            type="button"
            onClick={onCatchGoldenNote}
            aria-label="Catch Golden Note bonus"
            style={{ left: `${goldenNotePos.x}%`, top: `${goldenNotePos.y}%` }}
            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-[#1B1202] border-2 border-yellow-100 shadow-[0_0_24px_rgba(250,204,21,0.9)] flex items-center gap-1 font-heading font-black text-xs animate-golden-note cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>GOLDEN ₹!</span>
          </button>
        )}
      </div>

      {/* Early-Game Tutorial Speech Bubble (compact so it never clips on 390x844 mobile) */}
      {state.settings.showTutorial && (
        <div className="relative z-20 px-2.5 pb-1.5 sm:px-3 sm:pb-2 pointer-events-auto">
          <div className="rounded-xl bg-[#0D1018]/92 border border-amber-400/55 px-2.5 py-1.5 flex items-center gap-2 shadow-xl">
            <img
              src={ART_ASSETS.sheruPoor}
              alt="Sheru portrait"
              className="w-8 h-8 rounded-full object-cover object-top border border-amber-400 shrink-0"
            />
            <p className="text-[11px] sm:text-xs text-amber-50 leading-tight flex-1">
              <strong className="text-amber-300">Sheru:</strong> Tap me for{' '}
              <span className="text-amber-300 font-bold">3× Aura</span>, run{' '}
              <span className="text-emerald-300 font-bold">Polish Box</span>, and hire{' '}
              <span className="text-amber-300 font-bold">Chhotu</span>!
            </p>
            <button
              type="button"
              onClick={onDismissTutorial}
              aria-label="Dismiss tutorial tip"
              className="text-[11px] font-bold text-amber-300 hover:text-white px-2 py-1 rounded-lg bg-white/10 shrink-0 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
