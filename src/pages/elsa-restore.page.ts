import { definePage } from '@quixotic_mnemonics/swastik';

/** The `/elsa-restore` surface. Command data is drawn by the renderer; this page is the fallback surface. */
export const elsaRestorePage = definePage({
  id: 'elsa-restore',
  render: async () => ({
    title: 'ELSA — restore',
    lines: [
      'Sticky roles stores a member\u2019s roles when they leave and restores them when they rejoin.',
      'The conflict strategy decides what happens to roles gained in the meantime.',
    ],
  }),
});
