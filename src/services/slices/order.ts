import { orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './user';

import type { RootState } from '@services/store';
import type { TOrder } from '@utils-types';

type TOrderState = {
  order: TOrder | null;
  requestId: string | null;
  error: string | null;
};

const initialState: TOrderState = {
  order: null,
  requestId: null,
  error: null,
};

export const createOrder = createAsyncThunk<TOrder, string[], { state: RootState }>(
  'order/create',
  async (ingredientIds, { getState, requestId, rejectWithValue }) => {
    const { order } = await orderBurgerApi(ingredientIds);
    if (getState().order.requestId !== requestId) return rejectWithValue(null);
    return order;
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(createOrder.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.requestId = null;
        state.order = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.requestId = null;
        state.error = action.error.message ?? 'Не удалось оформить заказ';
      });
  },
});

export const orderReducer = orderSlice.reducer;
export const selectOrder = (state: RootState): TOrderState => state.order;
export const { clearOrder } = orderSlice.actions;
