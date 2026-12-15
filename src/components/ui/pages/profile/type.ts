import type { TRegisterData } from '@api';
import type { ChangeEvent, SyntheticEvent } from 'react';

export type ProfileUIProps = {
  formValue: TRegisterData;
  isLoading: boolean;
  isFormChanged: boolean;
  handleSubmit: (e: SyntheticEvent) => void;
  handleCancel: () => void;
  handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  updateUserError?: string;
};
