import {
  addIngredient,
  burgerConstructorReducer,
  moveIngredient,
  removeIngredient,
} from '../burgerConstructor';
import { createOrder } from '../order';
import { bun, patty } from './fixtures';

import type { TOrder } from '@utils-types';

describe('Редьюсер конструктора бургера', () => {
  const emptyBurger = { bun: null, ingredients: [] };
  const selectedBun = { ...bun, id: 'selected-bun' };
  const firstPatty = { ...patty, id: 'first' };
  const secondPatty = { ...patty, id: 'second' };
  const burger = { bun: selectedBun, ingredients: [firstPatty, secondPatty] };

  it('возвращает пустой конструктор для неизвестного действия', () => {
    expect(burgerConstructorReducer(undefined, { type: 'UNKNOWN' })).toEqual(
      emptyBurger
    );
  });

  it('заменяет булку, сохраняя начинку', () => {
    const action = addIngredient({ ...bun, _id: 'other-bun', name: 'Краторная булка' });

    expect(burgerConstructorReducer(burger, action)).toEqual({
      bun: action.payload,
      ingredients: [firstPatty, secondPatty],
    });
  });

  it('добавляет ещё одну такую же начинку с отдельным идентификатором', () => {
    const firstAddAction = addIngredient(patty);
    const secondAddAction = addIngredient(patty);
    const state = burgerConstructorReducer(emptyBurger, firstAddAction);

    expect(secondAddAction.payload.id).not.toBe(firstAddAction.payload.id);
    expect(burgerConstructorReducer(state, secondAddAction)).toEqual({
      bun: null,
      ingredients: [firstAddAction.payload, secondAddAction.payload],
    });
  });

  it('удаляет только выбранную из двух одинаковых котлет', () => {
    const action = removeIngredient(firstPatty.id);

    expect(burgerConstructorReducer(burger, action)).toEqual({
      bun: selectedBun,
      ingredients: [secondPatty],
    });
  });

  it('переносит последнюю начинку в начало, сохраняя порядок остальных', () => {
    const thirdPatty = { ...patty, id: 'third' };
    const state = {
      bun: selectedBun,
      ingredients: [firstPatty, secondPatty, thirdPatty],
    };
    const action = moveIngredient({ from: 2, to: 0 });

    expect(burgerConstructorReducer(state, action)).toEqual({
      bun: selectedBun,
      ingredients: [thirdPatty, firstPatty, secondPatty],
    });
  });

  it.each([
    { from: -1, to: 0 },
    { from: 0, to: 2 },
  ])('не меняет порядок при выходе за границы списка ($from → $to)', (positions) => {
    expect(burgerConstructorReducer(burger, moveIngredient(positions))).toEqual(burger);
  });

  it('очищает конструктор после успешного оформления заказа', () => {
    const order: TOrder = {
      _id: 'order',
      status: 'done',
      name: 'Бургер с двумя котлетами',
      createdAt: '2026-01-15T12:00:00Z',
      updatedAt: '2026-01-15T12:00:01Z',
      number: 1254,
      ingredients: [bun._id, patty._id, patty._id, bun._id],
    };
    const action = createOrder.fulfilled(order, 'request', order.ingredients);

    expect(burgerConstructorReducer(burger, action)).toEqual(emptyBurger);
  });
});
