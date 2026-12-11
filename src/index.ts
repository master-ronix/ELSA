import { defineModule } from '@quixotic_mnemonics/swastik';
import type {
  CommandDeclaration,
  ModuleManifest,
  ModulePage,
  SwastikModule,
} from '@quixotic_mnemonics/swastik';
import { elsaStatusCommand } from './commands/elsa-status.js';
import { elsaConfigCommand } from './commands/elsa-config.js';
import { elsaRestoreCommand } from './commands/elsa-restore.js';
import { elsaStatusPage } from './pages/elsa-status.page.js';
import { elsaConfigPage } from './pages/elsa-config.page.js';
import { elsaRestorePage } from './pages/elsa-restore.page.js';
import manifestJson from './manifest.generated.js';

export interface ElsaModule extends SwastikModule {
  readonly commands: readonly CommandDeclaration[];
  readonly pages: readonly ModulePage[];
}

/**
 * ELSA — sticky roles as a marketplace module.
 *
 * No billing: enablement in a guild is the whole entitlement, so there is no per-user subscription to check
 * and no price table to drift. The conflict strategies are implemented, not advertised.
 */

/**
 * The host reads these NAMED exports off the module namespace and has no `default` fallback —
 * `swastik-loader.ts` copies each one by name. A bundle exporting only `default` loads as a manifest
 * with nothing attached: the install announces the commands and every invocation is UNKNOWN_COMMAND.
 */
export const commands = [elsaStatusCommand, elsaConfigCommand, elsaRestoreCommand];
export const pages = [elsaStatusPage, elsaConfigPage, elsaRestorePage];
export const manifest = manifestJson as unknown as ModuleManifest;
const elsaModule: ElsaModule = {
  manifest: manifestJson as unknown as ModuleManifest,
  commands,
  pages,
};

export default defineModule(elsaModule);
