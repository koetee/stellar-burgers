import { useEffect } from 'react';

const updateInterval = 5000;

export const useOrderUpdates = (loadOrders: () => void): void => {
  useEffect(() => {
    loadOrders();
    const timer = window.setInterval(loadOrders, updateInterval);
    return (): void => window.clearInterval(timer);
  }, [loadOrders]);
};
