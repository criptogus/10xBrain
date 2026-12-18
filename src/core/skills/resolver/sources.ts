/** Thin wrapper over @gskills/core/resolver/sources plus tenxbrain's bundled skills source. */
export * from '@gskills/core/resolver/sources';
export { tenxbrainBundledSource as readBundledSource } from './host.ts';
