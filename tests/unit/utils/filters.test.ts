import { matchesAny, compareNames, pickVisibleTech } from '@/utils/filters';

describe('matchesAny', () => {
  it('matches anything when nothing is selected', () => {
    expect(matchesAny([], [])).toBe(true);
    expect(matchesAny(['React'], [])).toBe(true);
  });

  it('matches when any one of the selected is present', () => {
    expect(matchesAny(['React', 'PHP'], ['Go', 'PHP'])).toBe(true);
  });

  it('rejects when none of the selected is present', () => {
    expect(matchesAny(['React'], ['Go', 'PHP'])).toBe(false);
    expect(matchesAny([], ['Go'])).toBe(false);
  });
});

describe('compareNames', () => {
  it('sorts A–Z ignoring case', () => {
    expect(['TypeScript', 'jQuery', 'AWS'].sort(compareNames)).toEqual([
      'AWS',
      'jQuery',
      'TypeScript',
    ]);
  });
});

describe('pickVisibleTech', () => {
  const TECH_BY_USAGE = ['React', 'TypeScript', 'PHP', 'jQuery', 'AWS'];

  it('offers the most-used A–Z when nothing is selected', () => {
    expect(pickVisibleTech(TECH_BY_USAGE, [], '', 3)).toEqual([
      'PHP',
      'React',
      'TypeScript',
    ]);
  });

  it('puts the selected first A–Z, on top of the limit', () => {
    expect(pickVisibleTech(TECH_BY_USAGE, ['React', 'AWS'], '', 3)).toEqual([
      'AWS',
      'React',
      'jQuery',
      'PHP',
      'TypeScript',
    ]);
  });

  it('offers every case-insensitive match while searching, past the limit', () => {
    expect(pickVisibleTech(TECH_BY_USAGE, [], ' p ', 1)).toEqual([
      'PHP',
      'TypeScript',
    ]);
  });

  it('keeps the selected even when they do not match the search', () => {
    expect(pickVisibleTech(TECH_BY_USAGE, ['AWS'], 'react', 3)).toEqual([
      'AWS',
      'React',
    ]);
  });
});
