import type { DateRange } from '@/types/dates';

/**
 * Initials of a name, upper-cased: "Albert Trullols Baena" -> "AB". Only the
 * first & last words count, so they fit an avatar circle.
 */
export const pickInitials = (name: string): string => {
  const words = name.split(' ').filter(Boolean);
  const first = words.at(0)?.at(0) ?? '';
  const last = words.at(-1)?.at(0) ?? '';
  const initials = words.length > 1 ? first + last : first;

  return initials.toLocaleUpperCase();
};

/** A year or a cv.json month: "2023" -> "2023", "2023-09" -> "09/2023". */
export const formatDate = (date: string): string => {
  return date.split('-').reverse().join('/');
};

/**
 * Plain-text `DateRange.astro`, for the CV PDF: "09/2023 – 01/2025",
 * "09/2026 – present" when ongoing, "2023" when it starts & ends there.
 * Compact: "2021–2024", "Since 2025".
 */
export const formatDateRange = ({ start, end, compact }: DateRange): string => {
  if (end === start) {
    return formatDate(start);
  }

  if (end === null) {
    return compact
      ? `Since ${formatDate(start)}`
      : `${formatDate(start)} – present`;
  }

  const separator = compact ? '–' : ' – ';

  return formatDate(start) + separator + formatDate(end);
};
