import { optimize, suggest } from './optimize';
import { plan, type PlanInput } from './plan';
import type { Inventory, Settings } from './types';

/**
 * `optimize`: top 3 recipes for `settings.kind`. `suggest`: the best recipe for every effect.
 * `plan`: what to cook to fill the loadout in `input`.
 */
export type Task = 'optimize' | 'suggest' | 'plan';

export interface Job {
  id: number;
  task: Task;
  inv: Inventory;
  settings: Settings;
  input?: PlanInput;
}

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, task, inv, settings, input } = e.data;
  try {
    const outcome =
      task === 'suggest' ? suggest(inv, settings) : task === 'plan' ? plan(inv, settings, input ?? { targets: [], armor: [] }) : optimize(inv, settings);
    postMessage({ id, outcome });
  } catch (err) {
    postMessage({ id, error: String(err) });
  }
};
