import {
  forgotPasswordApi,
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  resetPasswordApi,
  updateUserApi,
} from '@api';
import {
  createAsyncThunk,
  createSlice,
  isAsyncThunkAction,
  isFulfilled,
} from '@reduxjs/toolkit';

import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TLoginData, TRegisterData } from '@api';
import type { RootState } from '@services/store';
import type { TUser } from '@utils-types';

type UserState = {
  user: TUser | null;
  authChecked: boolean;
  isLoading: boolean;
};

const initialState: UserState = {
  user: null,
  authChecked: false,
  isLoading: false,
};

export const checkAuth = createAsyncThunk<TUser | null, void, { state: RootState }>(
  'user/checkAuth',
  async () => {
    if (!getCookie('accessToken')) {
      if (!localStorage.getItem('refreshToken')) return null;
      await refreshToken();
    }

    const { user } = await getUserApi();
    return user;
  },
  {
    condition: (_, { getState }) => {
      const { authChecked, isLoading } = getState().user;
      return !authChecked && !isLoading;
    },
  }
);

const saveSession = (data: Awaited<ReturnType<typeof loginUserApi>>): TUser => {
  setCookie('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data.user;
};

export const loginUser = createAsyncThunk('user/login', async (data: TLoginData) =>
  saveSession(await loginUserApi(data))
);

export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => saveSession(await registerUserApi(data))
);

export const updateUser = createAsyncThunk(
  'user/update',
  async (data: Partial<TRegisterData>) => {
    const { user } = await updateUserApi(data);
    return user;
  }
);

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
});

export const forgotPassword = createAsyncThunk(
  'user/forgotPassword',
  async (email: string) => {
    await forgotPasswordApi({ email });
    localStorage.setItem('resetPassword', 'true');
  }
);

export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async (data: Parameters<typeof resetPasswordApi>[0]) => {
    await resetPasswordApi(data);
    localStorage.removeItem('resetPassword');
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  selectors: {
    selectUser: (state) => state.user,
    selectAuthChecked: (state) => state.authChecked,
    selectUserLoading: (state) => state.isLoading,
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addMatcher(checkAuth.settled, (state) => {
        state.authChecked = true;
      })
      .addMatcher(
        isFulfilled(checkAuth, loginUser, registerUser, updateUser),
        (state, action) => {
          state.user = action.payload;
        }
      )
      .addMatcher(
        isAsyncThunkAction(
          checkAuth,
          loginUser,
          registerUser,
          updateUser,
          logoutUser,
          forgotPassword,
          resetPassword
        ),
        (state, action) => {
          state.isLoading = action.meta.requestStatus === 'pending';
        }
      );
  },
});

export const userReducer = userSlice.reducer;
export const { selectUser, selectAuthChecked, selectUserLoading } = userSlice.selectors;
