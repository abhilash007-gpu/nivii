export function NiviiLogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <g fill="#640ff5">
        <circle cx="32" cy="14" r="10.5" />
        <circle cx="47.6" cy="23" r="10.5" />
        <circle cx="47.6" cy="41" r="10.5" />
        <circle cx="32" cy="50" r="10.5" />
        <circle cx="16.4" cy="41" r="10.5" />
        <circle cx="16.4" cy="23" r="10.5" />
      </g>
      <circle cx="32" cy="32" r="10" fill="#ffffff" />
      <circle cx="32" cy="32" r="5.5" fill="#9a5fff" />
    </svg>
  );
}

/**
 * Cozy editorial mascot doodles styled in warm cream/violet line-art,
 * crafted cleanly in-house for Nivii so every scene works offline & fast.
 */
export function NiviiBuddyDoodle({
  scene,
  className = 'w-28 h-28',
}: {
  scene: 'desk' | 'inbox' | 'choose' | 'timebox' | 'rollover' | 'settings' | 'sync' | 'agent' | 'letters' | 'wave' | 'hammock';
  className?: string;
}) {
  return (
    <svg viewBox="0 0 140 120" fill="none" className={className} aria-hidden="true">
      {/* Subtle warm halo */}
      <circle cx="70" cy="64" r="46" fill="#faf4eb" />

      {/* Buddy body (round cozy desk creature with purple flower clip) */}
      <ellipse cx="70" cy="96" rx="30" ry="7" fill="#ede4d5" />
      <path
        d="M42 74c0-18 12-30 28-30s28 12 28 30c0 13-11 21-28 21S42 87 42 74Z"
        fill="#f7c89b"
        stroke="#2f2420"
        strokeWidth="2.5"
      />
      {/* Cheeks + Ears */}
      <circle cx="48" cy="49" r="8" fill="#f7c89b" stroke="#2f2420" strokeWidth="2.5" />
      <circle cx="92" cy="49" r="8" fill="#f7c89b" stroke="#2f2420" strokeWidth="2.5" />
      <ellipse cx="70" cy="79" rx="18" ry="13" fill="#fff8ef" />
      {/* Eyes + Smile */}
      {scene === 'hammock' ? (
        <>
          <path d="M57 65q3 3 6 0" stroke="#2f2420" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M77 65q3 3 6 0" stroke="#2f2420" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="59" cy="64" r="2.7" fill="#2f2420" />
          <circle cx="81" cy="64" r="2.7" fill="#2f2420" />
        </>
      )}
      <circle cx="52" cy="69" r="4" fill="#f4978e" opacity="0.55" />
      <circle cx="88" cy="69" r="4" fill="#f4978e" opacity="0.55" />
      <path d="M67 69q3 3 6 0" stroke="#2f2420" strokeWidth="2.2" strokeLinecap="round" />

      {/* Nivii flower sticker near right ear */}
      <g transform="translate(86, 42)">
        <circle cx="0" cy="-5" r="3.6" fill="#640ff5" />
        <circle cx="4.5" cy="-2" r="3.6" fill="#640ff5" />
        <circle cx="4.5" cy="3" r="3.6" fill="#640ff5" />
        <circle cx="0" cy="5.5" r="3.6" fill="#640ff5" />
        <circle cx="-4.5" cy="3" r="3.6" fill="#640ff5" />
        <circle cx="-4.5" cy="-2" r="3.6" fill="#640ff5" />
        <circle cx="0" cy="0.3" r="3" fill="#fff" />
        <circle cx="0" cy="0.3" r="1.6" fill="#b794f4" />
      </g>

      {/* Scene props */}
      {scene === 'inbox' && (
        <g transform="translate(22, 68)">
          <rect x="0" y="14" width="34" height="22" rx="5" fill="#9cc1e7" stroke="#2f2420" strokeWidth="2.2" />
          <rect x="7" y="4" width="20" height="14" rx="3" fill="#ffffff" stroke="#2f2420" strokeWidth="2" transform="rotate(-8 17 11)" />
          <line x1="11" y1="10" x2="22" y2="9" stroke="#640ff5" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {scene === 'choose' && (
        <g transform="translate(88, 66)">
          <rect x="0" y="2" width="26" height="30" rx="5" fill="#fff" stroke="#2f2420" strokeWidth="2.2" />
          <rect x="5" y="9" width="16" height="5" rx="2" fill="#fde7ae" />
          <rect x="5" y="18" width="12" height="5" rx="2" fill="#640ff5" opacity="0.25" />
        </g>
      )}
      {scene === 'timebox' && (
        <g transform="translate(18, 64)">
          <rect x="0" y="0" width="32" height="34" rx="6" fill="#fff" stroke="#2f2420" strokeWidth="2.2" />
          <rect x="4" y="6" width="24" height="9" rx="3" fill="#640ff5" />
          <rect x="4" y="18" width="24" height="9" rx="3" fill="#9cc1e7" />
        </g>
      )}
      {scene === 'rollover' && (
        <g transform="translate(92, 64)">
          <rect x="0" y="4" width="28" height="28" rx="6" fill="#fff" stroke="#2f2420" strokeWidth="2.2" />
          <path d="M8 18a6 6 0 1 1 6 6" stroke="#640ff5" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M14 24l-3-3m3 3l-3 3" stroke="#640ff5" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {scene === 'settings' && (
        <g transform="translate(18, 72)">
          <rect x="0" y="0" width="34" height="20" rx="10" fill="#640ff5" stroke="#2f2420" strokeWidth="2.2" />
          <circle cx="23" cy="10" r="6" fill="#fff" />
        </g>
      )}
      {scene === 'letters' && (
        <g transform="translate(16, 66)">
          <rect x="0" y="8" width="32" height="22" rx="4" fill="#fff" stroke="#2f2420" strokeWidth="2.2" />
          <path d="M0 9l16 11L32 9" stroke="#2f2420" strokeWidth="2" />
          <circle cx="28" cy="2" r="4" fill="#e2557b" />
        </g>
      )}
      {(scene === 'desk' || scene === 'agent' || scene === 'sync' || scene === 'wave') && (
        <g transform="translate(88, 72)">
          <rect x="0" y="4" width="22" height="18" rx="4" fill="#fff" stroke="#2f2420" strokeWidth="2.2" />
          <path d="M22 9c4 0 4 8 0 8" stroke="#2f2420" strokeWidth="2" />
          <circle cx="11" cy="13" r="3" fill="#640ff5" opacity="0.7" />
        </g>
      )}
      {scene === 'hammock' && (
        <path d="M14 54q56 46 112 0" stroke="#640ff5" strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}
