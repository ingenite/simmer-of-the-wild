import { Minus, Plus } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

interface Option<T extends string> {
  value: T;
  label: ReactNode;
  title?: string;
}

/**
 * Single-choice segmented control. Exactly one option is always selected and the
 * whole segment is the hit target, so a click can't land "between" states.
 */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKey = (e: KeyboardEvent) => {
    const delta =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      className="segmented"
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      style={{ '--count': options.length, '--index': index } as React.CSSProperties}
    >
      <span className="segmented-thumb" aria-hidden />
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          title={o.title}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch-track" aria-hidden>
        <span className="switch-thumb" />
      </span>
      <span>{children}</span>
    </label>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  format,
  size = 'md',
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
  format?: (v: number) => ReactNode;
  size?: 'sm' | 'md';
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(clamp(value - 1))}
      >
        <Minus size={14} strokeWidth={2.5} />
      </button>
      <span className="stepper-value" aria-live="polite">
        {format ? format(value) : value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  /** Small status line under the label (stepper tabs only). */
  status?: ReactNode;
  icon?: ReactNode;
  title?: string;
}

/**
 * A tab list (WAI-ARIA tabs pattern, automatic activation): arrow keys, Home and End move between tabs.
 * Each tab controls the panel with id `${idPrefix}-panel`, which the caller renders.
 */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  idPrefix,
  variant = 'sub',
}: {
  label: string;
  tabs: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  idPrefix: string;
  /** `steps`: the numbered workflow tabs. `sub`: smaller tabs inside a step. */
  variant?: 'steps' | 'sub';
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    tabs.findIndex((t) => t.value === value),
  );
  // On narrow screens the tab list scrolls sideways: keep the selected tab in view.
  useEffect(() => {
    refs.current[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [index]);
  const onKey = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next =
      e.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : e.key === 'ArrowLeft'
          ? (index + last) % tabs.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div className={`tabs tabs-${variant}`} role="tablist" aria-label={label} onKeyDown={onKey}>
      {tabs.map((t, i) => (
        <button
          key={t.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`${idPrefix}-tab-${t.value}`}
          aria-selected={t.value === value}
          aria-controls={`${idPrefix}-panel`}
          tabIndex={t.value === value ? 0 : -1}
          title={t.title}
          className="tab"
          onClick={() => onChange(t.value)}
        >
          {variant === 'steps' && (
            <span className="tab-step" aria-hidden>
              {i + 1}
            </span>
          )}
          {t.icon}
          <span className="tab-text">
            <span className="tab-label">{t.label}</span>
            {t.status !== undefined && <span className="tab-status">{t.status}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}
