interface RankTechOptions {
  /** Fewest lists a tech must appear in to make the ranking. */
  minUses?: number;
}

/**
 * Every tech across the given lists (one per role, project…), most-used
 * first, ties in the order they first appear.
 */
export const rankTechByUsage = (
  techStacks: string[][],
  { minUses = 1 }: RankTechOptions = {},
) => {
  const uses = new Map<string, number>();

  techStacks.forEach((techStack) => {
    techStack.forEach((tech) => {
      uses.set(tech, (uses.get(tech) ?? 0) + 1);
    });
  });

  // Map keeps insertion order and `sort` is stable, so ties keep it.
  return Array.from(uses)
    .filter(([, count]) => count >= minUses)
    .sort(([, a], [, b]) => b - a)
    .map(([tech]) => tech);
};
