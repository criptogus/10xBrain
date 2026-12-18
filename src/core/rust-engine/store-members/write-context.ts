import type { RustEngine } from '../../rust-engine.ts';
import type { StoreBrain } from '../store.ts';
import { readTransactionSettings } from './transactions.ts';
export const readCurrentWriteTrust = async function readCurrentWriteTrust(this: RustEngine, brain: StoreBrain): Promise<{ tier: string | null; origin: string | null }> {
  const [tier, origin] = await readTransactionSettings.call(this, brain, ['tenxbrain.write_trust_tier', 'tenxbrain.write_origin']);
  return { tier: tier ?? null, origin: origin ?? null };
};
