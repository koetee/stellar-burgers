import { loadHistory, selectHistory } from '@slices/orders';
import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useCallback } from 'react';

import { useOrderUpdates } from '@hooks/useOrderUpdates';
import { useDispatch, useSelector } from '@services/store';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, requestId, error } = useSelector(selectHistory);

  const handleGetOrders = useCallback(() => {
    void dispatch(loadHistory());
  }, [dispatch]);

  useOrderUpdates(handleGetOrders);

  if (requestId && !orders) return <Preloader />;

  return (
    <>
      {error && <p className="text text_type_main-default">{error}</p>}
      <ProfileOrdersUI orders={orders ?? []} />
    </>
  );
};
