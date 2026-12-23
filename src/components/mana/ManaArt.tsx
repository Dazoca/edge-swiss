import type * as React from 'react';
/** Original flat Mana illustrations. No external assets; every shape is drawn here. */

/** Five-lobed flower with a navy offset, used as a sticker. */
export function ManaFlower({ className, tone = "var(--m-pink)", size = 96, style }: { className?: string; tone?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={style}>
      <g transform="translate(4 4)" fill="var(--m-navy)">
        <circle cx="50" cy="26" r="18" /><circle cx="72" cy="44" r="18" /><circle cx="64" cy="70" r="18" />
        <circle cx="36" cy="70" r="18" /><circle cx="28" cy="44" r="18" />
      </g>
      <g fill={tone}>
        <circle cx="50" cy="26" r="18" /><circle cx="72" cy="44" r="18" /><circle cx="64" cy="70" r="18" />
        <circle cx="36" cy="70" r="18" /><circle cx="28" cy="44" r="18" />
      </g>
      <circle cx="50" cy="50" r="12" fill="var(--m-yellow)" />
    </svg>
  );
}

/** Leaf sprig. */
export function ManaLeaf({ className, tone = "var(--m-deep-green)" }: { className?: string; tone?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 120" width="100%" height="100%" aria-hidden="true">
      <path d="M40 118C40 80 38 40 40 4" stroke={tone} strokeWidth="3" fill="none" />
      <ellipse cx="22" cy="42" rx="18" ry="9" fill={tone} transform="rotate(-38 22 42)" />
      <ellipse cx="58" cy="60" rx="18" ry="9" fill={tone} transform="rotate(38 58 60)" />
      <ellipse cx="20" cy="80" rx="16" ry="8" fill={tone} transform="rotate(-30 20 80)" />
    </svg>
  );
}

/** Eight-point starburst. */
export function ManaStar({ className, tone = "var(--m-yellow)" }: { className?: string; tone?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <path
        d="M50 0l9 30 24-22-13 29 30 6-30 9 22 24-29-13-6 30-9-30-24 22 13-29-30-6 30-9-22-24 29 13 6-30z"
        fill={tone}
        stroke="var(--m-ink)"
        strokeWidth="2"
      />
    </svg>
  );
}

/**
 * Full-bleed leaf-green opening stage: motifs cropped at the edges (never floating mid-field).
 * Each motif is its own positioned element so it can drift at its own speed on scroll
 * ([data-mana-drift] — see ManaMotion). Decorative: aria-hidden, no hit area.
 */
export function ManaStageArt() {
  return (
    <div className="man-stage__art" aria-hidden="true">
      <span className="man-motif man-motif--a" data-mana-drift="0.055">
        <ManaFlower tone="var(--m-pink)" size={190} />
      </span>
      <span className="man-motif man-motif--b" data-mana-drift="-0.04">
        <ManaFlower tone="var(--m-yellow)" size={250} />
      </span>
      <span className="man-motif man-motif--c" data-mana-drift="0.085">
        <ManaFlower tone="var(--m-blue)" size={150} />
      </span>
      <span className="man-motif man-motif--d" data-mana-drift="-0.065">
        <ManaLeaf tone="var(--m-deep-green)" />
      </span>
      <span className="man-motif man-motif--e" data-mana-drift="0.03">
        <ManaLeaf tone="var(--m-deep-green)" />
      </span>
      <span className="man-motif man-motif--f" data-mana-drift="0.11">
        <ManaStar tone="var(--m-yellow)" />
      </span>
      <span className="man-motif man-motif--g" data-mana-drift="-0.09">
        <ManaStar tone="var(--m-white)" />
      </span>
    </div>
  );
}

function ManaFlowerAt({ x, y, size, tone }: { x: number; y: number; size: number; tone: string }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform="translate(4 4)" fill="var(--m-navy)">
        <circle cx="50" cy="26" r="18" /><circle cx="72" cy="44" r="18" /><circle cx="64" cy="70" r="18" />
        <circle cx="36" cy="70" r="18" /><circle cx="28" cy="44" r="18" />
      </g>
      <g fill={tone}>
        <circle cx="50" cy="26" r="18" /><circle cx="72" cy="44" r="18" /><circle cx="64" cy="70" r="18" />
        <circle cx="36" cy="70" r="18" /><circle cx="28" cy="44" r="18" />
      </g>
      <circle cx="50" cy="50" r="12" fill="var(--m-yellow)" />
    </g>
  );
}

