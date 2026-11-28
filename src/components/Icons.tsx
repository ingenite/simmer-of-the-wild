import {
  BatteryCharging,
  EyeOff,
  Flame,
  Gauge,
  Heart,
  HeartPulse,
  ShieldHalf,
  Shield,
  Snowflake,
  Swords,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Kind } from '../engine/types';

export const KIND_META: Record<Kind, { label: string; hint: string; Icon: LucideIcon }> = {
  neutral: { label: 'Hearts', hint: 'Restore the most hearts', Icon: Heart },
  hearty: { label: 'Hearty', hint: 'Full heal + bonus hearts', Icon: HeartPulse },
  energizing: { label: 'Energizing', hint: 'Restore stamina', Icon: Gauge },
  enduring: { label: 'Enduring', hint: 'Full stamina + bonus', Icon: BatteryCharging },
  spicy: { label: 'Spicy', hint: 'Cold resistance', Icon: Flame },
  chilly: { label: 'Chilly', hint: 'Heat resistance', Icon: Snowflake },
  electro: { label: 'Electro', hint: 'Shock resistance', Icon: Zap },
  fireproof: { label: 'Fireproof', hint: 'Flame guard', Icon: ShieldHalf },
  hasty: { label: 'Hasty', hint: 'Move faster', Icon: Wind },
  sneaky: { label: 'Sneaky', hint: 'Stealth up', Icon: EyeOff },
  mighty: { label: 'Mighty', hint: 'Attack up', Icon: Swords },
  tough: { label: 'Tough', hint: 'Defense up', Icon: Shield },
};

export function KindIcon({ kind, size = 18 }: { kind: Kind; size?: number }) {
  const { Icon } = KIND_META[kind];
  return <Icon size={size} strokeWidth={2.2} aria-hidden style={{ color: `var(--k-${kind})` }} />;
}

const HEART_PATH =
  'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.6h2c.7-1.5 2.2-2.6 4.3-2.6 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z';

/** A heart filled by `fill` quarters (0–4). */
function HeartGlyph({ fill, tone }: { fill: number; tone: 'red' | 'gold' }) {
  const color = tone === 'red' ? 'var(--heart)' : 'var(--gold)';
  const id = `hq${fill}${tone}`;
  return (
    <svg viewBox="0 0 24 24" className="glyph" aria-hidden>
      <defs>
        <clipPath id={id}>
          <rect x="0" y="0" width={(24 * fill) / 4} height="24" />
        </clipPath>
      </defs>
      <path d={HEART_PATH} fill="var(--glyph-empty)" />
      <path d={HEART_PATH} fill={color} clipPath={`url(#${id})`} />
    </svg>
  );
}

/** A stamina wheel filled by `fill` fifths (0–5). */
function WheelGlyph({ fill, tone }: { fill: number; tone: 'green' | 'gold' }) {
  const color = tone === 'green' ? 'var(--stamina)' : 'var(--gold)';
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 24 24" className="glyph" aria-hidden>
      <circle cx="12" cy="12" r={r} fill="none" stroke="var(--glyph-empty)" strokeWidth="5" />
      <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray={`${(c * fill) / 5} ${c}`}
        transform="rotate(-90 12 12)"
      />
    </svg>
  );
}

const MAX_GLYPHS = 30;

export function HeartRow({ quarters, tone = 'red' }: { quarters: number; tone?: 'red' | 'gold' }) {
  const glyphs: number[] = [];
  let q = Math.max(0, quarters);
  while (q > 0 && glyphs.length < MAX_GLYPHS) {
    glyphs.push(Math.min(4, q));
    q -= 4;
  }
  return (
    <span className="glyph-row">
      {glyphs.map((f, i) => (
        <HeartGlyph key={i} fill={f} tone={tone} />
      ))}
    </span>
  );
}

export function WheelRow({ fifths, tone = 'green' }: { fifths: number; tone?: 'green' | 'gold' }) {
  const glyphs: number[] = [];
  let f = Math.max(0, fifths);
  while (f > 0 && glyphs.length < 6) {
    glyphs.push(Math.min(5, f));
    f -= 5;
  }
  return (
    <span className="glyph-row">
      {glyphs.map((g, i) => (
        <WheelGlyph key={i} fill={g} tone={tone} />
      ))}
    </span>
  );
}
