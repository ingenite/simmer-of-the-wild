import { useEffect, useState } from 'react';

// Kept from the app's former name (Hyrule Kitchen): changing it would orphan saved inventories.
const PREFIX = 'hyrule-kitchen:';

/** Turns data saved in an older shape into the current one, or returns undefined. */
type Migrate<T> = (v: unknown) => T | undefined;

function read<T>(key: string, fallback: T, validate?: (v: unknown) => v is T, migrate?: Migrate<T>): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      const migrated = migrate?.(parsed);
      return migrated !== undefined && validate(migrated) ? migrated : fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** useState that survives reloads (per-browser, local only). */
export function usePersistentState<T>(
  key: string,
  fallback: T,
  validate?: (v: unknown) => v is T,
  migrate?: Migrate<T>,
) {
  const [value, setValue] = useState<T>(() => read(key, fallback, validate, migrate));
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
