import type { CSSProperties } from 'react';
import { brandIcons } from '../../data/brandIcons';

interface BrandIconProps {
  /** Anzeigename der Technologie, z. B. „PostgreSQL“. */
  name: string;
  size: number;
}

/** Logo einer Technologie. Ohne hinterlegtes Logo wird nichts gerendert. */
export function BrandIcon({ name, size }: BrandIconProps) {
  const icon = brandIcons[name];
  if (!icon) return null;

  const box = { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true } as const;

  if (icon.outline) {
    return (
      <svg
        {...box}
        className="shrink-0 fill-none stroke-primary stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={icon.d} />
      </svg>
    );
  }

  return (
    <svg
      {...box}
      className="brand-icon shrink-0"
      style={{ '--l': icon.light, '--d': icon.dark } as CSSProperties}
    >
      <path d={icon.d} />
    </svg>
  );
}
