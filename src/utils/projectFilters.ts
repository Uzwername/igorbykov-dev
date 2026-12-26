export interface FilterableProject {
  type: string;
  codeLicenseType: string;
  contributionType: string;
  components: string[];
  techStack: string[];
}

export interface ProjectFilters {
  /** Null matches every value. */
  type: string | null;
  codeLicenseType: string | null;
  contributionType: string | null;
  /** "Or" tags: empty matches every project, otherwise any one is enough. */
  components: string[];
  /** "Or" tags, like `components`. */
  techStack: string[];
}

const matchesAny = (values: string[], selected: string[]) =>
  !selected.length || selected.some((value) => values.includes(value));

export const matchesProjectFilters = (
  project: FilterableProject,
  {
    type,
    codeLicenseType,
    contributionType,
    components,
    techStack,
  }: ProjectFilters,
) =>
  (type === null || project.type === type) &&
  (codeLicenseType === null || project.codeLicenseType === codeLicenseType) &&
  (contributionType === null ||
    project.contributionType === contributionType) &&
  matchesAny(project.components, components) &&
  matchesAny(project.techStack, techStack);

const compareNames = (a: string, b: string) =>
  a.localeCompare(b, 'en', { sensitivity: 'base' });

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

/** Every tech, most-used first, ties in the order they first appear. */
export const rankTechByUsage = (
  projects: Pick<FilterableProject, 'techStack'>[],
) => {
  const counts = new Map<string, number>();

  projects.forEach(({ techStack }) => {
    techStack.forEach((tech) => {
      counts.set(tech, (counts.get(tech) ?? 0) + 1);
    });
  });

  // Map keeps insertion order and `sort` is stable, so ties keep it.
  return [...counts].sort(([, a], [, b]) => b - a).map(([tech]) => tech);
};
