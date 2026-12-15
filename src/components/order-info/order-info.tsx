import { NotFound404 } from '@pages';
import { selectIngredients } from '@slices/ingredients';
import { loadOrder, selectOrderByNumber, selectOrderDetails } from '@slices/orders';
import { Preloader, OrderInfoUI } from '@ui';
import { useEffect, useMemo } from 'react';
import { useMatch } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = ({ number }: { number: number }): React.JSX.Element => {
  const dispatch = useDispatch();
  const isProfile = Boolean(useMatch('/profile/orders/:number'));
  const ingredients = useSelector(selectIngredients);
  const listedOrder = useSelector((state) =>
    selectOrderByNumber(state, number, isProfile)
  );
  const details = useSelector(selectOrderDetails);
  const orderData = listedOrder ?? (details.number === number ? details.order : null);

  useEffect(() => {
    if (!listedOrder) {
      void dispatch(loadOrder(number));
    }
  }, [dispatch, number, listedOrder]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!orderInfo && (details.isLoading || details.number !== number)) {
    return (
      <>
        <Preloader />
      </>
    );
  }

  return orderInfo ? (
    <OrderInfoUI orderInfo={orderInfo} />
  ) : details.error ? (
    <p className="text text_type_main-default">{details.error}</p>
  ) : (
    <NotFound404 />
  );
};
