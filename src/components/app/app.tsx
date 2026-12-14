import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { loadIngredients, selectIngredientsState } from '@slices/ingredients';
import { checkAuth } from '@slices/user';
import { Preloader } from '@ui';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';

import { ProtectedRoute } from '@components/protected-route/protected-route';
import { useDispatch, useSelector } from '@services/store';
import { formatOrderNumber } from '@utils/formatOrderNumber';

import type { RouteState } from './type';
import type { IngredientsState } from '@slices/ingredients';

import '../../index.css';

import styles from './app.module.css';

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const ingredients = useSelector(selectIngredientsState);

  useEffect(() => {
    void dispatch(loadIngredients());
    void dispatch(checkAuth());
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <AppContent {...ingredients} />
    </div>
  );
};

export default App;

const AppContent = ({
  ingredients,
  isLoading,
  error,
}: IngredientsState): React.JSX.Element => {
  if (isLoading) {
    return <Preloader />;
  }

  const messageClass = clsx(styles.message, 'text text_type_main-medium');

  if (error) {
    return (
      <p className={messageClass}>
        Не удалось загрузить ингредиенты
        {error.message ? `: ${error.message}` : '.'}
      </p>
    );
  }

  if (!ingredients.length) {
    return <p className={messageClass}>Нет ингредиентов</p>;
  }

  return <RouteComponent />;
};

const Details = ({ isModal }: { isModal: boolean }): React.JSX.Element => {
  const { number } = useParams();
  const navigate = useNavigate();
  const orderNumber = Number(number);

  if (
    number &&
    (!/^\d+$/.test(number) || !Number.isSafeInteger(orderNumber) || orderNumber < 1)
  ) {
    return <NotFound404 />;
  }

  const title = number ? `#${formatOrderNumber(orderNumber)}` : 'Детали ингредиента';
  const content = number ? <OrderInfo number={orderNumber} /> : <IngredientDetails />;

  const heading = (
    <h1
      className={clsx(
        'text',
        number ? 'text_type_digits-default' : 'text_type_main-large',
        !isModal && styles.detailHeader
      )}
    >
      {title}
    </h1>
  );

  if (isModal) {
    return (
      <Modal title={heading} onClose={() => void navigate(-1)}>
        {content}
      </Modal>
    );
  }

  return (
    <main className={styles.detailPageWrap}>
      {heading}
      {content}
    </main>
  );
};

const RouteComponent = (): React.JSX.Element => {
  const location = useLocation();
  const state = location.state as RouteState | null;
  const [initialKey] = useState(location.key);
  const background = location.key !== initialKey ? state?.background : undefined;
  const details = <Details isModal={Boolean(background)} />;
  const detailRoutes = (
    <>
      <Route path="/ingredients/:id" element={details} />
      <Route path="/feed/:number" element={details} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile/orders/:number" element={details} />
      </Route>
    </>
  );

  return (
    <>
      <Routes location={background ?? location}>
        <Route path="/" element={<ConstructorPage />} />
        <Route path="/feed" element={<Feed />} />
        <Route element={<ProtectedRoute onlyGuest />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/orders" element={<ProfileOrders />} />
        </Route>
        {detailRoutes}
        <Route path="*" element={<NotFound404 />} />
      </Routes>
      {background && <Routes>{detailRoutes}</Routes>}
    </>
  );
};
