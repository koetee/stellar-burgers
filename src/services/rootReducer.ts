import { combineReducers } from '@reduxjs/toolkit';
import { burgerConstructorReducer } from '@slices/burgerConstructor';
import { ingredientsReducer } from '@slices/ingredients';
import { orderReducer } from '@slices/order';
import { ordersReducer } from '@slices/orders';
import { userReducer } from '@slices/user';

export const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  burgerConstructor: burgerConstructorReducer,
  order: orderReducer,
  orders: ordersReducer,
  user: userReducer,
});
