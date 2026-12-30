import { formatDate, formatDateRange, pickInitials } from '@/utils/text';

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

describe('formatDate', () => {
  it('turns "YYYY-MM" into "MM/YYYY"', () => {
    expect(formatDate('2023-09')).toBe('09/2023');
  });

  it('keeps a year as is', () => {
    expect(formatDate('2023')).toBe('2023');
  });
});

describe('formatDateRange', () => {
  it('joins different dates with a spaced en dash', () => {
    expect(formatDateRange({ start: '2023-09', end: '2025-01' })).toBe(
      '09/2023 – 01/2025',
    );
    expect(formatDateRange({ start: '2021', end: '2024' })).toBe('2021 – 2024');
  });

  it('ends an ongoing range with "present"', () => {
    expect(formatDateRange({ start: '2026-09', end: null })).toBe(
      '09/2026 – present',
    );
  });

  it('shows a range within one year or month once', () => {
    expect(formatDateRange({ start: '2023', end: '2023' })).toBe('2023');
    expect(formatDateRange({ start: '2023-09', end: '2023-09' })).toBe(
      '09/2023',
    );
  });

  describe('compact', () => {
    it('joins different dates with an unspaced en dash', () => {
      expect(
        formatDateRange({ start: '2021', end: '2024', compact: true }),
      ).toBe('2021–2024');
    });

    it('starts an ongoing range with "Since"', () => {
      expect(formatDateRange({ start: '2025', end: null, compact: true })).toBe(
        'Since 2025',
      );
    });

    it('still shows a range within one year once', () => {
      expect(
        formatDateRange({ start: '2023', end: '2023', compact: true }),
      ).toBe('2023');
    });
  });
});
