import { defineCommand } from '@quixotic_mnemonics/swastik';

export const elsaRestoreCommand = defineCommand({
  name: 'elsa-restore',
  description: 'elsa-restore',
  pages: ['elsa-restore'],
  guildOnly: true,
  ephemeral: true,
  permissions: { rbac: 'MOD' },
  execute: () => ({ page: 'elsa-restore', data: {} }),
});
