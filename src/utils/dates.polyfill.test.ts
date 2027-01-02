/*
 * Runs the date tests against the polyfill implementation instead of the
 * native Temporal that Node provides, because browsers without native
 * Temporal run the polyfill (src/lib/temporal.ts).
 */
import { Temporal as PolyfillTemporal } from 'temporal-polyfill/implementation';
import { expect, it, vi } from 'vitest';

vi.stubGlobal('Temporal', PolyfillTemporal);

await import('./dates.test');
await import('./format.test');

it('runs against the polyfill, not native Temporal', async () => {
  const { temporal } = await import('./dates');
  expect(temporal()).toBe(PolyfillTemporal);
});
