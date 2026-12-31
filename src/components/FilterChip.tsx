import { CHIP_CLASS_NAME } from '@/constants/styles';

interface Props {
  /** Radio: pick one of a group. Checkbox: any number ("or" tags). */
  type: 'radio' | 'checkbox';
  name: string;
  label: string;
  checked: boolean;
  /** Also called when a checked radio is clicked again, so it can be unselected. */
  onToggle: () => void;
}

export const FilterChip = ({ type, name, label, checked, onToggle }: Props) => (
  <label
    className={`${CHIP_CLASS_NAME} hover:border-fg-muted has-checked:border-accent has-checked:bg-accent has-checked:text-surface has-focus-visible:outline-accent inline-flex cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2`}
  >
    <input
      type={type}
      name={name}
      checked={checked}
      onChange={onToggle}
      // A checked radio fires no `change`, only `click`.
      onClick={type === 'radio' && checked ? onToggle : undefined}
      className="sr-only"
    />
    {label}
  </label>
);
