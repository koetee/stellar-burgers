import { logoutUser, selectUserLoading } from '@slices/user';
import { ProfileMenuUI } from '@ui';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

export const ProfileMenu = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const isLoading = useSelector(selectUserLoading);
  const [errorText, setErrorText] = useState<string>();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    void dispatch(logoutUser()).then((action) => {
      if (logoutUser.fulfilled.match(action)) {
        void navigate('/login', { replace: true });
      } else {
        setErrorText(action.error.message);
      }
    });
  };

  return (
    <ProfileMenuUI
      handleLogout={handleLogout}
      pathname={pathname}
      isLoading={isLoading}
      errorText={errorText}
    />
  );
};
