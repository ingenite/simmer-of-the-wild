import { optimize } from './optimize';
import type { Inventory, Settings } from './types';

export interface Job {
  id: number;
  inv: Inventory;
  settings: Settings;
}

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, inv, settings } = e.data;
  try {
    postMessage({ id, outcome: optimize(inv, settings) });
  } catch (err) {
    postMessage({ id, error: String(err) });
  }
};
