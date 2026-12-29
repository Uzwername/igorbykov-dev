import { useState } from 'react';

type FilterValue = string | null | string[];

/** Keys of `F` whose value is a `V`. */
type KeysOfType<F, V> = {
  [K in keyof F]: F[K] extends V ? K : never;
}[keyof F];

/**
 * A filter panel's state: pick-one categories (null being "All") & "or" tag
 * lists, starting from & cleared back to `none`.
 */
export const useFilters = <F extends Record<keyof F, FilterValue>>(none: F) => {
  const [filters, setFilters] = useState(none);

  // Picking the selected value again goes back to "All" (null).
  const selectCategory = (
    name: KeysOfType<F, string | null>,
    value: string | null,
  ) => {
    setFilters((current) => {
      return { ...current, [name]: current[name] === value ? null : value };
    });
  };

  const toggleTag = (name: KeysOfType<F, string[]>, tag: string) => {
    setFilters((current) => {
      const selected = current[name] as string[];

      return {
        ...current,
        [name]: selected.includes(tag)
          ? selected.filter((value) => value !== tag)
          : [...selected, tag],
      };
    });
  };

  const clearFilters = () => {
    setFilters(none);
  };

  // A category counts once, a tag list once per tag.
  const selectedCount = (Object.keys(filters) as (keyof F)[]).reduce(
    (count, key) => {
      const value = filters[key];

      if (Array.isArray(value)) {
        return count + value.length;
      }

      return value === null ? count : count + 1;
    },
    0,
  );

  return { filters, selectCategory, toggleTag, clearFilters, selectedCount };
};
