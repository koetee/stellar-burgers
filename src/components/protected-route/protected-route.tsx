import { selectAuthChecked, selectUser } from '@slices/user';
import { Preloader } from '@ui';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useSelector } from '@services/store';

import type { RouteState } from '@components/app/type';

type ProtectedRouteProps = {
  onlyGuest?: boolean;
};

export const ProtectedRoute = ({
  onlyGuest = false,
}: ProtectedRouteProps): React.JSX.Element => {
  const isAuthChecked = useSelector(selectAuthChecked);
  const user = useSelector(selectUser);
  const location = useLocation();
  const state = location.state as RouteState | null;

  if (!isAuthChecked) return <Preloader />;

  if (onlyGuest && user) {
    return <Navigate to={state?.from ?? '/'} replace />;
  }

  if (!onlyGuest && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};
