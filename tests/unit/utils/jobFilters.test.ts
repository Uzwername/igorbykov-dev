import { matchesJobFilters } from '@/utils/jobFilters';
import type { FilterableJob, JobFilters } from '@/utils/jobFilters';

const JOB: FilterableJob = {
  employmentType: 'full-time',
  contractType: 'employee',
  industry: ['Healthcare', 'SaaS'],
  techStack: ['TypeScript', 'React'],
};

const NO_FILTERS: JobFilters = {
  employmentType: null,
  contractType: null,
  industry: [],
  techStack: [],
};

describe('matchesJobFilters', () => {
  it('matches everything when no filter is set', () => {
    expect(matchesJobFilters(JOB, NO_FILTERS)).toBe(true);
  });

  it('matches a job whose categories equal the filters', () => {
    expect(
      matchesJobFilters(JOB, {
        ...NO_FILTERS,
        employmentType: 'full-time',
        contractType: 'employee',
      }),
    ).toBe(true);
  });

  it.each([
    ['employmentType', { employmentType: 'part-time' }],
    ['contractType', { contractType: 'contractor' }],
  ])('rejects a job with a different %s', (_, filter) => {
    expect(matchesJobFilters(JOB, { ...NO_FILTERS, ...filter })).toBe(false);
  });

  it('matches when any one of the industries is present', () => {
    expect(
      matchesJobFilters(JOB, { ...NO_FILTERS, industry: ['Fashion', 'SaaS'] }),
    ).toBe(true);
  });

  it('rejects when none of the industries is present', () => {
    expect(
      matchesJobFilters(JOB, { ...NO_FILTERS, industry: ['Fashion'] }),
    ).toBe(false);
  });

  it('matches when any one of the selected tech is used', () => {
    expect(
      matchesJobFilters(JOB, { ...NO_FILTERS, techStack: ['PHP', 'React'] }),
    ).toBe(true);
  });

  it('requires every set filter to match at once', () => {
    expect(
      matchesJobFilters(JOB, {
        ...NO_FILTERS,
        contractType: 'employee',
        techStack: ['PHP'],
      }),
    ).toBe(false);
  });
});
