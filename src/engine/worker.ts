import { optimize, suggest } from './optimize';
import type { Inventory, Settings } from './types';

/** `optimize`: top 3 recipes for `settings.kind`. `suggest`: the best recipe for every effect. */
export type Task = 'optimize' | 'suggest';

export interface Job {
  id: number;
  task: Task;
  inv: Inventory;
  settings: Settings;
}

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, task, inv, settings } = e.data;
  try {
    postMessage({ id, outcome: task === 'suggest' ? suggest(inv, settings) : optimize(inv, settings) });
  } catch (err) {
    postMessage({ id, error: String(err) });
  }
};
