import type projectsData from '@/data/projects/structured/projects.json';

export type ProjectId = keyof (typeof projectsData)['projects'];

export type ProjectType = 'system' | 'product' | 'subproduct' | 'package';

export type CodeLicenseType = 'closed' | 'open';

export type ContributionType = 'solo' | 'lead' | 'core' | 'contributor';

export interface Project {
  title: string;
  /** One sentence, no trailing full stop. */
  description: string;
  /** Null for a box that links nowhere. */
  url: string | null;
  /** File name in `src/assets/projects/`. */
  image: string;
  startYear: number;
  /** Null means ongoing. Same as `startYear` for a project within one year. */
  endYear: number | null;
  type: ProjectType;
  codeLicenseType: CodeLicenseType;
  contributionType: ContributionType;
  /** Filters on `/projects/`, matched as "or" tags. */
  components: string[];
  techStack: string[];
}

export interface ProjectsData {
  projects: Record<ProjectId, Project>;
}
