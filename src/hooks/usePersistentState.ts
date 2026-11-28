import { useEffect, useState } from 'react';

const PREFIX = 'hyrule-kitchen:';

function read<T>(key: string, fallback: T, validate?: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** useState that survives reloads (per-browser, local only). */
export function usePersistentState<T>(key: string, fallback: T, validate?: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(() => read(key, fallback, validate));
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
