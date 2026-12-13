import { getEmpireScore, getPlayerLevel } from './economy';
import { getCurrentTier } from './data';
import type { FirebaseAuthState, GameState, LeaderboardEntry } from './types';

export interface FirebaseConfig {
  apiKey: string;
  dbUrl: string;
}

/**
 * Reads Firebase credentials from Blogger #pb-firebase widget (if deployed on Blogger)
 * or from Vite environment variables (VITE_FIREBASE_API_KEY / VITE_FIREBASE_DB_URL).
 */
export function resolveFirebaseConfig(): FirebaseConfig {
  let apiKey = (import.meta.env?.VITE_FIREBASE_API_KEY as string | undefined) || '';
  let dbUrl = (import.meta.env?.VITE_FIREBASE_DB_URL as string | undefined) || '';

  if (typeof document !== 'undefined') {
    const holder = document.getElementById('pb-firebase');
    if (holder) {
      const txt = holder.textContent || '';
      const keyMatch = txt.match(/API_KEY\s*[:=]\s*([^\s,\n;]+)/i);
      const urlMatch = txt.match(/DB_URL\s*[:=]\s*(https?:\/\/[^\s,\n;]+)/i);
      if (keyMatch) apiKey = keyMatch[1].trim();
      if (urlMatch) dbUrl = urlMatch[1].trim().replace(/\/+$/, '');
    }
  }

  return {
    apiKey: apiKey.trim(),
    dbUrl: dbUrl.trim().replace(/\/+$/, ''),
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = resolveFirebaseConfig();
  return Boolean(cfg.apiKey && cfg.dbUrl && cfg.dbUrl.startsWith('https://'));
}

export async function ensureFirebaseAuth(
  auth: FirebaseAuthState
): Promise<FirebaseAuthState | null> {
  const cfg = resolveFirebaseConfig();
  if (!cfg.apiKey || !cfg.dbUrl) return null;

  const now = Date.now();
  if (auth.uid && auth.token && auth.expiresAt > now + 60_000) {
    return auth;
  }

  try {
    if (auth.refreshToken) {
      const res = await fetch(
        `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(auth.refreshToken)}`,
        }
      );
      if (res.ok) {
        const d = await res.json();
        return {
          ...auth,
          uid: d.user_id || auth.uid,
          token: d.id_token,
          refreshToken: d.refresh_token || auth.refreshToken,
          expiresAt: now + Number(d.expires_in || 3600) * 1000,
        };
      }
    }

    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(cfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnSecureToken: true }),
      }
    );
    if (!res.ok) return null;
    const d = await res.json();
    return {
      ...auth,
      uid: d.localId || '',
      token: d.idToken || '',
      refreshToken: d.refreshToken || '',
      expiresAt: now + Number(d.expiresIn || 3600) * 1000,
    };
  } catch {
    return null;
  }
}

