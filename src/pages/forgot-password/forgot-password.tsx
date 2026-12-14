import { forgotPassword, selectUserLoading } from '@slices/user';
import { Preloader } from '@ui';
import { ForgotPasswordUI } from '@ui-pages';
import { useState, type SyntheticEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { RouteState } from '@components/app/type';

export const ForgotPassword = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectUserLoading);
  const [email, setEmail] = useState('');
  const [errorText, setErrorText] = useState<string>();

  const navigate = useNavigate();
  const state = useLocation().state as RouteState | null;

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    void dispatch(forgotPassword(email)).then((action) => {
      if (forgotPassword.fulfilled.match(action)) {
        void navigate('/reset-password', { replace: true, state });
      } else {
        setErrorText(action.error.message);
      }
    });
  };

  if (isLoading) return <Preloader />;

  return (
    <ForgotPasswordUI
      errorText={errorText}
      email={email}
      setEmail={setEmail}
      handleSubmit={handleSubmit}
    />
  );
};
