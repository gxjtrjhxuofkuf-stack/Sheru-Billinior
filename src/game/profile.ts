export interface CountryOption {
  code: string;
  label: string;
  flag: string;
}

export const POPULAR_COUNTRIES: CountryOption[] = [
  { code: 'IN', label: 'India', flag: '🇮🇳' },
  { code: 'AE', label: 'UAE', flag: '🇦🇪' },
  { code: 'US', label: 'USA', flag: '🇺🇸' },
  { code: 'GB', label: 'UK', flag: '🇬🇧' },
  { code: 'CA', label: 'Canada', flag: '🇨🇦' },
  { code: 'AU', label: 'Australia', flag: '🇦🇺' },
  { code: 'SG', label: 'Singapore', flag: '🇸🇬' },
  { code: 'NP', label: 'Nepal', flag: '🇳🇵' },
  { code: 'BD', label: 'Bangladesh', flag: '🇧🇩' },
  { code: 'LK', label: 'Sri Lanka', flag: '🇱🇰' },
  { code: 'PK', label: 'Pakistan', flag: '🇵🇰' },
  { code: 'MY', label: 'Malaysia', flag: '🇲🇾' },
  { code: 'DE', label: 'Germany', flag: '🇩🇪' },
];

export interface NameValidationResult {
  valid: boolean;
  cleanName: string;
  error: string | null;
}

export function validatePlayerName(raw: string): NameValidationResult {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return {
      valid: false,
      cleanName: '',
      error: 'Please enter your name for the World Leaderboard.',
    };
  }
  if (cleaned.length < 2) {
    return {
      valid: false,
      cleanName: cleaned,
      error: 'Name must be at least 2 characters.',
    };
  }
  const capped = cleaned.slice(0, 14);
  return {
    valid: true,
    cleanName: capped,
    error: null,
  };
}

export function normalizeCountryCode(raw: string): string {
  const clean = raw.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  return clean.length === 2 ? clean : 'IN';
}
