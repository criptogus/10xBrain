import { describe, test } from 'bun:test';

// A stripped TENX_* opt-in read straight in describe.skipIf: the preload
// deletes it, so the suite can never run.
describe.skipIf(!process.env.TENX_FIXTURE_COMPILE_SMOKE)('compiled smoke', () => {
  test('runs', () => {});
});
