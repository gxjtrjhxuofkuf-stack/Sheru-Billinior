import React from 'react';
import type { ManagerDefinition } from '../game/types';

interface ManagerAvatarProps {
  manager: ManagerDefinition;
  className?: string;
}

/**
 * Renders a distinct expressive stylized portrait for every one of the 61 managers.
 */
export const ManagerAvatar: React.FC<ManagerAvatarProps> = React.memo(({ manager, className = 'w-11 h-11' }) => {
  const bgId = `mbg_${manager.id}`;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`${manager.name} portrait`}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor={manager.accentColor} stopOpacity="0.5" />
          <stop offset="100%" stopColor="#12141E" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${bgId})`} stroke="#F5B82E" strokeWidth="2.2" />

      {/* Shoulders / Outfit */}
      <path d="M12 57 C14 44 22 41 32 41 C42 41 50 44 52 57 Z" fill={manager.outfitColor} />
      {manager.accessory === 'tie' && (
        <polygon points="32,42 29,56 32,59 35,56" fill="#F5B82E" />
      )}
      {manager.accessory === 'scarf' && (
        <path d="M21 43 Q32 49 43 43 L41 50 Q32 54 23 50 Z" fill="#F5B82E" />
      )}

      {/* Neck & Face */}
      <rect x="27" y="36" width="10" height="8" rx="3" fill={manager.skinTone} />
      <circle cx="32" cy="28" r="13" fill={manager.skinTone} />

      {/* Ears */}
      <circle cx="19" cy="29" r="3" fill={manager.skinTone} />
      <circle cx="45" cy="29" r="3" fill={manager.skinTone} />

      {/* Hair / Headgear */}
      {manager.accessory === 'turban' ? (
        <g>
          <path d="M17 24 C17 12 47 12 47 24 C42 20 22 20 17 24 Z" fill={manager.accentColor} stroke="#FDE68A" strokeWidth="1.5" />
          <circle cx="32" cy="17" r="3" fill="#FACC15" />
        </g>
      ) : manager.accessory === 'cap' ? (
        <g>
          <path d="M18 23 C19 13 45 13 46 23 Z" fill={manager.outfitColor} />
          <path d="M17 22 H49 L45 25 H20 Z" fill="#F5B82E" />
        </g>
      ) : manager.accessory === 'crown' ? (
        <g>
          <path d="M20 22 C21 15 43 15 44 22 Z" fill={manager.hairColor} />
          <polygon points="21,18 24,9 29,15 32,8 35,15 40,9 43,18" fill="#FACC15" stroke="#92400E" strokeWidth="1" />
        </g>
      ) : manager.accessory === 'bandana' ? (
        <g>
          <path d="M19 23 C20 13 44 13 45 23 Z" fill={manager.hairColor} />
          <rect x="19" y="19" width="26" height="4.5" rx="2" fill="#EF4444" />
        </g>
      ) : (
        <path d="M19 25 C19 13 45 13 45 25 C41 19 23 19 19 25 Z" fill={manager.hairColor} />
      )}

      {/* Eyes */}
      <circle cx="27" cy="28" r="1.8" fill="#111827" />
      <circle cx="37" cy="28" r="1.8" fill="#111827" />
      <circle cx="27.5" cy="27.4" r="0.6" fill="#FFFFFF" />
      <circle cx="37.5" cy="27.4" r="0.6" fill="#FFFFFF" />

      {/* Glasses / Visor / Monocle / Headphones */}
      {manager.accessory === 'glasses' && (
        <g stroke="#111827" strokeWidth="1.5" fill="#F5B82E" fillOpacity="0.22">
          <rect x="22" y="25" width="9" height="6" rx="2" />
          <rect x="33" y="25" width="9" height="6" rx="2" />
          <line x1="31" y1="28" x2="33" y2="28" />
        </g>
      )}
      {manager.accessory === 'visor' && (
        <rect x="21" y="25" width="22" height="6" rx="3" fill="#22D3EE" fillOpacity="0.7" stroke="#E0F2FE" strokeWidth="1.2" />
      )}
      {manager.accessory === 'monocle' && (
        <g>
          <circle cx="37" cy="28" r="4.5" fill="#FACC15" fillOpacity="0.2" stroke="#FACC15" strokeWidth="1.5" />
          <line x1="41" y1="31" x2="43" y2="41" stroke="#FACC15" strokeWidth="1" />
        </g>
      )}
      {manager.accessory === 'headphones' && (
        <g>
          <path d="M17 28 A15 15 0 0 1 47 28" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="14" y="24" width="4.5" height="9" rx="2" fill="#0EA5E9" />
          <rect x="45.5" y="24" width="4.5" height="9" rx="2" fill="#0EA5E9" />
        </g>
      )}

      {/* Mustache & Smile */}
      {manager.mustache && (
        <path d="M26 34 Q32 31 38 34 Q32 35.5 26 34 Z" fill={manager.hairColor} />
      )}
      <path d="M27 36 Q32 39.5 37 36" fill="none" stroke="#5C2D16" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
});
