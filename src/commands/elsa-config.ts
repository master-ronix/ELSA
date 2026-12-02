import { defineCommand } from '@quixotic_mnemonics/swastik';

export const elsaconfigCommand = defineCommand({
  name: 'elsa-config',
  description: 'elsa-config',
  pages: ['elsa-config'],
  guildOnly: true,
  ephemeral: true,
  permissions: { rbac: 'ADMIN' },
  execute: () => ({ page: 'elsa-config', data: {} }),
});