export async function syncPlayerLeaderboard(
  state: GameState
): Promise<FirebaseAuthState | null> {
  const cfg = resolveFirebaseConfig();
  if (!cfg.apiKey || !cfg.dbUrl) return null;

  const auth = await ensureFirebaseAuth(state.firebase);
  if (!auth || !auth.uid || !auth.token) return null;

  const score = Math.floor(state.lifetimeEarned);
  const tier = getCurrentTier(state.totalEarned);
  const payload = {
    n: (state.settings.playerName || 'Sheru').slice(0, 14),
    c: (state.settings.countryCode || 'IN').slice(0, 2).toUpperCase(),
    s: score,
    l: tier.index,
    lv: getPlayerLevel(state),
    es: getEmpireScore(state),
    tr: state.claimedTrophies.length,
    ls: state.legendStars,
    t: Date.now(),
  };

  try {
    const res = await fetch(
      `${cfg.dbUrl}/lb/${encodeURIComponent(auth.uid)}.json?auth=${encodeURIComponent(auth.token)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      return { ...auth, lastSentScore: score };
    }
  } catch {
    // Offline fallback
  }
  return auth;
}

const DEMO_RIVALS: LeaderboardEntry[] = [
  { uid: 'r_1', name: 'MaharajaVikram', country: 'IN', score: 85_000_000_000_000, level: 218, empireScore: 6820, trophies: 42, look: 6, legendStars: 14 },
  { uid: 'r_2', name: 'BaghaBhaiOG', country: 'AE', score: 14_500_000_000_000, level: 184, empireScore: 5940, trophies: 36, look: 5, legendStars: 9 },
  { uid: 'r_3', name: 'MumbaiSethji', country: 'IN', score: 920_000_000_000, level: 145, empireScore: 4720, trophies: 29, look: 4, legendStars: 6 },
  { uid: 'r_4', name: 'ChaiQueenPriya', country: 'IN', score: 85_000_000_000, level: 112, empireScore: 3910, trophies: 24, look: 4, legendStars: 4 },
  { uid: 'r_5', name: 'DelhiDada', country: 'IN', score: 6_400_000_000, level: 88, empireScore: 3120, trophies: 19, look: 3, legendStars: 2 },
  { uid: 'r_6', name: 'LondonNawab', country: 'GB', score: 420_000_000, level: 64, empireScore: 2480, trophies: 15, look: 3, legendStars: 1 },
  { uid: 'r_7', name: 'SurtiDiamond', country: 'IN', score: 38_000_000, level: 47, empireScore: 1840, trophies: 12, look: 2, legendStars: 0 },
  { uid: 'r_8', name: 'PuneHustler', country: 'IN', score: 3_200_000, level: 31, empireScore: 1260, trophies: 8, look: 2, legendStars: 0 },
  { uid: 'r_9', name: 'JaipurRaja', country: 'IN', score: 180_000, level: 18, empireScore: 810, trophies: 5, look: 1, legendStars: 0 },
  { uid: 'r_10', name: 'ChhotuBoss', country: 'IN', score: 9_500, level: 7, empireScore: 420, trophies: 2, look: 0, legendStars: 0 },
];

export async function fetchLeaderboard(
  state: GameState
): Promise<{ entries: LeaderboardEntry[]; isLive: boolean }> {
  const cfg = resolveFirebaseConfig();
  const selfEntry: LeaderboardEntry = {
    uid: state.firebase.uid || 'local_player',
    name: state.settings.playerName || 'Sheru',
    country: state.settings.countryCode || 'IN',
    score: Math.floor(state.lifetimeEarned),
    level: getPlayerLevel(state),
    empireScore: getEmpireScore(state),
    trophies: state.claimedTrophies.length,
    look: getCurrentTier(state.totalEarned).index,
    legendStars: state.legendStars,
  };

  if (cfg.apiKey && cfg.dbUrl) {
    try {
      const res = await fetch(
        `${cfg.dbUrl}/lb.json?orderBy=%22s%22&limitToLast=50`
      );
      if (res.ok) {
        const raw = (await res.json()) as Record<
          string,
          { n?: string; c?: string; s?: number; l?: number; lv?: number; es?: number; tr?: number; ls?: number }
        > | null;
        if (raw && typeof raw === 'object') {
          const list: LeaderboardEntry[] = Object.entries(raw).map(([uid, v]) => ({
            uid,
            name: String(v.n || 'Sheru'),
            country: String(v.c || 'IN'),
            score: Number(v.s) || 0,
            level: Number(v.lv) || 1,
            empireScore: Number(v.es) || Math.floor(Math.log10(Math.max(10, Number(v.s) || 10)) * 100),
            trophies: Number(v.tr) || 0,
            look: Number(v.l) || 0,
            legendStars: Number(v.ls) || 0,
          }));
          if (!list.some((e) => e.uid === selfEntry.uid)) {
            list.push(selfEntry);
          }
          list.sort((a, b) => b.score - a.score);
          return { entries: list, isLive: true };
        }
      }
    } catch {
      // Fallback cleanly to local regional rankings
    }
  }

  const combined = [...DEMO_RIVALS, selfEntry].sort((a, b) => b.score - a.score);
  return { entries: combined, isLive: false };
}

export function countryFlag(code: string): string {
  const c = (code || 'IN').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '🇮🇳';
  return String.fromCodePoint(
    0x1f1e6 + c.charCodeAt(0) - 65,
    0x1f1e6 + c.charCodeAt(1) - 65
  );
}
