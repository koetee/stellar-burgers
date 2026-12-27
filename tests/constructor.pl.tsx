import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const bunName = 'Флюоресцентная булка';
const pattyName = 'Котлета из марсианской магнолии';

const getConstructor = (page: Page): Locator =>
  page.locator('section').filter({ hasText: 'Оформить заказ' });

const addIngredient = async (page: Page, name: string): Promise<void> => {
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name }) });
  await card.getByRole('button', { name: 'Добавить' }).click();
};

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', { url: '**/api/ingredients' });
});

test.describe('Добавление ингредиентов в конструктор', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('булка появляется сверху и снизу бургера', async ({ page }) => {
    const burger = getConstructor(page);
    await addIngredient(page, bunName);

    await expect(burger.getByText(`${bunName} (верх)`)).toBeVisible();
    await expect(burger.getByText(`${bunName} (низ)`)).toBeVisible();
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
    await page.getByRole('link', { name: pattyName }).click();
    await expect(page.locator('#modals').getByText('Детали ингредиента')).toBeVisible();
  });

  test('показывает название и пищевую ценность выбранной котлеты', async ({ page }) => {
    const modal = page.locator('#modals');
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
    const modal = page.locator('#modals');
    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeEmpty();
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    const modal = page.locator('#modals');
    const overlay = modal.locator('[class^="modal-overlay__overlay"]');
    await overlay.click({ position: { x: 10, y: 10 } });
    await expect(modal).toBeEmpty();
  });
});

test.describe('Оформление заказа', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('tests/hars/user.har', { url: '**/api/auth/user' });
    await page.routeFromHAR('tests/hars/order.har', { url: '**/api/orders' });
    await page.addInitScript(() => {
      document.cookie = 'accessToken=Bearer%20test-access-token; path=/';
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });
    await page.goto('/');
  });

  test('показывает номер заказа и очищает конструктор', async ({ page }) => {
    const burger = getConstructor(page);
    const submit = burger.getByRole('button', { name: 'Оформить заказ' });
    const modal = page.locator('#modals');

    await expect(page.getByRole('link', { name: 'Мира' })).toBeVisible();
    await addIngredient(page, bunName);
    await addIngredient(page, pattyName);
    await expect(burger.getByText(pattyName)).toBeVisible();
    await submit.click();

    await expect(
      modal.getByRole('heading', { name: '001254', exact: true })
    ).toBeVisible();
    await expect(burger.getByText('Выберите булки')).toHaveCount(2);
    await expect(burger.getByText('Выберите начинку')).toBeVisible();
    await expect(submit).toBeDisabled();

    await modal.getByRole('button', { name: 'Закрыть' }).click();
    await expect(modal).toBeEmpty();
  });
});