function ManaLeafAt({ x, y, size, tone, rotate }: { x: number; y: number; size: number; tone: string; rotate: number }) {
  const s = size / 120;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M40 118C40 80 38 40 40 4" stroke={tone} strokeWidth="4" fill="none" />
      <ellipse cx="22" cy="42" rx="18" ry="9" fill={tone} transform="rotate(-38 22 42)" />
      <ellipse cx="58" cy="60" rx="18" ry="9" fill={tone} transform="rotate(38 58 60)" />
      <ellipse cx="20" cy="80" rx="16" ry="8" fill={tone} transform="rotate(-30 20 80)" />
    </g>
  );
}

function ManaStarAt({ x, y, size, tone }: { x: number; y: number; size: number; tone: string }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M50 0l9 30 24-22-13 29 30 6-30 9 22 24-29-13-6 30-9-30-24 22 13-29-30-6 30-9-22-24 29 13 6-30z"
        fill={tone}
        stroke="var(--m-ink)"
        strokeWidth="2"
      />
    </g>
  );
}

/** Friendly mascot: a little scout with a ball, drawn from navy / red / blue shapes. */
export function ManaMascot({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 360" role="img" aria-label="The Edge Swiss scout character">
      {/* ground shadow */}
      <ellipse cx="160" cy="338" rx="92" ry="14" fill="var(--m-navy)" opacity="0.25" />
      {/* legs */}
      <rect x="118" y="250" width="30" height="78" rx="15" fill="var(--m-navy)" />
      <rect x="170" y="250" width="30" height="78" rx="15" fill="var(--m-navy)" />
      {/* shoes */}
      <rect x="106" y="316" width="54" height="26" rx="13" fill="var(--m-red)" />
      <rect x="158" y="316" width="54" height="26" rx="13" fill="var(--m-red)" />
      {/* body */}
      <rect x="96" y="150" width="128" height="124" rx="54" fill="var(--m-blue)" />
      {/* collar */}
      <rect x="132" y="146" width="56" height="20" rx="10" fill="var(--m-yellow)" />
      {/* arms */}
      <rect x="62" y="168" width="34" height="96" rx="17" fill="var(--m-red)" transform="rotate(14 62 168)" />
      <rect x="224" y="176" width="34" height="96" rx="17" fill="var(--m-red)" transform="rotate(-30 224 176)" />
      {/* head */}
      <circle cx="160" cy="92" r="62" fill="var(--m-yellow)" />
      {/* cap */}
      <path d="M98 84a62 62 0 0 1 124 0z" fill="var(--m-navy)" />
      <rect x="98" y="78" width="124" height="14" rx="7" fill="var(--m-navy)" />
      <rect x="212" y="80" width="58" height="16" rx="8" fill="var(--m-navy)" />
      {/* eyes */}
      <circle cx="138" cy="108" r="9" fill="var(--m-ink)" />
      <circle cx="182" cy="108" r="9" fill="var(--m-ink)" />
      {/* smile */}
      <path d="M140 130c10 14 30 14 40 0" stroke="var(--m-ink)" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* the ball, held in the raised hand */}
      <circle cx="246" cy="148" r="30" fill="var(--m-white)" stroke="var(--m-navy)" strokeWidth="4" />
      <path d="M232 132l28 30M260 132l-28 30" stroke="var(--m-navy)" strokeWidth="3" />
      {/* dotted halftone accent */}
      <g fill="var(--m-navy)">
        <circle cx="36" cy="250" r="6" /><circle cx="54" cy="262" r="4" /><circle cx="28" cy="272" r="3" />
        <circle cx="292" cy="62" r="5" /><circle cx="302" cy="80" r="3" />
      </g>
    </svg>
  );
}

/** Two outlined clouds filled with halftone dots. */
export function ManaClouds({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 640 220" aria-hidden="true">
      <defs>
        <pattern id="man-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2" fill="var(--m-navy)" />
        </pattern>
      </defs>
      <g stroke="var(--m-navy)" strokeWidth="3" fill="var(--m-white)">
        <path d="M40 170c-22 0-40-16-40-36s18-36 40-36c4-26 28-46 58-46 26 0 48 14 57 34 8-4 17-6 27-6 30 0 54 22 54 50 0 22-16 40-38 40z" />
        <path d="M400 120c-18 0-32-13-32-29s14-29 32-29c3-21 22-37 46-37 21 0 38 11 45 27 7-3 14-5 22-5 24 0 43 18 43 40 0 18-13 33-30 33z" />
      </g>
      <g fill="url(#man-dots)">
        <path d="M40 170c-22 0-40-16-40-36s18-36 40-36c4-26 28-46 58-46 26 0 48 14 57 34 8-4 17-6 27-6 30 0 54 22 54 50 0 22-16 40-38 40z" />
        <path d="M400 120c-18 0-32-13-32-29s14-29 32-29c3-21 22-37 46-37 21 0 38 11 45 27 7-3 14-5 22-5 24 0 43 18 43 40 0 18-13 33-30 33z" />
      </g>
    </svg>
  );
}

