/** Thin wrapper over @gskills/core/resolver/paths with tenxbrain's TENX_HOME default. */
export {
  CATALOG_NAME_RE,
  CLAUDE_PLUGINS_CATALOG,
  assertCatalogName,
  catalogDir,
  catalogFile,
  logsDir,
  sessionsDir,
  skillIndexRoot,
  validCatalogName,
} from '@gskills/core/resolver/paths';
export { resolvetenxbrainHome as resolverHome } from './host.ts';
