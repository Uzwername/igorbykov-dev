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

/**
 * A year range, en-dashed: "2021–2024", "2023" for a single year,
 * "Since 2025" when ongoing (`endYear` null).
 */
export const formatYearRange = (
  startYear: number,
  endYear: number | null,
): string => {
  if (endYear === startYear) {
    return String(startYear);
  }

  if (!endYear) {
    return `Since ${startYear}`;
  }

  return `${startYear}–${endYear}`;
};

// "2023-09" -> "09/2023"
const formatYearMonth = (yearMonth: string) => {
  return yearMonth.split('-').reverse().join('/');
};

/**
 * A month range as on the CV, en-dashed: "09/2023 – 01/2025",
 * "09/2023 – present" when ongoing (`endDate` null).
 */
export const formatMonthRange = (
  startDate: string,
  endDate: string | null,
): string => {
  const end = endDate ? formatYearMonth(endDate) : 'present';

  return `${formatYearMonth(startDate)} – ${end}`;
};
