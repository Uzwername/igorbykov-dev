// What goes where on the printed CV. Content comes from src/data/cv/structured/cv.json as is;
// this file only decides which parts appear on which of the two A4 pages.
// Roles appear in src/data/cv/structured/cv.json order; pages just take the next n of them.

import type { Layout } from './template';

export default {
  pages: [
    {
      title: true,
      sidebar: ['contact', 'web', 'mainTech', 'contributions', 'upNext'],
      main: ['highlights', { positions: 4 }],
    },
    {
      sidebar: ['personality', 'languages', 'education'],
      main: [{ positions: 5 }],
      footer: true,
    },
  ],
} satisfies Layout;
