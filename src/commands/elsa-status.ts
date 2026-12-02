import { defineCommand } from '@quixotic_mnemonics/swastik';

export const elsastatusCommand = defineCommand({
  name: 'elsa-status',
  description: 'elsa-status',
  pages: ['elsa-status'],
  guildOnly: true,
  ephemeral: true,
  permissions: { rbac: 'MOD' },
  execute: () => ({ page: 'elsa-status', data: {} }),
});
