import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';

import { createOrder } from './order';

import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@services/store';
import type {
  TConstructorIngredient,
  TConstructorState,
  TIngredient,
} from '@utils-types';

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

const burgerConstructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addIngredient: {
      prepare: (ingredient: TIngredient) => ({
        payload: { ...ingredient, id: nanoid() },
      }),
      reducer: (state, { payload }: PayloadAction<TConstructorIngredient>) => {
        if (payload.type === 'bun') {
          state.bun = payload;
        } else {
          state.ingredients.push(payload);
        }
      },
    },
    removeIngredient: (state, { payload }: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter((item) => item.id !== payload);
    },
    moveIngredient: (state, action: PayloadAction<{ from: number; to: number }>) => {
      const { from, to } = action.payload;
      const { ingredients } = state;
      if (!ingredients[from] || !ingredients[to]) return;
      const [ingredient] = ingredients.splice(from, 1);
      ingredients.splice(to, 0, ingredient);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(createOrder.fulfilled, () => initialState);
  },
});

export const burgerConstructorReducer = burgerConstructorSlice.reducer;
export const { addIngredient, removeIngredient, moveIngredient } =
  burgerConstructorSlice.actions;
export const selectConstructorItems = (state: RootState): TConstructorState =>
  state.burgerConstructor;

export const selectIngredientCounts = createSelector(
  selectConstructorItems,
  ({ bun, ingredients }) => {
    const counts: Record<string, number> = {};
    if (bun) counts[bun._id] = 2;
    for (const { _id } of ingredients) {
      counts[_id] = (counts[_id] ?? 0) + 1;
    }
    return counts;
  }
);
