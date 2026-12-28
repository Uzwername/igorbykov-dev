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
