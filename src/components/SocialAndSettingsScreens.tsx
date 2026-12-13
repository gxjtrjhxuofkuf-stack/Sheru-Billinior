import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Download,
  Globe,
  Moon,
  Music,
  RefreshCw,
  ShieldCheck,
  Sun,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatINR, getEmpireScore, getPlayerLevel } from '../game/economy';
import {
  countryFlag,
  fetchLeaderboard,
  isFirebaseConfigured,
  syncPlayerLeaderboard,
} from '../game/firebase';
import type { GameState, LeaderboardEntry, TimeOfDay } from '../game/types';

/* ==================== 9. LEADERBOARD SCREEN ==================== */
interface LeaderboardProps {
  state: GameState;
  onBack: () => void;
  onUpdateFirebaseAuth: (auth: GameState['firebase']) => void;
}

export const LeaderboardScreen: React.FC<LeaderboardProps> = ({
  state,
  onBack,
  onUpdateFirebaseAuth,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadBoard = async () => {
    setLoading(true);
    if (isFirebaseConfigured()) {
      const updatedAuth = await syncPlayerLeaderboard(state);
      if (updatedAuth) onUpdateFirebaseAuth(updatedAuth);
    }
    const res = await fetchLeaderboard(state);
    setEntries(res.entries);
    setIsLive(res.isLive);
    setLoading(false);
  };

  useEffect(() => {
    loadBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selfUid = state.firebase.uid || 'local_player';
  const selfRank = Math.max(1, entries.findIndex((e) => e.uid === selfUid) + 1);

  return (
    <div className="flex flex-col h-full bg-[#0A0C12]">
      <div className="px-4 py-3 border-b border-amber-400/20 flex items-center justify-between bg-[#0E1019]">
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
              <Globe className="w-5 h-5 text-amber-400" />
              WORLD RANKINGS
            </h2>
            <p className="text-xs text-slate-400">
              {isLive ? 'Live Global Firebase Board' : 'Regional Empire League'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadBoard}
          aria-label="Refresh leaderboard"
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-300 hover:bg-white/10 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pb-20 lg:pb-6">
        {/* Your Rank Summary */}
        <div className="rounded-2xl bg-gradient-to-r from-[#241B0D] via-[#151824] to-[#241B0D] border border-amber-400/50 p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              YOUR EMPIRE STANDING
            </div>
            <div className="font-heading font-extrabold text-base text-white mt-0.5">
              #{selfRank} {countryFlag(state.settings.countryCode)} {state.settings.playerName}
            </div>
            <div className="text-xs text-slate-300 font-mono-num">
              LV {getPlayerLevel(state)} · Score {getEmpireScore(state)} · 🏆 {state.claimedTrophies.length}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-bold">LIFETIME</div>
            <div className="font-mono-num text-base font-black text-[#FFE28A]">
              {formatINR(state.lifetimeEarned)}
            </div>
          </div>
        </div>

        {/* Rankings Table */}
        <div className="space-y-2">
          {entries.map((entry, idx) => {
            const rank = idx + 1;
            const isSelf = entry.uid === selfUid;
            return (
              <div
                key={entry.uid}
                className={`rounded-2xl border px-3 py-2.5 flex items-center gap-3 ${
                  isSelf
                    ? 'bg-amber-400/15 border-amber-400/70'
                    : rank <= 3
                      ? 'bg-[#161926] border-amber-400/30'
                      : 'bg-[#11141E] border-white/10'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono-num font-black text-xs shrink-0 ${
                    rank === 1
                      ? 'bg-amber-400 text-[#181103]'
                      : rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : rank === 3
                          ? 'bg-amber-700 text-amber-100'
                          : 'bg-white/5 text-slate-300'
                  }`}
                >
                  {rank === 1 ? <Crown className="w-4 h-4" /> : `#${rank}`}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span>{countryFlag(entry.country)}</span>
                    <span className="font-heading font-extrabold text-sm text-white truncate">
                      {entry.name}
                    </span>
                    {isSelf && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-[#181103]">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono-num text-slate-400">
                    LV {entry.level} · Empire {entry.empireScore} · 🏆 {entry.trophies}
                    {entry.legendStars > 0 ? ` · ★${entry.legendStars}` : ''}
                  </div>
                </div>
                <div className="font-mono-num text-sm font-black text-[#FFE28A] shrink-0">
                  {formatINR(entry.score)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== 10. SETTINGS & EXPORT SCREEN ==================== */
interface SettingsProps {
  state: GameState;
  onBack: () => void;
  onUpdateSettings: (patch: Partial<GameState['settings']>) => void;
  onImportSaveJson: (jsonText: string) => boolean;
}

export const SettingsScreen: React.FC<SettingsProps> = ({
  state,
  onBack,
  onUpdateSettings,
  onImportSaveJson,
}) => {
  const [nameInput, setNameInput] = useState(state.settings.playerName);
  const [countryInput, setCountryInput] = useState(state.settings.countryCode);
  const [savedNotice, setSavedNotice] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim().slice(0, 14) || 'Sheru';
    const cleanCountry = countryInput.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'IN';
    onUpdateSettings({ playerName: cleanName, countryCode: cleanCountry, profileCompleted: true });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleExportSave = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheru-empire-save-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportSaveJson(String(reader.result || ''));
      setImportStatus(ok ? 'Save imported successfully!' : 'Invalid save JSON file.');
      window.setTimeout(() => setImportStatus(null), 3000);
    };
    reader.readAsText(file);
  };

  const timeModes: Array<{ id: TimeOfDay; label: string; icon: React.ReactNode }> = [
    { id: 'auto', label: 'Auto', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'day', label: 'Daylight', icon: <Sun className="w-3.5 h-3.5 text-amber-300" /> },
    { id: 'night', label: 'Night Glow', icon: <Moon className="w-3.5 h-3.5 text-sky-300" /> },
  ];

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
          <h2 className="font-display text-base sm:text-lg font-black text-[#FFE28A]">
            SETTINGS
          </h2>
          <p className="text-xs text-slate-400">Audio, stage lighting, profile &amp; save backup</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 pb-20 lg:pb-6">
        {/* Audio Controls */}
        <div className="rounded-2xl bg-[#131622] border border-white/10 p-4 space-y-3">
          <h3 className="font-heading text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Audio Controls
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {state.settings.soundOn ? (
                <Volume2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-500" />
              )}
              <div>
                <div className="text-sm font-bold text-white">Sound Effects</div>
                <div className="text-xs text-slate-400">Taps, coins, upgrades &amp; fanfares</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.settings.soundOn}
              aria-label="Toggle Sound Effects"
              onClick={() => onUpdateSettings({ soundOn: !state.settings.soundOn })}
              className={`min-w-[68px] h-10 rounded-xl font-heading font-black text-xs cursor-pointer transition-colors ${
                state.settings.soundOn
                  ? 'bg-emerald-500 text-[#051A0F]'
                  : 'bg-[#1F2333] text-slate-400'
              }`}
            >
              {state.settings.soundOn ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <div className="flex items-center gap-2.5">
              <Music className={`w-5 h-5 ${state.settings.musicOn ? 'text-amber-400' : 'text-slate-500'}`} />
              <div>
                <div className="text-sm font-bold text-white">Background Music</div>
                <div className="text-xs text-slate-400">Gentle Indian ambient melody</div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.settings.musicOn}
              aria-label="Toggle Background Music"
              onClick={() => onUpdateSettings({ musicOn: !state.settings.musicOn })}
              className={`min-w-[68px] h-10 rounded-xl font-heading font-black text-xs cursor-pointer transition-colors ${
                state.settings.musicOn
                  ? 'bg-amber-400 text-[#1A1202]'
                  : 'bg-[#1F2333] text-slate-400'
              }`}
            >
              {state.settings.musicOn ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Day/Night Lighting */}
        <div className="rounded-2xl bg-[#131622] border border-white/10 p-4">
          <h3 className="font-heading text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-2.5">
            Stage Lighting
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {timeModes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onUpdateSettings({ timeOfDay: m.id })}
                className={`min-h-[42px] rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  state.settings.timeOfDay === m.id
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                    : 'bg-[#0C0E16] border-white/10 text-slate-400'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tycoon Profile */}
        <form onSubmit={handleSaveProfile} className="rounded-2xl bg-[#131622] border border-white/10 p-4 space-y-3">
          <h3 className="font-heading text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Leaderboard Profile
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label htmlFor="player-name-input" className="block text-[11px] text-slate-400 mb-1">
                Tycoon Name (max 14)
              </label>
              <input
                id="player-name-input"
                type="text"
                maxLength={14}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full h-11 rounded-xl bg-[#0A0C12] border border-white/15 px-3 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="country-code-input" className="block text-[11px] text-slate-400 mb-1">
                Country
              </label>
              <input
                id="country-code-input"
                type="text"
                maxLength={2}
                value={countryInput}
                onChange={(e) => setCountryInput(e.target.value.toUpperCase())}
                className="w-full h-11 rounded-xl bg-[#0A0C12] border border-white/15 px-3 text-sm font-mono-num uppercase text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="gold-btn w-full min-h-[44px] rounded-xl font-heading font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4" /> PROFILE SAVED
              </>
            ) : (
              'SAVE PROFILE'
            )}
          </button>
        </form>

        {/* Save Backup & v1 Migration */}
        <div className="rounded-2xl bg-[#131622] border border-white/10 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Save Data &amp; Migration
            </h3>
            <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {state.migratedFromV1 ? 'Migrated from v1' : 'Auto-Save Active'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExportSave}
              className="min-h-[44px] rounded-xl bg-white/5 border border-white/15 text-xs font-bold text-amber-200 flex items-center justify-center gap-1.5 hover:bg-white/10 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Backup JSON
            </button>
            <label className="min-h-[44px] rounded-xl bg-white/5 border border-white/15 text-xs font-bold text-sky-200 flex items-center justify-center gap-1.5 hover:bg-white/10 cursor-pointer">
              <Upload className="w-4 h-4" /> Restore JSON
              <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
            </label>
          </div>
          {importStatus && <p className="text-xs text-emerald-300 font-semibold">{importStatus}</p>}
        </div>
      </div>
    </div>
  );
};
