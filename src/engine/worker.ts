import { optimize, suggest } from './optimize';
import { plan, type PlanInput } from './plan';
import { sellPlan, type SellInput } from './sell';
import type { Inventory, Settings } from './types';

/**
 * `optimize`: top 3 recipes for `settings.kind`. `suggest`: the best recipe for every effect.
 * `plan`: what to cook to fill the loadout in `input`. `sell`: what to cook and sell for the most rupees.
 */
export type Task = 'optimize' | 'suggest' | 'plan' | 'sell';

export interface Job {
  id: number;
  task: Task;
  inv: Inventory;
  settings: Settings;
  input?: PlanInput | SellInput;
}

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, task, inv, settings, input } = e.data;
  try {
    const outcome =
      task === 'suggest'
        ? suggest(inv, settings)
        : task === 'plan'
          ? plan(inv, settings, (input as PlanInput | undefined) ?? { targets: [], armor: [] })
          : task === 'sell'
            ? sellPlan(inv, settings, (input as SellInput | undefined) ?? { keep: [], plan: null })
            : optimize(inv, settings);
    postMessage({ id, outcome });
  } catch (err) {
    postMessage({ id, error: String(err) });
  }
};
