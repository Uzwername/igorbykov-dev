import { formatYearRange, pickInitials } from '@/utils/text';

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
