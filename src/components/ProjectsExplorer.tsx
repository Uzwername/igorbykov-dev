import { useState, useRef, useEffect } from 'react';
import { PROJECT_FILTERS_ID } from '@/constants/html';
import {
  PROJECT_TYPE_LABELS,
  CODE_LICENSE_TYPE_LABELS,
  CONTRIBUTION_TYPE_LABELS,
} from '@/constants/projects';
import {
  CHIP_CLASS_NAME,
  TEXT_LINK_CLASS_NAME,
  PROJECT_GRID_CLASS_NAME,
  ICON_BUTTON_CLASS_NAME,
} from '@/constants/styles';
import { rankTechByUsage } from '@/utils/tech';
import { pickVisibleTech, matchesProjectFilters } from '@/utils/projectFilters';
import { FilterChip } from '@/components/FilterChip';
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

// Unselected tech offered while not searching.
const TOP_TECH_COUNT = 10;

const LEGEND_CLASS_NAME = 'text-fg-muted mb-1.5 font-mono text-xs';

export const ProjectsExplorer = ({
  projects,
  filterIcon,
  closeIcon,
  ...cards
}: Props) => {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [techQuery, setTechQuery] = useState('');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Like the mobile nav, focus moves into the panel once it's open, so the
  // filters are the next thing to tab through. That's why `visibility` only
  // transitions on close: a still-hidden panel can't take focus.
  useEffect(() => {
    if (isPanelOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isPanelOpen]);

  // Only offer values some project actually has, in label order.
  const categories = CATEGORIES.map(({ name, legend, labels }) => ({
    name,
    legend,
    options: Object.entries(labels).filter(([value]) =>
      projects.some((project) => project[name] === value),
    ),
  }));
  // In the order they first appear.
  const components = [
    ...new Set(projects.flatMap(({ components }) => components)),
  ];
  const tech = pickVisibleTech(
    rankTechByUsage(projects.map(({ techStack }) => techStack)),
    filters.techStack,
    techQuery,
    TOP_TECH_COUNT,
  );

  const visible = projects.filter((project) =>
    matchesProjectFilters(project, filters),
  );
  const selectedCount =
    [filters.type, filters.codeLicenseType, filters.contributionType].filter(
      (value) => value !== null,
    ).length +
    filters.components.length +
    filters.techStack.length;

  // Picking the selected value again goes back to "All" (null).
  const selectCategory = (name: CategoryKey, value: string | null) => {
    setFilters((current) => ({
      ...current,
      [name]: current[name] === value ? null : value,
    }));
  };

  const toggleTag = (name: TagKey, tag: string) => {
    setFilters((current) => ({
      ...current,
      [name]: current[name].includes(tag)
        ? current[name].filter((selected) => selected !== tag)
        : [...current[name], tag],
    }));
  };

  const closePanel = () => {
    setIsPanelOpen(false);
    // Like the mobile nav, focus goes back to the trigger.
    openButtonRef.current?.focus();
  };

  return (
    <div className="mt-8">
      <div
        aria-hidden="true"
        onClick={closePanel}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ${isPanelOpen ? '' : 'pointer-events-none opacity-0'}`}
      />
      <aside
        id={PROJECT_FILTERS_ID}
        aria-label="Project filters"
        className={`border-border bg-canvas xs:w-80 xs:border-r fixed inset-y-0 left-0 z-50 flex w-full flex-col duration-200 ${isPanelOpen ? 'transition-[translate]' : 'invisible -translate-x-full transition-[translate,visibility]'}`}
      >
        <div className="border-border flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Filters</p>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close filters"
            onClick={closePanel}
            className={ICON_BUTTON_CLASS_NAME}
          >
            {closeIcon}
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {categories.map(({ name, legend, options }) => (
            <fieldset key={name}>
              <legend className={LEGEND_CLASS_NAME}>{legend}</legend>
              <div className="flex flex-wrap gap-2">
                {[[null, 'All'] as const, ...options].map(([value, label]) => (
                  <FilterChip
                    key={label}
                    type="radio"
                    name={name}
                    label={label}
                    checked={filters[name] === value}
                    onToggle={() => {
                      selectCategory(name, value);
                    }}
                  />
                ))}
              </div>
            </fieldset>
          ))}
          <fieldset>
            <legend className={LEGEND_CLASS_NAME}>Tech (any of)</legend>
            <input
              type="search"
              value={techQuery}
              onChange={({ target }) => {
                setTechQuery(target.value);
              }}
              placeholder="Search tech"
              aria-label="Search tech"
              className="border-border bg-canvas placeholder:text-fg-muted focus-visible:outline-accent mb-2 w-full rounded-md border px-2.5 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            />
            <div className="flex flex-wrap gap-2">
              {tech.length ? (
                tech.map((name) => (
                  <FilterChip
                    key={name}
                    type="checkbox"
                    name="techStack"
                    label={name}
                    checked={filters.techStack.includes(name)}
                    onToggle={() => {
                      toggleTag('techStack', name);
                    }}
                  />
                ))
              ) : (
                <p className="text-fg-muted text-sm">No tech matched</p>
              )}
            </div>
          </fieldset>
          <fieldset>
            <legend className={LEGEND_CLASS_NAME}>Components (any of)</legend>
            <div className="flex flex-wrap gap-2">
              {components.map((component) => (
                <FilterChip
                  key={component}
                  type="checkbox"
                  name="components"
                  label={component}
                  checked={filters.components.includes(component)}
                  onToggle={() => {
                    toggleTag('components', component);
                  }}
                />
              ))}
            </div>
          </fieldset>
        </div>
      </aside>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <button
          ref={openButtonRef}
          type="button"
          aria-expanded={isPanelOpen}
          aria-controls={PROJECT_FILTERS_ID}
          onClick={() => {
            setIsPanelOpen(true);
          }}
          className={`${CHIP_CLASS_NAME} hover:border-fg-muted inline-flex cursor-pointer items-center gap-1.5 transition-colors`}
        >
          {filterIcon}
          Filters{Boolean(selectedCount) && ` (${selectedCount})`}
        </button>
        <p aria-live="polite" className="text-fg-muted font-mono">
          {visible.length} of {projects.length} projects
        </p>
        {Boolean(selectedCount) && (
          <button
            type="button"
            onClick={() => {
              setFilters(NO_FILTERS);
              setTechQuery('');
            }}
            className={`${TEXT_LINK_CLASS_NAME} cursor-pointer`}
          >
            Clear filters
          </button>
        )}
      </div>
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
    </div>
  );
};
