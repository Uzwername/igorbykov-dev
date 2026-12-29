import { formatMonthRange, formatYearRange, pickInitials } from '@/utils/text';

describe('pickInitials', () => {
  it('takes the first letters of the first & last words', () => {
    expect(pickInitials('Albert Trullols Baena')).toBe('AB');
    expect(pickInitials('Robert Lascu')).toBe('RL');
  });

  it('keeps non-ASCII letters & upper-cases them', () => {
    expect(pickInitials('şedat başar')).toBe('ŞB');
  });

  it('takes one letter from a single word', () => {
    expect(pickInitials('Anonymous')).toBe('A');
  });

  it('ignores extra whitespace', () => {
    expect(pickInitials('  Sedat   Başar ')).toBe('SB');
  });

  it('returns an empty string for an empty name', () => {
    expect(pickInitials('')).toBe('');
  });
});

describe('formatYearRange', () => {
  it('joins different years with an en dash', () => {
    expect(formatYearRange(2021, 2024)).toBe('2021–2024');
  });

  it('shows a single year once', () => {
    expect(formatYearRange(2023, 2023)).toBe('2023');
  });

  it('starts an ongoing range with "Since"', () => {
    expect(formatYearRange(2025, null)).toBe('Since 2025');
  });
});

describe('formatMonthRange', () => {
  it('joins month/year dates with a spaced en dash', () => {
    expect(formatMonthRange('2023-09', '2025-01')).toBe('09/2023 – 01/2025');
  });

  it('ends an ongoing range with "present"', () => {
    expect(formatMonthRange('2026-09', null)).toBe('09/2026 – present');
  });
});
