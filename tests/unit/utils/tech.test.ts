import { rankTechByUsage } from '@/utils/tech';

describe('rankTechByUsage', () => {
  it('ranks the most-used first, ties in order of first appearance', () => {
    expect(
      rankTechByUsage([['PHP', 'React'], ['Vue', 'React'], ['TypeScript']]),
    ).toEqual(['React', 'PHP', 'Vue', 'TypeScript']);
  });

  it('drops tech used in fewer lists than `minUses`', () => {
    expect(
      rankTechByUsage(
        [
          ['PHP', 'React'],
          ['Vue', 'React'],
          ['React', 'PHP'],
        ],
        {
          minUses: 2,
        },
      ),
    ).toEqual(['React', 'PHP']);
  });

  it('ranks nothing from no lists', () => {
    expect(rankTechByUsage([])).toEqual([]);
  });
});
