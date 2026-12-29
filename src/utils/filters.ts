/** "Or" tags: nothing selected matches everything, otherwise any one is enough. */
export const matchesAny = (values: string[], selected: string[]) => {
  return !selected.length || selected.some((value) => values.includes(value));
};

/** A–Z, ignoring case & accents: the order of every chip list. */
export const compareNames = (a: string, b: string) => {
  return a.localeCompare(b, 'en', { sensitivity: 'base' });
};

/**
 * The tech chips to offer, given every tech most-used first: the selected
 * ones (always, so they can be unselected), then the `limit` most-used
 * others, or every other match while searching. Each group A–Z.
 */
export const pickVisibleTech = (
  techByUsage: string[],
  selected: string[],
  query: string,
  limit: number,
) => {
  const search = query.trim().toLowerCase();
  const others = techByUsage.filter((tech) => !selected.includes(tech));
  const offered = search
    ? others.filter((tech) => tech.toLowerCase().includes(search))
    : others.slice(0, limit);

  return [...[...selected].sort(compareNames), ...offered.sort(compareNames)];
};
