import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const bunName = 'Флюоресцентная булка';
const topBunName = `${bunName} (верх)`;
const bottomBunName = `${bunName} (низ)`;
const pattyName = 'Котлета из марсианской магнолии';

const getConstructor = (page: Page): Locator =>
  page.locator('section').filter({ hasText: 'Оформить заказ' });

const getModal = (page: Page): Locator => page.locator('#modals');

const expectEmptyConstructor = async (burger: Locator): Promise<void> => {
  await expect(burger.getByText('Выберите булки')).toHaveCount(2);
  await expect(burger.getByText('Выберите начинку')).toBeVisible();
  await expect(burger.getByText(topBunName)).toHaveCount(0);
  await expect(burger.getByText(bottomBunName)).toHaveCount(0);
  await expect(burger.getByText(pattyName)).toHaveCount(0);
};

const addIngredient = async (page: Page, name: string): Promise<void> => {
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name }) });
  await card.getByRole('button', { name: 'Добавить' }).click();
};

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/api.har', {
    url: '**/api/**',
    notFound: 'abort',
  });
});

test.describe('Добавление ингредиентов в конструктор', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expectEmptyConstructor(getConstructor(page));
  });

  test('булка появляется сверху и снизу бургера', async ({ page }) => {
    const burger = getConstructor(page);
    await addIngredient(page, bunName);

    await expect(burger.getByText(topBunName)).toBeVisible();
    await expect(burger.getByText(bottomBunName)).toBeVisible();
  });

  test('котлета появляется в списке начинок', async ({ page }) => {
    await addIngredient(page, pattyName);

    const fillings = getConstructor(page).getByRole('list');
    await expect(fillings.getByText(pattyName, { exact: true })).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    const card = page.getByRole('link', { name: pattyName });
    const modal = getModal(page);

    await expect(card).toBeVisible();
    await expect(modal).toBeEmpty();
    await card.click();
    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
  });

  test('показывает название и пищевую ценность выбранной котлеты', async ({ page }) => {
    const modal = getModal(page);
    await expect(
      modal.getByRole('heading', { name: pattyName, exact: true })
    ).toBeVisible();
    await expect(modal.getByRole('listitem').getByRole('paragraph')).toHaveText([
      'Калории, ккал',
      '236',
      'Белки, г',
      '24',
      'Жиры, г',
      '12',
      'Углеводы, г',
      '8',
    ]);
  });

  test('закрывается по нажатию на крестик', async ({ page }) => {
    const modal = getModal(page);
    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeEmpty();
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    const modal = getModal(page);
    const overlay = modal.locator('[class^="modal-overlay__overlay"]');
    await overlay.click({ position: { x: 10, y: 10 } });
    await expect(modal).toBeEmpty();
  });

  test('закрывается по нажатию Escape', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(getModal(page)).toBeEmpty();
  });
});

test.describe('Оформление заказа', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      document.cookie = 'accessToken=Bearer%20test-access-token; path=/';
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });
    await page.goto('/');
  });

  test('показывает номер заказа и очищает конструктор', async ({ page }) => {
    const burger = getConstructor(page);
    const submitButton = burger.getByRole('button', { name: 'Оформить заказ' });
    const modal = getModal(page);

    await expect(page.getByRole('link', { name: 'Мира' })).toBeVisible();
    await expectEmptyConstructor(burger);
    await addIngredient(page, bunName);
    await expect(burger.getByText(topBunName)).toBeVisible();
    await expect(burger.getByText(bottomBunName)).toBeVisible();

    await expect(burger.getByText(pattyName)).toHaveCount(0);
    await addIngredient(page, pattyName);
    await expect(burger.getByText(pattyName)).toBeVisible();

    await expect(modal).toBeEmpty();
    await submitButton.click();
    await expect(
      modal.getByRole('heading', { name: '001254', exact: true })
    ).toBeVisible();
    await expectEmptyConstructor(burger);
    await expect(submitButton).toBeDisabled();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeEmpty();
  });
});
