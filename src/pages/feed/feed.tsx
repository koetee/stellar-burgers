import { loadFeed, selectFeed } from '@slices/orders';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useCallback } from 'react';

import { useOrderUpdates } from '@hooks/useOrderUpdates';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector(selectFeed);

  const handleGetFeeds = useCallback(() => {
    void dispatch(loadFeed());
  }, [dispatch]);

  useOrderUpdates(handleGetFeeds);

  if (isLoading && !orders.length) return <Preloader />;

  return (
    <>
      {error && <p className="text text_type_main-default">{error}</p>}
      <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />
    </>
  );
};
