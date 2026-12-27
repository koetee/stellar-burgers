import { getFeedsApi, getOrderByNumberApi, getOrdersApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './user';

import type { RootState } from '@services/store';
import type { TFeedState, TOrder, TOrdersData } from '@utils-types';

type OrdersState = {
  feed: TFeedState;
  history: {
    orders: TOrder[] | null;
    requestId: string | null;
    error: string | null;
  };
  details: {
    number: number | null;
    order: TOrder | null;
    isLoading: boolean;
    error: string | null;
  };
};

const initialState: OrdersState = {
  feed: { orders: [], total: 0, totalToday: 0, isLoading: false, error: null },
  history: { orders: null, requestId: null, error: null },
  details: { number: null, order: null, isLoading: false, error: null },
};

const createOrdersThunk = createAsyncThunk.withTypes<{ state: RootState }>();

export const loadFeed = createOrdersThunk<TOrdersData, void>(
  'orders/feed',
  getFeedsApi,
  {
    condition: (_, { getState }) => !getState().orders.feed.isLoading,
  }
);

export const loadHistory = createOrdersThunk<TOrder[], void>(
  'orders/history',
  getOrdersApi,
  {
    condition: (_, { getState }) => !getState().orders.history.requestId,
  }
);

export const loadOrder = createOrdersThunk<TOrder | null, number>(
  'orders/details',
  async (number) => {
    const { orders } = await getOrderByNumberApi(number);
    return orders[0] ?? null;
  },
  {
    condition: (number, { getState }) => {
      const details = getState().orders.details;
      return !details.isLoading || details.number !== number;
    },
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  selectors: {
    selectFeed: (state) => state.feed,
    selectHistory: (state) => state.history,
    selectOrderDetails: (state) => state.details,
    selectOrderByNumber: (state, number: number, isProfile: boolean) => {
      const { orders } = isProfile ? state.history : state.feed;
      return orders?.find((order) => order.number === number);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFeed.pending, (state) => {
        state.feed.isLoading = true;
        state.feed.error = null;
      })
      .addCase(loadFeed.fulfilled, (state, { payload }) => {
        const { orders, total, totalToday } = payload;
        state.feed = { orders, total, totalToday, isLoading: false, error: null };
      })
      .addCase(loadFeed.rejected, (state, action) => {
        state.feed.isLoading = false;
        state.feed.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      })
      .addCase(loadHistory.pending, (state, action) => {
        state.history.requestId = action.meta.requestId;
        state.history.error = null;
      })
      .addCase(loadHistory.fulfilled, (state, action) => {
        if (state.history.requestId !== action.meta.requestId) return;
        state.history.orders = action.payload;
        state.history.requestId = null;
      })
      .addCase(loadHistory.rejected, (state, action) => {
        if (state.history.requestId !== action.meta.requestId) return;
        state.history.requestId = null;
        state.history.error = action.error.message ?? 'Не удалось загрузить заказы';
      })
      .addCase(loadOrder.pending, (state, action) => {
        state.details = {
          ...initialState.details,
          number: action.meta.arg,
          isLoading: true,
        };
      })
      .addCase(loadOrder.fulfilled, (state, action) => {
        if (state.details.number !== action.meta.arg) return;
        state.details.order = action.payload;
        state.details.isLoading = false;
      })
      .addCase(loadOrder.rejected, (state, action) => {
        if (state.details.number !== action.meta.arg) return;
        state.details.isLoading = false;
        state.details.error = action.error.message ?? 'Не удалось загрузить заказ';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.history = initialState.history;
        state.details = initialState.details;
      });
  },
});

export const ordersReducer = ordersSlice.reducer;
export const { selectFeed, selectHistory, selectOrderDetails, selectOrderByNumber } =
  ordersSlice.selectors;
