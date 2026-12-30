export interface DateRange {
  /** "YYYY" or "YYYY-MM": already a valid `datetime`. */
  start: string;
  /** Null means ongoing. Same as `start` within a single year or month. */
  end: string | null;
  /** As short as it gets: "2021–2024", "Since 2025". */
  compact?: boolean;
}
