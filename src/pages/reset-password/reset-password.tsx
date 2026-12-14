import { resetPassword, selectUserLoading } from '@slices/user';
import { Preloader } from '@ui';
import { ResetPasswordUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { RouteState } from '@components/app/type';

export const ResetPassword = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectUserLoading);
  const navigate = useNavigate();
  const state = useLocation().state as RouteState | null;
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [errorText, setErrorText] = useState<string>();

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    void dispatch(resetPassword({ password, token })).then((action) => {
      if (resetPassword.fulfilled.match(action)) {
        void navigate('/login', { replace: true, state });
      } else {
        setErrorText(action.error.message);
      }
    });
  };

  useEffect(() => {
    if (!localStorage.getItem('resetPassword')) {
      void navigate('/forgot-password', { replace: true, state });
    }
  }, [navigate, state]);

  if (isLoading) return <Preloader />;

  return (
    <ResetPasswordUI
      errorText={errorText}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
