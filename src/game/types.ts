export type TierId =
  | 'footpath'
  | 'market'
  | 'town'
  | 'city'
  | 'national'
  | 'global'
  | 'space';

export type ScreenId =
  | 'game'
  | 'market'
  | 'businesses'
  | 'managers'
  | 'story'
  | 'trophies'
  | 'daily'
  | 'missions'
  | 'auction'
  | 'rebirth'
  | 'leaderboard'
  | 'settings';

export type BuyMode = 1 | 10 | 100 | 'MAX';
export type TimeOfDay = 'auto' | 'day' | 'night';

export interface TierDefinition {
  id: TierId;
  index: number;
  name: string;
  subtitle: string;
  stageTitle: string;
  accent: string;
  minEarned: number;
  sheruStageName: string;
  sheruTitle: string;
}

export interface BusinessDefinition {
  id: string;
  index: number;
  tier: TierId;
  name: string;
  shortDesc: string;
  baseCost: number;
  costGrowth: number;
  baseIncome: number;
  cycleSec: number;
  unlockEarned: number;
  accentA: string;
  accentB: string;
  artKey: string;
}

export interface ManagerDefinition {
  id: string;
  businessId: string;
  businessIndex: number;
  name: string;
  role: string;
  story: string;
  abilityName: string;
  abilityDesc: string;
  hireCost: number;
  upgradeBaseCost: number;
  skinTone: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  accessory: 'cap' | 'glasses' | 'turban' | 'headphones' | 'crown' | 'bandana' | 'tie' | 'scarf' | 'visor' | 'monocle';
  mustache: boolean;
}

export interface StoryChapter {
  id: number;
  title: string;
  location: string;
  tier: TierId;
  unlockEarned: number;
  speaker: 'Sheru' | 'Chhotu' | 'Bagha Bhai';
  dialogue: string;
  narration: string;
  rewardCash: number;
  rewardMultiplierBonus: number;
  badgeLabel: string;
}

export interface TrophyDefinition {
  id: string;
  name: string;
  description: string;
  category: 'wealth' | 'business' | 'tap' | 'manager' | 'story' | 'auction' | 'minigame' | 'rebirth';
  icon: string;
  rewardCash: number;
  check: (state: GameState) => { current: number; target: number; unlocked: boolean };
}

export interface DailyMission {
  id: string;
  type: 'taps' | 'upgrades' | 'earn' | 'managers' | 'aura' | 'minigame';
  title: string;
  target: number;
  progress: number;
  rewardCash: number;
  claimed: boolean;
}

export interface AuctionItem {
  id: string;
  name: string;
  subtitle: string;
  startingBid: number;
  baghaMaxBid: number;
  rewardMultiplier: number;
  rewardCashBonus: number;
  tier: TierId;
}

export interface HustleState {
  tapPowerLv: number;
  critChanceLv: number;
  tapMultiplierLv: number;
  goldenTapLv: number;
  auraPowerLv: number;
}

export interface BusinessRuntime {
  level: number;
  managerHired: boolean;
  managerLevel: number;
  progress: number; // 0..1 cycle progress
  running: boolean; // true while manual cycle active or manager hired
}

export interface DailyState {
  streak: number; // 0..7
  lastClaimDate: string; // YYYY-MM-DD
  claimedToday: boolean;
  missionsDate: string;
  missions: DailyMission[];
  bonusChestClaimed: boolean;
  dailyChallengeDone: boolean;
  dailyChallengeProgress: number;
  dailyChallengeTarget: number;
}

export interface MiniGameStats {
  goldenNotesCaught: number;
  goldenRainBest: number;
  goldenRainPlayed: number;
  businessRushWins: number;
  taxRaidsSurvived: number;
  loansRepaid: number;
}

export interface SettingsState {
  soundOn: boolean;
  musicOn: boolean;
  timeOfDay: TimeOfDay;
  playerName: string;
  countryCode: string;
  showTutorial: boolean;
  profileCompleted: boolean;
}

export interface FirebaseAuthState {
  uid: string;
  token: string;
  refreshToken: string;
  expiresAt: number;
  lastSentScore: number;
}

export interface GameState {
  version: number;
  cash: number;
  totalEarned: number;
  lifetimeEarned: number;
  totalTaps: number;
  totalUpgrades: number;
  auraTriggers: number;
  auraCharge: number; // 0..100
  auraActiveUntil: number; // timestamp ms
  boost2xUntil: number; // timestamp ms
  rushActiveUntil: number; // timestamp ms
  blessUntil: number; // timestamp ms (preserved from v1)
  hustle: HustleState;
  businesses: BusinessRuntime[];
  claimedStories: number[];
  claimedTrophies: string[];
  auctionsWon: string[];
  rebirthCount: number;
  legendStars: number;
  daily: DailyState;
  miniGames: MiniGameStats;
  settings: SettingsState;
  firebase: FirebaseAuthState;
  migratedFromV1: boolean;
  lastSavedAt: number;
  createdAt: number;
}

export interface LegacySaveV1 {
  cash?: number;
  earned?: number;
  lv?: number[];
  look?: number;
  boostUntil?: number;
  blessUntil?: number;
  rainAt?: number;
  lastAd?: number;
  last?: number;
  snd?: boolean;
  taps?: number;
  name?: string;
  cc?: string;
  uid?: string;
  tok?: string;
  rtok?: string;
  exp?: number;
  sent?: number;
}

export interface LeaderboardEntry {
  uid: string;
  name: string;
  country: string;
  score: number;
  level: number;
  empireScore: number;
  trophies: number;
  look: number;
  legendStars: number;
}
