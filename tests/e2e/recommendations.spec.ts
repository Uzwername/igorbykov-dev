import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';

const readHeight = (locator: Locator) =>
  locator.evaluate((element) => element.getBoundingClientRect().height);

test.describe('recommendations show more / less', () => {
  test('expands a clamped quote & collapses it back to the same height', async ({
    page,
  }) => {
    await page.goto('/');
    // Pinned by what it controls: a "Show more" name locator would move on to
    // the next card's button once this one reads "Show less".
    const textId = await page
      .getByRole('button', { name: 'Show more' })
      .first()
      .getAttribute('aria-controls');
    const button = page.locator(`button[aria-controls="${textId}"]`);
    const text = page.locator(`#${textId}`);
    const collapsedHeight = await readHeight(text);

    await button.click();

    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button).toHaveText('Show less');
    expect(await readHeight(text)).toBeGreaterThan(collapsedHeight);

    await button.click();

    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveText('Show more');
    expect(await readHeight(text)).toBe(collapsedHeight);
  });

  test("doesn't change the other cards' heights", async ({ page }) => {
    await page.goto('/');
    const cards = page.getByRole('figure');
    const otherCard = cards.nth(1);
    const otherHeight = await readHeight(otherCard);

    await cards.first().getByRole('button', { name: 'Show more' }).click();

    await expect(
      cards.first().getByRole('button', { name: 'Show less' }),
    ).toBeVisible();
    expect(await readHeight(otherCard)).toBe(otherHeight);
  });
});
