export function NiviiFlowerLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g fill="var(--primary-color)">
        <circle cx="16" cy="6.8" r="4.6" />
        <circle cx="24" cy="11.4" r="4.6" />
        <circle cx="24" cy="20.6" r="4.6" />
        <circle cx="16" cy="25.2" r="4.6" />
        <circle cx="8" cy="20.6" r="4.6" />
        <circle cx="8" cy="11.4" r="4.6" />
      </g>
      <circle cx="16" cy="16" r="5" fill="var(--background, #ffffff)" />
      <circle cx="16" cy="16" r="3" fill="var(--primary-color)" opacity="0.85" />
    </svg>
  );
}

export function NiviiWordmark({
  compact = false,
  showIcon = true,
}: {
  compact?: boolean;
  showIcon?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 select-none">
      {showIcon && <NiviiFlowerLogo className={compact ? 'w-5 h-5' : 'w-6 h-6'} />}
      <span
        className={compact ? 'text-[19px] font-bold tracking-tight' : 'text-[22px] font-bold tracking-tight'}
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: 'var(--text-primary)',
        }}
      >
        nivii
      </span>
    </span>
  );
}

export function SubtaskGlyph({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 396 396"
      fill="none"
      role="img"
      aria-label="subtasks"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="119" cy="104" r="75" stroke="currentColor" strokeWidth="32" />
      <circle cx="289" cy="286" r="75" stroke="currentColor" strokeWidth="32" />
      <path
        d="M115.5 168C98.9498 264.9 128.093 296.26 217.348 289.331"
        stroke="currentColor"
        strokeWidth="32"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface FocusBackdropPreset {
  id: string;
  name: string;
  background: string;
  textColor: string;
  swatch: string;
}

export const FOCUS_BACKDROP_PRESETS: FocusBackdropPreset[] = [
  {
    id: 'sky',
    name: 'Cloudy Sky',
    background: 'radial-gradient(circle at 20% 20%, #a5b4fc 0%, #6366f1 38%, #312e81 100%)',
    textColor: '#ffffff',
    swatch: '#6366f1',
  },
  {
    id: 'dusk',
    name: 'Warm Dusk',
    background: 'linear-gradient(135deg, #2e1065 0%, #7c3aed 48%, #f97316 100%)',
    textColor: '#ffffff',
    swatch: '#7c3aed',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    background: 'linear-gradient(160deg, #0f172a 0%, #0e7490 55%, #38bdf8 100%)',
    textColor: '#ffffff',
    swatch: '#0e7490',
  },
  {
    id: 'forest',
    name: 'Quiet Pine',
    background: 'linear-gradient(145deg, #064e3b 0%, #047857 52%, #34d399 100%)',
    textColor: '#ffffff',
    swatch: '#047857',
  },
  {
    id: 'kyoto',
    name: 'Twilight Rose',
    background: 'linear-gradient(140deg, #1f1638 0%, #6b21a8 45%, #ec4899 100%)',
    textColor: '#ffffff',
    swatch: '#be185d',
  },
  {
    id: 'graphite',
    name: 'Dark Slate',
    background: 'radial-gradient(circle at 50% 0%, #27272a 0%, #121215 75%)',
    textColor: '#ffffff',
    swatch: '#27272a',
  },
  {
    id: 'paper',
    name: 'Calm Paper',
    background: 'linear-gradient(180deg, #f8f7f4 0%, #ece9e1 100%)',
    textColor: '#172b4d',
    swatch: '#ece9e1',
  },
];
