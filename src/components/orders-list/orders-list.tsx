import { OrdersListUI } from '@ui';
import { memo } from 'react';

import { IngredientsLoader } from '@components/ingredients-loader/ingredients-loader';

import type { OrdersListProps } from './type';

export const OrdersList = memo(function OrdersList({
  orders,
}: OrdersListProps): React.JSX.Element {
  const orderByDate = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <IngredientsLoader>
      <OrdersListUI orderByDate={orderByDate} />
    </IngredientsLoader>
  );
});
