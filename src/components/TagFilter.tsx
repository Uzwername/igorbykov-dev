import { FILTER_LEGEND_CLASS_NAME } from '@/constants/styles';
import { FilterChip } from '@/components/FilterChip';
import type { ReactNode } from 'react';

interface Props {
  name: string;
  /** Without the "(any of)", which is added. */
  legend: string;
  /** In display order. */
  tags: string[];
  selected: string[];
  /** Shown instead of the chips when there are none. */
  emptyText?: string;
  /** Above the chips, e.g. a search box. */
  children?: ReactNode;
  onToggle: (tag: string) => void;
}

/** "Or" tags: tick any number. */
export const TagFilter = ({
  name,
  legend,
  tags,
  selected,
  emptyText,
  children,
  onToggle,
}: Props) => (
  <fieldset>
    <legend className={FILTER_LEGEND_CLASS_NAME}>{legend} (any of)</legend>
    {children}
    <div className="flex flex-wrap gap-2">
      {tags.length ? (
        tags.map((tag) => (
          <FilterChip
            key={tag}
            type="checkbox"
            name={name}
            label={tag}
            checked={selected.includes(tag)}
            onToggle={() => {
              onToggle(tag);
            }}
          />
        ))
      ) : (
        <p className="text-fg-muted text-sm">{emptyText}</p>
      )}
    </div>
  </fieldset>
);
