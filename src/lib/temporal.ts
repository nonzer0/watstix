/**
 * Installs the Temporal polyfill on globalThis when the browser lacks a
 * native Temporal. The polyfill is a separate chunk, so browsers with
 * native support never download it. Call before rendering.
 */
export async function ensureTemporal(): Promise<void> {
  if (!('Temporal' in globalThis)) {
    await import('temporal-polyfill/global');
  }
}
