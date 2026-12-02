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
import manifestJson from '../manifest.json' with { type: 'json' };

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
const elsaModule: ElsaModule = {
  manifest: manifestJson as unknown as ModuleManifest,
  commands: [elsaStatusCommand, elsaConfigCommand, elsaRestoreCommand],
  pages: [elsaStatusPage, elsaConfigPage, elsaRestorePage],
};

export default defineModule(elsaModule);
