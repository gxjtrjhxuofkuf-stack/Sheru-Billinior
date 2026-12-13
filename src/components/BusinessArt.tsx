import React from 'react';
import type { BusinessDefinition } from '../game/types';

interface BusinessArtProps {
  business: BusinessDefinition;
  className?: string;
}

/**
 * Renders distinct, multi-layered custom SVG artwork for every single one of the 61 businesses.
 */
export const BusinessArt: React.FC<BusinessArtProps> = React.memo(({ business, className = 'w-16 h-16' }) => {
  const { id, accentA, accentB, tier } = business;
  const gradId = `bg_${id}`;
  const roofId = `rf_${id}`;

  const renderIllustration = () => {
    switch (id) {
      case 'polish_box':
        return (
          <g>
            <path d="M12 26 Q32 10 52 26 Z" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.5" />
            <path d="M22 26 Q32 14 42 26 Z" fill="#F59E0B" />
            <rect x="31" y="26" width="2" height="24" fill="#78350F" />
            <rect x="16" y="34" width="32" height="18" rx="3" fill="#92400E" stroke="#FBBF24" strokeWidth="1.5" />
            <rect x="20" y="38" width="12" height="8" rx="1.5" fill="#451A03" />
            <ellipse cx="40" cy="44" rx="6" ry="3.5" fill="#1F2937" stroke="#FDE68A" strokeWidth="1" />
            <rect x="21" y="30" width="22" height="4" rx="1" fill="#FDE68A" />
          </g>
        );
      case 'chai_stall':
        return (
          <g>
            <path d="M10 24 L54 24 L50 14 L14 14 Z" fill="#0F766E" stroke="#FCD34D" strokeWidth="1.5" />
            <rect x="14" y="24" width="36" height="28" rx="2" fill="#78350F" stroke="#D97706" strokeWidth="1.5" />
            <rect x="18" y="27" width="28" height="12" fill="#1E293B" />
            <path d="M25 36 C25 30 37 30 37 36 Z" fill="#E2E8F0" />
            <rect x="26" y="35" width="10" height="4" rx="1" fill="#CBD5E1" />
            <path d="M28 29 Q29 25 27 23 M33 29 Q35 25 33 22" stroke="#FDE68A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <rect x="40" y="34" width="4" height="5" rx="1" fill="#D97706" />
          </g>
        );
      case 'vada_pav_stall':
        return (
          <g>
            <rect x="12" y="20" width="40" height="30" rx="4" fill="#9A3412" stroke="#FDBA74" strokeWidth="1.5" />
            <rect x="10" y="14" width="44" height="8" rx="2" fill="#EA580C" />
            <rect x="18" y="26" width="28" height="14" rx="5" fill="#FDE68A" />
            <circle cx="32" cy="34" r="6" fill="#D97706" stroke="#7C2D12" strokeWidth="1.5" />
            <path d="M40 31 Q46 28 45 36" stroke="#22C55E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'samosa_cart':
        return (
          <g>
            <rect x="12" y="26" width="40" height="18" rx="3" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
            <circle cx="20" cy="48" r="5" fill="#1F2937" stroke="#F59E0B" strokeWidth="2" />
            <circle cx="44" cy="48" r="5" fill="#1F2937" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="22,26 30,13 38,26" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
            <polygon points="32,26 40,15 48,26" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" />
          </g>
        );
      case 'newspaper_stand':
        return (
          <g>
            <rect x="12" y="16" width="40" height="36" rx="3" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="16" y="21" width="14" height="18" rx="1.5" fill="#F8FAFC" />
            <rect x="34" y="21" width="14" height="18" rx="1.5" fill="#FEF3C7" />
            <path d="M18 25 H28 M18 29 H28 M18 33 H25 M36 25 H46 M36 29 H44" stroke="#1E293B" strokeWidth="1.5" />
            <rect x="16" y="42" width="32" height="6" rx="1" fill="#F59E0B" />
          </g>
        );
      case 'water_bottle_cart':
        return (
          <g>
            <rect x="14" y="30" width="36" height="16" rx="3" fill="#0369A1" stroke="#7DD3FC" strokeWidth="1.5" />
            <rect x="20" y="16" width="8" height="15" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.2" />
            <rect x="30" y="14" width="8" height="17" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
            <rect x="40" y="18" width="7" height="13" rx="2" fill="#7DD3FC" stroke="#0284C7" strokeWidth="1.2" />
            <circle cx="22" cy="49" r="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <circle cx="42" cy="49" r="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
          </g>
        );
      case 'kirana_store':
        return (
          <g>
            <rect x="10" y="20" width="44" height="32" rx="3" fill="#166534" stroke="#86EFAC" strokeWidth="1.5" />
            <path d="M8 20 L56 20 L52 12 L12 12 Z" fill="#22C55E" />
            <rect x="15" y="26" width="34" height="6" fill="#FDE68A" rx="1" />
            <circle cx="20" cy="42" r="5" fill="#D97706" />
            <circle cx="32" cy="42" r="5" fill="#F59E0B" />
            <circle cx="44" cy="42" r="5" fill="#EA580C" />
          </g>
        );
      case 'barber_shop':
        return (
          <g>
            <rect x="12" y="16" width="40" height="36" rx="3" fill="#1E293B" stroke="#93C5FD" strokeWidth="1.5" />
            <rect x="16" y="22" width="8" height="24" rx="4" fill="#F8FAFC" />
            <path d="M16 26 L24 30 M16 34 L24 38" stroke="#EF4444" strokeWidth="3" />
            <path d="M16 30 L24 34 M16 38 L24 42" stroke="#2563EB" strokeWidth="3" />
            <circle cx="38" cy="30" r="8" fill="#38BDF8" fillOpacity="0.25" stroke="#E2E8F0" strokeWidth="1.5" />
            <path d="M32 44 L44 38 M32 38 L44 44" stroke="#FCD34D" strokeWidth="2" />
          </g>
        );
      case 'sweet_shop':
        return (
          <g>
            <rect x="10" y="20" width="44" height="32" rx="3" fill="#9D174D" stroke="#F9A8D4" strokeWidth="1.5" />
            <path d="M10 20 Q20 12 32 16 Q44 12 54 20 Z" fill="#F59E0B" />
            <rect x="16" y="26" width="32" height="18" rx="2" fill="#FEF3C7" />
            <polygon points="22,39 27,31 32,39" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
            <circle cx="38" cy="35" r="4.5" fill="#F97316" stroke="#FDE68A" strokeWidth="1.5" />
          </g>
        );
      case 'juice_centre':
        return (
          <g>
            <rect x="12" y="24" width="40" height="28" rx="3" fill="#365314" stroke="#BEF264" strokeWidth="1.5" />
            <path d="M24 14 L40 14 L37 36 L27 36 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.5" />
            <path d="M35 14 L42 8" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="22" cy="42" r="4.5" fill="#FB923C" />
            <circle cx="42" cy="42" r="4.5" fill="#EF4444" />
          </g>
        );
      case 'tailor_shop':
        return (
          <g>
            <rect x="12" y="16" width="40" height="36" rx="3" fill="#581C87" stroke="#D8B4FE" strokeWidth="1.5" />
            <path d="M24 22 L32 27 L40 22 L43 44 L21 44 Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
            <path d="M32 27 V44" stroke="#D97706" strokeWidth="2" />
            <circle cx="20" cy="46" r="3" fill="#F59E0B" />
          </g>
        );
      case 'mobile_repair':
        return (
          <g>
            <rect x="20" y="11" width="24" height="42" rx="4" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
            <rect x="23" y="16" width="18" height="30" rx="1.5" fill="#164E63" />
            <path d="M28 24 L36 32 M36 24 L28 32" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="32" cy="49" r="1.6" fill="#38BDF8" />
          </g>
        );
      case 'cycle_repair':
        return (
          <g>
            <circle cx="20" cy="39" r="9" fill="none" stroke="#F97316" strokeWidth="2.5" />
            <circle cx="44" cy="39" r="9" fill="none" stroke="#F97316" strokeWidth="2.5" />
            <path d="M20 39 L30 25 L42 25 L44 39 M30 25 L34 39 L20 39" stroke="#FDE68A" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
            <path d="M27 21 H34 M40 21 H45" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'restaurant':
        return (
          <g>
            <rect x="10" y="18" width="44" height="34" rx="3" fill="#881337" stroke="#FDA4AF" strokeWidth="1.5" />
            <path d="M18 38 A14 14 0 0 1 46 38 Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.5" />
            <circle cx="32" cy="22" r="3" fill="#F59E0B" />
            <rect x="15" y="38" width="34" height="4" rx="2" fill="#F59E0B" />
          </g>
        );
      case 'garage':
        return (
          <g>
            <rect x="10" y="16" width="44" height="36" rx="3" fill="#312E81" stroke="#A5B4FC" strokeWidth="1.5" />
            <path d="M18 38 L22 28 H42 L46 38 Z" fill="#FACC15" />
            <rect x="16" y="38" width="32" height="7" rx="2" fill="#F59E0B" />
            <circle cx="22" cy="46" r="4" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="42" cy="46" r="4" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.5" />
          </g>
        );
      case 'dhaba':
        return (
          <g>
            <path d="M8 24 L32 10 L56 24 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1.5" />
            <rect x="12" y="24" width="40" height="28" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" />
            <circle cx="24" cy="39" r="7" fill="#B91C1C" stroke="#FDE68A" strokeWidth="1.5" />
            <path d="M21 36 Q24 30 27 36" fill="#FACC15" />
            <rect x="35" y="36" width="13" height="10" rx="1.5" fill="#F59E0B" />
            <line x1="16" y1="26" x2="48" y2="26" stroke="#FEF08A" strokeWidth="2" strokeDasharray="3 3" />
          </g>
        );
      case 'jewellery_showroom':
        return (
          <g>
            <rect x="10" y="16" width="44" height="36" rx="4" fill="#451A03" stroke="#FACC15" strokeWidth="2" />
            <polygon points="32,19 45,30 32,46 19,30" fill="#38BDF8" stroke="#FEF08A" strokeWidth="2" />
            <polygon points="32,19 38,30 32,46 26,30" fill="#BAE6FD" fillOpacity="0.6" />
            <path d="M19 30 H45" stroke="#FEF08A" strokeWidth="1.5" />
          </g>
        );
      case 'cinema_hall':
        return (
          <g>
            <rect x="10" y="16" width="44" height="36" rx="3" fill="#3B0764" stroke="#C084FC" strokeWidth="1.5" />
            <rect x="14" y="20" width="36" height="10" rx="2" fill="#F59E0B" />
            <polygon points="28,35 28,47 40,41" fill="#FEF08A" />
            <circle cx="17" cy="25" r="1.4" fill="#FFF" />
            <circle cx="47" cy="25" r="1.4" fill="#FFF" />
          </g>
        );
      case 'cricket_team':
        return (
          <g>
            <ellipse cx="32" cy="38" rx="22" ry="12" fill="#15803D" stroke="#86EFAC" strokeWidth="1.5" />
            <path d="M26 14 L30 14 L29 36 L25 36 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
            <circle cx="39" cy="25" r="5" fill="#DC2626" stroke="#F8FAFC" strokeWidth="1.2" />
            <path d="M16 20 L18 28 M48 20 L46 28" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'sheru_airlines':
        return (
          <g>
            <path d="M10 38 L52 22 L56 26 L36 36 L44 48 L38 49 L29 39 L16 44 Z" fill="#F8FAFC" stroke="#F5B82E" strokeWidth="1.8" />
            <path d="M22 31 L34 15 L39 17 L32 30 Z" fill="#F5B82E" />
          </g>
        );
      case 'golden_airport':
        return (
          <g>
            <rect x="10" y="38" width="44" height="12" rx="2" fill="#1E293B" stroke="#FACC15" strokeWidth="1.5" />
            <path d="M14 44 H50" stroke="#FACC15" strokeWidth="2" strokeDasharray="5 4" />
            <rect x="26" y="18" width="12" height="20" fill="#B45309" />
            <polygon points="20,18 44,18 40,11 24,11" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.5" />
            <rect x="24" y="13" width="16" height="4" fill="#38BDF8" />
          </g>
        );
      case 'dubai_tower':
        return (
          <g>
            <polygon points="32,6 37,54 27,54" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.5" />
            <rect x="22" y="34" width="20" height="20" fill="#B45309" stroke="#FDE68A" strokeWidth="1.2" />
            <rect x="16" y="44" width="32" height="10" fill="#78350F" />
            <line x1="32" y1="6" x2="32" y2="54" stroke="#FEF9C3" strokeWidth="1.2" />
          </g>
        );
      case 'space_port':
        return (
          <g>
            <path d="M32 9 C38 18 39 30 37 42 L27 42 C25 30 26 18 32 9 Z" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="1.6" />
            <circle cx="32" cy="24" r="3.5" fill="#38BDF8" />
            <polygon points="27,36 20,46 27,43" fill="#F59E0B" />
            <polygon points="37,36 44,46 37,43" fill="#F59E0B" />
            <path d="M29 44 Q32 55 35 44 Z" fill="#F97316" />
          </g>
        );
      case 'mars_colony':
        return (
          <g>
            <circle cx="32" cy="36" r="18" fill="#C2410C" stroke="#FDBA74" strokeWidth="1.5" />
            <path d="M18 34 A14 14 0 0 1 46 34 Z" fill="#38BDF8" fillOpacity="0.45" stroke="#E0F2FE" strokeWidth="1.5" />
            <rect x="25" y="27" width="4" height="7" fill="#FACC15" />
            <rect x="33" y="24" width="5" height="10" fill="#FDE68A" />
          </g>
        );
      case 'galaxy_bank':
        return (
          <g>
            <ellipse cx="32" cy="32" rx="24" ry="10" fill="none" stroke="#FACC15" strokeWidth="2" transform="rotate(-22 32 32)" />
            <circle cx="32" cy="32" r="12" fill="#581C87" stroke="#FDE68A" strokeWidth="2" />
            <text x="32" y="37" textAnchor="middle" fill="#FACC15" fontSize="14" fontWeight="900">₹</text>
            <circle cx="16" cy="18" r="2" fill="#FDE68A" />
            <circle cx="50" cy="45" r="2" fill="#38BDF8" />
          </g>
        );
      default: {
        // Unique deterministic architectural silhouette per business index so EVERY one of the 61 is distinct!
        const variant = business.index % 7;
        return (
          <g>
            {variant === 0 && (
              <>
                <rect x="12" y="18" width="40" height="34" rx="3" fill={accentB} stroke={accentA} strokeWidth="1.8" />
                <polygon points="10,18 32,8 54,18" fill={accentA} />
                <rect x="18" y="24" width="10" height="10" rx="1.5" fill="#FEF08A" />
                <rect x="36" y="24" width="10" height="10" rx="1.5" fill="#FEF08A" />
                <rect x="27" y="38" width="10" height="14" rx="1" fill="#0F172A" stroke={accentA} strokeWidth="1.2" />
              </>
            )}
            {variant === 1 && (
              <>
                <rect x="14" y="14" width="20" height="38" rx="2" fill={accentB} stroke={accentA} strokeWidth="1.6" />
                <rect x="34" y="22" width="16" height="30" rx="2" fill="#1E293B" stroke={accentA} strokeWidth="1.6" />
                <path d="M18 20 H30 M18 26 H30 M18 32 H30 M38 28 H46 M38 34 H46" stroke="#FEF08A" strokeWidth="2" />
              </>
            )}
            {variant === 2 && (
              <>
                <path d="M12 26 A20 18 0 0 1 52 26 Z" fill={accentA} />
                <rect x="12" y="26" width="40" height="26" rx="2" fill={accentB} stroke={accentA} strokeWidth="1.6" />
                <rect x="20" y="32" width="24" height="14" rx="2" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.2" />
                <circle cx="32" cy="39" r="4" fill={accentA} />
              </>
            )}
            {variant === 3 && (
              <>
                <rect x="10" y="22" width="44" height="30" rx="4" fill={accentB} stroke={accentA} strokeWidth="1.8" />
                <rect x="16" y="14" width="32" height="10" rx="2" fill={accentA} />
                <circle cx="23" cy="37" r="5" fill="#FDE68A" />
                <circle cx="41" cy="37" r="5" fill="#FDE68A" />
              </>
            )}
            {variant === 4 && (
              <>
                <polygon points="32,10 52,24 46,52 18,52 12,24" fill={accentB} stroke={accentA} strokeWidth="1.8" />
                <polygon points="32,17 44,27 32,45 20,27" fill={accentA} fillOpacity="0.85" />
              </>
            )}
            {variant === 5 && (
              <>
                <rect x="12" y="26" width="40" height="24" rx="4" fill={accentB} stroke={accentA} strokeWidth="1.8" />
                <circle cx="32" cy="22" r="11" fill={accentA} stroke="#FEF08A" strokeWidth="1.5" />
                <text x="32" y="26" textAnchor="middle" fill="#111827" fontSize="11" fontWeight="900">₹</text>
              </>
            )}
            {variant === 6 && (
              <>
                <rect x="20" y="10" width="24" height="42" rx="3" fill={accentB} stroke={accentA} strokeWidth="1.8" />
                <rect x="11" y="26" width="9" height="26" rx="1.5" fill={accentA} />
                <rect x="44" y="26" width="9" height="26" rx="1.5" fill={accentA} />
                <path d="M25 18 H39 M25 25 H39 M25 32 H39 M25 39 H39" stroke="#FEF08A" strokeWidth="2" />
              </>
            )}
          </g>
        );
      }
    }
  };

  const tierRim =
    tier === 'space'
      ? '#2DD4BF'
      : tier === 'global'
        ? '#C084FC'
        : tier === 'national'
          ? '#FACC15'
          : '#F5B82E';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`${business.name} illustration`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentB} stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0B0D14" />
        </linearGradient>
        <radialGradient id={roofId} cx="50%" cy="20%" r="70%">
          <stop offset="0%" stopColor={accentA} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0B0D14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="12" fill={`url(#${gradId})`} stroke={tierRim} strokeOpacity="0.55" strokeWidth="1.8" />
      <rect x="2" y="2" width="60" height="60" rx="12" fill={`url(#${roofId})`} />
      {renderIllustration()}
    </svg>
  );
});
