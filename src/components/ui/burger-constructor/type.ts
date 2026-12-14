import type { TConstructorState, TOrder } from '@utils-types';

export type BurgerConstructorUIProps = {
  constructorItems: TConstructorState;
  orderRequest: boolean;
  isAuthChecked?: boolean;
  price: number;
  orderModalData: TOrder | null;
  orderError?: string | null;
  onOrderClick: () => void;
  closeOrderModal: () => void;
};
