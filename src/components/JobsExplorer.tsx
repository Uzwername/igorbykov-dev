import { useState } from 'react';
import { JOB_FILTERS_ID } from '@/constants/html';
import { CONTRACT_TYPE_LABELS, EMPLOYMENT_TYPE_LABELS } from '@/constants/cv';
import { compareNames } from '@/utils/filters';
import { rankTechByUsage } from '@/utils/tech';
import { matchesJobFilters } from '@/utils/jobFilters';
import { useFilters } from '@/hooks/useFilters';
import { TagFilter } from '@/components/TagFilter';
import { TechFilter } from '@/components/TechFilter';
import { FilterPanel } from '@/components/FilterPanel';
import { ChoiceFilter } from '@/components/ChoiceFilter';
import type { ReactNode } from 'react';
import type { FilterableJob, JobFilters } from '@/utils/jobFilters';

type CategoryKey = 'employmentType' | 'contractType';

export type JobFilterData = FilterableJob & {
  /** The position's id, which names its slot. */
  id: string;
};

// Each entry is an Astro-rendered named slot, keyed by its position id, and
// so are the icons, since astro-icon only renders in Astro.
type Props = Partial<Record<string, ReactNode>> & {
  /** In display order. */
  jobs: JobFilterData[];
  /** Above the toolbar & the jobs. */
  heading?: ReactNode;
  /** Below the jobs, in the same column. */
  education?: ReactNode;
  /**
   * Left of the heading, toolbar & jobs, starting level with them (hence in
   * here, laid out by `FilterPanel`), or after everything on small screens.
   */
  aside?: ReactNode;
  filterIcon?: ReactNode;
  closeIcon?: ReactNode;
};

const NO_FILTERS: JobFilters = {
  employmentType: null,
  contractType: null,
  industry: [],
  techStack: [],
};

const CATEGORIES: {
  name: CategoryKey;
  legend: string;
  labels: Record<string, string>;
}[] = [
  { name: 'employmentType', legend: 'Hours', labels: EMPLOYMENT_TYPE_LABELS },
  { name: 'contractType', legend: 'Contract', labels: CONTRACT_TYPE_LABELS },
];

export const JobsExplorer = ({
  jobs,
  heading,
  education,
  aside,
  filterIcon,
  closeIcon,
  ...entries
}: Props) => {
  const { filters, selectCategory, toggleTag, clearFilters, selectedCount } =
    useFilters(NO_FILTERS);
  const [techQuery, setTechQuery] = useState('');

  // Only offer values some job actually has, in label order.
  const categories = CATEGORIES.map(({ name, legend, labels }) => {
    return {
      name,
      legend,
      options: Object.entries(labels).filter(([value]) => {
        return jobs.some((job) => job[name] === value);
      }),
    };
  });
  const industries = [
    ...new Set(jobs.flatMap(({ industry }) => industry)),
  ].sort(compareNames);
  const techByUsage = rankTechByUsage(jobs.map(({ techStack }) => techStack));

  const visible = jobs.filter((job) => matchesJobFilters(job, filters));

  return (
    <FilterPanel
      id={JOB_FILTERS_ID}
      label="Job filters"
      status={`${visible.length} of ${jobs.length} jobs`}
      selectedCount={selectedCount}
      heading={heading}
      aside={aside}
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
            name="industry"
            legend="Industry"
            tags={industries}
            selected={filters.industry}
            onToggle={(industry) => {
              toggleTag('industry', industry);
            }}
          />
        </>
      }
    >
      <div className="mt-4 space-y-12">
        {visible.length ? (
          <ol className="space-y-4">
            {visible.map(({ id }) => {
              const entry = entries[id];

              if (!entry) {
                throw new Error(`No entry slot for job "${id}"`);
              }

              return <li key={id}>{entry}</li>;
            })}
          </ol>
        ) : (
          <p className="text-fg-muted my-[30vh] text-center">
            No job matched these filters
          </p>
        )}
        {education}
      </div>
    </FilterPanel>
  );
};
