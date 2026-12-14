import { selectConstructorItems } from '@slices/burgerConstructor';
import { clearOrder, createOrder, selectOrder } from '@slices/order';
import { selectAuthChecked, selectUser } from '@slices/user';
import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const isAuthChecked = useSelector(selectAuthChecked);
  const constructorItems = useSelector(selectConstructorItems);
  const { bun, ingredients } = constructorItems;
  const { requestId, order, error } = useSelector(selectOrder);
  const isLoading = requestId !== null;

  const onOrderClick = (): void => {
    if (!user) {
      void navigate('/login');
      return;
    }
    if (!bun || isLoading) return;
    const ingredientIds = [bun._id, ...ingredients.map((item) => item._id), bun._id];
    void dispatch(createOrder(ingredientIds));
  };

  const closeOrderModal = (): void => {
    if (!isLoading) dispatch(clearOrder());
  };

  const price = useMemo(
    () =>
      (bun ? bun.price * 2 : 0) + ingredients.reduce((sum, item) => sum + item.price, 0),
    [bun, ingredients]
  );

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={isLoading}
      isAuthChecked={isAuthChecked}
      constructorItems={constructorItems}
      orderModalData={order}
      orderError={error}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
