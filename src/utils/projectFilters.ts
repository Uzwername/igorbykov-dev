import { matchesAny } from '@/utils/filters';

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

export const matchesProjectFilters = (
  project: FilterableProject,
  {
    type,
    codeLicenseType,
    contributionType,
    components,
    techStack,
  }: ProjectFilters,
) => {
  return (
    (type === null || project.type === type) &&
    (codeLicenseType === null || project.codeLicenseType === codeLicenseType) &&
    (contributionType === null ||
      project.contributionType === contributionType) &&
    matchesAny(project.components, components) &&
    matchesAny(project.techStack, techStack)
  );
};
