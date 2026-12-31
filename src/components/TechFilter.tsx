import { pickVisibleTech } from '@/utils/filters';
import { TagFilter } from '@/components/TagFilter';

interface Props {
  /** Owned by the caller, so clearing the filters can empty it too. */
  query: string;
  selected: string[];
  /** Every tech on offer, most-used first. */
  techByUsage: string[];
  onToggle: (tech: string) => void;
  onQueryChange: (query: string) => void;
}

// Unselected tech offered while not searching.
const TOP_TECH_COUNT = 10;

/** Tech tags: the selected & the most-used, or a search across all of them. */
export const TechFilter = ({
  query,
  selected,
  techByUsage,
  onToggle,
  onQueryChange,
}: Props) => (
  <TagFilter
    name="techStack"
    legend="Tech"
    tags={pickVisibleTech(techByUsage, selected, query, TOP_TECH_COUNT)}
    selected={selected}
    onToggle={onToggle}
    emptyText="No tech matched"
  >
    <input
      type="search"
      value={query}
      onChange={({ target }) => {
        onQueryChange(target.value);
      }}
      placeholder="Search tech"
      aria-label="Search tech"
      className="border-border bg-surface placeholder:text-fg-muted focus-visible:outline-accent mb-2 w-full rounded-md border px-2.5 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
    />
  </TagFilter>
);
