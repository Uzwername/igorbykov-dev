import { expect, test } from '@playwright/test';
import projectsData from '@/data/projects/structured/projects.json' with { type: 'json' };
import type { Page } from '@playwright/test';
import type { ProjectsData } from '@/types/projects';

const projects = Object.values((projectsData as ProjectsData).projects);

const titlesWhere = (
  predicate: (project: (typeof projects)[number]) => boolean,
) => {
  return projects.filter(predicate).map(({ title }) => title);
};

const getGroup = (page: Page, legend: string) =>
  page.getByRole('group', { name: legend });
const pickChip = (page: Page, legend: string, label: string) =>
  getGroup(page, legend).getByText(label, { exact: true }).click();
const getCardTitles = (page: Page) =>
  page.locator('main').getByRole('heading', { level: 3 });
const getCount = (page: Page) => page.getByText(/^\d+ of \d+ projects$/);
const getTechChips = (page: Page) =>
  getGroup(page, 'Tech (any of)').getByRole('checkbox');
const getTechSearch = (page: Page) =>
  page.getByRole('searchbox', { name: 'Search tech' });

const gotoProjects = async (page: Page) => {
  await page.goto('/projects/');
  // Clicks before hydration do nothing.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: /^Filters/ }).click();
  // The panel's contents stay unreachable until it has slid in.
  await expect(getTechSearch(page)).toBeVisible();
};

test.describe('projects page filters', () => {
  test.beforeEach(async ({ page }) => {
    await gotoProjects(page);
  });

  test('shows every project by default', async ({ page }) => {
    await expect(getCardTitles(page)).toHaveText(titlesWhere(() => true));
    await expect(getCount(page)).toHaveText(
      `${String(projects.length)} of ${String(projects.length)} projects`,
    );
    await expect(
      page.getByRole('button', { name: 'Clear filters' }),
    ).toBeHidden();
  });

  test('narrows down to the picked category value', async ({ page }) => {
    await pickChip(page, 'Code', 'Open source');

    await expect(getCardTitles(page)).toHaveText(
      titlesWhere(({ codeLicenseType }) => codeLicenseType === 'open'),
    );
  });

  test('goes back to "All" when the picked value is clicked again', async ({
    page,
  }) => {
    await pickChip(page, 'Role', 'Core contributor');
    await pickChip(page, 'Role', 'Core contributor');

    await expect(
      getGroup(page, 'Role').getByRole('radio', { name: 'All' }),
    ).toBeChecked();
    await expect(getCardTitles(page)).toHaveCount(projects.length);
  });

  test('combines different filters with "and"', async ({ page }) => {
    await pickChip(page, 'Code', 'Open source');
    await pickChip(page, 'Role', 'Solo engineer');

    await expect(getCardTitles(page)).toHaveText(
      titlesWhere(
        ({ codeLicenseType, contributionType }) =>
          codeLicenseType === 'open' && contributionType === 'solo',
      ),
    );
  });

  test('matches any of the ticked tech', async ({ page }) => {
    await pickChip(page, 'Tech (any of)', 'React');
    await pickChip(page, 'Tech (any of)', 'PHP');

    await expect(getCardTitles(page)).toHaveText(
      titlesWhere(
        ({ techStack }) =>
          techStack.includes('React') || techStack.includes('PHP'),
      ),
    );
  });

  test('matches any of the ticked components', async ({ page }) => {
    await pickChip(page, 'Components (any of)', 'Native app');
    await pickChip(page, 'Components (any of)', 'Backoffice');

    await expect(getCardTitles(page)).toHaveText(
      titlesWhere(
        ({ components }) =>
          components.includes('Native app') ||
          components.includes('Backoffice'),
      ),
    );
  });

  test('says so when nothing matches', async ({ page }) => {
    await pickChip(page, 'Type', 'Package');
    await pickChip(page, 'Components (any of)', 'Native app');

    await expect(getCardTitles(page)).toHaveCount(0);
    await expect(
      page.getByText('No project matched these filters'),
    ).toBeVisible();
  });

  test('offers the 10 most-used tech A–Z until searched', async ({ page }) => {
    await expect(getTechChips(page)).toHaveCount(10);

    const labels = await getTechChips(page).evaluateAll((inputs) =>
      inputs.map((input) => input.parentElement?.textContent ?? ''),
    );

    expect(labels).toEqual(
      [...labels].sort((a, b) =>
        a.localeCompare(b, 'en', { sensitivity: 'base' }),
      ),
    );
  });

  test('searches every tech, case-insensitively', async ({ page }) => {
    await getTechSearch(page).fill('aws ');

    const expected = [
      ...new Set(projects.flatMap(({ techStack }) => techStack)),
    ].filter((tech) => tech.toLowerCase().includes('aws'));

    await expect(getTechChips(page)).toHaveCount(expected.length);
  });

  test('keeps ticked tech on show beyond the top 10 & the search', async ({
    page,
  }) => {
    await getTechSearch(page).fill('terraform');
    await pickChip(page, 'Tech (any of)', 'Terraform');
    await getTechSearch(page).fill('');

    await expect(getTechChips(page)).toHaveCount(11);
    await expect(getTechChips(page).first()).toBeChecked();

    await getTechSearch(page).fill('react');

    await expect(
      getGroup(page, 'Tech (any of)').getByRole('checkbox', {
        name: 'Terraform',
      }),
    ).toBeChecked();
  });

  test('clears every filter & the tech search at once', async ({ page }) => {
    await pickChip(page, 'Type', 'System');
    await pickChip(page, 'Components (any of)', 'AI');
    await getTechSearch(page).fill('node');
    await pickChip(page, 'Tech (any of)', 'Node.js');

    // The open panel's backdrop covers the page.
    await page.getByRole('button', { name: 'Close filters' }).click();
    await page.getByRole('button', { name: 'Clear filters' }).click();

    await expect(getCardTitles(page)).toHaveCount(projects.length);
    await expect(
      page.getByRole('button', { name: 'Clear filters' }),
    ).toBeHidden();

    await page.getByRole('button', { name: /^Filters/ }).click();

    await expect(getTechSearch(page)).toHaveValue('');
    await expect(
      getGroup(page, 'Type').getByRole('radio', { name: 'All' }),
    ).toBeChecked();
  });
});
