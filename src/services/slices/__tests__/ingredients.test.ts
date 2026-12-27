import { ingredientsReducer, loadIngredients } from '../ingredients';
import { bun, patty } from './fixtures';

import type { IngredientsState } from '../ingredients';

describe('Редьюсер ингредиентов', () => {
  const loadingState: IngredientsState = {
    ingredients: [bun],
    isLoading: true,
    error: null,
  };

  it('возвращает начальное состояние для неизвестного действия', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual({
      ingredients: [],
      isLoading: false,
      error: null,
    });
  });

  it('при повторном запросе начинает загрузку и сбрасывает ошибку', () => {
    const state = {
      ingredients: [bun],
      isLoading: false,
      error: { message: 'Нет соединения' },
    };

    const action = loadIngredients.pending('request', undefined);

    expect(ingredientsReducer(state, action)).toEqual(loadingState);
  });

  it('после загрузки заменяет список ингредиентов полученными данными', () => {
    const action = loadIngredients.fulfilled([patty, bun], 'request', undefined);

    expect(ingredientsReducer(loadingState, action)).toEqual({
      ingredients: [patty, bun],
      isLoading: false,
      error: null,
    });
  });

  it('при ошибке завершает загрузку и сохраняет прежний список', () => {
    const error = new Error('Нет соединения');
    const action = loadIngredients.rejected(error, 'request', undefined);

    expect(ingredientsReducer(loadingState, action)).toEqual({
      ingredients: [bun],
      isLoading: false,
      error: action.error,
    });
  });
});
