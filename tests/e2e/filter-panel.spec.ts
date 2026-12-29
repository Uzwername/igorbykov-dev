import { expect, test } from '@playwright/test';
import { JOB_FILTERS_ID, PROJECT_FILTERS_ID } from '@/constants/html';
import type { Page } from '@playwright/test';

// Every page with a filter panel, with two chips from different groups.
const PAGES = [
  {
    path: '/projects/',
    panelId: PROJECT_FILTERS_ID,
    chips: [
      ['Code', 'Open source'],
      ['Components (any of)', 'AI'],
    ],
  },
  {
    path: '/cv/',
    panelId: JOB_FILTERS_ID,
    chips: [
      ['Hours', 'Full time'],
      ['Industry (any of)', 'Healthcare'],
    ],
  },
] as const;

const getOpenButton = (page: Page) =>
  page.getByRole('button', { name: /^Filters/ });
const getCloseButton = (page: Page) =>
  page.getByRole('button', { name: 'Close filters' });

for (const { path, panelId, chips } of PAGES) {
  const getPanel = (page: Page) => page.locator(`#${panelId}`);

  const pickChips = async (page: Page) => {
    for (const [legend, label] of chips) {
      await getPanel(page)
        .getByRole('group', { name: legend })
        .getByText(label, { exact: true })
        .click();
    }
  };

  test.describe(`${path} filter panel`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      // Clicks before hydration do nothing.
      await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    });

    test('keeps the filters closed by default', async ({ page }) => {
      await expect(getPanel(page)).not.toHaveAttribute('open');
      await expect(getPanel(page)).not.toBeInViewport();
    });

    test('opens the filters from the button and focuses the close button', async ({
      page,
    }) => {
      await getOpenButton(page).click();

      await expect(getPanel(page)).toHaveAttribute('open');
      await expect(getPanel(page)).toBeInViewport();
      await expect(getCloseButton(page)).toBeFocused();
    });

    test('closes with the close button and returns focus to the button', async ({
      page,
    }) => {
      // From the keyboard: Safari doesn't focus a clicked button, so there'd
      // be no focus to give back.
      await getOpenButton(page).focus();
      await page.keyboard.press('Enter');
      await getCloseButton(page).click();

      await expect(getPanel(page)).not.toHaveAttribute('open');
      await expect(getPanel(page)).not.toBeInViewport();
      await expect(getOpenButton(page)).toBeFocused();
    });

    test('closes when the backdrop is tapped', async ({ page }) => {
      await getOpenButton(page).click();
      await expect(getPanel(page)).toBeInViewport();

      await page.mouse.click(
        (page.viewportSize()?.width ?? 0) - 5,
        (page.viewportSize()?.height ?? 0) / 2,
      );

      await expect(getPanel(page)).not.toBeInViewport();
    });

    test('counts the picked filters on the button', async ({ page }) => {
      await getOpenButton(page).click();
      await pickChips(page);
      await getCloseButton(page).click();

      await expect(getOpenButton(page)).toHaveText('Filters (2)');
    });

    test('moves focus to the button once the filters are cleared', async ({
      page,
    }) => {
      await getOpenButton(page).click();
      await pickChips(page);
      await getCloseButton(page).click();
      // The Clear filters button is gone, so focus would otherwise be lost.
      await page.getByRole('button', { name: 'Clear filters' }).click();

      await expect(getOpenButton(page)).toBeFocused();
      await expect(getOpenButton(page)).toHaveText('Filters');
    });
  });
}
