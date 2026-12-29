import { matchesAny } from '@/utils/filters';

export interface FilterableJob {
  employmentType: string;
  contractType: string;
  /** The company's, since a role has none of its own. */
  industry: string[];
  techStack: string[];
}

export interface JobFilters {
  /** Null matches every value. */
  employmentType: string | null;
  contractType: string | null;
  /** "Or" tags: empty matches every job, otherwise any one is enough. */
  industry: string[];
  /** "Or" tags, like `industry`. */
  techStack: string[];
}

export const matchesJobFilters = (
  job: FilterableJob,
  { employmentType, contractType, industry, techStack }: JobFilters,
) => {
  return (
    (employmentType === null || job.employmentType === employmentType) &&
    (contractType === null || job.contractType === contractType) &&
    matchesAny(job.industry, industry) &&
    matchesAny(job.techStack, techStack)
  );
};
