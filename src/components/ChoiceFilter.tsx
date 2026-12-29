import { FILTER_LEGEND_CLASS_NAME } from '@/constants/styles';
import { FilterChip } from '@/components/FilterChip';

interface Props {
  name: string;
  legend: string;
  /** `[value, label]` pairs, after "All". */
  options: [value: string, label: string][];
  /** Null is "All". */
  selected: string | null;
  /** Also called with the selected value, which then goes back to "All". */
  onSelect: (value: string | null) => void;
}

/** Pick one of a group, or "All". */
export const ChoiceFilter = ({
  name,
  legend,
  options,
  selected,
  onSelect,
}: Props) => (
  <fieldset>
    <legend className={FILTER_LEGEND_CLASS_NAME}>{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {[[null, 'All'] as const, ...options].map(([value, label]) => (
        <FilterChip
          key={label}
          type="radio"
          name={name}
          label={label}
          checked={selected === value}
          onToggle={() => {
            onSelect(value);
          }}
        />
      ))}
    </div>
  </fieldset>
);
