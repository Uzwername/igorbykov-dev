import { expect, test } from '@playwright/test';
import { PROJECT_FILTERS_ID } from '@/constants/html';
import type { Page } from '@playwright/test';

const getOpenButton = (page: Page) =>
  page.getByRole('button', { name: /^Filters/ });
const getCloseButton = (page: Page) =>
  page.getByRole('button', { name: 'Close filters' });
const getPanel = (page: Page) => page.locator(`#${PROJECT_FILTERS_ID}`);

test.describe('projects page filter panel', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects/');
    // Clicks before hydration do nothing.
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  });

  test('keeps the filters closed by default', async ({ page }) => {
    await expect(getOpenButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(getPanel(page)).not.toBeInViewport();
  });

  test('opens the filters from the button and focuses the close button', async ({
    page,
  }) => {
    await getOpenButton(page).click();

    await expect(getOpenButton(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(getPanel(page)).toBeInViewport();
    await expect(getCloseButton(page)).toBeFocused();
  });

  test('closes with the close button and returns focus to the button', async ({
    page,
  }) => {
    await getOpenButton(page).click();
    await getCloseButton(page).click();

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
    await getPanel(page)
      .getByRole('group', { name: 'Code' })
      .getByText('Open source', { exact: true })
      .click();
    await getPanel(page)
      .getByRole('group', { name: 'Components (any of)' })
      .getByText('AI', { exact: true })
      .click();
    await getCloseButton(page).click();

    await expect(getOpenButton(page)).toHaveText('Filters (2)');
  });
});
