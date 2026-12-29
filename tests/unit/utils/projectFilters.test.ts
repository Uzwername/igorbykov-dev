import { matchesProjectFilters } from '@/utils/projectFilters';
import type { FilterableProject, ProjectFilters } from '@/utils/projectFilters';

const PROJECT: FilterableProject = {
  type: 'system',
  codeLicenseType: 'closed',
  contributionType: 'lead',
  components: ['Web app', 'Integrations'],
  techStack: ['TypeScript', 'React'],
};

const NO_FILTERS: ProjectFilters = {
  type: null,
  codeLicenseType: null,
  contributionType: null,
  components: [],
  techStack: [],
};

describe('matchesProjectFilters', () => {
  it('matches everything when no filter is set', () => {
    expect(matchesProjectFilters(PROJECT, NO_FILTERS)).toBe(true);
  });

  it('matches a project whose categories equal the filters', () => {
    expect(
      matchesProjectFilters(PROJECT, {
        ...NO_FILTERS,
        type: 'system',
        codeLicenseType: 'closed',
        contributionType: 'lead',
      }),
    ).toBe(true);
  });

  it.each([
    ['type', { type: 'package' }],
    ['codeLicenseType', { codeLicenseType: 'open' }],
    ['contributionType', { contributionType: 'solo' }],
  ])('rejects a project with a different %s', (_, filter) => {
    expect(matchesProjectFilters(PROJECT, { ...NO_FILTERS, ...filter })).toBe(
      false,
    );
  });

  it('matches when any one of the components is present', () => {
    expect(
      matchesProjectFilters(PROJECT, {
        ...NO_FILTERS,
        components: ['Native app', 'Integrations'],
      }),
    ).toBe(true);
  });

  it('rejects when none of the components is present', () => {
    expect(
      matchesProjectFilters(PROJECT, {
        ...NO_FILTERS,
        components: ['Native app', 'AI'],
      }),
    ).toBe(false);
  });

  it('rejects a project without components once any is selected', () => {
    expect(
      matchesProjectFilters(
        { ...PROJECT, components: [] },
        { ...NO_FILTERS, components: ['Web app'] },
      ),
    ).toBe(false);
  });

  it('requires every set filter to match at once', () => {
    expect(
      matchesProjectFilters(PROJECT, {
        ...NO_FILTERS,
        type: 'system',
        components: ['AI'],
      }),
    ).toBe(false);
  });

  it('matches when any one of the selected tech is used', () => {
    expect(
      matchesProjectFilters(PROJECT, {
        ...NO_FILTERS,
        techStack: ['PHP', 'React'],
      }),
    ).toBe(true);
  });

  it('rejects when none of the selected tech is used', () => {
    expect(
      matchesProjectFilters(PROJECT, { ...NO_FILTERS, techStack: ['PHP'] }),
    ).toBe(false);
  });
});
