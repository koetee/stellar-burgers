import type { TIngredient } from '@utils-types';

export const bun: TIngredient = {
  _id: 'bun',
  name: 'Флюоресцентная булка',
  type: 'bun',
  proteins: 18,
  fat: 5,
  carbohydrates: 42,
  calories: 285,
  price: 180,
  image: 'bun.png',
  image_large: 'bun-large.png',
  image_mobile: 'bun-mobile.png',
};

export const patty: TIngredient = {
  _id: 'patty',
  name: 'Котлета из марсианской магнолии',
  type: 'main',
  proteins: 24,
  fat: 12,
  carbohydrates: 8,
  calories: 236,
  price: 420,
  image: 'patty.png',
  image_large: 'patty-large.png',
  image_mobile: 'patty-mobile.png',
};
