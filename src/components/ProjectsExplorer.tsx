import { useState } from 'react';
import { PROJECT_FILTERS_ID } from '@/constants/html';
import { PROJECT_GRID_CLASS_NAME } from '@/constants/styles';
import {
  PROJECT_TYPE_LABELS,
  CODE_LICENSE_TYPE_LABELS,
  CONTRIBUTION_TYPE_LABELS,
} from '@/constants/projects';
import { rankTechByUsage } from '@/utils/tech';
import { matchesProjectFilters } from '@/utils/projectFilters';
import { useFilters } from '@/hooks/useFilters';
import { TagFilter } from '@/components/TagFilter';
import { TechFilter } from '@/components/TechFilter';
import { FilterPanel } from '@/components/FilterPanel';
import { ChoiceFilter } from '@/components/ChoiceFilter';
import type { ReactNode } from 'react';
import type { Project, ProjectId } from '@/types/projects';
import type { ProjectFilters } from '@/utils/projectFilters';

type CategoryKey = 'type' | 'codeLicenseType' | 'contributionType';
type TagKey = 'components' | 'techStack';

export type ProjectFilterData = Pick<Project, CategoryKey | TagKey> & {
  id: ProjectId;
};

// Each card is an Astro-rendered named slot, keyed by its project id, and so
// are the icons, since astro-icon only renders in Astro.
type Props = Partial<Record<ProjectId, ReactNode>> & {
  /** In display order. */
  projects: ProjectFilterData[];
  filterIcon?: ReactNode;
  closeIcon?: ReactNode;
};

const NO_FILTERS: ProjectFilters = {
  type: null,
  codeLicenseType: null,
  contributionType: null,
  components: [],
  techStack: [],
};

const CATEGORIES: {
  name: CategoryKey;
  legend: string;
  labels: Record<string, string>;
}[] = [
  { name: 'type', legend: 'Type', labels: PROJECT_TYPE_LABELS },
  {
    name: 'contributionType',
    legend: 'Role',
    labels: CONTRIBUTION_TYPE_LABELS,
  },
  { name: 'codeLicenseType', legend: 'Code', labels: CODE_LICENSE_TYPE_LABELS },
];

export const ProjectsExplorer = ({
  projects,
  filterIcon,
  closeIcon,
  ...cards
}: Props) => {
  const { filters, selectCategory, toggleTag, clearFilters, selectedCount } =
    useFilters(NO_FILTERS);
  const [techQuery, setTechQuery] = useState('');

  // Only offer values some project actually has, in label order.
  const categories = CATEGORIES.map(({ name, legend, labels }) => {
    return {
      name,
      legend,
      options: Object.entries(labels).filter(([value]) => {
        return projects.some((project) => project[name] === value);
      }),
    };
  });
  // In the order they first appear.
  const components = [
    ...new Set(projects.flatMap(({ components }) => components)),
  ];
  const techByUsage = rankTechByUsage(
    projects.map(({ techStack }) => techStack),
  );

  const visible = projects.filter((project) =>
    matchesProjectFilters(project, filters),
  );

  return (
    <FilterPanel
      id={PROJECT_FILTERS_ID}
      label="Project filters"
      status={`${visible.length} of ${projects.length} projects`}
      selectedCount={selectedCount}
      className="mt-8"
      filterIcon={filterIcon}
      closeIcon={closeIcon}
      onClear={() => {
        clearFilters();
        setTechQuery('');
      }}
      filters={
        <>
          {categories.map(({ name, legend, options }) => (
            <ChoiceFilter
              key={name}
              name={name}
              legend={legend}
              options={options}
              selected={filters[name]}
              onSelect={(value) => {
                selectCategory(name, value);
              }}
            />
          ))}
          <TechFilter
            query={techQuery}
            selected={filters.techStack}
            techByUsage={techByUsage}
            onToggle={(tech) => {
              toggleTag('techStack', tech);
            }}
            onQueryChange={setTechQuery}
          />
          <TagFilter
            name="components"
            legend="Components"
            tags={components}
            selected={filters.components}
            onToggle={(component) => {
              toggleTag('components', component);
            }}
          />
        </>
      }
    >
      {visible.length ? (
        <ul className={`mt-4 ${PROJECT_GRID_CLASS_NAME}`}>
          {visible.map(({ id }) => {
            const card = cards[id];

            if (!card) {
              throw new Error(`No card slot for project "${id}"`);
            }

            return <li key={id}>{card}</li>;
          })}
        </ul>
      ) : (
        <p className="text-fg-muted my-[30vh] text-center">
          No project matched these filters
        </p>
      )}
    </FilterPanel>
  );
};
