import { expect, test } from '@playwright/test';
import { compareNames } from '@/utils/filters';
import cvData from '@/data/cv/structured/cv.json' with { type: 'json' };
import type { CvData } from '@/types/cv';
import type { Page } from '@playwright/test';

const { companies, positions } = cvData as CvData;

const jobs = positions.map((position) => {
  return {
    ...position,
    industry:
      companies.find(({ id }) => id === position.companyId)?.industry ?? [],
  };
});

const titlesWhere = (predicate: (job: (typeof jobs)[number]) => boolean) => {
  return jobs.filter(predicate).map(({ title }) => title);
};

const getGroup = (page: Page, legend: string) =>
  page.getByRole('group', { name: legend });
const pickChip = (page: Page, legend: string, label: string) =>
  getGroup(page, legend).getByText(label, { exact: true }).click();
const getEntryTitles = (page: Page) =>
  page.getByRole('article').getByRole('heading', { level: 3 });
const getCount = (page: Page) => page.getByText(/^\d+ of \d+ jobs$/);
const getChipLabels = (page: Page, legend: string) =>
  getGroup(page, legend)
    .getByRole('checkbox')
    .evaluateAll((inputs) =>
      inputs.map((input) => input.parentElement?.textContent ?? ''),
    );
const getTechChips = (page: Page) =>
  getGroup(page, 'Tech (any of)').getByRole('checkbox');
const getTechSearch = (page: Page) =>
  page.getByRole('searchbox', { name: 'Search tech' });

const gotoCv = async (page: Page) => {
  await page.goto('/cv/');
  // Clicks before hydration do nothing.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: /^Filters/ }).click();
  // The panel's contents stay unreachable until it has slid in.
  await expect(getTechSearch(page)).toBeVisible();
};

test.describe('CV page job filters', () => {
  test.beforeEach(async ({ page }) => {
    await gotoCv(page);
  });

  test('shows every job by default', async ({ page }) => {
    await expect(getEntryTitles(page)).toHaveText(titlesWhere(() => true));
    await expect(getCount(page)).toHaveText(
      `${String(jobs.length)} of ${String(jobs.length)} jobs`,
    );
    await expect(
      page.getByRole('button', { name: 'Clear filters' }),
    ).toBeHidden();
  });

  test('narrows down to the picked hours', async ({ page }) => {
    await pickChip(page, 'Hours', 'Part time');

    await expect(getEntryTitles(page)).toHaveText(
      titlesWhere(({ employmentType }) => employmentType === 'part-time'),
    );
  });

  test('combines hours & contract with "and"', async ({ page }) => {
    await pickChip(page, 'Hours', 'Full time');
    await pickChip(page, 'Contract', 'Employee');

    await expect(getEntryTitles(page)).toHaveText(
      titlesWhere(
        ({ employmentType, contractType }) =>
          employmentType === 'full-time' && contractType === 'employee',
      ),
    );
  });

  test('goes back to "All" when the picked value is clicked again', async ({
    page,
  }) => {
    await pickChip(page, 'Contract', 'Contractor');
    await pickChip(page, 'Contract', 'Contractor');

    await expect(
      getGroup(page, 'Contract').getByRole('radio', { name: 'All' }),
    ).toBeChecked();
    await expect(getEntryTitles(page)).toHaveCount(jobs.length);
  });

  test("matches any of the ticked industries, by the job's company", async ({
    page,
  }) => {
    await pickChip(page, 'Industry (any of)', 'Healthcare');
    await pickChip(page, 'Industry (any of)', 'Cybersecurity');

    await expect(getEntryTitles(page)).toHaveText(
      titlesWhere(
        ({ industry }) =>
          industry.includes('Healthcare') || industry.includes('Cybersecurity'),
      ),
    );
  });

  test('offers every industry A–Z', async ({ page }) => {
    const labels = await getChipLabels(page, 'Industry (any of)');

    expect(labels).toEqual(
      [...new Set(jobs.flatMap(({ industry }) => industry))].sort(compareNames),
    );
  });

  test('matches any of the ticked tech', async ({ page }) => {
    await pickChip(page, 'Tech (any of)', 'React');
    await pickChip(page, 'Tech (any of)', 'PHP');

    await expect(getEntryTitles(page)).toHaveText(
      titlesWhere(
        ({ techStack }) =>
          techStack.includes('React') || techStack.includes('PHP'),
      ),
    );
  });

  test('offers the 10 most-used tech A–Z until searched', async ({ page }) => {
    await expect(getTechChips(page)).toHaveCount(10);

    const labels = await getChipLabels(page, 'Tech (any of)');

    expect(labels).toEqual([...labels].sort(compareNames));
  });

  test('searches every tech, case-insensitively', async ({ page }) => {
    await getTechSearch(page).fill('aws ');

    const expected = [
      ...new Set(jobs.flatMap(({ techStack }) => techStack)),
    ].filter((tech) => tech.toLowerCase().includes('aws'));

    await expect(getTechChips(page)).toHaveCount(expected.length);
  });

  test('says so when nothing matches', async ({ page }) => {
    await pickChip(page, 'Hours', 'Part time');
    await pickChip(page, 'Industry (any of)', 'Healthcare');

    await expect(getEntryTitles(page)).toHaveCount(0);
    await expect(page.getByText('No job matched these filters')).toBeVisible();
  });

  test('clears every filter & the tech search at once', async ({ page }) => {
    await pickChip(page, 'Hours', 'Full time');
    await pickChip(page, 'Industry (any of)', 'Healthcare');
    await getTechSearch(page).fill('node');
    await pickChip(page, 'Tech (any of)', 'Node.js');

    // The open panel's backdrop covers the page.
    await page.getByRole('button', { name: 'Close filters' }).click();
    await page.getByRole('button', { name: 'Clear filters' }).click();

    await expect(getEntryTitles(page)).toHaveCount(jobs.length);
    await expect(
      page.getByRole('button', { name: 'Clear filters' }),
    ).toBeHidden();

    await page.getByRole('button', { name: /^Filters/ }).click();

    await expect(getTechSearch(page)).toHaveValue('');
    await expect(
      getGroup(page, 'Hours').getByRole('radio', { name: 'All' }),
    ).toBeChecked();
  });
});
