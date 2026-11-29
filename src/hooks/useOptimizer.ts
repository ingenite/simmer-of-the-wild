import { useEffect, useRef, useState } from 'react';
import type { Outcome, SuggestOutcome } from '../engine/optimize';
import type { PlanInput, PlanOutcome } from '../engine/plan';
import type { SellInput, SellOutcome } from '../engine/sell';
import type { Inventory, Settings } from '../engine/types';
import type { Task } from '../engine/worker';

const spawn = () => new Worker(new URL('../engine/worker.ts', import.meta.url), { type: 'module' });

interface Outcomes {
  optimize: Outcome;
  suggest: SuggestOutcome;
  plan: PlanOutcome;
  sell: SellOutcome;
}

interface Inputs {
  optimize: undefined;
  suggest: undefined;
  plan: PlanInput;
  sell: SellInput;
}

export type OptimizerState<O = Outcome> =
  | { status: 'idle' }
  | { status: 'running'; previous?: O }
  | { status: 'done'; outcome: O }
  | { status: 'error'; message: string };

/**
 * Re-runs the optimizer in a Web Worker whenever inventory or settings change.
 * A newer request always wins: a stale in-flight job is cancelled, never shown.
 */
export function useOptimizer<T extends Task>(
  task: T,
  inv: Inventory,
  settings: Settings,
  enabled: boolean,
  input?: Inputs[T],
): OptimizerState<Outcomes[T]> {
  const [state, setState] = useState<OptimizerState<Outcomes[T]>>({ status: 'idle' });
  const worker = useRef<Worker | null>(null);
  const jobId = useRef(0);
  const busy = useRef(false);

  // Going idle when disabled is adjusted during render, not in the effect, to skip an extra render pass.
  const [wasEnabled, setWasEnabled] = useState(enabled);
  if (enabled !== wasEnabled) {
    setWasEnabled(enabled);
    if (!enabled) setState({ status: 'idle' });
  }

  useEffect(() => () => worker.current?.terminate(), []);

  useEffect(() => {
    if (!enabled) return;
    const id = ++jobId.current;
    const timer = setTimeout(() => {
      if (busy.current && worker.current) {
        worker.current.terminate();
        worker.current = null;
      }
      if (!worker.current) worker.current = spawn();
      const w = worker.current;
      busy.current = true;
      setState((s) => ({
        status: 'running',
        previous: s.status === 'done' ? s.outcome : s.status === 'running' ? s.previous : undefined,
      }));
      w.onmessage = (e: MessageEvent<{ id: number; outcome?: Outcomes[T]; error?: string }>) => {
        if (e.data.id !== jobId.current) return;
        busy.current = false;
        setState(
          e.data.outcome
            ? { status: 'done', outcome: e.data.outcome }
            : { status: 'error', message: e.data.error ?? 'Unknown error' },
        );
      };
      w.onerror = (e) => {
        busy.current = false;
        setState({ status: 'error', message: e.message || 'Worker failed' });
      };
      w.postMessage({ id, task, inv, settings, input });
    }, 120);
    return () => clearTimeout(timer);
  }, [task, inv, settings, enabled, input]);

  return state;
}