/** Undulating 1px horizon line (the legal baseline sits under it). */
export function ManaHorizon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0 60c80-40 160-40 240 0s160 40 240 0 160-40 240 0 160 40 240 0 160-40 240 0 160 40 240 0"
        fill="none"
        stroke="var(--m-ink)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Benefit emblems: one colour each, ~173px. */
export function ManaEmblem({ kind }: { kind: "accuracy" | "prizes" | "skill" | "practice" }) {
  const common = { viewBox: "0 0 173 173", width: 173, height: 173, "aria-hidden": true as const };
  if (kind === "accuracy") {
    return (
      <svg {...common}>
        <rect width="173" height="173" rx="30" fill="var(--m-blue)" />
        <circle cx="86.5" cy="86.5" r="52" fill="none" stroke="var(--m-ink)" strokeWidth="4" />
        <circle cx="86.5" cy="86.5" r="26" fill="none" stroke="var(--m-ink)" strokeWidth="4" />
        <circle cx="86.5" cy="86.5" r="7" fill="var(--m-ink)" />
        <path d="M86.5 16v30M86.5 127v30M16 86.5h30M127 86.5h30" stroke="var(--m-ink)" strokeWidth="4" />
      </svg>
    );
  }
  if (kind === "prizes") {
    return (
      <svg {...common}>
        <rect width="173" height="173" rx="30" fill="var(--m-yellow)" />
        <rect x="40" y="58" width="93" height="60" rx="10" fill="var(--m-ink)" />
        <rect x="80" y="58" width="14" height="60" fill="var(--m-white)" />
        <path d="M86 58c-14-26-46-24-46-4 0 14 22 14 46 4zm0 0c14-26 46-24 46-4 0 14-22 14-46 4z" fill="var(--m-red)" stroke="var(--m-ink)" strokeWidth="4" />
        <rect x="48" y="118" width="77" height="12" rx="6" fill="var(--m-ink)" />
      </svg>
    );
  }
  if (kind === "skill") {
    return (
      <svg {...common}>
        <rect width="173" height="173" rx="30" fill="var(--m-pink)" />
        <circle cx="86.5" cy="86.5" r="54" fill="var(--m-white)" stroke="var(--m-ink)" strokeWidth="4" />
        <path d="M86.5 86.5l36-40" stroke="var(--m-ink)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="86.5" cy="86.5" r="10" fill="var(--m-red)" />
        <path d="M86.5 40v12M86.5 121v12M40 86.5h12M121 86.5h12" stroke="var(--m-ink)" strokeWidth="4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect width="173" height="173" rx="30" fill="var(--m-stage)" />
      <path d="M40 110c0-34 20-58 47-58 26 0 46 22 46 54 0 20-14 34-34 34H54c-8 0-14-6-14-14z" fill="var(--m-white)" stroke="var(--m-ink)" strokeWidth="4" />
      <path d="M58 100l18 16 38-38" stroke="var(--m-deep-green)" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="128" cy="54" r="14" fill="var(--m-red)" />
    </svg>
  );
}

/**
 * Playground foreground: the mascot stands on a flat grass cut (so the control sits over the legs)
 * and a halftone skyline gives the closing scene a horizon to stand on.
 */
export function ManaGrass({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 96c120-26 240-36 360-24s240 34 360 30 240-30 360-38 240-4 360 18v58H0z" fill="var(--m-stage)" />
      <path
        d="M0 96c120-26 240-36 360-24s240 34 360 30 240-30 360-38 240-4 360 18"
        fill="none"
        stroke="var(--m-ink)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Halftone sun-disc and a row of small stars: the playground sky. */
export function ManaSkyline({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 360" aria-hidden="true">
      <defs>
        <pattern id="man-sky-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2.2" fill="var(--m-navy)" />
        </pattern>
      </defs>
      <circle cx="940" cy="110" r="120" fill="url(#man-sky-dots)" opacity="0.55" />
      <circle cx="940" cy="110" r="120" fill="none" stroke="var(--m-navy)" strokeWidth="2" opacity="0.5" />
      <g fill="var(--m-yellow)" stroke="var(--m-ink)" strokeWidth="2">
        <path d="M160 200l6 22 18-16-9 21 22 5-22 7 16 18-21-10-5 22-7-22-18 16 9-21-22-5 22-7-16-18 21 10 5-22z" />
        <path d="M420 96l5 17 14-12-7 16 17 4-17 5 12 14-16-8-4 17-5-17-14 12 7-16-17-4 17-5-12-14 16 8 4-17z" />
      </g>
    </svg>
  );
}
