import { selectUser, selectUserLoading, updateUser } from '@slices/user';
import { ProfileUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';

import { useDispatch, useSelector } from '@services/store';

import type { TRegisterData } from '@api';

export const Profile = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isLoading = useSelector(selectUserLoading);
  const [draft, setDraft] = useState<TRegisterData | null>(null);
  const [errorText, setErrorText] = useState<string>();

  const formValue = draft ?? {
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
  };

  const changes: Partial<TRegisterData> = {};
  if (formValue.name !== user?.name) changes.name = formValue.name;
  if (formValue.email !== user?.email) changes.email = formValue.email;
  if (formValue.password) changes.password = formValue.password;
  const isFormChanged = Object.keys(changes).length > 0;

  const handleCancel = (): void => {
    setDraft(null);
    setErrorText(undefined);
  };

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (!isFormChanged || isLoading) return;

    void dispatch(updateUser(changes)).then((action) => {
      if (updateUser.fulfilled.match(action)) {
        handleCancel();
      } else {
        setErrorText(action.error.message);
      }
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setDraft({ ...formValue, [e.target.name]: e.target.value });
  };

  return (
    <ProfileUI
      formValue={formValue}
      isLoading={isLoading}
      isFormChanged={isFormChanged}
      updateUserError={errorText}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
    />
  );
};
