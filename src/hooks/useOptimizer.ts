import { useEffect, useRef, useState } from 'react';
import type { Outcome } from '../engine/optimize';
import type { Inventory, Settings } from '../engine/types';

const spawn = () => new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' });

export type OptimizerState =
  | { status: 'idle' }
  | { status: 'running'; previous?: Outcome }
  | { status: 'done'; outcome: Outcome }
  | { status: 'error'; message: string };

/**
 * Re-runs the optimizer in a Web Worker whenever inventory or settings change.
 * A newer request always wins: a stale in-flight job is cancelled, never shown.
 */
export function useOptimizer(inv: Inventory, settings: Settings, enabled: boolean): OptimizerState {
  const [state, setState] = useState<OptimizerState>({ status: 'idle' });
  const worker = useRef<Worker | null>(null);
  const jobId = useRef(0);
  const busy = useRef(false);

  useEffect(() => () => worker.current?.terminate(), []);

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'idle' });
      return;
    }
    const id = ++jobId.current;
    const timer = setTimeout(() => {
      if (busy.current && worker.current) {
        worker.current.terminate();
        worker.current = null;
      }
      if (!worker.current) worker.current = spawn();
      const w = worker.current;
      busy.current = true;
      setState((s) => ({ status: 'running', previous: s.status === 'done' ? s.outcome : s.status === 'running' ? s.previous : undefined }));
      w.onmessage = (e: MessageEvent<{ id: number; outcome?: Outcome; error?: string }>) => {
        if (e.data.id !== jobId.current) return;
        busy.current = false;
        setState(e.data.outcome ? { status: 'done', outcome: e.data.outcome } : { status: 'error', message: e.data.error ?? 'Unknown error' });
      };
      w.onerror = (e) => {
        busy.current = false;
        setState({ status: 'error', message: e.message || 'Worker failed' });
      };
      w.postMessage({ id, inv, settings });
    }, 120);
    return () => clearTimeout(timer);
  }, [inv, settings, enabled]);

  return state;
}
